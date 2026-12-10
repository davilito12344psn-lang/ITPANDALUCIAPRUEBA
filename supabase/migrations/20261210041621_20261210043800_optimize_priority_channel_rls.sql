drop policy if exists priority_conversations_read_participants on public.priority_conversations;
create policy priority_conversations_read_participants on public.priority_conversations for select to authenticated
using (requester_id=(select auth.uid()) or (select private.es_administrador()) or
 (assigned_professional_id=(select auth.uid()) and (select private.es_profesional())));
drop policy if exists priority_conversations_create_eligible on public.priority_conversations;
create policy priority_conversations_create_eligible on public.priority_conversations for insert to authenticated
with check (requester_id=(select auth.uid()) and (select private.puede_usar_canal_prioritario()));
drop policy if exists priority_messages_read_participants on public.priority_messages;
create policy priority_messages_read_participants on public.priority_messages for select to authenticated
using (exists(select 1 from public.priority_conversations c where c.id=priority_messages.conversation_id and
 (c.requester_id=(select auth.uid()) or (select private.es_administrador()) or
 (c.assigned_professional_id=(select auth.uid()) and (select private.es_profesional())))));
drop policy if exists priority_messages_send_participants on public.priority_messages;
create policy priority_messages_send_participants on public.priority_messages for insert to authenticated
with check (sender_id=(select auth.uid()) and exists(select 1 from public.priority_conversations c
 where c.id=priority_messages.conversation_id and (c.requester_id=(select auth.uid()) or (select private.es_administrador()) or
 (c.assigned_professional_id=(select auth.uid()) and (select private.es_profesional())))));
