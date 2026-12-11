-- Strengthen role administration with a private immutable audit trail and
-- enforce message immutability at the database boundary.

CREATE TABLE IF NOT EXISTS private.role_change_audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id uuid NOT NULL,
  target_user_id uuid NOT NULL,
  old_rank text,
  old_is_admin boolean NOT NULL DEFAULT false,
  new_rank text NOT NULL,
  new_is_admin boolean NOT NULL DEFAULT false,
  requested_plan_code text NOT NULL,
  requested_plan_status text NOT NULL,
  payment_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS role_change_audit_target_created_idx
  ON private.role_change_audit (target_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS role_change_audit_actor_created_idx
  ON private.role_change_audit (actor_user_id, created_at DESC);

ALTER TABLE private.role_change_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.role_change_audit FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON TABLE private.role_change_audit TO service_role;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE private.role_change_audit FROM service_role;
GRANT USAGE, SELECT ON SEQUENCE private.role_change_audit_id_seq TO service_role;
REVOKE UPDATE, USAGE ON SEQUENCE private.role_change_audit_id_seq FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE private.role_change_audit IS
  'Private append-only audit of owner-controlled role and plan assignments. No client-role access.';

CREATE OR REPLACE FUNCTION public.owner_assign_member_access(
  p_actor_user_id uuid,
  p_target_user_id uuid,
  p_rank text,
  p_plan_code text DEFAULT 'keep',
  p_plan_status text DEFAULT 'pending',
  p_payment_verified boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private', 'auth'
AS $function$
DECLARE
  v_application_id uuid;
  v_application_status text;
  v_level text;
  v_old_rank text;
  v_old_is_admin boolean;
BEGIN
  IF p_actor_user_id IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.owner_registry WHERE user_id = p_actor_user_id) THEN
    RAISE EXCEPTION 'Solo el propietario designado puede asignar rangos.' USING errcode = '42501';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.admin_user_suspensions s
    WHERE s.user_id = p_actor_user_id
      AND s.lifted_at IS NULL
      AND s.starts_at <= now()
      AND (s.suspension_type = 'permanent' OR s.ends_at > now())
  ) THEN
    RAISE EXCEPTION 'La cuenta propietaria está suspendida.' USING errcode = '42501';
  END IF;

  IF p_target_user_id IS NULL OR p_target_user_id = p_actor_user_id THEN
    RAISE EXCEPTION 'Cuenta de destino no válida.' USING errcode = '22023';
  END IF;
  IF p_rank NOT IN ('registrado','usuario','cliente','premium','profesional','administrador') THEN
    RAISE EXCEPTION 'Rango no permitido.' USING errcode = '22023';
  END IF;
  IF p_plan_code NOT IN ('keep','free','particular','premium','autonomo','profesional','gestoria') THEN
    RAISE EXCEPTION 'Plan no válido.' USING errcode = '22023';
  END IF;
  IF p_plan_code NOT IN ('keep','free')
     AND p_plan_status NOT IN ('pending','active','suspended','cancelled','expired') THEN
    RAISE EXCEPTION 'Estado de plan no válido.' USING errcode = '22023';
  END IF;
  IF p_plan_code NOT IN ('keep','free')
     AND p_plan_status = 'active'
     AND p_payment_verified IS NOT TRUE THEN
    RAISE EXCEPTION 'Debe verificarse el pago antes de activar el plan.' USING errcode = '42501';
  END IF;
  IF EXISTS (SELECT 1 FROM public.owner_registry WHERE user_id = p_target_user_id) THEN
    RAISE EXCEPTION 'La cuenta propietaria está protegida.' USING errcode = '42501';
  END IF;

  SELECT p.rango, p.es_admin
    INTO v_old_rank, v_old_is_admin
  FROM public.perfiles p
  WHERE p.id = p_target_user_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'No se ha encontrado la cuenta seleccionada.' USING errcode = 'P0002';
  END IF;

  IF p_rank = 'profesional' THEN
    SELECT id, status
      INTO v_application_id, v_application_status
    FROM public.professional_applications
    WHERE user_id = p_target_user_id
    ORDER BY submitted_at DESC
    LIMIT 1
    FOR UPDATE;

    IF v_application_id IS NULL THEN
      RAISE EXCEPTION 'La persona debe presentar primero una solicitud Profesional.' USING errcode = 'P0002';
    END IF;
    IF v_application_status IN ('rejected','withdrawn') THEN
      RAISE EXCEPTION 'La solicitud anterior fue rechazada o retirada. Debe presentar una nueva solicitud.' USING errcode = '42501';
    END IF;
    IF v_application_status <> 'approved' THEN
      UPDATE public.professional_applications
      SET status = 'approved', reviewed_by = p_actor_user_id, reviewed_at = now(),
          review_note = 'Aprobación realizada por el propietario desde el panel de rangos.'
      WHERE id = v_application_id;
    END IF;
  END IF;

  v_level := CASE WHEN p_rank = 'premium' THEN 'premium' ELSE 'registrado' END;
  UPDATE public.perfiles
  SET es_admin = (p_rank = 'administrador'), nivel = v_level, rango = p_rank
  WHERE id = p_target_user_id;

  IF p_plan_code = 'free' THEN
    DELETE FROM private.user_plan_assignments WHERE user_id = p_target_user_id;
  ELSIF p_plan_code <> 'keep' THEN
    INSERT INTO private.user_plan_assignments
      (user_id, plan_code, status, starts_at, ends_at, assigned_by, updated_at)
    VALUES
      (p_target_user_id, p_plan_code, p_plan_status,
       CASE WHEN p_plan_status = 'active' THEN now() ELSE NULL END,
       NULL, p_actor_user_id, now())
    ON CONFLICT (user_id) DO UPDATE
    SET plan_code = EXCLUDED.plan_code,
        status = EXCLUDED.status,
        starts_at = EXCLUDED.starts_at,
        ends_at = EXCLUDED.ends_at,
        assigned_by = EXCLUDED.assigned_by,
        updated_at = now();
  END IF;

  INSERT INTO private.role_change_audit (
    actor_user_id, target_user_id, old_rank, old_is_admin,
    new_rank, new_is_admin, requested_plan_code, requested_plan_status,
    payment_verified
  ) VALUES (
    p_actor_user_id, p_target_user_id, v_old_rank, coalesce(v_old_is_admin, false),
    p_rank, (p_rank = 'administrador'), p_plan_code, p_plan_status,
    coalesce(p_payment_verified, false)
  );

  RETURN jsonb_build_object(
    'success', true,
    'user_id', p_target_user_id,
    'rank', p_rank,
    'plan', coalesce(
      (SELECT plan_code FROM private.user_plan_assignments WHERE user_id = p_target_user_id),
      'free'
    ),
    'plan_status', coalesce(
      (SELECT status FROM private.user_plan_assignments WHERE user_id = p_target_user_id),
      'free'
    )
  );
END
$function$;

REVOKE ALL ON FUNCTION public.owner_assign_member_access(uuid, uuid, text, text, text, boolean)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.owner_assign_member_access(uuid, uuid, text, text, text, boolean)
  TO service_role;

CREATE OR REPLACE FUNCTION private.protect_message_integrity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO ''
AS $function$
BEGIN
  IF TG_TABLE_NAME = 'mensajes_cliente' THEN
    IF (to_jsonb(NEW) - 'leido_en') IS DISTINCT FROM (to_jsonb(OLD) - 'leido_en') THEN
      RAISE EXCEPTION 'El contenido y los participantes de un mensaje privado son inmutables.'
        USING ERRCODE = '42501';
    END IF;
  ELSIF TG_TABLE_NAME = 'notificaciones_cliente' THEN
    IF (to_jsonb(NEW) - 'leida_en') IS DISTINCT FROM (to_jsonb(OLD) - 'leida_en') THEN
      RAISE EXCEPTION 'El contenido y el destinatario de una notificación son inmutables.'
        USING ERRCODE = '42501';
    END IF;
  ELSIF TG_TABLE_NAME = 'expediente_mensajes' THEN
    IF (to_jsonb(NEW) - 'leido_en') IS DISTINCT FROM (to_jsonb(OLD) - 'leido_en') THEN
      RAISE EXCEPTION 'El contenido, autor y expediente del mensaje son inmutables.'
        USING ERRCODE = '42501';
    END IF;
  ELSIF TG_TABLE_NAME = 'priority_messages' THEN
    IF to_jsonb(NEW) IS DISTINCT FROM to_jsonb(OLD) THEN
      RAISE EXCEPTION 'Los mensajes del canal prioritario son inmutables.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END
$function$;

REVOKE ALL ON FUNCTION private.protect_message_integrity() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS protect_mensajes_cliente_integrity ON public.mensajes_cliente;
CREATE TRIGGER protect_mensajes_cliente_integrity
  BEFORE UPDATE ON public.mensajes_cliente
  FOR EACH ROW EXECUTE FUNCTION private.protect_message_integrity();

DROP TRIGGER IF EXISTS protect_notificaciones_cliente_integrity ON public.notificaciones_cliente;
CREATE TRIGGER protect_notificaciones_cliente_integrity
  BEFORE UPDATE ON public.notificaciones_cliente
  FOR EACH ROW EXECUTE FUNCTION private.protect_message_integrity();

DROP TRIGGER IF EXISTS protect_expediente_mensajes_integrity ON public.expediente_mensajes;
CREATE TRIGGER protect_expediente_mensajes_integrity
  BEFORE UPDATE ON public.expediente_mensajes
  FOR EACH ROW EXECUTE FUNCTION private.protect_message_integrity();

DROP TRIGGER IF EXISTS protect_priority_messages_integrity ON public.priority_messages;
CREATE TRIGGER protect_priority_messages_integrity
  BEFORE UPDATE ON public.priority_messages
  FOR EACH ROW EXECUTE FUNCTION private.protect_message_integrity();
