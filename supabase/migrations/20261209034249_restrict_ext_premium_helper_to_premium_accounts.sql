begin;
create or replace function private.ext_is_premium()
returns boolean language sql stable security definer
set search_path = pg_catalog, public, auth
as $$
  select auth.uid() is not null and exists (
    select 1 from public.perfiles p
    where p.id = auth.uid() and p.nivel = 'premium'
  );
$$;
revoke all on function private.ext_is_premium() from public, anon, authenticated;
grant execute on function private.ext_is_premium() to authenticated;
commit;
