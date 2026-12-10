create table if not exists engine_control.site_assistant_rate_limits (
  ip_hash text primary key check (ip_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now()
);
alter table engine_control.site_assistant_rate_limits enable row level security;
revoke all on table engine_control.site_assistant_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table engine_control.site_assistant_rate_limits to service_role;

create or replace function public.consume_site_assistant_rate_limit(
  p_ip_hash text,
  p_limit integer default 8,
  p_window_seconds integer default 60
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
  v_now timestamptz := now();
begin
  if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'service_role required' using errcode = '42501';
  end if;
  if p_ip_hash !~ '^[0-9a-f]{64}$' or p_limit < 1 or p_limit > 20 or p_window_seconds < 30 or p_window_seconds > 600 then
    raise exception 'Invalid rate limit parameters' using errcode = '22023';
  end if;

  insert into engine_control.site_assistant_rate_limits as current_bucket
    (ip_hash, window_started_at, request_count, updated_at)
  values (p_ip_hash, v_now, 1, v_now)
  on conflict (ip_hash) do update
    set window_started_at = case
          when current_bucket.window_started_at <= v_now - make_interval(secs => p_window_seconds)
          then v_now else current_bucket.window_started_at end,
        request_count = case
          when current_bucket.window_started_at <= v_now - make_interval(secs => p_window_seconds)
          then 1 else current_bucket.request_count + 1 end,
        updated_at = v_now
  returning request_count into v_count;

  if mod(v_count, 64) = 0 then
    delete from engine_control.site_assistant_rate_limits
    where updated_at < v_now - interval '1 day';
  end if;
  return v_count <= p_limit;
end;
$$;
revoke all on function public.consume_site_assistant_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_site_assistant_rate_limit(text, integer, integer) to service_role;
