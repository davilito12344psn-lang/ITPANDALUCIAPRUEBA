-- STAGING ONLY: permit Premium/admin test sessions for all Premium module keys.
-- Do not copy this file into supabase/migrations or apply it to production.
-- Production keeps the complete plan entitlement and verified one-time-purchase logic.
create or replace function public.puede_usar_modulo(p_module_key text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, auth
as $$
  select
    auth.uid() is not null
    and p_module_key = any (array[
      'isd_650_651', 'modelo100', 'modelo130', 'modelo202', 'modelo303',
      'modulos131', 'modelo200', 'modelo111', 'modelo115', 'modelo180',
      'modelo190', 'modelo390', 'modelo347', 'modelo720', 'modelo349'
    ]::text[])
    and exists (
      select 1
      from public.perfiles p
      where p.id = auth.uid()
        and (
          (p.es_admin is true and coalesce(auth.jwt()->>'aal', 'aal1') = 'aal2')
          or (coalesce(p.es_admin, false) is false and p.nivel = 'premium')
        )
    );
$$;
revoke all on function public.puede_usar_modulo(text) from public, anon;
grant execute on function public.puede_usar_modulo(text) to authenticated, service_role;
