create table public.priority_conversations (
 id uuid primary key default gen_random_uuid(), requester_id uuid not null references auth.users(id) on delete restrict,
 requester_role text not null check (requester_role in ('premium','profesional','administrador')),
 subject text not null check (char_length(btrim(subject)) between 4 and 140),
 category text not null default 'general' check (category in ('fiscal','itp','irpf','agraria','extranjeria','expedientes','cuenta','general')),
 status text not null default 'pendiente' check (status in ('pendiente','en_curso','esperando_usuario','resuelto','cerrado')),
 assigned_professional_id uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), last_message_at timestamptz not null default now()
);
create index priority_conversations_requester_idx on public.priority_conversations(requester_id,last_message_at desc);
create index priority_conversations_assignee_idx on public.priority_conversations(assigned_professional_id,status,last_message_at desc);
create index priority_conversations_status_idx on public.priority_conversations(status,last_message_at desc);
create table public.priority_messages (
 id uuid primary key default gen_random_uuid(), conversation_id uuid not null references public.priority_conversations(id) on delete restrict,
 sender_id uuid not null references auth.users(id) on delete restrict,
 body text not null check (char_length(btrim(body)) between 1 and 5000), created_at timestamptz not null default now()
);
create index priority_messages_conversation_idx on public.priority_messages(conversation_id,created_at);
create or replace function private.es_profesional()
returns boolean language sql stable security definer set search_path = pg_catalog, public, auth
as $$ select exists(select 1 from public.perfiles p where p.id=auth.uid() and lower(coalesce(p.rango,''))='profesional'); $$;
create or replace function private.puede_usar_canal_prioritario()
returns boolean language sql stable security definer set search_path = pg_catalog, public, private, auth
as $$ select private.es_administrador() or private.es_profesional() or exists(select 1 from public.perfiles p where p.id=auth.uid() and lower(coalesce(p.nivel,''))='premium'); $$;
create or replace function private.establecer_solicitante_prioritario()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, private, auth
as $$
declare p record;
begin
 if new.requester_id <> auth.uid() then raise exception 'El solicitante debe ser la cuenta autenticada'; end if;
 select rango,nivel into p from public.perfiles where id=auth.uid();
 if private.es_administrador() then new.requester_role:='administrador';
 elsif lower(coalesce(p.rango,''))='profesional' then new.requester_role:='profesional';
 elsif lower(coalesce(p.nivel,''))='premium' then new.requester_role:='premium';
 else raise exception 'El canal prioritario requiere membresía Premium o rango Profesional'; end if;
 return new;
end; $$;
create trigger priority_conversations_set_requester before insert on public.priority_conversations for each row execute function private.establecer_solicitante_prioritario();
create or replace function private.actualizar_actividad_prioritaria()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, private, auth
as $$
begin
 update public.priority_conversations set last_message_at=NEW.created_at,updated_at=NEW.created_at,
 status=case when status in ('resuelto','cerrado') and NEW.sender_id=requester_id then 'pendiente' else status end
 where id=NEW.conversation_id;
 return NEW;
end; $$;
create trigger priority_messages_touch_conversation after insert on public.priority_messages for each row execute function private.actualizar_actividad_prioritaria();
alter table public.priority_conversations enable row level security;
alter table public.priority_messages enable row level security;
revoke all on public.priority_conversations from anon,authenticated;
revoke all on public.priority_messages from anon,authenticated;
grant select,insert on public.priority_conversations to authenticated;
grant select,insert on public.priority_messages to authenticated;
create policy priority_conversations_read_participants on public.priority_conversations for select to authenticated
using (requester_id=auth.uid() or private.es_administrador() or (assigned_professional_id=auth.uid() and private.es_profesional()));
create policy priority_conversations_create_eligible on public.priority_conversations for insert to authenticated
with check (requester_id=auth.uid() and private.puede_usar_canal_prioritario());
create policy priority_messages_read_participants on public.priority_messages for select to authenticated
using (exists(select 1 from public.priority_conversations c where c.id=conversation_id and
 (c.requester_id=auth.uid() or private.es_administrador() or (c.assigned_professional_id=auth.uid() and private.es_profesional()))));
create policy priority_messages_send_participants on public.priority_messages for insert to authenticated
with check (sender_id=auth.uid() and exists(select 1 from public.priority_conversations c where c.id=conversation_id and
 (c.requester_id=auth.uid() or private.es_administrador() or (c.assigned_professional_id=auth.uid() and private.es_profesional()))));
create or replace function public.priority_assign_professional(p_conversation_id uuid,p_professional_id uuid)
returns boolean language plpgsql security definer set search_path = pg_catalog, public, private, auth
as $$
begin
 if not private.es_administrador() then raise exception 'Se requiere CREADOR/ADMINISTRADOR con MFA'; end if;
 if p_professional_id is not null and not exists(select 1 from public.perfiles p where p.id=p_professional_id and lower(coalesce(p.rango,''))='profesional')
 then raise exception 'La cuenta seleccionada no tiene rango Profesional'; end if;
 update public.priority_conversations set assigned_professional_id=p_professional_id,
 status=case when p_professional_id is not null and status='pendiente' then 'en_curso' else status end,updated_at=now()
 where id=p_conversation_id;
 return found;
end; $$;
create or replace function public.priority_set_status(p_conversation_id uuid,p_status text)
returns boolean language plpgsql security definer set search_path = pg_catalog, public, private, auth
as $$
begin
 if p_status not in ('pendiente','en_curso','esperando_usuario','resuelto','cerrado') then raise exception 'Estado no válido'; end if;
 if not private.es_administrador() and not exists(select 1 from public.priority_conversations c where c.id=p_conversation_id and c.assigned_professional_id=auth.uid() and private.es_profesional())
 then raise exception 'No tienes autorización para cambiar el estado'; end if;
 update public.priority_conversations set status=p_status,updated_at=now() where id=p_conversation_id;
 return found;
end; $$;
revoke all on function public.priority_assign_professional(uuid,uuid) from public,anon;
revoke all on function public.priority_set_status(uuid,text) from public,anon;
grant execute on function public.priority_assign_professional(uuid,uuid) to authenticated;
grant execute on function public.priority_set_status(uuid,text) to authenticated;
comment on table public.priority_conversations is 'Canal prioritario privado para clientes Premium, profesionales y administración.';
comment on table public.priority_messages is 'Mensajes privados asociados a conversaciones prioritarias.';
