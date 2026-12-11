-- Keep the private Modelo 303 monitor aggregate inaccessible to client roles.
-- The function reads internal monitor tables and has no client-facing API contract.
REVOKE EXECUTE ON FUNCTION private.modelo303_normative_status_data() FROM PUBLIC, anon, authenticated;
