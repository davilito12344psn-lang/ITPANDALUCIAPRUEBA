-- STAGING ONLY: minimal entitlement RPC required to exercise the modular ISD edge function.
-- Do not copy this file into supabase/migrations or apply it to production.
-- Production uses the complete module purchase and plan entitlement implementation.
create or replace function public.puede_usar_modulo(p_module_key text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, auth
as $$
  select
    auth.uid() is not null
    and p_module_key = 'isd_650_651'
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
