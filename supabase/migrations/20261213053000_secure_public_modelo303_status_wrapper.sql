-- Preserve the intentionally public, aggregate-only Modelo 303 monitor status endpoint.
-- The private helper remains inaccessible to anon/authenticated; this wrapper executes
-- with its owner privileges and exposes only the fixed aggregate JSON payload.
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
