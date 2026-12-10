-- Security remediation prepared for controlled production rollout.
-- This migration is intentionally NOT applied to production during the current audit.
-- public.puede_usar_servicio is a SECURITY DEFINER entitlement helper. Anonymous
-- callers do not need to evaluate private role/override rules; authenticated users
-- retain the existing permission-check endpoint.

REVOKE EXECUTE ON FUNCTION public.puede_usar_servicio(text, text) FROM anon;

DO $$
BEGIN
  IF has_function_privilege('anon', 'public.puede_usar_servicio(text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Security check failed: anon can still execute puede_usar_servicio';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.puede_usar_servicio(text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Security check failed: authenticated lost required execution privilege';
  END IF;
END;
$$;
