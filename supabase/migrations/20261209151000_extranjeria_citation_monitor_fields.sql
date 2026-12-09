begin;
alter table public.ext_citations add column if not exists document_id uuid references public.ext_documents(id) on delete cascade;
alter table public.ext_sources add column if not exists last_content_hash text;
alter table public.ext_sources add column if not exists last_etag text;
alter table public.ext_sources add column if not exists last_modified text;
create index if not exists ext_citations_document_idx on public.ext_citations(document_id);
commit;
begin;
insert into public.ext_citations(procedure_id,document_id,source_id,article_ref,exact_quote,legal_effect,source_url,legal_review_status,hash_current,quote_current)
select d.procedure_id,d.id,
 case when p.slug='nacionalidad-residencia' then 'justicia-nacionalidad' else 'boe-reglamento' end,
 'Pendiente de identificar artículo exacto para: '||d.document_name,
 null,
 'Pendiente de localizar fundamento legal específico, comprobar texto oficial vigente y justificar aplicabilidad a este documento.',
 case when p.slug='nacionalidad-residencia' then 'https://www.mjusticia.gob.es/' else 'https://www.boe.es/buscar/act.php?id=BOE-A-2024-24099' end,
 'pending_review',false,false
from public.ext_documents d
join public.ext_procedures p on p.id=d.procedure_id
where not exists(select 1 from public.ext_citations c where c.document_id=d.id);
commit;