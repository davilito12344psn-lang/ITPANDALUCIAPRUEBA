CREATE OR REPLACE FUNCTION private.user_meets_service_access_class(p_access_class text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private', 'auth'
AS $function$
  SELECT NOT private.mi_cuenta_suspendida()
     AND CASE
      WHEN p_access_class='public' THEN true
      WHEN p_access_class='admin' THEN private.es_propietario() OR private.es_administrador()
      WHEN p_access_class='paid' THEN EXISTS (
        SELECT 1 FROM private.user_plan_assignments a
        WHERE a.user_id=auth.uid() AND a.status='active'
          AND a.plan_code IN ('particular','premium','autonomo','profesional','gestoria')
          AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
      ) OR EXISTS (
        SELECT 1 FROM public.user_subscriptions us
        WHERE us.user_id=auth.uid() AND us.status='active'
          AND us.plan_code IN ('particular','premium','autonomo','profesional','gestoria')
          AND (us.starts_at IS NULL OR us.starts_at<=now()) AND (us.ends_at IS NULL OR us.ends_at>now())
      )
      WHEN p_access_class='premium' THEN EXISTS (
        SELECT 1 FROM private.user_plan_assignments a WHERE a.user_id=auth.uid()
          AND a.status='active' AND a.plan_code IN ('premium','autonomo','profesional','gestoria')
          AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
      ) OR EXISTS (
        SELECT 1 FROM public.user_subscriptions us WHERE us.user_id=auth.uid()
          AND us.status='active' AND us.plan_code IN ('premium','autonomo','profesional','gestoria')
          AND (us.starts_at IS NULL OR us.starts_at<=now()) AND (us.ends_at IS NULL OR us.ends_at>now())
      )
      WHEN p_access_class='professional' THEN EXISTS (
        SELECT 1 FROM private.user_plan_assignments a WHERE a.user_id=auth.uid()
          AND a.status='active' AND a.plan_code IN ('profesional','gestoria')
          AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
      ) OR EXISTS (
        SELECT 1 FROM public.user_subscriptions us WHERE us.user_id=auth.uid()
          AND us.status='active' AND us.plan_code IN ('profesional','gestoria')
          AND (us.starts_at IS NULL OR us.starts_at<=now()) AND (us.ends_at IS NULL OR us.ends_at>now())
      )
      WHEN p_access_class='business' THEN EXISTS (
        SELECT 1 FROM public.business_accounts ba
        WHERE ba.status='active' AND ba.plan_code='gestoria'
          AND (ba.owner_user_id=auth.uid() OR private.es_miembro_gestoria_activa(ba.id))
      )
      ELSE false
     END;
$function$;

CREATE OR REPLACE FUNCTION private.user_meets_service_access_class(p_service_key text, p_access_class text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private', 'auth'
AS $function$
  SELECT NOT private.mi_cuenta_suspendida()
     AND CASE
      WHEN private.es_propietario() AND coalesce(auth.jwt()->>'aal','aal1')='aal2' THEN true
      WHEN private.es_administrador() THEN true
      WHEN p_access_class='public' THEN true
      WHEN p_access_class='admin' THEN false
      WHEN p_service_key IN ('personal_tax_tools','personal_vault','personal_reports','document_templates') THEN private.user_has_plan_entitlement(auth.uid(),'personal_tools')
      WHEN p_service_key='irpf_advanced' THEN private.user_has_plan_entitlement(auth.uid(),'advanced_irpf')
      WHEN p_service_key='priority_support' THEN private.user_has_plan_entitlement(auth.uid(),'priority_support')
      WHEN p_service_key IN ('regional_simulators','tax_assistant','inheritance_tools','itp_tools','immigration_casework') THEN private.user_has_plan_entitlement(auth.uid(),'premium_calculators')
      WHEN p_service_key IN ('agrarian_tools','autonomo_exercise_history','autonomo_fiscal_calendar','autonomo_obligation_control','autonomo_tax_models') THEN private.user_has_plan_entitlement(auth.uid(),'self_employed_tools')
      WHEN p_service_key='corporate_tax_tools' THEN private.user_has_plan_entitlement(auth.uid(),'sociedades')
      WHEN p_service_key='professional_analysis' THEN private.user_has_plan_entitlement(auth.uid(),'professional_tools')
      WHEN p_service_key='professional_reports' THEN private.user_has_plan_entitlement(auth.uid(),'reports')
      WHEN p_service_key IN ('client_case_management','client_directory') THEN private.user_has_plan_entitlement(auth.uid(),'client_management')
        AND EXISTS(SELECT 1 FROM public.business_accounts ba WHERE ba.status='active' AND ba.plan_code='gestoria' AND (ba.owner_user_id=auth.uid() OR private.es_miembro_gestoria_activa(ba.id)))
      WHEN p_service_key='team_management' THEN private.user_has_plan_entitlement(auth.uid(),'team_management')
        AND EXISTS(SELECT 1 FROM public.business_accounts ba WHERE ba.status='active' AND ba.plan_code='gestoria' AND (ba.owner_user_id=auth.uid() OR private.es_miembro_gestoria_activa(ba.id)))
      WHEN p_access_class='paid' THEN private.user_has_plan_entitlement(auth.uid(),'personal_tools')
      WHEN p_access_class='premium' THEN private.user_has_plan_entitlement(auth.uid(),'premium_calculators')
      WHEN p_access_class='professional' THEN private.user_has_plan_entitlement(auth.uid(),'professional_tools')
      WHEN p_access_class='business' THEN private.user_has_plan_entitlement(auth.uid(),'client_management')
      ELSE false
     END;
$function$;

CREATE OR REPLACE FUNCTION public.has_plan_entitlement(p_feature text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'private', 'auth'
AS $function$
  SELECT auth.uid() IS NOT NULL
     AND NOT private.mi_cuenta_suspendida()
     AND private.user_has_plan_entitlement(auth.uid(), p_feature);
$function$;
