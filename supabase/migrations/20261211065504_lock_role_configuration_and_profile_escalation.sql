-- Defense in depth: role and entitlement fields may only be changed through
-- the trusted server-side owner workflow. Browser sessions cannot self-escalate.
CREATE OR REPLACE FUNCTION private.prevent_profile_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO ''
AS $function$
BEGIN
  IF auth.uid() IS NOT NULL
     AND (
       NEW.es_admin IS DISTINCT FROM OLD.es_admin
       OR NEW.rango IS DISTINCT FROM OLD.rango
       OR NEW.nivel IS DISTINCT FROM OLD.nivel
     )
     AND NOT (
       private.es_propietario()
       AND coalesce(auth.jwt()->>'aal', 'aal1') = 'aal2'
     )
  THEN
    RAISE EXCEPTION 'Los roles y niveles de acceso solo pueden modificarse mediante el flujo seguro del propietario.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END
$function$;

REVOKE ALL ON FUNCTION private.prevent_profile_role_escalation()
  FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS prevent_profile_role_escalation ON public.perfiles;
CREATE TRIGGER prevent_profile_role_escalation
  BEFORE UPDATE OF es_admin, rango, nivel ON public.perfiles
  FOR EACH ROW EXECUTE FUNCTION private.prevent_profile_role_escalation();

-- The permission matrix is internal configuration. Runtime checks read it
-- through SECURITY DEFINER authorization functions, never from browser roles.
REVOKE ALL ON TABLE public.role_permissions FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS role_permissions_admin_delete ON public.role_permissions;
DROP POLICY IF EXISTS role_permissions_admin_insert ON public.role_permissions;
DROP POLICY IF EXISTS role_permissions_admin_read ON public.role_permissions;
DROP POLICY IF EXISTS role_permissions_admin_update ON public.role_permissions;

-- Explicitly keep profile role fields out of direct client writes even if
-- table-level grants are changed later by an unrelated migration.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.perfiles FROM PUBLIC, anon, authenticated;
