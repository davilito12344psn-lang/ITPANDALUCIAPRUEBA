-- Private 15-minute scheduler for incident synchronization and PDF generation.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name='autonomous_guard_cron_token') THEN
    PERFORM vault.create_secret(encode(gen_random_bytes(32),'hex'),'autonomous_guard_cron_token','Private bearer token for AUTONOMOUS GUARD scheduled incident/PDF synchronization');
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.verify_autonomous_guard_cron_token(p_token text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, vault
AS $$
  SELECT COALESCE(
    (SELECT decrypted_secret = p_token
     FROM vault.decrypted_secrets
     WHERE name = 'autonomous_guard_cron_token'
     LIMIT 1),
    false
  );
$$;
REVOKE ALL ON FUNCTION public.verify_autonomous_guard_cron_token(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_autonomous_guard_cron_token(text) TO service_role;

DO $$
DECLARE v_job_id bigint;
BEGIN
  FOR v_job_id IN SELECT jobid FROM cron.job WHERE jobname='autonomous-guard-pdf-sync'
  LOOP
    PERFORM cron.unschedule(v_job_id);
  END LOOP;
  PERFORM cron.schedule(
    'autonomous-guard-pdf-sync',
    '*/15 * * * *',
    $job$
      SELECT net.http_post(
        url := (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name='project_url') || '/functions/v1/autonomous-guard-admin',
        headers := jsonb_build_object(
          'Content-Type','application/json',
          'apikey',(SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name='boe_monitor_publishable_key'),
          'x-autonomous-guard-token',(SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name='autonomous_guard_cron_token')
        ),
        body := jsonb_build_object('action','sync','source','supabase-cron','requested_at',now()),
        timeout_milliseconds := 120000
      );
    $job$
  );
END $$;

COMMENT ON FUNCTION public.verify_autonomous_guard_cron_token(text) IS 'Service-role-only verifier for AUTONOMOUS GUARD scheduled execution token.';
