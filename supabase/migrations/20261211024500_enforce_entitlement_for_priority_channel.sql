-- Priority support must follow current entitlement, not a stale profile label.
-- Suspended accounts must not create priority conversations, regardless of role.
CREATE OR REPLACE FUNCTION private.puede_usar_canal_prioritario()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private', 'auth'
AS $function$
  SELECT auth.uid() IS NOT NULL
    AND NOT private.mi_cuenta_suspendida()
    AND (
      private.es_administrador()
      OR private.es_profesional()
      OR private.user_has_plan_entitlement(auth.uid(), 'priority_support')
    );
$function$;
REVOKE EXECUTE ON FUNCTION private.puede_usar_canal_prioritario() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.puede_usar_canal_prioritario() TO authenticated;
