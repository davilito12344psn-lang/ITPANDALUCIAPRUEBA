# Hardening de monitores oficiales — CORS, abuso, SSRF y límites

Fecha: 10-12-2026  
Entorno: STAGING `yfshrpzfvmrrpwscjhjz`  
Producción: sin cambios.

## Versiones desplegadas

| Función | Versión | Estado | JWT de plataforma |
|---|---:|---|---|
| `legal-normative-monitor` | v2 | ACTIVE | `verify_jwt=false`, valida token interno |
| `boe-modelo303-monitor` | v4 | ACTIVE | `verify_jwt=false`, valida token interno |
| `official-tax-pages-monitor` | v4 | ACTIVE | `verify_jwt=false`, valida token interno |

## Hallazgos corregidos

### Orden de autenticación y rate limit
Antes, los dos monitores de Modelo 303 consumían cuota por IP antes de validar el token. Ahora todos los monitores revisados validan primero el token de monitor y solo después consumen la cuota. Los tokens vacíos o superiores a 512 caracteres se rechazan. La comprobación de token tiene timeout.

### CORS
Los monitores de Modelo 303 ya no usan `Access-Control-Allow-Origin: *`. La respuesta CORS queda limitada a `https://davilito12344psn-lang.github.io`; los orígenes distintos se rechazan. Las llamadas server-to-server sin cabecera Origin siguen siendo posibles, pero necesitan el token secreto. CORS no se considera sustituto de autenticación.

### Destinos de red y redirecciones
Los monitores AEAT/Hacienda usan una lista fija de destinos oficiales: `sede.agenciatributaria.gob.es`, `www.hacienda.gob.es` y `www.boe.es`. Solo se permite HTTPS, sin usuario/contraseña ni puertos no estándar. Las redirecciones se procesan manualmente, con máximo tres saltos y nueva validación de cada destino. Esto impide que una redirección lleve el monitor a localhost, IP privada, metadata o un dominio arbitrario.

### Límites de recursos
- Cuerpo entrante: máximo 1 KiB.
- HTML descargado: máximo 8 MiB.
- Petición a fuente oficial: timeout 15 segundos.
- RPC de base de datos: timeout 10 segundos.
- Respuestas no se cachean.

### Pruebas y automatización
Se incorporaron helpers separados `source-security.ts` y pruebas Deno para ambos monitores. Se actualizó el workflow `extranjeria-edge-check.yml` para ejecutar `deno check` y `deno test` en pushes y pull requests que afecten a los monitores.

Prueba local ejecutada con Node 22.16 y `--experimental-strip-types` sobre el helper TypeScript: **3 hosts oficiales aceptados; 8 formas de URL insegura rechazadas; límites de cuerpo y respuesta comprobados**.

## Verificación y límites

- Las lecturas posteriores confirmaron ACTIVE y las versiones v4 en STAGING.
- Se confirmó por inspección del código desplegado: token antes de rate limit, CORS no comodín, allowlist, redirecciones manuales y límites de cuerpo/respuesta.
- No se obtuvo ejecución de GitHub Actions en esta sesión; las pruebas Deno están preparadas, pero no se declaran ejecutadas.
- STAGING no tiene las tablas/RPC de producción para estos monitores ni un token de pruebas no productivo. Por tanto, no se ha hecho una ejecución autenticada integral.
- No se modificaron secretos, tablas ni datos. No se desplegó ninguna de estas versiones en producción.

## Reversión

Versiones anteriores: v1. Las versiones endurecidas son v2 para `legal-normative-monitor` y v4 para los otros dos monitores. Se pueden revertir desde el historial de Edge Functions de STAGING si se detecta incompatibilidad con una fuente oficial o con el sistema de cron.
