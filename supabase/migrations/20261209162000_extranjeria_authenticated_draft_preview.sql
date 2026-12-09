begin;
drop policy if exists ext_procedures_preview on public.ext_procedures;
create policy ext_procedures_preview on public.ext_procedures for select to authenticated
using (legal_review_status='draft' and enabled=false);
drop policy if exists ext_requirements_preview on public.ext_requirements;
create policy ext_requirements_preview on public.ext_requirements for select to authenticated
using (exists(select 1 from public.ext_procedures p where p.id=procedure_id and p.legal_review_status='draft' and p.enabled=false));
drop policy if exists ext_steps_preview on public.ext_steps;
create policy ext_steps_preview on public.ext_steps for select to authenticated
using (exists(select 1 from public.ext_procedures p where p.id=procedure_id and p.legal_review_status='draft' and p.enabled=false));
drop policy if exists ext_documents_preview on public.ext_documents;
create policy ext_documents_preview on public.ext_documents for select to authenticated
using (exists(select 1 from public.ext_procedures p where p.id=procedure_id and p.legal_review_status='draft' and p.enabled=false));
drop policy if exists ext_citations_preview on public.ext_citations;
create policy ext_citations_preview on public.ext_citations for select to authenticated
using (exists(select 1 from public.ext_procedures p where p.id=procedure_id and p.legal_review_status='draft' and p.enabled=false));
commit;