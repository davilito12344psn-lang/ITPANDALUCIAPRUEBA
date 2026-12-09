begin;
alter table public.ext_citations add column if not exists verified_source_hash text;
commit;