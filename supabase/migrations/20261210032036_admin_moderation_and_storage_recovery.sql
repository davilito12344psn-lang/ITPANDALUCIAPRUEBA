-- Account moderation, server-side audit, and a global RLS suspension gate.
-- Applied to the Supabase project on 2026-12-10; retained here for reproducible deployments.

create table if not exists public.admin_user_suspensions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  suspension_type text not null check (suspension_type in ('temporary','permanent')),
  reason text not null check (char_length(reason) between 5 and 1000),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now(),
  lifted_at timestamptz,
  lifted_by uuid,
  lifted_reason text,
  constraint admin_user_suspensions_dates_check check (
    (suspension_type = 'temporary' and ends_at is not null and ends_at > starts_at)
    or (suspension_type = 'permanent' and ends_at is null)
  )
);
create unique index if not exists admin_user_suspensions_one_open_per_user
  on public.admin_user_suspensions(user_id) where lifted_at is null;
create index if not exists admin_user_suspensions_user_history
  on public.admin_user_suspensions(user_id, created_at desc);

create table if not exists public.admin_moderation_audit (
  id bigint generated always as identity primary key,
  actor_user_id uuid,
  target_user_id uuid,
  event_type text not null check (event_type in (
    'user_suspended_temporary','user_suspended_permanent','user_suspension_lifted',
    'storage_versioning_enabled','storage_file_restored','storage_delete_marker_removed'
  )),
  reason text,
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);
create index if not exists admin_moderation_audit_created_at
  on public.admin_moderation_audit(created_at desc);
create index if not exists admin_moderation_audit_target
  on public.admin_moderation_audit(target_user_id, created_at desc);

alter table public.admin_user_suspensions enable row level security;
alter table public.admin_moderation_audit enable row level security;
revoke all on public.admin_user_suspensions from public, anon, authenticated;
revoke all on public.admin_moderation_audit from public, anon, authenticated;
grant select, insert, update, delete on public.admin_user_suspensions to service_role;
grant select, insert on public.admin_moderation_audit to service_role;
grant usage, select on sequence public.admin_moderation_audit_id_seq to service_role;

create or replace function private.mi_cuenta_suspendida()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, auth
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.admin_user_suspensions s
    where s.user_id = auth.uid()
      and s.lifted_at is null
      and s.starts_at <= now()
      and (s.suspension_type = 'permanent' or s.ends_at > now())
  );
$$;
revoke all on function private.mi_cuenta_suspendida() from public, anon;
grant execute on function private.mi_cuenta_suspendida() to authenticated;

-- Restrictive policies are ANDed with existing permissive policies. They do
-- not grant any access; they add a server-enforced block for suspended users.
do $$
declare r record;
begin
  for r in
    select n.nspname as schema_name, c.relname as table_name
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where c.relkind = 'r'
      and c.relrowsecurity = true
      and (n.nspname = 'public' or (n.nspname = 'storage' and c.relname = 'objects'))
  loop
    execute format('drop policy if exists account_suspension_gate on %I.%I', r.schema_name, r.table_name);
    execute format(
      'create policy account_suspension_gate on %I.%I as restrictive for all to authenticated using (not private.mi_cuenta_suspendida()) with check (not private.mi_cuenta_suspendida())',
      r.schema_name, r.table_name
    );
  end loop;
end
$$;

comment on table public.admin_user_suspensions is
  'Server-managed user suspensions. Client roles have no direct privileges; service role only.';
comment on table public.admin_moderation_audit is
  'Append-only moderation and file-recovery audit. Client roles have no direct privileges.';
