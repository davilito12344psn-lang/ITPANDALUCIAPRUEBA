CREATE TABLE IF NOT EXISTS private.message_send_limits (
  user_id uuid PRIMARY KEY,
  window_started_at timestamptz NOT NULL,
  message_count integer NOT NULL CHECK (message_count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE private.message_send_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.message_send_limits FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON TABLE private.message_send_limits IS
  'Private transactional per-account rate limits shared by all user messaging channels.';

CREATE OR REPLACE FUNCTION private.enforce_message_send_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_count integer;
BEGIN
  IF NEW.sender_id IS NULL THEN
    RAISE EXCEPTION 'No se ha podido verificar el remitente del mensaje.'
      USING ERRCODE = '42501';
  END IF;

  IF auth.uid() IS NOT NULL AND NEW.sender_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'El remitente del mensaje no coincide con la sesión autenticada.'
      USING ERRCODE = '42501';
  END IF;

  INSERT INTO private.message_send_limits AS limits
    (user_id, window_started_at, message_count, updated_at)
  VALUES
    (NEW.sender_id, now(), 1, now())
  ON CONFLICT (user_id) DO UPDATE
  SET window_started_at = CASE
        WHEN limits.window_started_at <= now() - interval '10 minutes' THEN now()
        ELSE limits.window_started_at
      END,
      message_count = CASE
        WHEN limits.window_started_at <= now() - interval '10 minutes' THEN 1
        ELSE limits.message_count + 1
      END,
      updated_at = now()
  RETURNING message_count INTO v_count;

  IF v_count > 20 THEN
    RAISE EXCEPTION 'Has alcanzado el límite temporal de mensajes. Espera unos minutos antes de volver a enviar.'
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END
$function$;

REVOKE ALL ON FUNCTION private.enforce_message_send_rate_limit() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS rate_limit_mensajes_cliente ON public.mensajes_cliente;
CREATE TRIGGER rate_limit_mensajes_cliente
  BEFORE INSERT ON public.mensajes_cliente
  FOR EACH ROW EXECUTE FUNCTION private.enforce_message_send_rate_limit();

DROP TRIGGER IF EXISTS rate_limit_expediente_mensajes ON public.expediente_mensajes;
CREATE TRIGGER rate_limit_expediente_mensajes
  BEFORE INSERT ON public.expediente_mensajes
  FOR EACH ROW EXECUTE FUNCTION private.enforce_message_send_rate_limit();

DROP TRIGGER IF EXISTS rate_limit_priority_messages ON public.priority_messages;
CREATE TRIGGER rate_limit_priority_messages
  BEFORE INSERT ON public.priority_messages
  FOR EACH ROW EXECUTE FUNCTION private.enforce_message_send_rate_limit();
