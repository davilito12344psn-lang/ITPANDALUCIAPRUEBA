drop policy if exists premium_docs_read_own on storage.objects;

create policy premium_docs_read_own
on storage.objects
for select
to authenticated
using (
  bucket_id = 'premium-calculator-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select private.tiene_acceso_documentos_premium())
);
