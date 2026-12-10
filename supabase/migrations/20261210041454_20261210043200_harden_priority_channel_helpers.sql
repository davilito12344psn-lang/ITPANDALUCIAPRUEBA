revoke all on function private.es_profesional() from public,anon;
revoke all on function private.puede_usar_canal_prioritario() from public,anon;
grant execute on function private.es_profesional() to authenticated;
grant execute on function private.puede_usar_canal_prioritario() to authenticated;
revoke all on function private.establecer_solicitante_prioritario() from public,anon,authenticated;
revoke all on function private.actualizar_actividad_prioritaria() from public,anon,authenticated;
