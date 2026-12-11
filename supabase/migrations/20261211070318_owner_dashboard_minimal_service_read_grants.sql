GRANT SELECT (id, email, nivel, rango, es_admin, creado_en)
  ON TABLE public.perfiles TO service_role;

GRANT SELECT (id, user_id, plan_code, status, billing_period, starts_at, ends_at, created_at, updated_at)
  ON TABLE public.user_subscriptions TO service_role;

GRANT SELECT (id, owner_user_id, plan_code, account_type, legal_name, status)
  ON TABLE public.business_accounts TO service_role;

GRANT SELECT (user_id, business_id, status)
  ON TABLE public.business_members TO service_role;

GRANT SELECT (service_key, service_name, area, description, access_class, is_active, updated_at)
  ON TABLE public.service_catalog TO service_role;

GRANT SELECT (id, codigo, titulo, area, estado, fecha_apertura, fecha_actualizacion, deleted_at)
  ON TABLE public.expedientes TO service_role;

GRANT SELECT (started_at, finished_at, status, sources_checked, sources_changed, errors)
  ON TABLE public.ext_monitor_runs TO service_role;
