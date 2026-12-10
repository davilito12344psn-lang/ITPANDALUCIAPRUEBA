create table engine_control.request_events (
 id bigint generated always as identity primary key, actor_id uuid not null, occurred_at timestamptz not null default clock_timestamp()
);
create index request_events_actor_time_idx on engine_control.request_events(actor_id,occurred_at desc);
alter table engine_control.request_events enable row level security;
revoke all on engine_control.request_events from public,anon,authenticated;
grant select,insert,delete on engine_control.request_events to service_role;
create or replace function public.engine_registry_rate_limit(p_actor uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare v_count integer;
begin
 if coalesce(current_setting('request.jwt.claim.role',true),'') <> 'service_role' then raise exception 'service_role required' using errcode='42501'; end if;
 if not exists(select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then raise exception 'Owner authorization required' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('engine_registry_rate:'||p_actor::text));
 delete from engine_control.request_events where actor_id=p_actor and occurred_at < pg_catalog.now()-interval '1 day';
 insert into engine_control.request_events(actor_id) values(p_actor);
 select count(*) into v_count from engine_control.request_events where actor_id=p_actor and occurred_at >= pg_catalog.now()-interval '5 minutes';
 return v_count <= 30;
end;
$$;
revoke all on function public.engine_registry_rate_limit(uuid) from public,anon,authenticated;
grant execute on function public.engine_registry_rate_limit(uuid) to service_role;
create or replace function public.engine_registry_mutate(p_actor uuid,p_action text,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_row engine_control.registry%rowtype; v_key text; v_bump text; v_status text;
 v_major integer; v_minor integer; v_patch integer;
begin
 if coalesce(current_setting('request.jwt.claim.role',true),'') <> 'service_role' then raise exception 'service_role required' using errcode='42501'; end if;
 if not exists(select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then raise exception 'Owner authorization required' using errcode='42501'; end if;
 if p_payload is null or octet_length(p_payload::text)>8192 then raise exception 'Invalid payload size' using errcode='22023'; end if;
 if p_action='create' then
  v_key:=p_payload->>'engine_key';
  if v_key !~ '^[a-z][a-z0-9-]{2,63}$' then raise exception 'Invalid engine key' using errcode='22023'; end if;
  insert into engine_control.registry(engine_key,display_name,description,status,created_by,updated_by,source_path)
  values(v_key,left(coalesce(p_payload->>'display_name',''),120),left(coalesce(p_payload->>'description',''),2000),'inventory_pending',
    p_actor,p_actor,nullif(left(coalesce(p_payload->>'source_path',''),500),'')) returning * into v_row;
 elsif p_action='bump' then
  v_key:=p_payload->>'engine_key'; v_bump:=p_payload->>'bump';
  select * into v_row from engine_control.registry where engine_key=v_key for update;
  if not found then raise exception 'Engine not found' using errcode='P0002'; end if;
  v_major:=v_row.version_major; v_minor:=v_row.version_minor; v_patch:=v_row.version_patch;
  if v_bump='major' then v_major:=v_major+1; v_minor:=0; v_patch:=0;
  elsif v_bump='minor' then v_minor:=v_minor+1; v_patch:=0;
  elsif v_bump='patch' then v_patch:=v_patch+1;
  else raise exception 'Invalid semantic version bump' using errcode='22023'; end if;
  update engine_control.registry set version_major=v_major,version_minor=v_minor,version_patch=v_patch,
    source_commit=coalesce(nullif(p_payload->>'source_commit',''),source_commit),
    artifact_sha256=coalesce(nullif(p_payload->>'artifact_sha256',''),artifact_sha256),updated_by=p_actor
    where id=v_row.id returning * into v_row;
 elsif p_action='status' then
  v_key:=p_payload->>'engine_key'; v_status:=p_payload->>'status';
  if v_status not in ('inventory_pending','development','testing','maintenance','deprecated','disabled','incident') then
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