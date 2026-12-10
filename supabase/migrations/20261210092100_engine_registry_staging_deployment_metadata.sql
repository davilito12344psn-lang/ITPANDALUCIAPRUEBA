alter table engine_control.registry
  add column if not exists staging_platform_version integer check (staging_platform_version is null or staging_platform_version >= 1),
  add column if not exists staging_platform_status text check (staging_platform_status is null or char_length(staging_platform_status) <= 40),
  add column if not exists staging_platform_verify_jwt boolean,
  add column if not exists staging_platform_updated_at timestamptz;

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
    'platform_version',r.platform_version,'platform_status',r.platform_status,
    'platform_verify_jwt',r.platform_verify_jwt,'platform_updated_at',r.platform_updated_at,
    'staging_platform_version',r.staging_platform_version,'staging_platform_status',r.staging_platform_status,
    'staging_platform_verify_jwt',r.staging_platform_verify_jwt,'staging_platform_updated_at',r.staging_platform_updated_at,
    'last_tested_at',r.last_tested_at,'created_at',r.created_at,'updated_at',r.updated_at
  ) order by r.engine_key),'[]'::jsonb)
  into v_result from engine_control.registry r;
  return v_result;
end;
$$;
revoke all on function public.engine_registry_list(uuid) from public, anon, authenticated;
grant execute on function public.engine_registry_list(uuid) to service_role;
