create or replace function public.revoke_client_execute_on_public_functions()
returns event_trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  cmd record;
begin
  for cmd in
    select *
    from pg_event_trigger_ddl_commands()
    where command_tag in ('CREATE FUNCTION', 'CREATE PROCEDURE')
      and schema_name = 'public'
      and object_type in ('function', 'procedure')
  loop
    if cmd.object_type = 'function' then
      execute format('revoke all on function %s from public, anon, authenticated', cmd.object_identity);
    elsif cmd.object_type = 'procedure' then
      execute format('revoke all on procedure %s from public, anon, authenticated', cmd.object_identity);
    end if;
  end loop;
end;
$function$;

revoke all on function public.revoke_client_execute_on_public_functions() from public, anon, authenticated;

create event trigger revoke_client_execute_public_functions
on ddl_command_end
when tag in ('CREATE FUNCTION', 'CREATE PROCEDURE')
execute function public.revoke_client_execute_on_public_functions();
