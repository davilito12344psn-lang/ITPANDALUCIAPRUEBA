create or replace function public.engine_registry_mutate(p_actor uuid,p_action text,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_row engine_control.registry%rowtype; v_key text; v_bump text; v_status text;
 v_major integer; v_minor integer; v_patch integer; v_commit text; v_hash text;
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
  v_commit:=p_payload->>'source_commit'; v_hash:=p_payload->>'artifact_sha256';
  if v_commit !~ '^[0-9a-f]{7,64}$' or v_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'A new source commit and artifact SHA-256 are required for every release.' using errcode='22023';
  end if;
  select * into v_row from engine_control.registry where engine_key=v_key for update;
  if not found then raise exception 'Engine not found' using errcode='P0002'; end if;
  if v_row.source_commit is not null and v_commit=v_row.source_commit then
    raise exception 'A release must reference a new source commit.' using errcode='22023';
  end if;
  if v_row.artifact_sha256 is not null and v_hash=v_row.artifact_sha256 then
    raise exception 'A release must contain a new artifact hash.' using errcode='22023';
  end if;
  v_major:=v_row.version_major; v_minor:=v_row.version_minor; v_patch:=v_row.version_patch;
  if v_bump='major' then v_major:=v_major+1; v_minor:=0; v_patch:=0;
  elsif v_bump='minor' then v_minor:=v_minor+1; v_patch:=0;
  elsif v_bump='patch' then v_patch:=v_patch+1;
  else raise exception 'Invalid semantic version bump' using errcode='22023'; end if;
  update engine_control.registry set version_major=v_major,version_minor=v_minor,version_patch=v_patch,
    source_commit=v_commit,artifact_sha256=v_hash,updated_by=p_actor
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
