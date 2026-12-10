alter table engine_control.registry drop constraint if exists registry_created_by_fkey;
alter table engine_control.registry drop constraint if exists registry_updated_by_fkey;
alter table engine_control.release_history drop constraint if exists release_history_actor_id_fkey;