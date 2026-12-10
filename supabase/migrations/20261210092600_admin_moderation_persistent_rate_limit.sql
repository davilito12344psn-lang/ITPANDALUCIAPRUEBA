create table if not exists engine_control.admin_moderation_rate_limits (
  actor_hash text primary key check (actor_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now()
);
alter table engine_control.admin_moderation_rate_limits enable row level security;
revoke all on table engine_control.admin_moderation_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table engine_control.admin_moderation_rate_limits to service_role;

create or replace function public.consume_admin_moderation_rate_limit(p_actor_hash text,p_limit integer default 60,p_window_seconds integer default 300)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_count integer; v_now timestamptz:=now();
begin
 if p_actor_hash !~ '^[0-9a-f]{64}$' or p_limit<1 or p_limit>100 or p_window_seconds<60 or p_window_seconds>900 then
  raise exception 'Invalid admin rate limit parameters' using errcode='22023';
 end if;
 insert into engine_control.admin_moderation_rate_limits as current_bucket(actor_hash,window_started_at,request_count,updated_at)
 values(p_actor_hash,v_now,1,v_now)
 on conflict(actor_hash) do update
 set window_started_at=case when current_bucket.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then v_now else current_bucket.window_started_at end,
     request_count=case when current_bucket.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then 1 else current_bucket.request_count+1 end,
     updated_at=v_now
 returning request_count into v_count;
 if mod(v_count,64)=0 then delete from engine_control.admin_moderation_rate_limits where updated_at<v_now-interval '1 day'; end if;
 return v_count<=p_limit;
end;
$$;
revoke all on function public.consume_admin_moderation_rate_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_admin_moderation_rate_limit(text,integer,integer) to service_role;
