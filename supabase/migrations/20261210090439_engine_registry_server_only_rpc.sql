-- Service-role-only RPC facade for the private engine_control schema.
-- The Edge Function must independently validate JWT, AAL2 and owner_allowlist.
create or replace function public.engine_registry_list(p_actor uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_result jsonb;
begin
  if coalesce(current_setting('request.jwt.claim.role', true),'') <> 'service_role' then
    raise exception 'service_role required' using errcode='42501';
  end if;
  if not exists (select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then
    raise exception 'Owner authorization required' using errcode='42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',r.id,'engine_key',r.engine_key,'display_name',r.display_name,'description',r.description,
    'version',r.version_major::text||'.'||r.version_minor::text||'.'||r.version_patch::text,
    'release_number',r.release_number,'status',r.status,'source_path',r.source_path,
    'source_commit',r.source_commit,'artifact_sha256',r.artifact_sha256,
    'last_tested_at',r.last_tested_at,'created_at',r.created_at,'updated_at',r.updated_at
  ) order by r.engine_key),'[]'::jsonb)
  into v_result from engine_control.registry r;
  return v_result;
end;
$$;
revoke all on function public.engine_registry_list(uuid) from public, anon, authenticated;
grant execute on function public.engine_registry_list(uuid) to service_role;

create or replace function public.engine_registry_history(p_actor uuid, p_limit integer default 100)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_result jsonb;
begin
  if coalesce(current_setting('request.jwt.claim.role', true),'') <> 'service_role' then
    raise exception 'service_role required' using errcode='42501';
  end if;
  if not exists (select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then
    raise exception 'Owner authorization required' using errcode='42501';
  end if;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc),'[]'::jsonb)
  into v_result from (
    select id,engine_key,event_type,previous_version,new_version,release_number,summary,
      source_commit,artifact_sha256,actor_id,occurred_at,previous_hash,event_hash
    from engine_control.release_history order by id desc
    limit greatest(1,least(coalesce(p_limit,100),200))
  ) x;
  return v_result;
end;
$$;
revoke all on function public.engine_registry_history(uuid,integer) from public, anon, authenticated;
grant execute on function public.engine_registry_history(uuid,integer) to service_role;

create or replace function public.engine_registry_mutate(p_actor uuid, p_action text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_row engine_control.registry%rowtype;
  v_key text;
  v_bump text;
  v_status text;
  v_major integer;
  v_minor integer;
  v_patch integer;
begin
  if coalesce(current_setting('request.jwt.claim.role', true),'') <> 'service_role' then
    raise exception 'service_role required' using errcode='42501';
  end if;
  if not exists (select 1 from engine_control.owner_allowlist o where o.user_id=p_actor) then
    raise exception 'Owner authorization required' using errcode='42501';
  end if;
  if p_payload is null or octet_length(p_payload::text)>8192 then
    raise exception 'Invalid payload size' using errcode='22023';
  end if;
  if p_action='create' then
    v_key := p_payload->>'engine_key';
    if v_key !~ '^[a-z][a-z0-9-]{2,63}$' then raise exception 'Invalid engine key' using errcode='22023'; end if;
    insert into engine_control.registry(engine_key,display_name,description,status,created_by,updated_by,source_path)
    values (v_key,left(coalesce(p_payload->>'display_name',''),120),
      left(coalesce(p_payload->>'description',''),2000),'inventory_pending',p_actor,p_actor,
      nullif(left(coalesce(p_payload->>'source_path',''),500),''))
    returning * into v_row;
  elsif p_action='bump' then
    v_key := p_payload->>'engine_key'; v_bump := p_payload->>'bump';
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
    v_key := p_payload->>'engine_key'; v_status := p_payload->>'status';
    if v_status not in ('inventory_pending','development','testing','stable','maintenance','deprecated','disabled','incident') then
      raise exception 'Invalid engine status' using errcode='22023';
    end if;
    update engine_control.registry set status=v_status,updated_by=p_actor
      where engine_key=v_key returning * into v_row;
    if not found then raise exception 'Engine not found' using errcode='P0002'; end if;
  else
    raise exception 'Unsupported action' using errcode='22023';
  end if;
  return jsonb_build_object('id',v_row.id,'engine_key',v_row.engine_key,
    'version',v_row.version_major::text||'.'||v_row.version_minor::text||'.'||v_row.version_patch::text,
    'release_number',v_row.release_number,'status',v_row.status);
end;
$$;
revoke all on function public.engine_registry_mutate(uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.engine_registry_mutate(uuid,text,jsonb) to service_role;
