-- Shared, server-only quotas for the public ITPRF site assistant.
-- Raw IP addresses are never stored; the Edge Function submits an HMAC-SHA256 digest.
create schema if not exists private;

create table if not exists private.itprf_assistant_rate_limits (
  bucket_key text not null,
  bucket_kind text not null check (bucket_kind in ('ip_minute', 'global_minute', 'global_day')),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  expires_at timestamptz not null,
  primary key (bucket_key, bucket_kind)
);
create index if not exists itprf_assistant_rate_limits_expires_idx
  on private.itprf_assistant_rate_limits (expires_at);
alter table private.itprf_assistant_rate_limits enable row level security;
revoke all on private.itprf_assistant_rate_limits from public, anon, authenticated;
grant all on private.itprf_assistant_rate_limits to postgres, service_role;

create or replace function public.consume_itprf_assistant_quota(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_minute timestamptz := pg_catalog.date_trunc('minute', v_now);
  v_day timestamptz := (pg_catalog.date_trunc('day', v_now at time zone 'UTC') at time zone 'UTC');
  v_ip_count integer;
  v_global_minute_count integer;
  v_global_day_count integer;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then return false; end if;

  insert into private.itprf_assistant_rate_limits
    (bucket_key, bucket_kind, window_started_at, request_count, expires_at)
  values (p_ip_hash, 'ip_minute', v_minute, 1, v_now + interval '2 days')
  on conflict (bucket_key, bucket_kind) do update
    set window_started_at = excluded.window_started_at,
        request_count = case
          when private.itprf_assistant_rate_limits.window_started_at < excluded.window_started_at then 1
          else private.itprf_assistant_rate_limits.request_count + 1
        end,
        expires_at = excluded.expires_at
  returning request_count into v_ip_count;

  -- A client already over its per-IP ceiling must not consume shared quotas.
  -- This prevents one source from exhausting the global minute/day allowance.
  if v_ip_count > 8 then
    delete from private.itprf_assistant_rate_limits
     where bucket_kind = 'ip_minute' and expires_at < v_now;
    return false;
  end if;

  insert into private.itprf_assistant_rate_limits
    (bucket_key, bucket_kind, window_started_at, request_count, expires_at)
  values ('global', 'global_minute', v_minute, 1, v_now + interval '2 days')
  on conflict (bucket_key, bucket_kind) do update
    set window_started_at = excluded.window_started_at,
        request_count = case
          when private.itprf_assistant_rate_limits.window_started_at < excluded.window_started_at then 1
          else private.itprf_assistant_rate_limits.request_count + 1
        end,
        expires_at = excluded.expires_at
  returning request_count into v_global_minute_count;

  -- Requests rejected by the global minute ceiling must not burn the daily quota.
  if v_global_minute_count > 40 then
    delete from private.itprf_assistant_rate_limits
     where bucket_kind = 'ip_minute' and expires_at < v_now;
    return false;
  end if;

  insert into private.itprf_assistant_rate_limits
    (bucket_key, bucket_kind, window_started_at, request_count, expires_at)
  values ('global', 'global_day', v_day, 1, v_now + interval '2 days')
  on conflict (bucket_key, bucket_kind) do update
    set window_started_at = excluded.window_started_at,
        request_count = case
          when private.itprf_assistant_rate_limits.window_started_at < excluded.window_started_at then 1
          else private.itprf_assistant_rate_limits.request_count + 1
        end,
        expires_at = excluded.expires_at
  returning request_count into v_global_day_count;

  delete from private.itprf_assistant_rate_limits
   where bucket_kind = 'ip_minute' and expires_at < v_now;

  -- Initial protective ceilings; adjust only after observing legitimate traffic and costs.
  return v_global_day_count <= 500;
end;
$function$;

revoke all on function public.consume_itprf_assistant_quota(text) from public, anon, authenticated;
grant execute on function public.consume_itprf_assistant_quota(text) to service_role;
