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
| Roles y privilegios | Se revisaron las funciones privilegiadas del canal prioritario, restauración de expedientes y permisos de servicios. | Parcial; hay permisos a corregir |
| API y Edge Functions | Se inventariaron 10 funciones STAGING. Varias usan `verify_jwt=false` con autenticación propia o token específico; requiere revisión individual y prueba de rechazo. | Parcial |
| PostgreSQL/RLS | Todas las tablas públicas revisadas tienen RLS habilitado. Tres tablas internas de servicio no tienen políticas y carecen de grants a clientes, situación coherente con acceso exclusivo de servicio. | Parcial |
| Secretos y almacenamiento | Se observó uso de variables de entorno para claves de servicio en funciones revisadas; no se ha completado un escaneo integral de secretos ni auditoría de buckets/backups. | Pendiente |
| Detección y recuperación | Existen registros/auditoría y controles de cuota; faltan ejercicios de restauración y respuesta a incidentes. | Parcial |

## Hallazgo confirmado: función de permisos ejecutable por anon

El Security Advisor de producción detectó que `public.puede_usar_servicio(text,text)` es `SECURITY DEFINER` y concede `EXECUTE` a `anon` y `authenticated`. Su lógica devuelve permisos por rol/servicio y no necesita estar disponible para usuarios anónimos.

**Remediación preparada:** migración `20261210110000_revoke_anon_execute_puede_usar_servicio.sql`. Revoca únicamente el permiso de `anon`, mantiene `authenticated` y contiene comprobaciones que hacen fallar la migración si no se cumple el resultado esperado.

**Estado:** guardada en la rama de auditoría; no aplicada a producción ni a STAGING. STAGING no contiene actualmente esta función ni el catálogo de permisos completo, por lo que no sería válido declarar la prueba de base de datos superada allí.

## Funciones SECURITY DEFINER de usuarios autenticados

El scanner señala cuatro funciones públicas ejecutables por `authenticated`:
- `priority_assign_professional`: exige el helper administrativo con MFA AAL2 y valida que el destino tenga rango Profesional.
- `priority_set_status`: restringe el cambio al administrador o profesional asignado y valida estados permitidos.
- `restaurar_expediente`: exige usuario autenticado y administrador con MFA AAL2.
- `puede_usar_servicio`: es una función de autorización; el permiso anónimo se revoca mediante la migración preparada.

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

La inspección detectó `USAGE` de `private` para `anon` y `authenticated`, y funciones auxiliares con ACL heredadas de `PUBLIC`. Parte de estas funciones solo devuelve información del propio usuario, y otras son helpers de triggers o de estado normativo. No se revocan a ciegas: antes hay que mapear dependencias, llamadas desde políticas y funciones wrapper. El endpoint público de estado normativo usa una función interna `SECURITY DEFINER`, por lo que cualquier endurecimiento del esquema debe conservar el contrato público sin abrir el esquema privado.

## Edge Functions STAGING

Inventario leído: 10 funciones activas. `premium-isd-calculate` y `site-activity` tienen `verify_jwt=true`. Otras funciones con `verify_jwt=false` implementan validación propia de JWT/MFA o token de monitor, o son endpoints públicos limitados por origen y cuota. La bandera por sí sola no determina vulnerabilidad.

Riesgos/pendientes concretos:
1. Monitores con CORS comodín y token secreto en cabecera: endurecer CORS para navegadores sin impedir llamadas server-to-server.
2. En monitores, comprobar el token antes de consumir la cuota por IP para evitar que peticiones sin autenticar agoten el límite compartido.
3. En `legal-normative-monitor`, las URL fuente vienen de la base de datos y se usan en `fetch`: validar HTTPS, host oficial permitido, ausencia de credenciales/puerto no estándar y desactivar redirecciones automáticas para mitigar SSRF.
4. Verificar límites de cuerpo, tiempos máximos, respuesta upstream y errores sin filtrar datos internos.
5. Revisar la función `admin-moderation` con pruebas de privilegios y confirmación de auditoría; el uso de service role obliga a controles estrictos en cada acción.

## Separación de entornos

STAGING contiene las migraciones específicas de control de motores y pruebas ISD, pero no replica el esquema funcional completo de producción (por ejemplo, no contiene el catálogo `role_permissions` ni las tablas de expedientes y normativa). Por tanto, no es todavía un clon de integración apto para probar todas las funciones. No se copiarán datos personales de producción; se debe preparar un despliegue de esquema y datos ficticios/anónimos revisando migración por migración.

## Configuración de Auth pendiente

El Security Advisor de producción informa que la protección contra contraseñas filtradas está desactivada. Requiere activación desde configuración de Auth del proyecto; no se ha cambiado durante esta fase.

## Restricciones de seguridad

- No se ha modificado producción.
- No se han alterado datos de usuarios ni credenciales.
- No se han realizado pruebas destructivas ni pruebas de penetración contra sistemas externos.
- No se declara ausencia de puertas traseras: solo puede afirmarse que no se ha identificado una puerta trasera en el código/configuración efectivamente revisados.
- Cualquier cambio en producción requiere autorización expresa y ventana controlada.
