-- AUTONOMOUS GUARD: individual proposals and owner decisions
create table if not exists public.autonomous_guard_proposals (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.autonomous_guard_incidents(id) on delete restrict,
  proposal_no bigint generated always as identity unique,
  category text not null check (category in ('technical','calculator','legislative','security','quality','other')),
  territory_code text,
  calculator_key text,
  rule_key text,
  title text not null check (length(title) between 1 and 240),
  rationale text not null default '' check (length(rationale) <= 8000),
  legal_sources jsonb not null default '[]'::jsonb check (jsonb_typeof(legal_sources) = 'array'),
  evidence jsonb not null default '{}'::jsonb check (jsonb_typeof(evidence) = 'object'),
  proposed_change text not null default '' check (length(proposed_change) <= 12000),
  patch_diff text,
  target_files text[] not null default '{}',
  test_plan jsonb not null default '[]'::jsonb check (jsonb_typeof(test_plan) = 'array'),
  patch_sha256 text,
  status text not null default 'pending_review' check (status in ('pending_review','approved','rejected','queued','implementing','pr_open','merged','failed','withdrawn')),
  created_by text not null default 'autonomous_guard',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  decision_note text,
  github_pr_url text,
  github_pr_number integer,
  implementation_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint autonomous_guard_proposals_legal_sources_size check (pg_column_size(legal_sources) <= 24000),
  constraint autonomous_guard_proposals_evidence_size check (pg_column_size(evidence) <= 24000),
  constraint autonomous_guard_proposals_test_plan_size check (pg_column_size(test_plan) <= 12000),
  constraint autonomous_guard_proposals_patch_size check (patch_diff is null or length(patch_diff) <= 120000)
);
create index if not exists autonomous_guard_proposals_status_idx on public.autonomous_guard_proposals(status, created_at);
create index if not exists autonomous_guard_proposals_incident_idx on public.autonomous_guard_proposals(incident_id, created_at);
create table if not exists public.autonomous_guard_decisions (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.autonomous_guard_proposals(id) on delete restrict,
  actor_user_id uuid not null references auth.users(id),
  decision text not null check (decision in ('approved','rejected')),
  note text not null default '' check (length(note) <= 4000),
  proposal_sha256 text,
  created_at timestamptz not null default now()
);
create index if not exists autonomous_guard_decisions_proposal_idx on public.autonomous_guard_decisions(proposal_id, created_at);
alter table public.autonomous_guard_proposals enable row level security;
alter table public.autonomous_guard_decisions enable row level security;
revoke all on public.autonomous_guard_proposals from anon, authenticated;
revoke all on public.autonomous_guard_decisions from anon, authenticated;
grant all on public.autonomous_guard_proposals to service_role;
grant all on public.autonomous_guard_decisions to service_role;
create or replace function public.decide_autonomous_guard_proposal(
  p_proposal_id uuid,p_actor_user_id uuid,p_decision text,p_note text default '',p_patch_sha256 text default null
) returns public.autonomous_guard_proposals
language plpgsql security definer set search_path = public, pg_temp
as $$
declare proposal public.autonomous_guard_proposals;
begin
  if p_decision not in ('approved','rejected') then raise exception 'Decision must be approved or rejected'; end if;
  select * into proposal from public.autonomous_guard_proposals where id=p_proposal_id for update;
  if not found then raise exception 'Proposal not found'; end if;
  if proposal.status <> 'pending_review' then raise exception 'Proposal is no longer pending review'; end if;
  if p_decision='approved' then
    if proposal.patch_diff is null or length(proposal.patch_diff)<20 then raise exception 'Proposal has no executable patch'; end if;
    if proposal.patch_sha256 is null or proposal.patch_sha256<>p_patch_sha256 then raise exception 'Proposal patch integrity check failed'; end if;
  end if;
  update public.autonomous_guard_proposals set status=p_decision,reviewed_by=p_actor_user_id,reviewed_at=now(),
    decision_note=left(coalesce(p_note,''),4000),updated_at=now()
    where id=p_proposal_id returning * into proposal;
  insert into public.autonomous_guard_decisions(proposal_id,actor_user_id,decision,note,proposal_sha256)
    values(p_proposal_id,p_actor_user_id,p_decision,left(coalesce(p_note,''),4000),proposal.patch_sha256);
  return proposal;
end; $$;
revoke all on function public.decide_autonomous_guard_proposal(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.decide_autonomous_guard_proposal(uuid,uuid,text,text,text) to service_role;

create or replace function public.claim_autonomous_guard_proposal()
returns public.autonomous_guard_proposals
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare proposal public.autonomous_guard_proposals;
begin
  select * into proposal
  from public.autonomous_guard_proposals
  where status='approved'
  order by created_at asc
  for update skip locked
  limit 1;
  if not found then return null; end if;
  update public.autonomous_guard_proposals
  set status='implementing',updated_at=now()
  where id=proposal.id
  returning * into proposal;
  return proposal;
end;
$$;
revoke all on function public.claim_autonomous_guard_proposal() from public,anon,authenticated;
grant execute on function public.claim_autonomous_guard_proposal() to service_role;
