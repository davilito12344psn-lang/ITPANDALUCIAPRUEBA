CREATE TABLE IF NOT EXISTS private.official_tax_monitor_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checked_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL CHECK (status IN ('ok','partial','error')),
  pages_configured integer NOT NULL DEFAULT 0 CHECK (pages_configured BETWEEN 0 AND 100),
  pages_scanned integer NOT NULL DEFAULT 0 CHECK (pages_scanned BETWEEN 0 AND 100),
  changed_pages_pending_review integer NOT NULL DEFAULT 0 CHECK (changed_pages_pending_review BETWEEN 0 AND 100),
  failures jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(failures) = 'array'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS private.official_tax_page_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key text NOT NULL CHECK (page_key ~ '^[a-z0-9_-]{1,100}$'),
  previous_hash text NULL CHECK (previous_hash IS NULL OR previous_hash ~ '^[0-9a-f]{64}$'),
  current_hash text NOT NULL CHECK (current_hash ~ '^[0-9a-f]{64}$'),
  title text NOT NULL CHECK (length(title) <= 500),
  page_url text NOT NULL CHECK (length(page_url) <= 2048),
  summary text NOT NULL CHECK (length(summary) <= 2000),
  excerpt text NOT NULL DEFAULT '' CHECK (length(excerpt) <= 5000),
  review_status text NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending','reviewed','ignored')),
  detected_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz NULL,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (page_key, current_hash)
);
ALTER TABLE private.official_tax_monitor_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.official_tax_page_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.official_tax_monitor_runs, private.official_tax_page_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON TABLE private.official_tax_monitor_runs, private.official_tax_page_events TO service_role;
CREATE INDEX IF NOT EXISTS official_tax_monitor_runs_checked_at_idx ON private.official_tax_monitor_runs (checked_at DESC);
CREATE INDEX IF NOT EXISTS official_tax_page_events_pending_idx ON private.official_tax_page_events (review_status, detected_at DESC);
CREATE OR REPLACE FUNCTION public.record_official_tax_pages_scan(p_run jsonb, p_events jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, private
AS $function$
DECLARE v_event jsonb; v_count integer := 0; v_status text;
BEGIN
  IF p_run IS NULL OR jsonb_typeof(p_run) <> 'object' OR p_events IS NULL OR jsonb_typeof(p_events) <> 'array' THEN RAISE EXCEPTION 'INVALID_OFFICIAL_TAX_SCAN'; END IF;
  v_status := coalesce(p_run->>'status','error');
  IF v_status NOT IN ('ok','partial','error') THEN RAISE EXCEPTION 'INVALID_OFFICIAL_TAX_SCAN_STATUS'; END IF;
  INSERT INTO private.official_tax_monitor_runs (checked_at,status,pages_configured,pages_scanned,changed_pages_pending_review,failures)
  VALUES (coalesce((p_run->>'checked_at')::timestamptz,now()),v_status,
    greatest(0,least(100,coalesce((p_run->>'pages_configured')::integer,0))),
    greatest(0,least(100,coalesce((p_run->>'pages_scanned')::integer,0))),
    greatest(0,least(100,coalesce((p_run->>'changed_pages_pending_review')::integer,0))),
    coalesce(p_run->'failures','[]'::jsonb));
  FOR v_event IN SELECT value FROM jsonb_array_elements(p_events) LOOP
    INSERT INTO private.official_tax_page_events (page_key,previous_hash,current_hash,title,page_url,summary,excerpt)
    VALUES (v_event->>'page_key',nullif(v_event->>'previous_hash',''),v_event->>'current_hash',
      left(coalesce(v_event->>'title','Cambio en fuente oficial'),500),left(v_event->>'page_url',2048),
      left(coalesce(v_event->>'summary','Cambio detectado; requiere revisión humana.'),2000),left(coalesce(v_event->>'excerpt',''),5000))
    ON CONFLICT (page_key,current_hash) DO UPDATE SET last_seen_at=now();
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$function$;
CREATE OR REPLACE FUNCTION public.list_official_tax_page_events(p_limit integer DEFAULT 50)
RETURNS TABLE (id uuid,page_key text,title text,page_url text,summary text,excerpt text,review_status text,detected_at timestamptz)
LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog, private
AS $function$
  SELECT e.id,e.page_key,e.title,e.page_url,e.summary,e.excerpt,e.review_status,e.detected_at
  FROM private.official_tax_page_events e
  ORDER BY (e.review_status='pending') DESC,e.detected_at DESC
  LIMIT GREATEST(1,LEAST(COALESCE(p_limit,50),100));
$function$;
REVOKE ALL ON FUNCTION public.record_official_tax_pages_scan(jsonb,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_official_tax_pages_scan(jsonb,jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.list_official_tax_page_events(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_official_tax_page_events(integer) TO service_role;
