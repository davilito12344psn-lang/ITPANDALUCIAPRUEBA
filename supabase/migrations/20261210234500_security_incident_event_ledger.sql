CREATE TABLE IF NOT EXISTS private.security_incident_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL CHECK (event_type IN ('rate_limit_block','invalid_origin','invalid_auth','monitor_failure','suspicious_activity')),
  severity text NOT NULL DEFAULT 'medium' CHECK (severity IN ('low','medium','high','critical')),
  source text NOT NULL CHECK (source ~ '^[a-z0-9_-]{1,60}$'),
  ip_hash text NULL CHECK (ip_hash IS NULL OR ip_hash ~ '^[0-9a-f]{64}$'),
  user_id uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (pg_column_size(details) <= 4096),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE private.security_incident_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.security_incident_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON TABLE private.security_incident_events TO service_role;
CREATE INDEX IF NOT EXISTS security_incident_events_created_at_idx
  ON private.security_incident_events (created_at DESC);
CREATE INDEX IF NOT EXISTS security_incident_events_type_created_idx
  ON private.security_incident_events (event_type, created_at DESC);

CREATE OR REPLACE FUNCTION public.record_security_incident(
  p_event_type text,
  p_severity text,
  p_source text,
  p_ip_hash text DEFAULT NULL,
  p_user_id uuid DEFAULT NULL,
  p_details jsonb DEFAULT '{}'::jsonb
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, private, auth
AS $function$
DECLARE
  v_id uuid;
BEGIN
  IF p_event_type NOT IN ('rate_limit_block','invalid_origin','invalid_auth','monitor_failure','suspicious_activity')
     OR p_severity NOT IN ('low','medium','high','critical')
     OR p_source IS NULL OR p_source !~ '^[a-z0-9_-]{1,60}$'
     OR (p_ip_hash IS NOT NULL AND p_ip_hash !~ '^[0-9a-f]{64}$')
     OR p_details IS NULL OR jsonb_typeof(p_details) <> 'object'
     OR pg_column_size(p_details) > 4096 THEN
    RAISE EXCEPTION 'INVALID_SECURITY_EVENT';
  END IF;

  INSERT INTO private.security_incident_events
    (event_type, severity, source, ip_hash, user_id, details)
  VALUES
    (p_event_type, p_severity, p_source, p_ip_hash, p_user_id, p_details)
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.record_security_incident(text,text,text,text,uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_security_incident(text,text,text,text,uuid,jsonb) TO service_role;
