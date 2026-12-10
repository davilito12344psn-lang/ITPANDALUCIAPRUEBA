-- These functions are callable only by service_role through explicit EXECUTE grants.
-- Do not depend on request.jwt.claim.role: Supabase secret API keys may not populate that legacy claim.
create or replace function public.consume_monitor_rate_limit(p_monitor_key text,p_ip_hash text,p_limit integer default 30,p_window_seconds integer default 300)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_count integer; v_now timestamptz:=now();
begin
 if p_monitor_key not in ('boe-modelo303-monitor','legal-normative-monitor','official-tax-pages-monitor')
    or p_ip_hash !~ '^[0-9a-f]{64}$' or p_limit<1 or p_limit>60
    or p_window_seconds<60 or p_window_seconds>1800 then
   raise exception 'Invalid monitor rate limit parameters' using errcode='22023';
 end if;
 insert into engine_control.monitor_rate_limits as current_bucket(monitor_key,ip_hash,window_started_at,request_count,updated_at)
 values(p_monitor_key,p_ip_hash,v_now,1,v_now)
 on conflict(monitor_key,ip_hash) do update
 set window_started_at=case when current_bucket.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then v_now else current_bucket.window_started_at end,
     request_count=case when current_bucket.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then 1 else current_bucket.request_count+1 end,
     updated_at=v_now
 returning request_count into v_count;
 if mod(v_count,64)=0 then delete from engine_control.monitor_rate_limits where updated_at<v_now-interval '7 days'; end if;
 return v_count<=p_limit;
end;
$$;
revoke all on function public.consume_monitor_rate_limit(text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_monitor_rate_limit(text,text,integer,integer) to service_role;

create or replace function public.consume_plan_request_ip_rate_limit(p_ip_hash text,p_limit integer default 5,p_window_seconds integer default 3600)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_count integer; v_now timestamptz:=now();
begin
 if p_ip_hash !~ '^[0-9a-f]{64}$' or p_limit<1 or p_limit>20 or p_window_seconds<60 or p_window_seconds>86400 then
  raise exception 'Invalid rate limit parameters' using errcode='22023';
 end if;
 insert into engine_control.plan_request_rate_limits as current_bucket(ip_hash,window_started_at,request_count,updated_at)
 values(p_ip_hash,v_now,1,v_now)
 on conflict(ip_hash) do update
 set window_started_at=case when current_bucket.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then v_now else current_bucket.window_started_at end,
     request_count=case when current_bucket.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then 1 else current_bucket.request_count+1 end,
     updated_at=v_now
 returning request_count into v_count;
 if mod(v_count,64)=0 then delete from engine_control.plan_request_rate_limits where updated_at<v_now-interval '7 days'; end if;
 return v_count<=p_limit;
end;
$$;
revoke all on function public.consume_plan_request_ip_rate_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_plan_request_ip_rate_limit(text,integer,integer) to service_role;

create or replace function public.consume_site_assistant_rate_limit(p_ip_hash text,p_limit integer default 8,p_window_seconds integer default 60)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_count integer; v_now timestamptz:=now();
begin
 if p_ip_hash !~ '^[0-9a-f]{64}$' or p_limit<1 or p_limit>20 or p_window_seconds<30 or p_window_seconds>600 then
  raise exception 'Invalid rate limit parameters' using errcode='22023';
 end if;
 insert into engine_control.site_assistant_rate_limits as current_bucket(ip_hash,window_started_at,request_count,updated_at)
 values(p_ip_hash,v_now,1,v_now)
 on conflict(ip_hash) do update
 set window_started_at=case when current_bucket.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then v_now else current_bucket.window_started_at end,
     request_count=case when current_bucket.window_started_at<=v_now-make_interval(secs=>p_window_seconds) then 1 else current_bucket.request_count+1 end,
     updated_at=v_now
 returning request_count into v_count;
 if mod(v_count,64)=0 then delete from engine_control.site_assistant_rate_limits where updated_at<v_now-interval '1 day'; end if;
 return v_count<=p_limit;
end;
$$;
revoke all on function public.consume_site_assistant_rate_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_site_assistant_rate_limit(text,integer,integer) to service_role;

create or replace function public.engine_registry_list(p_actor uuid)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_result jsonb;
begin
 if not exists(select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then
  raise exception 'Owner authorization required' using errcode='42501';
 end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',r.id,'engine_key',r.engine_key,'display_name',r.display_name,'description',r.description,
  'version',r.version_major::text||'.'||r.version_minor::text||'.'||r.version_patch::text,
  'release_number',r.release_number,'status',r.status,'source_path',r.source_path,
  'source_commit',r.source_commit,'artifact_sha256',r.artifact_sha256,
  'platform_version',r.platform_version,'platform_status',r.platform_status,
  'platform_verify_jwt',r.platform_verify_jwt,'platform_updated_at',r.platform_updated_at,
  'staging_platform_version',r.staging_platform_version,'staging_platform_status',r.staging_platform_status,
  'staging_platform_verify_jwt',r.staging_platform_verify_jwt,'staging_platform_updated_at',r.staging_platform_updated_at,
  'staging_source_commit',r.staging_source_commit,'staging_artifact_sha256',r.staging_artifact_sha256,
  'last_tested_at',r.last_tested_at,'created_at',r.created_at,'updated_at',r.updated_at
 ) order by r.engine_key),'[]'::jsonb) into v_result from engine_control.registry r;
 return v_result;
end;
$$;
revoke all on function public.engine_registry_list(uuid) from public,anon,authenticated;
grant execute on function public.engine_registry_list(uuid) to service_role;

create or replace function public.engine_registry_history(p_actor uuid,p_limit integer default 100)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_result jsonb;
begin
 if not exists(select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then
  raise exception 'Owner authorization required' using errcode='42501';
 end if;
 select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc),'[]'::jsonb) into v_result
 from (
  select id,engine_key,event_type,previous_version,new_version,release_number,summary,
   source_commit,artifact_sha256,actor_id,occurred_at,previous_hash,event_hash
  from engine_control.release_history order by id desc limit greatest(1,least(coalesce(p_limit,100),200))
 ) x;
 return v_result;
end;
$$;
revoke all on function public.engine_registry_history(uuid,integer) from public,anon,authenticated;
grant execute on function public.engine_registry_history(uuid,integer) to service_role;

create or replace function public.engine_registry_rate_limit(p_actor uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_count integer;
begin
 if not exists(select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then
  raise exception 'Owner authorization required' using errcode='42501';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('engine_registry_rate:'||p_actor::text));
 delete from engine_control.request_events where actor_id=p_actor and occurred_at<pg_catalog.now()-interval '1 day';
 insert into engine_control.request_events(actor_id) values(p_actor);
 select count(*) into v_count from engine_control.request_events where actor_id=p_actor and occurred_at>=pg_catalog.now()-interval '5 minutes';
 return v_count<=30;
end;
$$;
revoke all on function public.engine_registry_rate_limit(uuid) from public,anon,authenticated;
grant execute on function public.engine_registry_rate_limit(uuid) to service_role;

create or replace function public.engine_registry_mutate(p_actor uuid,p_action text,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_row engine_control.registry%rowtype; v_key text; v_bump text; v_status text;
 v_major integer; v_minor integer; v_patch integer; v_commit text; v_hash text;
begin
 if not exists(select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then
  raise exception 'Owner authorization required' using errcode='42501';
 end if;
 if p_payload is null or octet_length(p_payload::text)>8192 then raise exception 'Invalid payload size' using errcode='22023'; end if;
 if p_action='create' then
  v_key:=p_payload->>'engine_key';
  if v_key is null or v_key !~ '^[a-z][a-z0-9-]{2,63}$' then raise exception 'Invalid engine key' using errcode='22023'; end if;
  insert into engine_control.registry(engine_key,display_name,description,status,created_by,updated_by,source_path)
  values(v_key,left(coalesce(p_payload->>'display_name',''),120),left(coalesce(p_payload->>'description',''),2000),'inventory_pending',
    p_actor,p_actor,nullif(left(coalesce(p_payload->>'source_path',''),500),'')) returning * into v_row;
 elsif p_action='bump' then
  v_key:=p_payload->>'engine_key'; v_bump:=p_payload->>'bump';
  v_commit:=p_payload->>'source_commit'; v_hash:=p_payload->>'artifact_sha256';
  if v_commit is null or v_commit !~ '^[0-9a-f]{7,64}$' or v_hash is null or v_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'A new source commit and artifact SHA-256 are required for every release.' using errcode='22023';
  end if;
  select * into v_row from engine_control.registry where engine_key=v_key for update;
  if not found then raise exception 'Engine not found' using errcode='P0002'; end if;
  if v_row.source_commit is not null and v_commit=v_row.source_commit then raise exception 'A release must reference a new source commit.' using errcode='22023'; end if;
  if v_row.artifact_sha256 is not null and v_hash=v_row.artifact_sha256 then raise exception 'A release must contain a new artifact hash.' using errcode='22023'; end if;
  v_major:=v_row.version_major; v_minor:=v_row.version_minor; v_patch:=v_row.version_patch;
  if v_bump='major' then v_major:=v_major+1; v_minor:=0; v_patch:=0;
  elsif v_bump='minor' then v_minor:=v_minor+1; v_patch:=0;
  elsif v_bump='patch' then v_patch:=v_patch+1;
  else raise exception 'Invalid semantic version bump' using errcode='22023'; end if;
  update engine_control.registry set version_major=v_major,version_minor=v_minor,version_patch=v_patch,
    source_commit=v_commit,artifact_sha256=v_hash,updated_by=p_actor where id=v_row.id returning * into v_row;
 elsif p_action='status' then
  v_key:=p_payload->>'engine_key'; v_status:=p_payload->>'status';
  if v_status is null or v_status not in ('inventory_pending','development','testing','maintenance','deprecated','disabled','incident') then
   raise exception 'Stable status requires a verified release workflow.' using errcode='42501';
  end if;
  update engine_control.registry set status=v_status,updated_by=p_actor where engine_key=v_key returning * into v_row;
  if not found then raise exception 'Engine not found' using errcode='P0002'; end if;
 else raise exception 'Unsupported action' using errcode='22023'; end if;
 return jsonb_build_object('id',v_row.id,'engine_key',v_row.engine_key,'version',
   v_row.version_major::text||'.'||v_row.version_minor::text||'.'||v_row.version_patch::text,
   'release_number',v_row.release_number,'status',v_row.status);
end;
$$;
revoke all on function public.engine_registry_mutate(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.engine_registry_mutate(uuid,text,jsonb) to service_role;
