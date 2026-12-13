-- Keep AUTONOMOUS GUARD report regeneration working for the service-role Edge Function.
-- The table remains private; this only grants UPDATE to the trusted server-side role.
GRANT UPDATE ON TABLE public.autonomous_guard_reports TO service_role;
