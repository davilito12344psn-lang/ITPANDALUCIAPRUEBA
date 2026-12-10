drop trigger if exists registry_audit_after_write on engine_control.registry;
drop function if exists engine_control.audit_registry_change();
create or replace function engine_control.prepare_registry_write()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then new.release_number := 1; new.updated_at := pg_catalog.now(); return new; end if;
  if (new.version_major,new.version_minor,new.version_patch) < (old.version_major,old.version_minor,old.version_patch) then
    raise exception 'Engine versions cannot move backwards.';
  end if;
  if (new.version_major,new.version_minor,new.version_patch) = (old.version_major,old.version_minor,old.version_patch)
     and (new.source_commit is distinct from old.source_commit or new.artifact_sha256 is distinct from old.artifact_sha256) then
    raise exception 'Artifact changes require a new semantic version.';
  end if;
  new.release_number := old.release_number + case when
    (new.version_major,new.version_minor,new.version_patch) <> (old.version_major,old.version_minor,old.version_patch) then 1 else 0 end;
  new.updated_at := pg_catalog.now(); return new;
end;
$$;
revoke all on function engine_control.prepare_registry_write() from public, anon, authenticated;
drop trigger if exists registry_prepare_write on engine_control.registry;
create trigger registry_prepare_write before insert or update on engine_control.registry
for each row execute function engine_control.prepare_registry_write();
create or replace function engine_control.audit_registry_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_previous_version text; v_new_version text; v_event_type text; v_summary text;
  v_prev_hash text; v_hash text; v_occurred timestamptz := pg_catalog.clock_timestamp();
  v_payload text; v_actor uuid;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('engine_control.release_history.chain'));
  v_new_version := new.version_major::text||'.'||new.version_minor::text||'.'||new.version_patch::text;
  if tg_op='INSERT' then
    v_event_type:='created'; v_summary:='Alta inicial en el registro; versión pendiente de auditoría del código.'; v_actor:=new.created_by;
  else
    v_previous_version:=old.version_major::text||'.'||old.version_minor::text||'.'||old.version_patch::text;
    v_actor:=new.updated_by;
    if (new.version_major,new.version_minor,new.version_patch) <> (old.version_major,old.version_minor,old.version_patch) then
      v_event_type:='version_bump'; v_summary:='Nueva versión registrada; requiere pruebas y aprobación de release.';
    elsif new.status is distinct from old.status then
      v_event_type:='status_change'; v_summary:='Cambio de estado operativo.';
    else v_event_type:='metadata_change'; v_summary:='Actualización de metadatos del motor.';
    end if;
  end if;
  select h.event_hash into v_prev_hash from engine_control.release_history h order by h.id desc limit 1;
  v_payload:=pg_catalog.jsonb_build_object('engine_id',new.id,'engine_key',new.engine_key,'event_type',v_event_type,
    'previous_version',v_previous_version,'new_version',v_new_version,'release_number',new.release_number,
    'summary',v_summary,'source_commit',new.source_commit,'artifact_sha256',new.artifact_sha256,
    'actor_id',v_actor,'occurred_at',v_occurred,'previous_hash',v_prev_hash,'record',pg_catalog.to_jsonb(new))::text;
  v_hash:=pg_catalog.encode(extensions.digest(pg_catalog.convert_to(v_payload,'UTF8'),'sha256'),'hex');
  insert into engine_control.release_history(engine_id,engine_key,event_type,previous_version,new_version,release_number,
    summary,source_commit,artifact_sha256,actor_id,occurred_at,previous_hash,event_hash)
  values(new.id,new.engine_key,v_event_type,v_previous_version,v_new_version,new.release_number,v_summary,
    new.source_commit,new.artifact_sha256,v_actor,v_occurred,v_prev_hash,v_hash);
  return new;
end;
$$;
revoke all on function engine_control.audit_registry_change() from public, anon, authenticated;
create trigger registry_audit_after_write after insert or update on engine_control.registry
for each row execute function engine_control.audit_registry_change();
