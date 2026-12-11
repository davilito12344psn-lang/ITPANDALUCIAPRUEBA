REVOKE INSERT ON TABLE public.expediente_mensajes FROM PUBLIC, anon, authenticated;
GRANT INSERT (expediente_id, sender_id, cuerpo)
  ON TABLE public.expediente_mensajes TO authenticated;

REVOKE INSERT ON TABLE public.priority_conversations FROM PUBLIC, anon, authenticated;
GRANT INSERT (requester_id, subject, category)
  ON TABLE public.priority_conversations TO authenticated;

REVOKE INSERT ON TABLE public.priority_messages FROM PUBLIC, anon, authenticated;
GRANT INSERT (conversation_id, sender_id, body)
  ON TABLE public.priority_messages TO authenticated;
