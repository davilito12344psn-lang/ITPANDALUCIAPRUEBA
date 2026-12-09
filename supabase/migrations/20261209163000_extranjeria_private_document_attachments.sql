begin;
alter table public.ext_document_status add column if not exists file_path text;
alter table public.ext_document_status add column if not exists file_name text;
alter table public.ext_document_status add column if not exists file_size bigint;
alter table public.ext_document_status add column if not exists file_mime text;
alter table public.ext_document_status add column if not exists uploaded_at timestamptz;
do $$
begin
 if not exists(select 1 from pg_constraint where conname='ext_document_status_private_file_path') then
  alter table public.ext_document_status add constraint ext_document_status_private_file_path
   check (file_path is null or (split_part(file_path,'/',1)=user_id::text and position('..' in file_path)=0));
 end if;
 if not exists(select 1 from pg_constraint where conname='ext_document_status_file_size_limit') then
  alter table public.ext_document_status add constraint ext_document_status_file_size_limit
   check (file_size is null or file_size between 1 and 10485760);
 end if;
 if not exists(select 1 from pg_constraint where conname='ext_document_status_file_mime_allowed') then
  alter table public.ext_document_status add constraint ext_document_status_file_mime_allowed
   check (file_mime is null or file_mime in ('application/pdf','text/plain','text/csv','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'));
 end if;
end $$;
commit;