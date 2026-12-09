begin;
drop policy if exists ext_document_status_owner on public.ext_document_status;
create policy ext_document_status_owner on public.ext_document_status for select to authenticated
using (user_id=auth.uid() and private.ext_is_premium()
 and exists(select 1 from public.ext_sessions s where s.id=session_id and s.user_id=auth.uid()));
drop policy if exists ext_document_status_insert on public.ext_document_status;
create policy ext_document_status_insert on public.ext_document_status for insert to authenticated
with check (user_id=auth.uid() and private.ext_is_premium()
 and exists(select 1 from public.ext_sessions s join public.ext_documents d on d.procedure_id=s.procedure_id where s.id=session_id and s.user_id=auth.uid() and d.id=document_id));
drop policy if exists ext_document_status_update on public.ext_document_status;
create policy ext_document_status_update on public.ext_document_status for update to authenticated
using (user_id=auth.uid() and private.ext_is_premium()
 and exists(select 1 from public.ext_sessions s where s.id=session_id and s.user_id=auth.uid()))
with check (user_id=auth.uid() and private.ext_is_premium()
 and exists(select 1 from public.ext_sessions s join public.ext_documents d on d.procedure_id=s.procedure_id where s.id=session_id and s.user_id=auth.uid() and d.id=document_id));
commit;