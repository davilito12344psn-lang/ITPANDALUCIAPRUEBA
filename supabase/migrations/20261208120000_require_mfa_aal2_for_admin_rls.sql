create or replace function private.es_administrador()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select
    coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
    and exists (
      select 1
      from public.perfiles
      where id = (select auth.uid())
        and es_admin = true
    );
$function$;
