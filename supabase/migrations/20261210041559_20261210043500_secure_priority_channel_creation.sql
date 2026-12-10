create or replace function private.establecer_solicitante_prioritario()
returns trigger language plpgsql security definer set search_path = pg_catalog,public,private,auth
as $$
declare p record;
begin
 if new.requester_id <> auth.uid() then raise exception 'El solicitante debe ser la cuenta autenticada'; end if;
 select rango,nivel into p from public.perfiles where id=auth.uid();
 if private.es_administrador() then new.requester_role:='administrador';
 elsif lower(coalesce(p.rango,''))='profesional' then new.requester_role:='profesional';
 elsif lower(coalesce(p.nivel,''))='premium' then new.requester_role:='premium';
 else raise exception 'El canal prioritario requiere membresía Premium o rango Profesional'; end if;
 new.id:=gen_random_uuid(); new.assigned_professional_id:=null; new.status:='pendiente';
 new.created_at:=now(); new.updated_at:=now(); new.last_message_at:=now();
 return new;
end; $$;
create or replace function private.normalizar_mensaje_prioritario()
returns trigger language plpgsql security definer set search_path = pg_catalog,auth
as $$ begin new.created_at:=now(); return new; end; $$;
create trigger priority_messages_normalize_timestamp before insert on public.priority_messages for each row execute function private.normalizar_mensaje_prioritario();
revoke all on function private.normalizar_mensaje_prioritario() from public,anon,authenticated;
