-- One-time module access: secure catalog, purchase requests, manual payment verification.
-- Access is account-bound and permanent only after a payment is explicitly verified by the owner.
create table if not exists private.module_catalog (
  module_key text primary key check (module_key ~ '^[a-z0-9_]{2,64}$'),
  module_name text not null,
  description text not null default '',
  feature_code text not null,
  price_cents integer not null check (price_cents between 1 and 1000000),
  currency text not null default 'EUR' check (currency='EUR'),
  access_term text not null default 'lifetime' check (access_term='lifetime'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table private.module_catalog enable row level security;
revoke all on private.module_catalog from public, anon, authenticated;
grant all on private.module_catalog to service_role;

create table if not exists private.module_purchase_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_key text not null references private.module_catalog(module_key),
  amount_cents integer not null check (amount_cents between 1 and 1000000),
  currency text not null default 'EUR' check (currency='EUR'),
  status text not null default 'pending' check (status in ('pending','paid','rejected','refunded','cancelled')),
  payment_method text not null default 'manual' check (payment_method in ('manual','bank_transfer')),
  payment_reference text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  verified_by uuid references auth.users(id),
  reviewed_at timestamptz,
  review_note text,
  constraint module_purchase_reference_len check (payment_reference is null or length(payment_reference)<=120),
  constraint module_purchase_note_len check (review_note is null or length(review_note)<=1000)
);
create index if not exists module_purchase_user_status_idx on private.module_purchase_requests(user_id,status);
create index if not exists module_purchase_module_status_idx on private.module_purchase_requests(module_key,status);
create unique index if not exists module_purchase_one_pending_per_user_module
  on private.module_purchase_requests(user_id,module_key) where status='pending';
create unique index if not exists module_purchase_one_paid_per_user_module
  on private.module_purchase_requests(user_id,module_key) where status='paid';
alter table private.module_purchase_requests enable row level security;
revoke all on private.module_purchase_requests from public, anon, authenticated;
grant all on private.module_purchase_requests to service_role;

insert into private.module_catalog(module_key,module_name,description,feature_code,price_cents) values
 ('modelo100','IRPF anual · simulador Modelo 100','Acceso permanente al simulador avanzado de IRPF anual.','advanced_irpf',499),
 ('modelo130','Modelo 130','Acceso permanente al módulo de pagos fraccionados de estimación directa.','modelo130',399),
 ('modelo303','Modelo 303','Acceso permanente al módulo de autoliquidación periódica de IVA.','modelo303',499),
 ('modelo202','Modelo 202','Acceso permanente al módulo de pagos fraccionados del Impuesto sobre Sociedades.','modelo202',499),
 ('modulos131','Módulos · Modelo 131','Acceso permanente al módulo de estimación objetiva y pagos fraccionados.','modulos',499),
 ('modelo200','Impuesto sobre Sociedades · Modelo 200','Acceso permanente al simulador de Impuesto sobre Sociedades.','sociedades',999),
 ('itp_vehiculos','ITP · Vehículos','Acceso permanente al cálculo de ITP de vehículos.','premium_calculators',499),
 ('itp_vivienda','ITP · Vivienda','Acceso permanente al cálculo de ITP/TPO y AJD de vivienda.','premium_calculators',699),
 ('isd_650_651','Sucesiones y Donaciones · Modelos 650/651/660','Acceso permanente al módulo de sucesiones y donaciones.','premium_calculators',699)
on conflict(module_key) do update set
 module_name=excluded.module_name,description=excluded.description,feature_code=excluded.feature_code,
 price_cents=excluded.price_cents,currency='EUR',access_term='lifetime',is_active=true,updated_at=now();

create or replace function public.puede_usar_modulo(p_module_key text)
returns boolean language sql stable security definer
set search_path=pg_catalog,public,private,auth
as $$
 select auth.uid() is not null
 and not exists (
   select 1 from public.admin_user_suspensions s
   where s.user_id=auth.uid() and s.lifted_at is null
     and s.starts_at<=now()
     and (s.suspension_type='permanent' or (s.ends_at is not null and s.ends_at>now()))
 )
 and (
   ((private.es_propietario() or private.es_administrador()) and coalesce(auth.jwt()->>'aal','aal1')='aal2')
   or (
     not private.es_propietario() and not private.es_administrador()
     and exists (
       select 1 from private.module_catalog m where m.module_key=p_module_key and m.is_active
         and private.user_has_plan_entitlement(auth.uid(),m.feature_code)
     )
   )
   or (
     not private.es_propietario() and not private.es_administrador()
     and exists (
       select 1 from private.module_purchase_requests pr
       join private.module_catalog m on m.module_key=pr.module_key and m.is_active
       where pr.user_id=auth.uid() and pr.module_key=p_module_key
         and pr.status='paid' and m.access_term='lifetime'
     )
   )
 );
$$;
revoke all on function public.puede_usar_modulo(text) from public,anon;
grant execute on function public.puede_usar_modulo(text) to authenticated,service_role;

create or replace function public.crear_solicitud_compra_modulo(p_module_key text,p_payment_method text default 'manual',p_payment_reference text default null)
returns uuid language plpgsql security definer
set search_path=pg_catalog,public,private,auth
as $$
declare v_user uuid:=auth.uid(); v_price integer; v_id uuid;
begin
 if v_user is null then raise exception 'AUTH_REQUIRED'; end if;
 if p_payment_method not in ('manual','bank_transfer') then raise exception 'PAYMENT_METHOD_NOT_ALLOWED'; end if;
 if p_payment_reference is not null and length(p_payment_reference)>120 then raise exception 'INVALID_REFERENCE'; end if;
 select price_cents into v_price from private.module_catalog where module_key=p_module_key and is_active;
 if v_price is null then raise exception 'MODULE_NOT_AVAILABLE'; end if;
 if public.puede_usar_modulo(p_module_key) then raise exception 'MODULE_ALREADY_UNLOCKED'; end if;
 select id into v_id from private.module_purchase_requests where user_id=v_user and module_key=p_module_key and status='pending' limit 1;
 if v_id is not null then return v_id; end if;
 insert into private.module_purchase_requests(user_id,module_key,amount_cents,payment_method,payment_reference)
 values(v_user,p_module_key,v_price,p_payment_method,nullif(trim(p_payment_reference),''))
 returning id into v_id;
 return v_id;
end;
$$;
revoke all on function public.crear_solicitud_compra_modulo(text,text,text) from public,anon;
grant execute on function public.crear_solicitud_compra_modulo(text,text,text) to authenticated;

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

create or replace function public.listar_modulos_compra()
returns table(module_key text,module_name text,description text,price_cents integer,currency text,access_term text)
language sql stable security definer set search_path=pg_catalog,public,private
as $$
 select m.module_key,m.module_name,m.description,m.price_cents,m.currency,m.access_term
 from private.module_catalog m where m.is_active order by m.module_name;
$$;
revoke all on function public.listar_modulos_compra() from public;
grant execute on function public.listar_modulos_compra() to anon,authenticated;

create or replace function public.mis_solicitudes_compra_modulo()
returns table(id uuid,module_key text,amount_cents integer,status text,created_at timestamptz,paid_at timestamptz)
language sql stable security definer set search_path=pg_catalog,public,private,auth
as $$
 select p.id,p.module_key,p.amount_cents,p.status,p.created_at,p.paid_at
 from private.module_purchase_requests p where p.user_id=auth.uid() order by p.created_at desc;
$$;
revoke all on function public.mis_solicitudes_compra_modulo() from public,anon;
grant execute on function public.mis_solicitudes_compra_modulo() to authenticated;
