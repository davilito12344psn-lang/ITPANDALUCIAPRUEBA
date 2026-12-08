create table if not exists private.propietarios (
  user_id uuid primary key references auth.users(id) on delete cascade,
  creado_en timestamptz not null default now()
);
revoke all on private.propietarios from public, anon, authenticated;
create or replace function private.es_propietario()
returns boolean language sql stable security definer
set search_path = pg_catalog, private, auth
as $$ select exists(select 1 from private.propietarios o where o.user_id=auth.uid()); $$;
revoke all on function private.es_propietario() from public, anon, authenticated;
create or replace function private.es_administrador()
returns boolean language sql stable security definer
set search_path = pg_catalog, public, private, auth
as $ select coalesce(auth.jwt()->>'aal','aal1')='aal2' and (private.es_propietario() or exists(select 1 from public.perfiles p where p.id=auth.uid() and p.es_admin=true)); $;
revoke all on function private.es_administrador() from public, anon, authenticated;
alter table public.perfiles add column if not exists rango text generated always as (
 case when es_admin then 'administrador' when nivel='premium' then 'premium' when nivel='cliente' then 'cliente' else 'registrado' end
) stored;
create or replace function public.mi_rango()
returns text language sql stable security definer
set search_path = pg_catalog, public, private, auth
as $$ select case when private.es_propietario() then 'propietario' else coalesce((select p.rango from public.perfiles p where p.id=auth.uid()),'visitante') end; $$;
revoke all on function public.mi_rango() from public, anon, authenticated;
grant execute on function public.mi_rango() to authenticated;
create or replace function public.rangos_de_mensajes(p_user_ids uuid[])
returns table(user_id uuid,rango text) language sql stable security definer
set search_path = pg_catalog, public, private, auth
as $$
 select p.id,case when exists(select 1 from private.propietarios o where o.user_id=p.id) then 'propietario' else p.rango end
 from public.perfiles p where auth.uid() is not null and p.id=any(coalesce(p_user_ids,array[]::uuid[]))
 and (private.es_administrador() or exists(select 1 from public.mensajes_cliente m where (m.sender_id=auth.uid() and m.recipient_id=p.id) or (m.recipient_id=auth.uid() and m.sender_id=p.id)));
$$;
revoke all on function public.rangos_de_mensajes(uuid[]) from public, anon, authenticated;
grant execute on function public.rangos_de_mensajes(uuid[]) to authenticated;
create or replace function public.asignar_rango_miembro(p_user_id uuid,p_rango text)
returns boolean language plpgsql security definer
set search_path = pg_catalog, public, private, auth
as $$
begin
 if not private.es_propietario() then raise exception 'Solo el propietario puede asignar rangos y administradores'; end if;
 if coalesce(auth.jwt()->>'aal','aal1') <> 'aal2' then raise exception 'Se requiere autenticación multifactor (MFA) para administrar rangos'; end if;
 if p_user_id=auth.uid() then raise exception 'El propietario no puede cambiar su propio rango desde este panel'; end if;
 if p_rango not in ('registrado','cliente','premium','administrador') then raise exception 'Rango no permitido'; end if;
 if not exists(select 1 from public.perfiles where id=p_user_id) then raise exception 'Usuario no encontrado'; end if;
 update public.perfiles set es_admin=(p_rango='administrador'),nivel=case when p_rango='premium' then 'premium' when p_rango='cliente' then 'cliente' else 'registrado' end where id=p_user_id;
 return true;
end;
$$;
revoke all on function public.asignar_rango_miembro(uuid,text) from public, anon, authenticated;
grant execute on function public.asignar_rango_miembro(uuid,text) to authenticated;

grant execute on function private.es_administrador() to authenticated;
