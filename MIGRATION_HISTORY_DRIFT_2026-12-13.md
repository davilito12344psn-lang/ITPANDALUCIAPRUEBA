# Reconciliación de historial de migraciones — 13-12-2026

## Resultado de comparación
Se comparó la carpeta `supabase/migrations` de la rama de auditoría con el historial de migraciones aplicado que devuelve Supabase. Para evitar falsos desajustes, se normalizaron prefijos temporales repetidos de 14 dígitos en los nombres.

| Concepto | Recuento |
|---|---:|
| Archivos SQL en el repositorio | 76 |
| Migraciones registradas como aplicadas en Supabase | 135 |
| Coincidencias por nombre normalizado | 67 |
| Registros aplicados sin archivo coincidente exacto | 68 |
| Archivos del repositorio sin registro aplicado coincidente | 8 |

**Interpretación:** existe una diferencia relevante entre el historial remoto y los archivos SQL versionados. Un nombre no coincidente no demuestra por sí solo que falte una operación de esquema: puede tratarse de una migración aplicada directamente, renombrada, sustituida o consolidada. Sin embargo, el historial actual no permite reproducir de forma fiable todas las migraciones a partir del repositorio.

## Migraciones aplicadas sin archivo coincidente
- `20261208063327_client_messaging_and_tax_notices`
- `20261208091526_expedientes_y_notificaciones_cliente`
- `20261208095250_least_privilege_hardening_and_fk_indexes`
- `20261208103146_member_ranks_and_owner_only_admin_assignment`
- `20261208103314_rate_limit_contact_email_notifications`
- `20261208103543_protect_owner_from_self_rank_change`
- `20261208103635_grant_admin_rls_helper_to_authenticated`
- `20261208104529_require_mfa_for_owner_rank_changes`
- `20261208104722_require_mfa_for_admin_document_storage`
- `20261208105109_restore_mfa_requirement_in_admin_helper`
- `20261208105220_store_member_rank_on_messages_and_invoker_rank_lookup`
- `20261208105900_allow_members_to_remove_own_expired_document_uploads`
- `20261208105942_secure_email_rate_limit_with_private_trigger`
- `20261208110029_move_owner_member_management_to_server_function`
- `20261208110334_explicit_service_role_policy_for_owner_registry`
- `20261208124810_add_sucesiones_area_to_expedientes`
- `20261208232810_boe_modelo303_daily_normative_monitor`
- `20261208233444_official_tax_pages_monitor`
- `20261209011649_create_central_legal_normative_monitor`
- `20261209011829_store_full_legal_text_and_article_versions`
- `20261209011902_create_extranjeria_premium_advisory_engine_schema`
- `20261209013310_add_boe_daily_sumario_discovery`
- `20261209015008_create_extranjeria_document_checklists`
- `20261209015646_add_private_extranjeria_session_document_tracking`
- `20261209020017_add_verified_legal_citations_for_document_checklists`
- `20261209020104_add_official_urls_to_document_article_citations`
- `20261209020212_automatically_suspend_extranjeria_advice_when_articles_change`
- `20261209205728_harden_modelo303_normative_status_rpc`
- `20261209205916_optimize_extranjeria_rls_auth_uid_policies`
- `20261209210653_consolidate_extranjeria_select_rls_policies`
- `20261209210705_merge_extranjeria_admin_select_policies`
- `20261209210835_restrict_extranjeria_draft_preview_to_admins`
- `20261210034419_creator_global_case_visibility_and_soft_delete`
- `20261210034428_hide_deleted_cases_from_clients_and_professionals`
- `20261210034537_grant_rls_guarded_soft_delete_expedientes`
- `20261210035045_enable_rls_on_private_control_tables`
- `20261210092850_preserve_professional_member_rank`
- `20261210093230_persistent_site_assistant_rate_limit`
- `20261210093307_cleanup_site_assistant_rate_limits`
- `20261210093541_harden_extranjeria_entitlements_and_storage`
- `20261210093625_extranjeria_rate_limit_and_suspension_gate`
- `20261210093800_restrict_extranjeria_rate_limit_to_edge_service`
- `20261210093842_index_extranjeria_foreign_keys`
- `20261210095552_fix_site_visitor_cleanup_trigger`
- `20261210095627_secure_site_visitor_service_rpcs`
- `20261210100500_central_service_catalog_and_role_access_matrix`
- `20261210100533_subscription_and_business_role_entitlements`
- `20261210100557_fix_business_membership_rls_and_combined_entitlements`
- `20261210100610_include_business_account_owners_in_entitlements`
- `20261210100630_service_access_audit_and_application_constraints`
- `20261210100654_tighten_business_seat_limits`
- `20261210102750_introduce_plan_based_entitlements`
- `20261210102823_owner_controlled_plan_assignment_rpc`
- `20261210102852_atomic_owner_role_and_plan_assignment`
- `20261210103149_restrict_service_access_rpc_to_authenticated_users`
- `20261210103151_owner_plan_assignment_read_api`
- `20261210103309_restrict_private_plan_entitlement_helper`
- `20261210103318_atomic_owner_rank_and_plan_assignment`
- `20261210103410_require_aal2_for_priority_and_restore_admin_rpcs`
- `20261210103749_restrict_owner_rank_rpc_to_service_role`
- `20261210103841_unify_role_resolution_with_plan_assignments`
- `20261210104244_require_aal2_for_owner_service_entitlements`
- `20261210104302_restore_authenticated_execute_on_service_check`
- `20261210104340_enforce_plan_tier_on_service_access`
- `20261210104421_separate_role_assignment_from_paid_plan_activation`
- `20261210104552_bind_each_service_to_minimum_paid_plan`
- `20261210104611_unify_legacy_and_owner_plan_entitlements`
- `20261210231609_privacy_restrict_public_module_catalog_rpc`

## Archivos SQL sin registro aplicado coincidente
- `20261208113000_member_ranks_owner_roles.sql`
- `20261208114000_email_notifications_rate_limit.sql`
- `20261208130000_store_member_rank_on_messages.sql`
- `20261208131000_secure_email_rate_limit_events.sql`
- `20261208140000_move_owner_assignment_to_edge_function.sql`
- `20261210000000_create_vehicle_price_tables_2026.sql`
- `20261210173000_one_time_module_access.sql`
- `20261210174500_harden_module_purchase_review.sql`

## Medida de seguridad
- No ejecutar `supabase db push`, no reaplicar migraciones y no eliminar archivos SQL hasta reconciliar cada entrada.
- Para cada migración sin archivo, buscar primero el contenido original en el historial Git, ramas anteriores, registros de trabajo y cambios aplicados.
- Si no existe el SQL original, reconstruirlo desde el estado actual de PostgreSQL y contrastarlo con el cambio histórico antes de archivarlo.
- Comprobar si los ocho archivos no aplicados son borradores, duplicados o cambios todavía pendientes; no aplicarlos automáticamente.
- Tras la reconciliación, generar un inventario versionado y ejecutar una comparación de esquema en una rama Supabase aislada.

**Estado:** hallazgo abierto. No se ha modificado el esquema de producción ni el historial remoto de migraciones.
