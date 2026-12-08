create table if not exists public.owner_registry (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.owner_registry enable row level security;
revoke all on public.owner_registry from public,anon,authenticated;
grant select on public.owner_registry to service_role;
insert into public.owner_registry(user_id)
select user_id from private.propietarios
on conflict(user_id) do nothing;
drop function if exists public.asignar_rango_miembro(uuid,text);
drop policy if exists owner_registry_service_role_select on public.owner_registry;
create policy owner_registry_service_role_select on public.owner_registry for select to service_role using (true);
