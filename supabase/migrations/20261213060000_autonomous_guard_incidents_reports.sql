-- AUTONOMOUS GUARD: private incident ledger and PDF report metadata.
CREATE TABLE IF NOT EXISTS public.autonomous_guard_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_ref text NOT NULL UNIQUE CHECK (length(source_ref) BETWEEN 1 AND 180),
  category text NOT NULL CHECK (category IN ('technical','calculator','legislative','security','quality','other')),
  severity text NOT NULL DEFAULT 'medium' CHECK (severity IN ('low','medium','high','critical')),
  status text NOT NULL DEFAULT 'detected' CHECK (status IN ('detected','diagnosing','fix_proposed','testing','fixed','verified','published','reverted','needs_review')),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 240),
  summary text NOT NULL DEFAULT '' CHECK (length(summary) <= 5000),
  cause text NOT NULL DEFAULT '' CHECK (length(cause) <= 5000),
  correction text NOT NULL DEFAULT '' CHECK (length(correction) <= 5000),
  affected_service text NOT NULL DEFAULT '' CHECK (length(affected_service) <= 240),
  source_url text NULL CHECK (source_url IS NULL OR length(source_url) <= 2048),
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(evidence) = 'object' AND pg_column_size(evidence) <= 12000),
  detected_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz NULL
);
CREATE INDEX IF NOT EXISTS autonomous_guard_incidents_detected_idx
  ON public.autonomous_guard_incidents (detected_at DESC);
CREATE INDEX IF NOT EXISTS autonomous_guard_incidents_status_idx
  ON public.autonomous_guard_incidents (status, severity, detected_at DESC);

CREATE TABLE IF NOT EXISTS public.autonomous_guard_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES public.autonomous_guard_incidents(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE CHECK (length(storage_path) <= 500),
  file_name text NOT NULL CHECK (length(file_name) <= 240),
  sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  generated_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object' AND pg_column_size(metadata) <= 4000),
  UNIQUE (incident_id)
);
ALTER TABLE public.autonomous_guard_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.autonomous_guard_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.autonomous_guard_incidents, public.autonomous_guard_reports FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.autonomous_guard_incidents TO service_role;
GRANT SELECT, INSERT ON TABLE public.autonomous_guard_reports TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('autonomous-guard-reports','autonomous-guard-reports',false,5242880,ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET public=false, file_size_limit=5242880, allowed_mime_types=ARRAY['application/pdf'];

COMMENT ON TABLE public.autonomous_guard_incidents IS 'Incidencias técnicas, fiscales y normativas del sistema AUTONOMOUS GUARD; solo acceso servidor.';
COMMENT ON TABLE public.autonomous_guard_reports IS 'Metadatos de informes PDF privados generados por AUTONOMOUS GUARD.';
