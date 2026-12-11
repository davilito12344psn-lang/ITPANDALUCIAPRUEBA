create or replace function private.proteger_titular_expediente()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public, private, auth
as $$
begin
  if not private.es_administrador()
     and (
       new.cliente_id is distinct from old.cliente_id
       or new.creado_por is distinct from old.creado_por
     )
  then
    raise exception 'No está permitido cambiar el titular ni el creador del expediente'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function private.proteger_titular_expediente() from public, anon, authenticated;

drop trigger if exists proteger_titular_expediente on public.expedientes;
create trigger proteger_titular_expediente
before update on public.expedientes
for each row execute function private.proteger_titular_expediente();
