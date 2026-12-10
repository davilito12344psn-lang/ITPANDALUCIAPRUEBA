-- Harden single-module purchase workflow: validate payment method, require review evidence,
-- and prevent charging users again when a plan already includes the module.
create or replace function public.crear_solicitud_compra_modulo(p_module_key text,p_payment_method text default 'manual',p_payment_reference text default null)
returns uuid language plpgsql security definer
set search_path=pg_catalog,public,private,auth as $$
declare v_user uuid:=auth.uid();v_price integer;v_id uuid;
begin
 if v_user is null then raise exception 'AUTH_REQUIRED';end if;
 if coalesce(p_payment_method,'') not in ('manual','bank_transfer') then raise exception 'PAYMENT_METHOD_NOT_ALLOWED';end if;
 if p_payment_reference is not null and length(trim(p_payment_reference))>120 then raise exception 'INVALID_REFERENCE';end if;
 select price_cents into v_price from private.module_catalog where module_key=p_module_key and is_active;
 if v_price is null then raise exception 'MODULE_NOT_AVAILABLE';end if;
 if public.puede_usar_modulo(p_module_key) then raise exception 'MODULE_ALREADY_UNLOCKED';end if;
 select id into v_id from private.module_purchase_requests where user_id=v_user and module_key=p_module_key and status='pending' limit 1;
 if v_id is not null then return v_id;end if;
 insert into private.module_purchase_requests(user_id,module_key,amount_cents,payment_method,payment_reference)
 values(v_user,p_module_key,v_price,p_payment_method,nullif(trim(p_payment_reference),'')) returning id into v_id;
 return v_id;
end;
$$;
create or replace function private.revisar_compra_modulo(p_purchase_id uuid,p_decision text,p_verified_by uuid,p_note text default null)
returns boolean language plpgsql security definer
set search_path=pg_catalog,public,private,auth as $$
declare v_user uuid;v_module text;v_feature text;
begin
 if p_decision not in ('paid','rejected','refunded') then raise exception 'INVALID_DECISION';end if;
 if p_verified_by is null or length(coalesce(p_note,''))>1000 then raise exception 'INVALID_REVIEW';end if;
 if p_decision='paid' and length(trim(coalesce(p_note,'')))<5 then raise exception 'PAYMENT_VERIFICATION_NOTE_REQUIRED';end if;
 select user_id,module_key into v_user,v_module from private.module_purchase_requests where id=p_purchase_id for update;
 if v_user is null then raise exception 'PURCHASE_NOT_FOUND';end if;
 if p_decision='paid' then
  select feature_code into v_feature from private.module_catalog where module_key=v_module and is_active;
  if v_feature is null then raise exception 'MODULE_NOT_AVAILABLE';end if;
  if private.user_has_plan_entitlement(v_user,v_feature) then
   update private.module_purchase_requests set status='cancelled',verified_by=p_verified_by,reviewed_at=now(),review_note='Solicitud cancelada: el usuario ya tiene este módulo incluido en un plan activo.' where id=p_purchase_id and status='pending';
   return false;
  end if;
  if exists(select 1 from private.module_purchase_requests where user_id=v_user and module_key=v_module and status='paid' and id<>p_purchase_id) then
   update private.module_purchase_requests set status='cancelled',verified_by=p_verified_by,reviewed_at=now(),review_note='Ya existe una compra pagada para este módulo.' where id=p_purchase_id and status='pending';
   return false;
  end if;
  update private.module_purchase_requests set status='paid',paid_at=now(),verified_by=p_verified_by,reviewed_at=now(),review_note=p_note where id=p_purchase_id and status='pending';
 elsif p_decision='rejected' then
  update private.module_purchase_requests set status='rejected',verified_by=p_verified_by,reviewed_at=now(),review_note=p_note where id=p_purchase_id and status='pending';
 else
  update private.module_purchase_requests set status='refunded',verified_by=p_verified_by,reviewed_at=now(),review_note=p_note where id=p_purchase_id and status='paid';
 end if;
 return found;
end;
$$;
