create schema if not exists private;
revoke all on schema private from public,anon,authenticated;
create table if not exists private.site_visitor_rate_limits(
 bucket_key text not null,
 bucket_kind text not null check(bucket_kind in ('ip_minute','global_minute','global_day')),
 window_started_at timestamptz not null,
 request_count integer not null check(request_count>0),
 expires_at timestamptz not null,
 primary key(bucket_key,bucket_kind)
);
create index if not exists site_visitor_rate_limits_expires_idx on private.site_visitor_rate_limits(expires_at);
alter table private.site_visitor_rate_limits enable row level security;
revoke all on table private.site_visitor_rate_limits from public,anon,authenticated,service_role;
create or replace function public.consume_site_visitor_quota(p_ip_hash text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_now timestamptz:=pg_catalog.clock_timestamp();
 v_minute timestamptz:=pg_catalog.date_trunc('minute',v_now);
 v_day timestamptz:=(pg_catalog.date_trunc('day',v_now at time zone 'UTC') at time zone 'UTC');
 v_ip integer; v_global_minute integer; v_global_day integer;
begin
 if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then return false; end if;
 insert into private.site_visitor_rate_limits(bucket_key,bucket_kind,window_started_at,request_count,expires_at)
 values(p_ip_hash,'ip_minute',v_minute,1,v_now+interval '2 days')
 on conflict(bucket_key,bucket_kind) do update
 set window_started_at=excluded.window_started_at,
     request_count=case when private.site_visitor_rate_limits.window_started_at<excluded.window_started_at then 1 else private.site_visitor_rate_limits.request_count+1 end,
     expires_at=excluded.expires_at returning request_count into v_ip;
 insert into private.site_visitor_rate_limits(bucket_key,bucket_kind,window_started_at,request_count,expires_at)
 values('global','global_minute',v_minute,1,v_now+interval '2 days')
 on conflict(bucket_key,bucket_kind) do update
 set window_started_at=excluded.window_started_at,
     request_count=case when private.site_visitor_rate_limits.window_started_at<excluded.window_started_at then 1 else private.site_visitor_rate_limits.request_count+1 end,
     expires_at=excluded.expires_at returning request_count into v_global_minute;
 insert into private.site_visitor_rate_limits(bucket_key,bucket_kind,window_started_at,request_count,expires_at)
 values('global','global_day',v_day,1,v_now+interval '2 days')
 on conflict(bucket_key,bucket_kind) do update
 set window_started_at=excluded.window_started_at,
     request_count=case when private.site_visitor_rate_limits.window_started_at<excluded.window_started_at then 1 else private.site_visitor_rate_limits.request_count+1 end,
     expires_at=excluded.expires_at returning request_count into v_global_day;
 delete from private.site_visitor_rate_limits where bucket_kind='ip_minute' and expires_at<v_now;
 return v_ip<=60 and v_global_minute<=1000 and v_global_day<=20000;
end;
$$;
revoke all on function public.consume_site_visitor_quota(text) from public,anon,authenticated;
grant execute on function public.consume_site_visitor_quota(text) to service_role;
