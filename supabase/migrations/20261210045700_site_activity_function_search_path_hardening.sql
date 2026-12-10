CREATE OR REPLACE FUNCTION private.audit_site_activity_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'pg_catalog', 'private', 'auth'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_label text;
  v_path text := '/cuenta.html';
BEGIN
  IF v_actor IS NULL THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;
  IF TG_TABLE_NAME = 'expedientes' THEN
    IF TG_OP = 'INSERT' THEN v_label := 'Creó un expediente';
    ELSIF TG_OP = 'UPDATE' AND OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN v_label := 'Envió un expediente a la papelera';
    ELSIF TG_OP = 'UPDATE' AND OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL THEN v_label := 'Restauró un expediente';
    ELSE v_label := 'Actualizó un expediente'; END IF;
  ELSIF TG_TABLE_NAME = 'expediente_movimientos' THEN v_label := 'Añadió una actuación a un expediente';
  ELSIF TG_TABLE_NAME = 'expediente_mensajes' THEN v_label := 'Envió un mensaje de expediente';
  ELSIF TG_TABLE_NAME = 'mensajes_cliente' THEN v_label := 'Envió un mensaje privado';
  ELSIF TG_TABLE_NAME = 'notificaciones_cliente' THEN v_label := 'Generó una notificación para un cliente';
  ELSIF TG_TABLE_NAME = 'avisos_cliente' THEN
    v_path := '/administracion.html';
    IF TG_OP = 'INSERT' THEN v_label := 'Publicó un aviso'; ELSE v_label := 'Actualizó un aviso'; END IF;
  ELSIF TG_TABLE_NAME = 'directorio_usuarios' THEN v_label := 'Actualizó su alias del directorio';
  ELSE v_label := 'Modificó datos de la plataforma'; END IF;
  INSERT INTO public.site_activity_events (user_id,event_type,page_path,action_label)
  VALUES (v_actor,'data_change',v_path,v_label);
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$function$;
REVOKE ALL ON FUNCTION private.audit_site_activity_change() FROM PUBLIC, anon, authenticated;