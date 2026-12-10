-- Professional case ownership, private participant messaging and scoped RLS.
alter table public.expedientes add column if not exists profesional_id uuid references auth.users(id) on delete set null;
create index if not exists expedientes_profesional_actualizacion_idx on public.expedientes(profesional_id,fecha_actualizacion desc);
create index if not exists expedientes_creado_por_idx on public.expedientes(creado_por);
create table if not exists public.expediente_mensajes (
 id uuid primary key default gen_random_uuid(),
 expediente_id uuid not null references public.expedientes(id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete restrict,
 cuerpo text not null check(char_length(btrim(cuerpo)) between 1 and 5000),
 creado_en timestamptz not null default now(), leido_en timestamptz
);
create index if not exists expediente_mensajes_case_created_idx on public.expediente_mensajes(expediente_id,creado_en asc);
create index if not exists expediente_mensajes_sender_idx on public.expediente_mensajes(sender_id,creado_en desc);
create or replace function private.es_profesional()
returns boolean language sql stable security definer set search_path=pg_catalog,public,auth
as $$ select auth.uid() is not null and exists(select 1 from public.perfiles p where p.id=auth.uid() and p.rango='profesional'); $$;
create or replace function private.puede_ver_expediente(p_expediente_id uuid)
returns boolean language sql stable security definer set search_path=pg_catalog,public,auth,private
as $$
 select auth.uid() is not null and (
  private.es_administrador()
  or exists (
   select 1 from public.expedientes e
   where e.id=p_expediente_id
    and (
     e.cliente_id=auth.uid()
     or (private.es_profesional() and e.profesional_id=auth.uid())
     or (private.es_profesional() and e.creado_por=auth.uid())
    )
  )
 );
$$;
create or replace function private.puede_gestionar_expediente(p_expediente_id uuid)
returns boolean language sql stable security definer set search_path=pg_catalog,public,auth,private
as $$
 select auth.uid() is not null and (
  private.es_administrador()
  or (private.es_profesional() and exists (
   select 1 from public.expedientes e
   where e.id=p_expediente_id and (e.profesional_id=auth.uid() or e.creado_por=auth.uid())
  ))
 );
$$;
revoke all on function private.es_profesional() from public,anon;
revoke all on function private.puede_ver_expediente(uuid) from public,anon;
revoke all on function private.puede_gestionar_expediente(uuid) from public,anon;
grant execute on function private.es_profesional() to authenticated;
grant execute on function private.puede_ver_expediente(uuid) to authenticated;
grant execute on function private.puede_gestionar_expediente(uuid) to authenticated;
alter table public.expedientes enable row level security;
drop policy if exists expedientes_cliente_o_admin_ver on public.expedientes;
drop policy if exists expedientes_admin_insertar on public.expedientes;
drop policy if exists expedientes_admin_actualizar on public.expedientes;
drop policy if exists expedientes_admin_borrar on public.expedientes;
create policy expedientes_cliente_profesional_admin_ver on public.expedientes for select to authenticated
using (cliente_id=(select auth.uid()) or (select private.es_administrador()) or ((select private.es_profesional()) and (profesional_id=(select auth.uid()) or creado_por=(select auth.uid()))));
create policy expedientes_staff_insertar on public.expedientes for insert to authenticated
with check (creado_por=(select auth.uid()) and ((select private.es_administrador()) or ((select private.es_profesional()) and profesional_id=(select auth.uid()))));
create policy expedientes_staff_actualizar on public.expedientes for update to authenticated
using ((select private.puede_gestionar_expediente(id)))
with check ((select private.es_administrador()) or ((select private.es_profesional()) and (profesional_id=(select auth.uid()) or creado_por=(select auth.uid()))));
create policy expedientes_admin_borrar on public.expedientes for delete to authenticated using ((select private.es_administrador()));
grant select(profesional_id),insert(profesional_id),update(profesional_id) on public.expedientes to authenticated;
drop policy if exists movimientos_admin_actualizar on public.expediente_movimientos;
drop policy if exists movimientos_admin_borrar on public.expediente_movimientos;
drop policy if exists movimientos_admin_insertar on public.expediente_movimientos;
drop policy if exists movimientos_cliente_o_admin_ver on public.expediente_movimientos;
create policy movimientos_cliente_staff_ver on public.expediente_movimientos for select to authenticated
using ((visible_cliente and exists(select 1 from public.expedientes e where e.id=expediente_movimientos.expediente_id and e.cliente_id=(select auth.uid()))) or (select private.puede_ver_expediente(expediente_id)));
create policy movimientos_staff_insertar on public.expediente_movimientos for insert to authenticated
with check (creado_por=(select auth.uid()) and (select private.puede_gestionar_expediente(expediente_id)));
create policy movimientos_admin_actualizar on public.expediente_movimientos for update to authenticated using ((select private.es_administrador())) with check ((select private.es_administrador()));
create policy movimientos_admin_borrar on public.expediente_movimientos for delete to authenticated using ((select private.es_administrador()));
alter table public.expediente_mensajes enable row level security;
revoke all on public.expediente_mensajes from public,anon;
grant select,insert on public.expediente_mensajes to authenticated;
grant select,insert,update,delete on public.expediente_mensajes to service_role;
create policy expediente_mensajes_participantes_ver on public.expediente_mensajes for select to authenticated using ((select private.puede_ver_expediente(expediente_id)));
create policy expediente_mensajes_participantes_enviar on public.expediente_mensajes for insert to authenticated
with check (sender_id=(select auth.uid()) and (select private.puede_ver_expediente(expediente_id)) and (exists(select 1 from public.expedientes e where e.id=expediente_id and e.cliente_id=(select auth.uid())) or (select private.puede_gestionar_expediente(expediente_id))));
create policy notificaciones_profesional_insertar on public.notificaciones_cliente for insert to authenticated
with check (
 creado_por=(select auth.uid())
 and exists (
  select 1 from public.expedientes e
  where e.id=notificaciones_cliente.expediente_id
   and e.cliente_id=notificaciones_cliente.usuario_id
   and (select private.puede_gestionar_expediente(e.id))
 )
);
comment on column public.expedientes.profesional_id is 'Profesional responsable asignado. Acceso limitado por RLS.';
comment on table public.expediente_mensajes is 'Conversación privada de cada expediente entre cliente y profesional responsable; CREADOR/ADMINISTRADOR pueden supervisar.';
