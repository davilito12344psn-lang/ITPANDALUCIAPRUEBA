CREATE OR REPLACE FUNCTION public.owner_list_role_change_audit(
  p_actor_user_id uuid,
  p_limit integer DEFAULT 50
)
RETURNS TABLE(
  id bigint,
  actor_user_id uuid,
  target_user_id uuid,
  old_rank text,
  old_is_admin boolean,
  new_rank text,
  new_is_admin boolean,
  requested_plan_code text,
  requested_plan_status text,
  payment_verified boolean,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private', 'auth'
AS $function$
BEGIN
  IF p_actor_user_id IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.owner_registry WHERE user_id = p_actor_user_id) THEN
    RAISE EXCEPTION 'Solo el propietario designado puede consultar el historial de roles.'
      USING ERRCODE = '42501';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.admin_user_suspensions s
    WHERE s.user_id = p_actor_user_id
      AND s.lifted_at IS NULL
      AND s.starts_at <= now()
      AND (s.suspension_type = 'permanent' OR s.ends_at > now())
  ) THEN
    RAISE EXCEPTION 'La cuenta propietaria está suspendida.' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT a.id, a.actor_user_id, a.target_user_id, a.old_rank, a.old_is_admin,
         a.new_rank, a.new_is_admin, a.requested_plan_code, a.requested_plan_status,
         a.payment_verified, a.created_at
  FROM private.role_change_audit a
  ORDER BY a.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 50), 100));
END
$function$;

REVOKE ALL ON FUNCTION public.owner_list_role_change_audit(uuid, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.owner_list_role_change_audit(uuid, integer)
  TO service_role;
