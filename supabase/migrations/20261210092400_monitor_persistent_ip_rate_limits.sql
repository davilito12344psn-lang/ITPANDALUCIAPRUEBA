create table if not exists engine_control.monitor_rate_limits (
  monitor_key text not null check (monitor_key in ('boe-modelo303-monitor','legal-normative-monitor','official-tax-pages-monitor')),
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (monitor_key, ip_hash)
);
alter table engine_control.monitor_rate_limits enable row level security;
revoke all on table engine_control.monitor_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table engine_control.monitor_rate_limits to service_role;

create or replace function public.consume_monitor_rate_limit(
  p_monitor_key text,
  p_ip_hash text,
  p_limit integer default 30,
  p_window_seconds integer default 300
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
  if p_monitor_key not in ('boe-modelo303-monitor','legal-normative-monitor','official-tax-pages-monitor')
     or p_ip_hash !~ '^[0-9a-f]{64}$' or p_limit < 1 or p_limit > 60
     or p_window_seconds < 60 or p_window_seconds > 1800 then
    raise exception 'Invalid monitor rate limit parameters' using errcode = '22023';
  end if;

  insert into engine_control.monitor_rate_limits as current_bucket
    (monitor_key, ip_hash, window_started_at, request_count, updated_at)
  values (p_monitor_key, p_ip_hash, v_now, 1, v_now)
  on conflict (monitor_key, ip_hash) do update
    set window_started_at = case
          when current_bucket.window_started_at <= v_now - make_interval(secs => p_window_seconds)
          then v_now else current_bucket.window_started_at end,
        request_count = case
          when current_bucket.window_started_at <= v_now - make_interval(secs => p_window_seconds)
          then 1 else current_bucket.request_count + 1 end,
        updated_at = v_now
  returning request_count into v_count;

  if mod(v_count, 64) = 0 then
    delete from engine_control.monitor_rate_limits
    where updated_at < v_now - interval '7 days';
  end if;
  return v_count <= p_limit;
end;
$$;
revoke all on function public.consume_monitor_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_monitor_rate_limit(text, text, integer, integer) to service_role;

-- STAGING ONLY: never copy this deny-all stub to production.
create or replace function public.verify_boe_modelo303_monitor_token(p_token text)
returns boolean
language sql
security definer
set search_path = ''
as $function$
  select false;
$function$;
revoke all on function public.verify_boe_modelo303_monitor_token(text) from public, anon, authenticated;
grant execute on function public.verify_boe_modelo303_monitor_token(text) to service_role;
