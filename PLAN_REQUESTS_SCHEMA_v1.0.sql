-- ITPRF Andalucía · Solicitudes de planes · esquema v1.0
-- La tabla solo es accesible desde funciones de servidor con service_role.
create table if not exists public.plan_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  username text check (username is null or char_length(username) between 2 and 40),
  email text not null check (char_length(email) between 6 and 254),
  phone text not null check (char_length(phone) between 6 and 30),
  plan text not null check (plan in ('particular','premium','autonomo','profesional','gestoria')),
  billing_period text not null check (billing_period in ('monthly','yearly')),
  amount_eur numeric(8,2) not null check (amount_eur > 0),
  message text not null default '' check (char_length(message) <= 2000),
  status text not null default 'pendiente' check (status in ('pendiente','aprobada','rechazada')),
  privacy_accepted boolean not null default false check (privacy_accepted = true),
  privacy_version text not null default '2026-12-10',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  review_note text check (review_note is null or char_length(review_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists plan_requests_created_at_idx on public.plan_requests(created_at desc);
create index if not exists plan_requests_email_created_idx on public.plan_requests(lower(email), created_at desc);
alter table public.plan_requests enable row level security;
revoke all on table public.plan_requests from anon, authenticated;
grant all on table public.plan_requests to service_role;
drop policy if exists plan_requests_deny_client_access on public.plan_requests;
create policy plan_requests_deny_client_access on public.plan_requests for all to anon, authenticated using (false) with check (false);
