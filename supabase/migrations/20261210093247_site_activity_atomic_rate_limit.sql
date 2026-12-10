-- Serialize per-user activity quota checks and inserts in one transaction.
-- The Edge Function calls this RPC only after validating the caller's JWT.
create or replace function public.record_site_activity_event(
  p_user_id uuid,
  p_event_type text,
  p_page_path text,
  p_action_label text default null,
  p_target_path text default null
)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog
as $function$
declare
  v_now timestamptz;
  v_count bigint;
begin
  if p_user_id is null
     or p_event_type is null
     or p_event_type not in ('page_view','login_success','signup_success','logout','interaction','form_submit','data_change')
     or p_page_path is null
     or pg_catalog.char_length(p_page_path) > 160
     or pg_catalog.left(p_page_path, 1) <> '/'
     or pg_catalog.strpos(p_page_path, '..') > 0
     or (p_action_label is not null and pg_catalog.char_length(p_action_label) > 120)
     or (p_target_path is not null and (
       pg_catalog.char_length(p_target_path) > 160
       or pg_catalog.left(p_target_path, 1) <> '/'
       or pg_catalog.strpos(p_target_path, '..') > 0
     )) then
    raise exception using errcode = '22023', message = 'Invalid site activity event';
  end if;

  -- Hash collisions only serialize unrelated users; they cannot bypass the quota.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text, 0)
  );

  -- Obtain time after the lock so requests that waited are evaluated against
  -- the actual rolling window at the point they are admitted.
  v_now := pg_catalog.clock_timestamp();

  select count(*)
    into v_count
    from public.site_activity_events
   where user_id = p_user_id
     and created_at >= v_now - interval '60 seconds';

  if v_count >= 120 then
    return false;
  end if;

  insert into public.site_activity_events (
    user_id, event_type, page_path, action_label, target_path, created_at
  ) values (
    p_user_id, p_event_type, p_page_path, p_action_label, p_target_path, v_now
  );

  return true;
end;
$function$;

revoke all on function public.record_site_activity_event(uuid, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.record_site_activity_event(uuid, text, text, text, text)
  to service_role;

comment on function public.record_site_activity_event(uuid, text, text, text, text)
  is 'Atomically enforces the rolling 120-events-per-user-per-60-seconds quota and inserts the event.';
