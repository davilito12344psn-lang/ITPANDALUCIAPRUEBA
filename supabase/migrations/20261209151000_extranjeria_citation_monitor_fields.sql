begin;
alter table public.ext_citations add column if not exists document_id uuid references public.ext_documents(id) on delete cascade;
alter table public.ext_sources add column if not exists last_content_hash text;
alter table public.ext_sources add column if not exists last_etag text;
alter table public.ext_sources add column if not exists last_modified text;
create index if not exists ext_citations_document_idx on public.ext_citations(document_id);
commit;