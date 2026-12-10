# Ciberseguridad — auditoría y plan de cierre de accesos

Hito documentado: `docs/audits/CYBERSECURITY-PHASE-1-50-PERCENT-2026-12-10.md`.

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
| API y Edge Functions | Se inventariaron 11 funciones STAGING. `legal-normative-monitor` v3, `boe-modelo303-monitor` v4 y `official-tax-pages-monitor` v4 se endurecieron en STAGING; las demás funciones con `verify_jwt=false` siguen pendientes de revisión y pruebas individuales. | Parcial |
| PostgreSQL/RLS | Todas las tablas públicas revisadas tienen RLS habilitado. Tres tablas internas de servicio no tienen políticas y carecen de grants a clientes, situación coherente con acceso exclusivo de servicio. | Parcial |
| Secretos y almacenamiento | Dos buckets privados, RLS y políticas por carpeta/entitlement verificados; claves de servicio observadas en variables de entorno. Falta escaneo integral de secretos, backups y revocación ACL de anon a nivel Storage. | Parcial |
| Detección y recuperación | Se revisaron logs de Edge Functions y Auth de las últimas 24 horas; las peticiones sin autenticación observadas recibieron 401 y no se identificó un login fallido en el agregado. Hay seis eventos 546 WORKER_RESOURCE_LIMIT en el monitor normativo. Faltan ejercicios de restauración y respuesta a incidentes. | Parcial |

## Función de permisos pública: revisión de compatibilidad

El Security Advisor actual detecta que `public.puede_usar_servicio(text,text)` es `SECURITY DEFINER` y permite `EXECUTE` a `authenticated`. La lectura más reciente de ACL confirma que `anon` ya no tiene permiso de ejecución; el historial de migraciones de producción incluye endurecimientos de permisos de servicio con fecha 10-12-2026.

La inspección de la matriz `role_permissions` confirma que `no_registrado` tiene permisos limitados para consultar guías/catálogos y usar ciertas calculadoras públicas. La matriz mantiene un rol `no_registrado` con acceso limitado a algunas calculadoras/guías, pero el RPC ya no es invocable por `anon`. La función devuelve un booleano y no concede por sí misma acceso a tablas o expedientes. La retirada del permiso anónimo está confirmada por ACL; el uso del RPC por `authenticated` sigue siendo un aviso del scanner y debe probarse con usuarios de roles distintos.

La migración inicial que revocaba anon fue retirada de la rama antes de desplegarse, al detectar este posible impacto de compatibilidad. No se aplicó en ningún entorno.

## Funciones SECURITY DEFINER de usuarios autenticados

El Security Advisor actual señala tres funciones públicas ejecutables por `authenticated`:
- `get_my_plan_access()`: devuelve exclusivamente el plan/estado/features asociados a `auth.uid()`.
- `has_plan_entitlement(text)`: exige `auth.uid()` no nulo y evalúa el entitlement del propio usuario.
- `puede_usar_servicio(text,text)`: resuelve permisos del usuario autenticado; el permiso `anon` ya está revocado.

Las funciones revisadas fijan `search_path` y usan `auth.uid()` para limitar la consulta al usuario actual. Son helpers de autorización previstos, no puertas traseras confirmadas; deben someterse a pruebas de rechazo con cuentas de roles distintos. Las funciones `priority_assign_professional`, `priority_set_status` y `restaurar_expediente` siguen existiendo como `SECURITY DEFINER`, pero su ACL actual es solo `postgres`; las consultas de privilegios confirman que `anon`, `authenticated` y `service_role` no pueden ejecutarlas directamente. Si se necesitan desde la interfaz, deben exponerse mediante una Edge Function autenticada y con MFA, no reabrir el RPC.

## RLS sin políticas

En la lectura más reciente del Security Advisor aparecen once tablas con RLS habilitado y cero políticas:
- `private.boe_modelo303_monitor_runs`
- `private.boe_modelo303_normative_events`
- `private.extranjeria_rate_limits`
- `private.official_tax_page_snapshots`
- `private.propietarios`
- `private.site_assistant_rate_limits`
- `public.site_activity_events`
- `public.site_visitor_sessions`
- `public.vehicle_price_tables_2026`

La consulta de privilegios muestra que el acceso a estas tablas está limitado a `postgres` y/o `service_role`; no se concedió SELECT/INSERT/UPDATE/DELETE a `anon` o `authenticated`. En particular, `private.plan_entitlements` y `private.user_plan_assignments` solo conceden acceso de tabla a `service_role` y `postgres`. Por ello, el aviso de RLS sin políticas no prueba por sí solo una exposición.

## Privilegios del esquema private

La inspección actual confirma que `USAGE` de `private` sigue concedido explícitamente a `anon` y `authenticated`, y que `private.modelo303_normative_status_data()` sigue siendo ejecutable por ambos roles. También hay funciones auxiliares con ACL heredadas de `PUBLIC`. Se mapearon las dependencias:
- Las políticas RLS autenticadas necesitan helpers concretos de pertenencia/gestión de gestoría.
- Los triggers de auditoría, borrado lógico y asientos de plazas no son RPC de cliente.
- El endpoint público `public.modelo303_normative_status()` llama a un helper interno de estado normativo.

**Remediación preparada:** `supabase/migrations/20261210111000_lock_down_private_schema_client_access.sql`. Convierte el wrapper público de estado normativo a `SECURITY DEFINER` con `search_path` vacío; elimina `USAGE` de `private` a `anon`; limita los helpers de gestoría/rol a `authenticated`; y retira ejecución directa de los helpers internos y funciones de trigger. Incluye comprobaciones posteriores de privilegios.

**Estado:** migración guardada en la rama, no aplicada a producción. Se ejecutó una prueba sintética en STAGING creando funciones stub temporales, aplicando la migración y eliminando todos los stubs en la misma operación; las aserciones de privilegios pasaron y una lectura posterior confirmó que no quedaron funciones de prueba y que los grants originales de esquema de STAGING se restauraron. Esto verifica la sintaxis y lógica ACL, pero no sustituye una prueba sobre las funciones reales de producción.

## Edge Functions STAGING

Inventario leído: 11 funciones activas. `premium-isd-calculate` y `site-activity` tienen `verify_jwt=true`. Otras funciones con `verify_jwt=false` implementan validación propia de JWT/MFA o token de monitor, o son endpoints públicos limitados por origen y cuota. La bandera por sí sola no determina vulnerabilidad.

Implementado en STAGING para los tres monitores oficiales: token antes del rate limit, CORS limitado a origen del sitio en los dos monitores AEAT/Hacienda, allowlist oficial, HTTPS estricto, redirecciones manuales revalidadas, límites de cuerpo/respuesta y timeouts. Pruebas locales del helper TypeScript: 7 hosts legales y 3 hosts de monitores aceptados; 8 formas inseguras rechazadas; límites de cuerpo/respuesta comprobados. La prueba Deno/CI y la integración autenticada siguen pendientes. Evidencias: `docs/audits/LEGAL-MONITOR-SSRF-HARDENING-2026-12-10.md` y `docs/audits/OFFICIAL-MONITORS-HARDENING-2026-12-10.md`.

Riesgos/pendientes concretos:
1. Aplicar el patrón de CORS restringido y token-antes-de-cuota a otros endpoints que sigan usando CORS comodín.
2. Revisar la función `admin-moderation` con pruebas de privilegios y confirmación de auditoría; el uso de service role obliga a controles estrictos en cada acción.
3. Completar pruebas negativas y autenticadas de todas las funciones con `verify_jwt=false`.

## Separación de entornos

STAGING contiene las migraciones específicas de control de motores y pruebas ISD, pero no replica el esquema funcional completo de producción (por ejemplo, no contiene el catálogo `role_permissions` ni las tablas de expedientes y normativa). Por tanto, no es todavía un clon de integración apto para probar todas las funciones. No se copiarán datos personales de producción; se debe preparar un despliegue de esquema y datos ficticios/anónimos revisando migración por migración.

## Storage y documentos

Se verificaron los dos buckets de producción, ambos privados, con límite de 10 MiB y MIME types permitidos. Las políticas RLS restringen lectura/subida/borrado por carpeta propia y entitlement; una política restrictiva bloquea operaciones a cuentas suspendidas. No hay políticas anon y no hay buckets públicos. Los grants SQL de anon siguen existiendo a nivel tabla, pero RLS bloquea acceso efectivo. La revocación adicional requiere permisos del propietario `supabase_storage_admin`; está pendiente y documentada en `docs/audits/STORAGE-SECURITY-AUDIT-2026-12-10.md`.


## Revisión de registros

Se revisaron los registros de producción de las últimas 24 horas. Las rutas protegidas consultadas rechazaron las peticiones sin autenticación con 401; no se observó una respuesta 2xx en esos grupos. El monitor normativo tuvo seis errores 546 `WORKER_RESOURCE_LIMIT` asociados a cron/pg_net, pendiente de optimización. No se bloqueó ninguna red ni se alteraron sesiones. Evidencia: `docs/audits/SECURITY-LOG-REVIEW-2026-12-10.md`.

## Barrido estático de puertas traseras

Se descargó y examinó el código desplegado de las 11 Edge Functions activas en STAGING. El barrido no encontró bloques de claves privadas, claves Supabase secret, claves live de pagos/webhook, claves service-role incrustadas, ejecución dinámica mediante `eval`/`new Function`/`Deno.Command`/`Deno.run`, ni funciones de acceso a archivos del servidor o `dblink`. También se inspeccionó PostgreSQL: ninguna función `SECURITY DEFINER` de los esquemas `public`/ `private` carece de `search_path` fijo; no aparecieron patrones de `dblink`, lectura de archivos del servidor ni llamadas HTTP desde funciones SQL.

La revisión de roles confirma que `anon` y `authenticated` no son superusuarios, no pueden crear roles/bases de datos y no tienen `BYPASSRLS`. `service_role` conserva `BYPASSRLS` por diseño de Supabase y solo se usa desde Edge Functions con secretos de entorno; `postgres`/`supabase_admin` son roles privilegiados de plataforma.

Este barrido es estático y limitado al código desplegado y a las funciones SQL consultadas; no demuestra que no exista una puerta trasera en dependencias, hosting, DNS, cuentas externas o código que no haya sido inspeccionado.

## Configuración de Auth pendiente

El Security Advisor de producción informa que la protección contra contraseñas filtradas está desactivada. Requiere activación desde configuración de Auth del proyecto; no se ha cambiado durante esta fase.

## Restricciones de seguridad

- No se ha modificado producción.
- No se han alterado datos de usuarios ni credenciales.
- No se han realizado pruebas destructivas ni pruebas de penetración contra sistemas externos.
- No se declara ausencia de puertas traseras: solo puede afirmarse que no se ha identificado una puerta trasera en el código/configuración efectivamente revisados.
- Cualquier cambio en producción requiere autorización expresa y ventana controlada.
