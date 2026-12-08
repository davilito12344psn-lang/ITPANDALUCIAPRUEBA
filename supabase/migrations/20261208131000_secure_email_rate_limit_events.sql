create table if not exists public.email_rate_events (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.email_rate_events enable row level security;
revoke all on public.email_rate_events from public,anon,authenticated;
grant insert(user_id) on public.email_rate_events to authenticated;
drop policy if exists "email_rate_events_insert_own" on public.email_rate_events;
create policy "email_rate_events_insert_own" on public.email_rate_events
for insert to authenticated with check(user_id=(select auth.uid()));

create index if not exists email_rate_events_user_created_idx on public.email_rate_events(user_id,created_at desc);

create or replace function private.enforce_email_rate_limit()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public, private, auth
as $$
declare recent_count integer; day_count integer;
begin
 if auth.uid() is null or new.user_id<>auth.uid() then raise exception 'Invalid email quota owner'; end if;
 perform pg_advisory_xact_lock(hashtextextended(new.user_id::text,0));
 delete from public.email_rate_events where user_id=new.user_id and created_at<now()-interval '1 day';
 select count(*) into recent_count from public.email_rate_events where user_id=new.user_id and created_at>=now()-interval '15 minutes';
 select count(*) into day_count from public.email_rate_events where user_id=new.user_id and created_at>=now()-interval '1 day';
 if recent_count>=5 or day_count>=15 then raise exception 'Email rate limit exceeded'; end if;
 return new;
end;
$$;
revoke all on function private.enforce_email_rate_limit() from public,anon,authenticated;
drop trigger if exists enforce_email_rate_limit_before_insert on public.email_rate_events;
create trigger enforce_email_rate_limit_before_insert before insert on public.email_rate_events
for each row execute function private.enforce_email_rate_limit();

drop function if exists public.registrar_intento_email();
drop table if exists private.email_send_limits;
