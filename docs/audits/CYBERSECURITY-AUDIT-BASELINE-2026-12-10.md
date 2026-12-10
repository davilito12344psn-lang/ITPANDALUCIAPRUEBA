# Ciberseguridad — auditoría y plan de cierre de accesos

Fecha: 10-12-2026  
Entorno de inspección: producción en modo exclusivamente lectura; STAGING separado.  
Rama de trabajo: `audit/isd-legal-and-engine-fixes`.

## Protocolo permanente

Toda intervención debe seguir: inventario → modelo de amenazas → revisión de código/configuración → cambio mínimo → pruebas positivas y negativas → verificación → registro de evidencia → plan de reversión. No se considera una capa cerrada por estar descrita; exige evidencia verificable.

## Estado de las capas

| Capa | Evidencia actual | Estado |
|---|---|---|
| Perímetro y DNS/WAF | No se obtuvo configuración de proveedor DNS/WAF ni reglas de firewall en esta auditoría. | Pendiente de verificación |
| TLS y cabeceras | Algunas Edge Functions incluyen cabeceras defensivas; no equivale a verificar toda la web ni TLS del hosting. | Parcial |
| Tráfico y abuso | Se han identificado límites persistentes en varias funciones; falta prueba externa coordinada y revisión uniforme de todos los endpoints. | Parcial |
| Identidad y sesiones | Funciones administrativas inspeccionadas validan JWT mediante `auth.getUser`; algunas exigen AAL2. | Parcial |
| MFA | Se exige AAL2 en funciones administrativas/registro de motores revisadas. No se ha verificado configuración global ni cobertura total. | Parcial |
| Roles y privilegios | Se revisaron las funciones privilegiadas del canal prioritario, restauración de expedientes y permisos de servicios. | Parcial; falta prueba de aislamiento con cuentas |
| API y Edge Functions | Se inventariaron 10 funciones STAGING. `legal-normative-monitor` v3, `boe-modelo303-monitor` v4 y `official-tax-pages-monitor` v4 se endurecieron en STAGING; las demás funciones con `verify_jwt=false` siguen pendientes de revisión y pruebas individuales. | Parcial |
| PostgreSQL/RLS | Todas las tablas públicas revisadas tienen RLS habilitado. Tres tablas internas de servicio no tienen políticas y carecen de grants a clientes, situación coherente con acceso exclusivo de servicio. | Parcial |
| Secretos y almacenamiento | Dos buckets privados, RLS y políticas por carpeta/entitlement verificados; claves de servicio observadas en variables de entorno. Falta escaneo integral de secretos, backups y revocación ACL de anon a nivel Storage. | Parcial |
| Detección y recuperación | Existen registros/auditoría y controles de cuota; faltan ejercicios de restauración y respuesta a incidentes. | Parcial |

## Función de permisos pública: revisión de compatibilidad

El Security Advisor de producción detecta que `public.puede_usar_servicio(text,text)` es `SECURITY DEFINER` y permite `EXECUTE` a `anon` y `authenticated`.

La inspección de la matriz `role_permissions` confirma que `no_registrado` tiene permisos limitados para consultar guías/catálogos y usar ciertas calculadoras públicas. Por ello, no se revoca el permiso anónimo: podría romper el control de acceso de la interfaz pública. La función devuelve un booleano de autorización y no concede por sí misma acceso a tablas o expedientes. Sigue siendo un aviso del scanner y debe revisarse su uso en el cliente y reforzarse la comprobación de permisos en cada recurso protegido. No se clasifica como puerta trasera confirmada.

La migración inicial que revocaba anon fue retirada de la rama antes de desplegarse, al detectar este posible impacto de compatibilidad. No se aplicó en ningún entorno.

## Funciones SECURITY DEFINER de usuarios autenticados

El scanner señala cuatro funciones públicas ejecutables por `authenticated`:
- `priority_assign_professional`: exige el helper administrativo con MFA AAL2 y valida que el destino tenga rango Profesional.
- `priority_set_status`: restringe el cambio al administrador o profesional asignado y valida estados permitidos.
- `restaurar_expediente`: exige usuario autenticado y administrador con MFA AAL2.
- `puede_usar_servicio`: es una función de autorización; su exposición anónima requiere revisión de compatibilidad, no revocación automática.

Las tres primeras no se clasifican automáticamente como puertas traseras: tienen comprobaciones de autorización en el cuerpo. Deben someterse a pruebas de rechazo con cuentas de roles distintos antes de cerrar esta capa.

## RLS sin políticas

En producción aparecen nueve tablas con RLS habilitado y cero políticas:
- `private.boe_modelo303_monitor_runs`
- `private.boe_modelo303_normative_events`
- `private.extranjeria_rate_limits`
- `private.official_tax_page_snapshots`
- `private.propietarios`
- `private.site_assistant_rate_limits`
- `public.site_activity_events`
- `public.site_visitor_sessions`
- `public.vehicle_price_tables_2026`

La consulta de privilegios muestra que el acceso a estas tablas está limitado a `postgres` y/o `service_role`; no se concedió SELECT/INSERT/UPDATE/DELETE a `anon` o `authenticated`. Por ello, el aviso de RLS sin políticas no prueba por sí solo una exposición. Se mantiene la comprobación de privilegios y API para confirmar que ningún rol de cliente puede acceder.

## Privilegios del esquema private

La inspección detectó `USAGE` explícito de `private` para `anon` y `authenticated`, además de funciones auxiliares con ACL heredadas de `PUBLIC`. Se mapearon las dependencias:
- Las políticas RLS autenticadas necesitan helpers concretos de pertenencia/gestión de gestoría.
- Los triggers de auditoría, borrado lógico y asientos de plazas no son RPC de cliente.
- El endpoint público `public.modelo303_normative_status()` llama a un helper interno de estado normativo.

**Remediación preparada:** `supabase/migrations/20261210111000_lock_down_private_schema_client_access.sql`. Convierte el wrapper público de estado normativo a `SECURITY DEFINER` con `search_path` vacío; elimina `USAGE` de `private` a `anon`; limita los helpers de gestoría/rol a `authenticated`; y retira ejecución directa de los helpers internos y funciones de trigger. Incluye comprobaciones posteriores de privilegios.

**Estado:** migración guardada en la rama, no aplicada a producción. Se ejecutó una prueba sintética en STAGING creando funciones stub temporales, aplicando la migración y eliminando todos los stubs en la misma operación; las aserciones de privilegios pasaron y una lectura posterior confirmó que no quedaron funciones de prueba y que los grants originales de esquema de STAGING se restauraron. Esto verifica la sintaxis y lógica ACL, pero no sustituye una prueba sobre las funciones reales de producción.

## Edge Functions STAGING

Inventario leído: 10 funciones activas. `premium-isd-calculate` y `site-activity` tienen `verify_jwt=true`. Otras funciones con `verify_jwt=false` implementan validación propia de JWT/MFA o token de monitor, o son endpoints públicos limitados por origen y cuota. La bandera por sí sola no determina vulnerabilidad.

Implementado en STAGING para los tres monitores oficiales: token antes del rate limit, CORS limitado a origen del sitio en los dos monitores AEAT/Hacienda, allowlist oficial, HTTPS estricto, redirecciones manuales revalidadas, límites de cuerpo/respuesta y timeouts. Pruebas locales del helper TypeScript: 7 hosts legales y 3 hosts de monitores aceptados; 8 formas inseguras rechazadas; límites de cuerpo/respuesta comprobados. La prueba Deno/CI y la integración autenticada siguen pendientes. Evidencias: `docs/audits/LEGAL-MONITOR-SSRF-HARDENING-2026-12-10.md` y `docs/audits/OFFICIAL-MONITORS-HARDENING-2026-12-10.md`.

Riesgos/pendientes concretos:
1. Aplicar el patrón de CORS restringido y token-antes-de-cuota a otros endpoints que sigan usando CORS comodín.
2. Revisar la función `admin-moderation` con pruebas de privilegios y confirmación de auditoría; el uso de service role obliga a controles estrictos en cada acción.
3. Completar pruebas negativas y autenticadas de todas las funciones con `verify_jwt=false`.

## Separación de entornos

STAGING contiene las migraciones específicas de control de motores y pruebas ISD, pero no replica el esquema funcional completo de producción (por ejemplo, no contiene el catálogo `role_permissions` ni las tablas de expedientes y normativa). Por tanto, no es todavía un clon de integración apto para probar todas las funciones. No se copiarán datos personales de producción; se debe preparar un despliegue de esquema y datos ficticios/anónimos revisando migración por migración.

## Storage y documentos

Se verificaron los dos buckets de producción, ambos privados, con límite de 10 MiB y MIME types permitidos. Las políticas RLS restringen lectura/subida/borrado por carpeta propia y entitlement; una política restrictiva bloquea operaciones a cuentas suspendidas. No hay políticas anon y no hay buckets públicos. Los grants SQL de anon siguen existiendo a nivel tabla, pero RLS bloquea acceso efectivo. La revocación adicional requiere permisos del propietario `supabase_storage_admin`; está pendiente y documentada en `docs/audits/STORAGE-SECURITY-AUDIT-2026-12-10.md`.

## Configuración de Auth pendiente

El Security Advisor de producción informa que la protección contra contraseñas filtradas está desactivada. Requiere activación desde configuración de Auth del proyecto; no se ha cambiado durante esta fase.

## Restricciones de seguridad

- No se ha modificado producción.
- No se han alterado datos de usuarios ni credenciales.
- No se han realizado pruebas destructivas ni pruebas de penetración contra sistemas externos.
- No se declara ausencia de puertas traseras: solo puede afirmarse que no se ha identificado una puerta trasera en el código/configuración efectivamente revisados.
- Cualquier cambio en producción requiere autorización expresa y ventana controlada.
