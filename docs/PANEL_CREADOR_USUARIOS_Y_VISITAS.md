# Panel del creador: usuarios y visitas diarias

## Funcionalidad
- Apartado privado dentro de `administracion.html`, visible únicamente cuando el servidor confirma la cuenta CREADOR.
- La API `owner-dashboard` vuelve a comprobar sesión, MFA AAL2, `owner_registry` y suspensión en cada petición.
- Directorio paginado de usuarios con correo, fecha de alta, último acceso, rango y plan/nivel asignado.
- Estadísticas agregadas por rango y sesiones estimadas de visita por día (30 días), con zona horaria Europe/Madrid.

## Qué significa el plan mostrado
El plan se calcula a partir de `perfiles.rango`, `perfiles.nivel` y `es_admin`. No se interpreta una solicitud aprobada como una suscripción activa. Como la pasarela todavía no procesa pagos, el panel no afirma que exista un cobro confirmado ni una suscripción pagada.

## Medición de visitas
- El navegador genera un UUID temporal en `sessionStorage`; no se usa una cookie persistente.
- La Edge Function `site-visitor` valida el origen de GitHub Pages y un límite básico por IP en memoria.
- El servidor almacena solo SHA-256 del UUID junto al día local de visita; no almacena IP ni ruta anónima.
- Un mismo navegador puede contar varias sesiones (pestañas o sesiones nuevas); por eso son sesiones estimadas, no personas identificadas.
- Se respeta Do Not Track cuando el navegador lo declara.
- Los registros se purgan al superar 90 días.
- Las métricas empiezan cuando el código está desplegado y los usuarios visitan páginas que cargan `app.js`; no se pueden reconstruir visitas históricas.

## Seguridad
- `site_visitor_sessions`: RLS activo; acceso directo denegado a anon/authenticated; solo service_role.
- RPC `record_site_visitor` y `get_site_visitor_counts`: EXECUTE solo service_role.
- `owner-dashboard`: exige JWT válido en la aplicación, MFA AAL2 y coincidencia con `owner_registry`; no permite que un administrador ordinario consulte el directorio.
- No se devuelven UUID internos de usuarios en el panel.

## Estado de entrega

**IMPLEMENTACIÓN CERRADA — 10/12/2026**

- Panel privado implementado en la rama `main`.
- Funciones `site-visitor` v2 y `owner-dashboard` v5 desplegadas y activas.
- Migración SQL y políticas de acceso aplicadas.
- Documentación de privacidad y auditoría actualizada.
- Verificaciones de seguridad y CodeQL del último commit de código: correctas (`success`).

La publicación visible de GitHub Pages no se ha podido confirmar desde esta sesión. La revisión jurídica completa de privacidad/analítica es una validación de cumplimiento independiente, no una tarea de programación pendiente. Por tanto, se cierra la implementación técnica, sin declarar verificados esos dos extremos.
