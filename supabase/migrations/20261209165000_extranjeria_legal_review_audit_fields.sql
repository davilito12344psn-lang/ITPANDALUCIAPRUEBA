begin;
alter table public.ext_procedures add column if not exists legal_reviewed_at timestamptz;
alter table public.ext_procedures add column if not exists legal_reviewed_by uuid references auth.users(id);
alter table public.ext_procedures add column if not exists legal_review_note text not null default '';
alter table public.ext_documents add column if not exists reviewed_by uuid references auth.users(id);
alter table public.ext_documents add column if not exists reviewed_at timestamptz;
alter table public.ext_documents add column if not exists review_note text not null default '';
commit;