begin;
revoke insert, update on public.perfiles from authenticated;
grant update (nivel) on public.perfiles to authenticated;

revoke insert, update on public.directorio_usuarios from authenticated;
grant insert (user_id, alias) on public.directorio_usuarios to authenticated;
grant update (alias, visible) on public.directorio_usuarios to authenticated;

revoke insert, update on public.avisos_cliente from authenticated;
grant insert (titulo, cuerpo, categoria, fecha_importante, fuente_url, publicado, creado_por) on public.avisos_cliente to authenticated;

revoke insert, update on public.expedientes from authenticated;
grant insert (cliente_id, codigo, titulo, area, estado, resumen, fecha_apertura, creado_por) on public.expedientes to authenticated;
grant update (estado, fecha_actualizacion, resumen) on public.expedientes to authenticated;

revoke insert, update on public.expediente_movimientos from authenticated;
grant insert (expediente_id, estado, nota, visible_cliente, creado_por) on public.expediente_movimientos to authenticated;

revoke insert, update on public.mensajes_cliente from authenticated;
grant insert (sender_id, recipient_id, asunto, cuerpo) on public.mensajes_cliente to authenticated;
grant update (leido_en) on public.mensajes_cliente to authenticated;

revoke insert, update on public.notificaciones_cliente from authenticated;
grant insert (usuario_id, titulo, cuerpo, expediente_id, creado_por) on public.notificaciones_cliente to authenticated;
grant update (leida_en) on public.notificaciones_cliente to authenticated;

revoke delete, truncate, references, trigger on all tables in schema public from authenticated, anon, public;
revoke all on all sequences in schema public from authenticated, anon, public;
commit;
