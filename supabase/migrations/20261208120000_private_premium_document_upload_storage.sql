create or replace function private.tiene_acceso_documentos_premium()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, private, auth
as $$
 select auth.uid() is not null and exists (
   select 1 from public.perfiles p
   where p.id=auth.uid() and ((p.es_admin=true and coalesce(auth.jwt()->>'aal','aal1')='aal2') or (p.es_admin is not true and p.nivel='premium'))
 );
$$;
revoke all on function private.tiene_acceso_documentos_premium() from public, anon, authenticated;
grant execute on function private.tiene_acceso_documentos_premium() to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('premium-calculator-documents','premium-calculator-documents',false,10485760,array[
'application/pdf','text/plain','text/csv',
'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
]::text[])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "premium_docs_read_own" on storage.objects;
create policy "premium_docs_read_own" on storage.objects for select to authenticated
using(bucket_id='premium-calculator-documents' and (storage.foldername(name))[1]=(select auth.uid())::text and (select private.tiene_acceso_documentos_premium()));
drop policy if exists "premium_docs_upload_own" on storage.objects;
create policy "premium_docs_upload_own" on storage.objects for insert to authenticated
with check(bucket_id='premium-calculator-documents' and (storage.foldername(name))[1]=(select auth.uid())::text and (select private.tiene_acceso_documentos_premium()));
drop policy if exists "premium_docs_delete_own" on storage.objects;
create policy "premium_docs_delete_own" on storage.objects for delete to authenticated
using(bucket_id='premium-calculator-documents' and (storage.foldername(name))[1]=(select auth.uid())::text and (select private.tiene_acceso_documentos_premium()));
