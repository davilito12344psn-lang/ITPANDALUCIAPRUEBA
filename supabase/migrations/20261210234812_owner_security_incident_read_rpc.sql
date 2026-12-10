CREATE OR REPLACE FUNCTION public.list_security_incidents(p_limit integer DEFAULT 50)
RETURNS TABLE (
  id uuid,
  event_type text,
  severity text,
  source text,
  user_id uuid,
  details jsonb,
  created_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, private
AS $function$
  SELECT e.id, e.event_type, e.severity, e.source, e.user_id, e.details, e.created_at
  FROM private.security_incident_events AS e
  ORDER BY e.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 50), 100));
$function$;

REVOKE ALL ON FUNCTION public.list_security_incidents(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_security_incidents(integer) TO service_role;
