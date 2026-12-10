-- Consolidate administrator and professional notification permissions into one policy.
drop policy if exists notificaciones_admin_insertar on public.notificaciones_cliente;
drop policy if exists notificaciones_profesional_insertar on public.notificaciones_cliente;
create policy notificaciones_staff_insertar
on public.notificaciones_cliente for insert to authenticated
with check (
 creado_por=(select auth.uid())
 and (
  (select private.es_administrador())
  or exists (
   select 1 from public.expedientes e
   where e.id=notificaciones_cliente.expediente_id
    and e.cliente_id=notificaciones_cliente.usuario_id
    and (select private.puede_gestionar_expediente(e.id))
  )
 )
);
