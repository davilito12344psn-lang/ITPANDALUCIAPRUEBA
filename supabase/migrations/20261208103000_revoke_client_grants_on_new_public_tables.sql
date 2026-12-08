create or replace function public.rls_auto_enable()
returns event_trigger
language plpgsql
security definer
set search_path to 'pg_catalog'
as $function$
declare
  cmd record;
  seq record;
  tbl name;
begin
  for cmd in
    select *
    from pg_event_trigger_ddl_commands()
    where command_tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      and object_type in ('table', 'partitioned table')
  loop
    if cmd.schema_name = 'public' then
      begin
        select c.relname into tbl
        from pg_catalog.pg_class c
        where c.oid = cmd.objid;

        execute format('alter table if exists %I.%I enable row level security', cmd.schema_name, tbl);
        execute format('revoke all on table %I.%I from anon, authenticated', cmd.schema_name, tbl);

        for seq in
          select c.relname
          from pg_catalog.pg_class c
          join pg_catalog.pg_depend d on d.objid = c.oid
          where c.relkind = 'S'
            and d.refobjid = cmd.objid
            and d.deptype in ('a', 'i')
        loop
          execute format('revoke all on sequence %I.%I from anon, authenticated', cmd.schema_name, seq.relname);
        end loop;

        raise log 'rls_auto_enable: RLS enabled and client grants revoked on %.%', cmd.schema_name, tbl;
      exception
        when others then
          raise exception 'rls_auto_enable failed for %.%: %', cmd.schema_name, coalesce(tbl::text, cmd.object_identity), sqlerrm;
      end;
    end if;
  end loop;
end;
$function$;
