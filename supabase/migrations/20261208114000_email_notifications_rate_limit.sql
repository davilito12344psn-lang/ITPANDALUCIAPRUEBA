create table if not exists private.email_send_limits (
 user_id uuid primary key references auth.users(id) on delete cascade,
 window_started_at timestamptz not null default now(), window_count integer not null default 0,
 day_started_at date not null default current_date, day_count integer not null default 0
);
revoke all on private.email_send_limits from public, anon, authenticated;
create or replace function public.registrar_intento_email()
returns boolean language plpgsql security definer
set search_path=pg_catalog,public,private,auth
as $$
declare uid uuid:=auth.uid(); allowed boolean;
begin
 if uid is null then return false; end if;
 insert into private.email_send_limits(user_id,window_started_at,window_count,day_started_at,day_count)
 values(uid,now(),1,current_date,1)
 on conflict(user_id) do update set
 window_count=case when now()-private.email_send_limits.window_started_at>=interval '15 minutes' then 1 else private.email_send_limits.window_count+1 end,
 window_started_at=case when now()-private.email_send_limits.window_started_at>=interval '15 minutes' then now() else private.email_send_limits.window_started_at end,
 day_count=case when private.email_send_limits.day_started_at<>current_date then 1 else private.email_send_limits.day_count+1 end,
 day_started_at=current_date;
 select window_count<=5 and day_count<=15 into allowed from private.email_send_limits where user_id=uid;
 return coalesce(allowed,false);
end;
$$;
revoke all on function public.registrar_intento_email() from public,anon,authenticated;
grant execute on function public.registrar_intento_email() to authenticated;
