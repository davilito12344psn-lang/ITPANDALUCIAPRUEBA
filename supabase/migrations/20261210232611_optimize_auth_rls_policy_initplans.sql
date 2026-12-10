drop policy if exists business_accounts_owner_insert on public.business_accounts;
create policy business_accounts_owner_insert on public.business_accounts
for insert to authenticated
with check (owner_user_id = (select auth.uid()) and status = 'pending');

drop policy if exists business_accounts_read_members on public.business_accounts;
create policy business_accounts_read_members on public.business_accounts
for select to authenticated
using (
  owner_user_id = (select auth.uid())
  or (select private.es_administrador())
  or (select private.es_miembro_gestoria_activa(id))
);

drop policy if exists business_members_read_self_or_admin on public.business_members;
create policy business_members_read_self_or_admin on public.business_members
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select private.es_administrador())
  or (select private.es_dueno_gestoria(business_id))
);

drop policy if exists professional_applications_self_insert on public.professional_applications;
create policy professional_applications_self_insert on public.professional_applications
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
);

drop policy if exists professional_applications_self_read on public.professional_applications;
create policy professional_applications_self_read on public.professional_applications
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select private.es_administrador())
);

drop policy if exists user_service_overrides_self_read on public.user_service_overrides;
create policy user_service_overrides_self_read on public.user_service_overrides
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select private.es_administrador())
);

drop policy if exists user_subscriptions_self_read on public.user_subscriptions;
create policy user_subscriptions_self_read on public.user_subscriptions
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select private.es_administrador())
);
