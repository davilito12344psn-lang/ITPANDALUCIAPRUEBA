-- ERSC v1: private engine inventory and tamper-evident release ledger.
-- Apply only to the isolated ITP-ANDALUCIA-STAGING-ISD project.
create schema if not exists engine_control;
revoke all on schema engine_control from public, anon, authenticated;
grant usage on schema engine_control to service_role;

create table engine_control.owner_allowlist (
  user_id uuid primary key references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete restrict
);
alter table engine_control.owner_allowlist enable row level security;
revoke all on engine_control.owner_allowlist from public, anon, authenticated;
grant select, insert, update, delete on engine_control.owner_allowlist to service_role;
create index owner_allowlist_created_by_idx on engine_control.owner_allowlist(created_by);

create table engine_control.registry (
  id uuid primary key default gen_random_uuid(),
  engine_key text not null unique check (engine_key ~ '^[a-z][a-z0-9-]{2,63}$'),
  display_name text not null check (char_length(display_name) between 3 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  version_major integer not null default 0 check (version_major >= 0),
  version_minor integer not null default 0 check (version_minor >= 0),
  version_patch integer not null default 0 check (version_patch >= 0),
  release_number bigint not null default 0 check (release_number >= 0),
  status text not null default 'inventory_pending'
    check (status in ('inventory_pending','development','testing','stable','maintenance','deprecated','disabled','incident')),
  source_path text check (source_path is null or char_length(source_path) <= 500),
  source_commit text check (source_commit is null or source_commit ~ '^[0-9a-f]{7,64}$'),
  artifact_sha256 text check (artifact_sha256 is null or artifact_sha256 ~ '^[0-9a-f]{64}$'),
  last_tested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null
);
alter table engine_control.registry enable row level security;
revoke all on engine_control.registry from public, anon, authenticated;
grant select, insert, update on engine_control.registry to service_role;
create index registry_created_by_idx on engine_control.registry(created_by);
create index registry_updated_by_idx on engine_control.registry(updated_by);

create table engine_control.release_history (
  id bigint generated always as identity primary key,
  engine_id uuid not null references engine_control.registry(id) on delete restrict,
  engine_key text not null,
  event_type text not null check (event_type in ('created','version_bump','metadata_change','status_change')),
  previous_version text,
  new_version text not null,
  release_number bigint not null,
  summary text not null check (char_length(summary) between 1 and 2000),
  source_commit text,
  artifact_sha256 text,
  actor_id uuid references auth.users(id) on delete set null,
  occurred_at timestamptz not null default clock_timestamp(),
  previous_hash text,
  event_hash text not null check (event_hash ~ '^[0-9a-f]{64}$')
);
create index release_history_engine_idx on engine_control.release_history(engine_id, id desc);
create index release_history_actor_idx on engine_control.release_history(actor_id);
alter table engine_control.release_history enable row level security;
revoke all on engine_control.release_history from public, anon, authenticated;
grant select, insert on engine_control.release_history to service_role;

create or replace function engine_control.reject_registry_delete()
returns trigger language plpgsql set search_path = ''
as $$
begin
  raise exception 'Engine registry entries cannot be deleted; mark them deprecated or disabled.';
end;
$$;
revoke all on function engine_control.reject_registry_delete() from public, anon, authenticated;
create trigger registry_no_delete before delete on engine_control.registry
for each row execute function engine_control.reject_registry_delete();

create or replace function engine_control.protect_history()
returns trigger language plpgsql set search_path = ''
as $$
begin
  raise exception 'Release history is append-only.';
end;
$$;
revoke all on function engine_control.protect_history() from public, anon, authenticated;
create trigger release_history_immutable before update or delete on engine_control.release_history
for each row execute function engine_control.protect_history();

create or replace function engine_control.prepare_registry_write()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.release_number := 1;
    new.updated_at := pg_catalog.now();
    return new;
  end if;
  if (new.version_major, new.version_minor, new.version_patch) < (old.version_major, old.version_minor, old.version_patch) then
    raise exception 'Engine versions cannot move backwards.';
  end if;
  if (new.version_major, new.version_minor, new.version_patch) = (old.version_major, old.version_minor, old.version_patch)
     and (new.source_commit is distinct from old.source_commit or new.artifact_sha256 is distinct from old.artifact_sha256) then
    raise exception 'Artifact changes require a new semantic version.';
  end if;
  new.release_number := old.release_number +
    case when (new.version_major, new.version_minor, new.version_patch) <> (old.version_major, old.version_minor, old.version_patch) then 1 else 0 end;
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
revoke all on function engine_control.prepare_registry_write() from public, anon, authenticated;
create trigger registry_prepare_write before insert or update on engine_control.registry
for each row execute function engine_control.prepare_registry_write();

create or replace function engine_control.audit_registry_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_previous_version text;
  v_new_version text;
  v_event_type text;
  v_summary text;
  v_prev_hash text;
  v_hash text;
  v_occurred timestamptz := pg_catalog.clock_timestamp();
  v_payload text;
  v_actor uuid;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('engine_control.release_history.chain'));
  v_new_version := new.version_major::text || '.' || new.version_minor::text || '.' || new.version_patch::text;
  if tg_op = 'INSERT' then
    v_event_type := 'created';
    v_summary := 'Alta inicial en el registro; versión pendiente de auditoría del código.';
    v_actor := new.created_by;
  else
    v_previous_version := old.version_major::text || '.' || old.version_minor::text || '.' || old.version_patch::text;
    v_actor := new.updated_by;
    if (new.version_major, new.version_minor, new.version_patch) <> (old.version_major, old.version_minor, old.version_patch) then
      v_event_type := 'version_bump';
      v_summary := 'Nueva versión registrada; requiere pruebas y aprobación de release.';
    elsif new.status is distinct from old.status then
      v_event_type := 'status_change';
      v_summary := 'Cambio de estado operativo.';
    else
      v_event_type := 'metadata_change';
      v_summary := 'Actualización de metadatos del motor.';
    end if;
  end if;
  select h.event_hash into v_prev_hash
  from engine_control.release_history h order by h.id desc limit 1;
  v_payload := pg_catalog.jsonb_build_object(
    'engine_id',new.id,'engine_key',new.engine_key,'event_type',v_event_type,
    'previous_version',v_previous_version,'new_version',v_new_version,
    'release_number',new.release_number,'summary',v_summary,'source_commit',new.source_commit,
    'artifact_sha256',new.artifact_sha256,'actor_id',v_actor,'occurred_at',v_occurred,
    'previous_hash',v_prev_hash,'record',pg_catalog.to_jsonb(new)
  )::text;
  v_hash := pg_catalog.encode(extensions.digest(pg_catalog.convert_to(v_payload,'UTF8'),'sha256'),'hex');
  insert into engine_control.release_history(
    engine_id,engine_key,event_type,previous_version,new_version,release_number,summary,
    source_commit,artifact_sha256,actor_id,occurred_at,previous_hash,event_hash
  ) values (
    new.id,new.engine_key,v_event_type,v_previous_version,v_new_version,new.release_number,v_summary,
    new.source_commit,new.artifact_sha256,v_actor,v_occurred,v_prev_hash,v_hash
  );
  return new;
end;
$$;
revoke all on function engine_control.audit_registry_change() from public, anon, authenticated;
create trigger registry_audit_after_write after insert or update on engine_control.registry
for each row execute function engine_control.audit_registry_change();

comment on schema engine_control is 'Non-exposed, service-role-only engine registry and tamper-evident release ledger.';
comment on table engine_control.registry is 'Authoritative inventory of application engines. No direct client access.';
comment on table engine_control.release_history is 'Append-only SHA-256 chained history of engine registry changes.';
comment on table engine_control.owner_allowlist is 'Server-only allowlist for owner-only engine registry actions.';
