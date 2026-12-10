-- Keep professionals assigned to their own cases when changing a record.
drop policy if exists expedientes_staff_actualizar on public.expedientes;
create policy expedientes_staff_actualizar
on public.expedientes for update to authenticated
using ((select private.puede_gestionar_expediente(id)))
with check (
 (select private.es_administrador())
 or ((select private.es_profesional()) and profesional_id=(select auth.uid()))
);
grant update(titulo,area) on public.expedientes to authenticated;
