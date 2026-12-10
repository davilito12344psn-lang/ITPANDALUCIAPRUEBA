# Hito 50 % — fase de inventario, auditoría y endurecimiento STAGING

Fecha: 10-12-2026  
Rama: `audit/isd-legal-and-engine-fixes`  
Entorno de cambios: STAGING exclusivamente.

## Alcance del 50 %

Este hito significa que se ha completado la primera mitad del plan de trabajo de ciberseguridad: inventario, revisión de controles existentes, detección de exposiciones, correcciones en STAGING y documentación. **No significa que producción esté completamente protegida ni que se haya demostrado la inexistencia absoluta de puertas traseras.**

## Entregables completados

1. Inventario de 27 Edge Functions de producción y 11 de STAGING, con versiones y modo `verify_jwt`.
2. Barrido estático del código de las funciones inspeccionadas para claves incrustadas, ejecución dinámica, herramientas de sistema y patrones de acceso a archivos del servidor.
3. Revisión de autenticación, MFA AAL2, roles, funciones privilegiadas y separación entre `anon`, `authenticated` y `service_role`.
4. Auditoría de RLS, ACL de tablas y funciones `SECURITY DEFINER`; no se encontraron funciones privilegiadas sin `search_path` fijo en los esquemas examinados.
5. Preparación y prueba sintética en STAGING de la migración que limita el acceso directo al esquema `private`; los stubs de prueba se eliminaron y se verificó que no quedaran objetos de prueba.
6. Auditoría de Storage: dos buckets privados, políticas RLS por carpeta/entitlement y ausencia de buckets públicos. Se documentó la limitación para retirar grants de anon porque el propietario de tablas es `supabase_storage_admin`.
7. Endurecimiento desplegado en STAGING:
   - `legal-normative-monitor` v3: allowlist oficial, HTTPS, redirecciones revalidadas, límites de cuerpo/respuesta y token antes de cuota.
   - `boe-modelo303-monitor` v4: CORS restringido, token antes de cuota, allowlist, redirecciones y límites.
   - `official-tax-pages-monitor` v4: CORS restringido, token antes de cuota, allowlist, redirecciones y límites.
8. Pruebas locales del código TypeScript de los helpers: hosts oficiales aceptados, destinos no permitidos rechazados y límites de cuerpo/respuesta comprobados.
9. Revisión de logs de Auth y Edge Functions de las últimas 24 horas; se documentaron rechazos 401 y seis eventos `WORKER_RESOURCE_LIMIT` del monitor normativo.
10. Workflows de CI actualizados para añadir `deno check` y `deno test` a los monitores y evitar que el smoke test use una URL de producción.

## Pendiente para la segunda mitad

- Ejecutar Deno CI y pruebas de integración autenticadas con usuarios ficticios de STAGING.
- Completar el esquema funcional de STAGING sin copiar datos personales de producción.
- Reconciliar diferencias de código y versiones entre los 27 Edge Functions de producción y las 11 de STAGING.
- Promover, con autorización expresa, las correcciones de monitores y límites de solicitudes a producción.
- Corregir el límite de bytes previo a `req.json()` en `map-premium-document-fields`.
- Optimizar `legal-normative-monitor` de producción por los errores `WORKER_RESOURCE_LIMIT`.
- Revisar la cuota IP de `plan-requests-submit` y la persistencia del límite de `site-visitor`.
- Cerrar la exposición directa del esquema `private` mediante la migración preparada, solo tras ventana y autorización de producción.
- Activar protección de contraseñas filtradas desde Auth.
- Verificar DNS, WAF, TLS, cabeceras del hosting, backups y restauración real.
- Ejecutar pruebas de penetración defensivas autorizadas y una revisión final independiente.

## Regla de seguridad

No se modifica producción, no se fusiona la rama ni se ejecutan pruebas destructivas sin autorización expresa. Los cambios se versionan y verifican primero en STAGING. El siguiente hito será 75 %, y solo se declarará cuando las pruebas de integración y el siguiente bloque de correcciones tengan evidencia reproducible.
