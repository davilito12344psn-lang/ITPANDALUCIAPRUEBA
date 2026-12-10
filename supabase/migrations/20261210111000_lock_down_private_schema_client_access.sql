-- Restrict direct access to the private schema while preserving the public
-- Modelo 303 status endpoint and authenticated RLS helper calls.
-- Prepared for a controlled production rollout; NOT applied by this audit.
--
-- Rationale:
-- * private is explicitly granted USAGE to anon in the current production ACL.
-- * private.modelo303_normative_status_data is intentionally consumed through
--   public.modelo303_normative_status; the public wrapper is changed to
--   SECURITY DEFINER so anon no longer needs private schema access.
-- * authenticated retains schema USAGE and EXECUTE only on helpers referenced
--   by authenticated RLS policies / role checks.
-- * trigger functions do not need client EXECUTE grants after trigger creation.

CREATE OR REPLACE FUNCTION public.modelo303_normative_status()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT private.modelo303_normative_status_data();
$function$;

REVOKE ALL ON FUNCTION public.modelo303_normative_status() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.modelo303_normative_status() TO anon, authenticated;

REVOKE USAGE ON SCHEMA private FROM anon;

-- Helpers used by authenticated RLS policies and the authenticated service
-- permission resolver. Remove implicit PUBLIC/anon exposure; grant only to
-- authenticated. The function bodies remain SECURITY DEFINER with fixed paths.
REVOKE EXECUTE ON FUNCTION private.es_dueno_gestoria(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.es_dueno_gestoria(uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION private.es_miembro_gestoria_activa(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.es_miembro_gestoria_activa(uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION private.puede_gestionar_equipo_gestoria(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.puede_gestionar_equipo_gestoria(uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION private.mi_rol_plataforma() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.mi_rol_plataforma() TO authenticated;

-- Internal status data is now reachable only through the public wrapper.
REVOKE EXECUTE ON FUNCTION private.modelo303_normative_status_data() FROM PUBLIC, anon, authenticated, service_role;

-- Trigger entry points are not RPC endpoints. Their existing triggers continue
-- to invoke them; clients and service_role cannot call them as ordinary RPCs.
REVOKE EXECUTE ON FUNCTION private.audit_service_access_change() FROM PUBLIC, anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION private.marcar_expediente_eliminado() FROM PUBLIC, anon, authenticated, service_role;
REVOKE EXECUTE ON FUNCTION private.set_business_default_seats() FROM PUBLIC, anon, authenticated, service_role;

DO $$
BEGIN
  IF has_schema_privilege('anon', 'private', 'USAGE') THEN
    RAISE EXCEPTION 'Security check failed: anon retains USAGE on private schema';
  END IF;
  IF NOT has_schema_privilege('authenticated', 'private', 'USAGE') THEN
    RAISE EXCEPTION 'Security check failed: authenticated lost private schema USAGE required by RLS';
  END IF;
  IF NOT has_function_privilege('anon', 'public.modelo303_normative_status()', 'EXECUTE') THEN
    RAISE EXCEPTION 'Security check failed: public normative status endpoint is no longer callable';
  END IF;
  IF has_function_privilege('anon', 'private.modelo303_normative_status_data()', 'EXECUTE') THEN
    RAISE EXCEPTION 'Security check failed: private status helper remains directly executable by anon';
  END IF;
  IF NOT has_function_privilege('authenticated', 'private.es_dueno_gestoria(uuid)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'private.es_miembro_gestoria_activa(uuid)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'private.puede_gestionar_equipo_gestoria(uuid)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'private.mi_rol_plataforma()', 'EXECUTE') THEN
    RAISE EXCEPTION 'Security check failed: authenticated RLS helper execution grant missing';
  END IF;
  IF has_function_privilege('authenticated', 'private.audit_service_access_change()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'private.marcar_expediente_eliminado()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'private.set_business_default_seats()', 'EXECUTE') THEN
    RAISE EXCEPTION 'Security check failed: authenticated retains direct execution of trigger-only functions';
  END IF;
  IF NOT (SELECT prosecdef FROM pg_proc WHERE oid='public.modelo303_normative_status()'::regprocedure) THEN
    RAISE EXCEPTION 'Security check failed: public status wrapper is not SECURITY DEFINER';
  END IF;
END;
$$;
