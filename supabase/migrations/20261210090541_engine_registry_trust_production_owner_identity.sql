alter table engine_control.owner_allowlist drop constraint if exists owner_allowlist_user_id_fkey;
alter table engine_control.owner_allowlist drop constraint if exists owner_allowlist_created_by_fkey;
insert into engine_control.owner_allowlist(user_id,created_by)
select user_id,user_id from private.propietarios
on conflict (user_id) do nothing;