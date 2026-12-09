begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('immigration-case-documents','immigration-case-documents',false,10485760,array[
 'application/pdf','text/plain','text/csv',
 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
]::text[])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists immigration_case_docs_read_own on storage.objects;
create policy immigration_case_docs_read_own on storage.objects for select to authenticated
using(bucket_id='immigration-case-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists immigration_case_docs_upload_own on storage.objects;
create policy immigration_case_docs_upload_own on storage.objects for insert to authenticated
with check(bucket_id='immigration-case-documents' and (storage.foldername(name))[1]=(select auth.uid())::text and (select private.tiene_acceso_documentos_premium()));

drop policy if exists immigration_case_docs_delete_own on storage.objects;
create policy immigration_case_docs_delete_own on storage.objects for delete to authenticated
using(bucket_id='immigration-case-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;