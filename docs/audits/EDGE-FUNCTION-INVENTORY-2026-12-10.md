# Inventario de Edge Functions — producción y STAGING

Fecha: 10-12-2026. Inventario de solo lectura de los proyectos Supabase.

## Producción

| Función | Versión | verify_jwt | Control principal observado |
|---|---:|---|---|
| `premium-itp-housing-calculate` | 208 | true | JWT, entitlement, body limitado |
| `site-visitor` | 2 | false | Endpoint público de analítica, origen/clave pública y límite en memoria |
| `official-tax-pages-monitor` | 2 | false | Token interno; CORS comodín; sin rate limit persistente observado |
| `plan-requests-admin` | 1 | true | JWT, comprobación administrativa y MFA |
| `premium-modelo303-calculate` | 13 | true | JWT y entitlement |
| `premium-sociedades-calculate` | 16 | true | JWT, entitlement y body limitado |
| `premium-irpf-calculate` | 11 | true | JWT y entitlement |
| `itprf-site-assistant` | 10 | false | Asistente público, origen, cuota persistente y límites de entrada |
| `extranjeria-premium` | 39 | true | JWT, controles Premium y validación de entrada |
| `premium-modelo202-calculate` | 11 | true | JWT, entitlement y body limitado |
| `premium-itp-vehicle-lookup` | 5 | true | JWT, body 4 KiB y consulta limitada |
| `map-premium-document-fields` | 10 | true | JWT, entitlement y MFA admin; pendiente limitar bytes antes de `req.json()` |
| `extract-premium-document` | 10 | true | JWT, ruta propia, límites de archivo/ZIP/PDF y limpieza |
| `notify-owner` | 11 | true | JWT y limitación de correo; permite contacto de usuarios autenticados |
| `premium-modulos-calculate` | 11 | true | JWT, entitlement y body limitado |
| `plan-requests-submit` | 3 | false | Formulario público, origen, honeypot y límite por correo; falta cuota persistente por IP |
| `site-activity` | 2 | true | JWT |
| `legal-review-admin` | 12 | true | JWT/MFA admin, URL oficial validada y redirecciones rechazadas |
| `legal-normative-monitor` | 12 | false | Token interno y bloqueo de ejecución concurrente; URL dinámica requiere allowlist; 6 errores 546 de recursos en ventana observada |
| `premium-modelo130-calculate` | 11 | true | JWT, entitlement y body limitado |
| `premium-itp-calculate` | 56 | true | JWT, entitlement y body limitado |
| `premium-isd-calculate` | 15 | true | JWT y entitlement Premium server-side |
| `admin-moderation` | 3 | true | JWT, MFA AAL2, owner/admin, suspensión, rate limit persistente y body 8 KiB |
| `owner-manage-member` | 13 | true | JWT, MFA y owner registry |
| `owner-dashboard` | 11 | false | JWT validado en código, MFA AAL2, owner registry, suspensión y rate limit |
| `premium-access` | 14 | true | JWT y entitlement; MFA para administración |
| `boe-modelo303-monitor` | 5 | false | Token interno; CORS comodín y sin rate limit persistente observado |

Total producción: **27 funciones activas**. Siete tienen `verify_jwt=false`; esto no implica por sí mismo vulnerabilidad, pero exige revisar el control interno correspondiente.

## STAGING

| Función | Versión | verify_jwt |
|---|---:|---|
| `site-visitor` | 1 | false |
| `boe-modelo303-monitor` | 4 | false |
| `premium-isd-calculate` | 7 | true |
| `itprf-site-assistant` | 8 | false |
| `official-tax-pages-monitor` | 4 | false |
| `plan-requests-submit` | 4 | false |
| `site-activity` | 1 | true |
| `owner-dashboard` | 1 | false |
| `admin-moderation` | 1 | true |
| `engine-registry` | 4 | false |
| `legal-normative-monitor` | 3 | false |

Total STAGING: **11 funciones activas**.

## Diferencias y riesgos de promoción

STAGING no es réplica de producción: tiene menos funciones, versiones distintas y un esquema funcional incompleto. Por ejemplo:
- Producción `legal-normative-monitor` v12 vs STAGING v3.
- Producción `boe-modelo303-monitor` v5 vs STAGING v4.
- Producción `official-tax-pages-monitor` v2 vs STAGING v4.
- Producción `plan-requests-submit` v3 vs STAGING v4.
- Producción `premium-isd-calculate` v15 vs STAGING v7.

Las tres versiones endurecidas de monitores en STAGING no se consideran automáticamente una corrección de producción. Antes de promover, hay que reconciliar el código fuente de producción, comprobar el contrato de cron/RPC/tablas, ejecutar tests de integración y preparar reversión.

## Pendientes concretos

1. Reconciliar versiones de monitores producción/STAGING y promover las protecciones de CORS, token-before-rate-limit, URL allowlist, redirect validation y límites de cuerpo/respuesta.
2. Añadir cuota persistente por IP a `plan-requests-submit` de producción; STAGING ya dispone de RPC de cuota IP/email.
3. Aplicar límite de bytes antes de parsear JSON en `map-premium-document-fields`.
4. Optimizar `legal-normative-monitor` para resolver `WORKER_RESOURCE_LIMIT`.
5. Revisar límite persistente de `site-visitor`; el control en memoria no comparte estado entre instancias.
6. Ejecutar Deno tests y pruebas negativas/autenticadas sobre una STAGING que contenga esquema ficticio completo.
7. No desplegar ni cambiar producción sin autorización expresa.
