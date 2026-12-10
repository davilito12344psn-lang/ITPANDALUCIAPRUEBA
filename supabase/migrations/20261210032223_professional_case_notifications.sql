-- Allow professionals managing a case to notify its client.
create policy notificaciones_profesional_insertar
on public.notificaciones_cliente for insert to authenticated
with check (
 creado_por=(select auth.uid())
 and exists (
  select 1 from public.expedientes e
  where e.id=notificaciones_cliente.expediente_id
   and e.cliente_id=notificaciones_cliente.usuario_id
   and (select private.puede_gestionar_expediente(e.id))
 )
);
