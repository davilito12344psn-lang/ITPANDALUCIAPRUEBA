-- Restrict private helper execution to the authenticated role where RLS needs it.
-- Trigger functions are invoked by PostgreSQL triggers and do not need client EXECUTE.
REVOKE EXECUTE ON FUNCTION private.audit_service_access_change() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION private.es_dueno_gestoria(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.es_dueno_gestoria(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION private.es_miembro_gestoria_activa(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.es_miembro_gestoria_activa(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION private.marcar_expediente_eliminado() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION private.puede_gestionar_equipo_gestoria(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.puede_gestionar_equipo_gestoria(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION private.set_business_default_seats() FROM PUBLIC, anon, authenticated;
