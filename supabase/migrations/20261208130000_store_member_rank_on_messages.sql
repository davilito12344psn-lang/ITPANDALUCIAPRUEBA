alter table public.perfiles alter column rango drop expression;
update public.perfiles p set rango=case
 when exists(select 1 from private.propietarios o where o.user_id=p.id) then 'propietario'
 when p.es_admin then 'administrador'
 when p.nivel='premium' then 'premium'
 when p.nivel='cliente' then 'cliente'
 else 'registrado' end;

create or replace function private.sync_member_rank()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public, private, auth
as $$
begin
 if exists(select 1 from private.propietarios o where o.user_id=new.id) then new.rango:='propietario';
 elsif new.es_admin=true then new.rango:='administrador';
 elsif new.nivel='premium' then new.rango:='premium';
 elsif new.nivel='cliente' then new.rango:='cliente';
 else new.rango:='registrado';
 end if;
 return new;
end;
$$;
revoke all on function private.sync_member_rank() from public,anon,authenticated;
drop trigger if exists sync_member_rank_before_write on public.perfiles;
create trigger sync_member_rank_before_write before insert or update on public.perfiles
for each row execute function private.sync_member_rank();

create or replace function public.mi_rango()
returns text language sql stable security invoker
set search_path = pg_catalog, public, auth
as $$
 select coalesce((select p.rango from public.perfiles p where p.id=(select auth.uid())),'visitante');
$$;
revoke all on function public.mi_rango() from public,anon,authenticated;
grant execute on function public.mi_rango() to authenticated;

alter table public.mensajes_cliente add column if not exists sender_rank text;
update public.mensajes_cliente m set sender_rank=coalesce(p.rango,'registrado') from public.perfiles p where p.id=m.sender_id and (m.sender_rank is null or m.sender_rank='');
update public.mensajes_cliente set sender_rank='registrado' where sender_rank is null or sender_rank='';
alter table public.mensajes_cliente alter column sender_rank set default 'registrado';
alter table public.mensajes_cliente alter column sender_rank set not null;

create or replace function private.set_message_sender_rank()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public, private, auth
as $$
begin
 select p.rango into new.sender_rank from public.perfiles p where p.id=new.sender_id;
 new.sender_rank:=coalesce(new.sender_rank,'registrado');
 return new;
end;
$$;
revoke all on function private.set_message_sender_rank() from public,anon,authenticated;
drop trigger if exists set_message_sender_rank_before_insert on public.mensajes_cliente;
create trigger set_message_sender_rank_before_insert before insert on public.mensajes_cliente
for each row execute function private.set_message_sender_rank();

drop function if exists public.rangos_de_mensajes(uuid[]);
