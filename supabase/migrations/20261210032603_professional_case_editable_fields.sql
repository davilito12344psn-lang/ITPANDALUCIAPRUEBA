-- Allow authorized case managers to edit the case title and area.
grant update(titulo,area) on public.expedientes to authenticated;
