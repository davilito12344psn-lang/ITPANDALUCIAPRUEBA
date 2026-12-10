create or replace function private.revisar_compra_modulo(p_purchase_id uuid,p_decision text,p_verified_by uuid,p_note text default null)
returns boolean language plpgsql security definer
set search_path=pg_catalog,public,private,auth
as $$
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
revoke all on function private.revisar_compra_modulo(uuid,text,uuid,text) from public,anon,authenticated;
grant execute on function private.revisar_compra_modulo(uuid,text,uuid,text) to service_role;