drop policy if exists role_permissions_admin_manage on public.role_permissions;
create policy role_permissions_admin_insert on public.role_permissions for insert to authenticated
with check ((select private.es_administrador()));
create policy role_permissions_admin_update on public.role_permissions for update to authenticated
using ((select private.es_administrador())) with check ((select private.es_administrador()));
create policy role_permissions_admin_delete on public.role_permissions for delete to authenticated
using ((select private.es_administrador()));

drop policy if exists service_catalog_admin_manage on public.service_catalog;
create policy service_catalog_admin_insert on public.service_catalog for insert to authenticated
with check ((select private.es_administrador()));
create policy service_catalog_admin_update on public.service_catalog for update to authenticated
using ((select private.es_administrador())) with check ((select private.es_administrador()));
create policy service_catalog_admin_delete on public.service_catalog for delete to authenticated
using ((select private.es_administrador()));

drop policy if exists user_service_overrides_admin_manage on public.user_service_overrides;
create policy user_service_overrides_admin_insert on public.user_service_overrides for insert to authenticated
with check ((select private.es_administrador()));
create policy user_service_overrides_admin_update on public.user_service_overrides for update to authenticated
using ((select private.es_administrador())) with check ((select private.es_administrador()));
create policy user_service_overrides_admin_delete on public.user_service_overrides for delete to authenticated
using ((select private.es_administrador()));

drop policy if exists user_subscriptions_admin_manage on public.user_subscriptions;
create policy user_subscriptions_admin_insert on public.user_subscriptions for insert to authenticated
with check ((select private.es_administrador()));
create policy user_subscriptions_admin_update on public.user_subscriptions for update to authenticated
using ((select private.es_administrador())) with check ((select private.es_administrador()));
create policy user_subscriptions_admin_delete on public.user_subscriptions for delete to authenticated
using ((select private.es_administrador()));
