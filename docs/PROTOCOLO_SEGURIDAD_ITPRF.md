# Protocolo operativo de seguridad — ITPRF Andalucía

**Estado:** endurecimiento técnico avanzado; controles automáticos reforzados y pendientes externos identificados.  
**Última revisión:** 11-12-2026 (UTC).  
**Ámbito:** Supabase de producción, Edge Functions, almacenamiento privado y repositorio GitHub Pages.

Este protocolo reduce riesgos y define cómo responder. No representa una garantía de seguridad absoluta ni sustituye una auditoría de autorización con cuentas reales.

## 1. Controles desplegados

### Identidad y permisos
- Las 29 Edge Functions desplegadas tienen configuración explícita de `verify_jwt`.
- 23 requieren JWT en el gateway.
- Las seis excepciones revisadas son: `boe-modelo303-monitor`, `itprf-site-assistant`, `legal-normative-monitor`, `official-tax-pages-monitor`, `plan-requests-submit` y `site-visitor`. Cada una tiene controles propios de autenticación, origen, token operativo o limitación de peticiones.
- `owner-dashboard` exige JWT, MFA AAL2, pertenencia a `owner_registry` y ausencia de suspensión.
- Las comprobaciones Premium y los cálculos protegidos se ejecutan en servidor.
- Las tablas privadas de usuario mantienen RLS y no conceden acceso anónimo a mensajes, expedientes ni documentos.
- Los buckets de documentos revisados son privados y sus políticas limitan el acceso por titularidad y permisos.

### Límites de peticiones
| Servicio | Límite persistente |
|---|---:|
| `site-visitor` | 30 solicitudes / 30 segundos / origen |
| `site-activity` | 30 solicitudes / 60 segundos / origen |
| `plan-requests-submit` | 5 solicitudes / 300 segundos / origen |
| Solicitudes de presupuesto por correo | 3 / 24 horas / correo |
| Asistente ITPRF | 8 consultas / 60 segundos / origen |

Las IP utilizadas para los límites se transforman mediante SHA-256 con prefijos separados por servicio. No se conserva la IP original en el registro de límites. El asistente limita el cuerpo a 20 KB y el mensaje a 2.000 caracteres.

### Registro de incidentes
- Tabla: `private.security_incident_events`.
- RLS activado; sin permisos de lectura para `anon` ni `authenticated`.
- Escritura y lectura reservadas a `service_role`.
- Los RPC `record_security_incident` y `list_security_incidents` no son ejecutables por usuarios anónimos ni autenticados.
- Los bloqueos por límite y los fallos del limitador quedan preparados para registrarse sin almacenar IP en claro.
- El endpoint `owner-dashboard` incorpora las acciones `security_incidents` y `official_tax_events`, protegidas por JWT, MFA AAL2 y registro de propietario.
- Las ejecuciones y cambios de páginas oficiales se guardan por separado en `private.official_tax_monitor_runs` y `private.official_tax_page_events`; no se mezclan con el registro de documentos BOE del Modelo 303.

## 2. Supervisión normativa

Los tres trabajos programados están activos cada cuatro horas:

- `legal-normative-monitor`: última ejecución correcta revisó 33 fuentes, detectó dos cambios y terminó sin errores. Los cambios requieren revisión jurídica; no actualizan automáticamente los cálculos.
- `boe-modelo303-monitor`: consulta el sumario oficial del BOE del día actual y el anterior, revisa documentos candidatos y registra coincidencias para revisión. La última prueba correcta encontró dos documentos y ningún candidato tributario que requiriera análisis adicional.
- `official-tax-pages-monitor`: revisa las novedades y el calendario de la AEAT. En la última prueba funcionaron 2 de 3 fuentes. El RSS del Ministerio de Hacienda y sus páginas alternativas devolvieron contenido insuficiente; esta fuente queda pendiente de resolver.

## 3. Controles de repositorio y CI

En el repositorio están versionados los fuentes desplegados, las migraciones y los controles:

- **Security audit:** análisis estático, CSP, configuración JWT y pruebas HTTP negativas.
- **Secret scanning:** Gitleaks revisa todo el historial y todas las referencias.
- **CodeQL:** análisis JavaScript/TypeScript.
- **Security alert email:** ante un fallo crea una incidencia en GitHub con el enlace a la ejecución sin depender de secretos externos; el correo por Resend queda como canal adicional opcional.

La ejecución de CI consultada para el commit `a4f0fe06e27e0adca2c58e8ee74d8e39f614c3ee` confirmó:
- Security audit: correcto, incluidas las pruebas HTTP negativas.
- Secret scanning: correcto, historial completo y todas las referencias.
- Despliegue de GitHub Pages: correcto en esa ejecución.
- CodeQL: seguía en ejecución en la última consulta; debe confirmarse su conclusión final.

Los commits posteriores de catálogo de tarifas y documentación han actualizado `main`. La ejecución de Pages asociada a un commit intermedio quedó cancelada por una publicación posterior; se ha añadido un cambio inocuo a `index.html` para sincronizar la publicación, pero no se dispone todavía de una ejecución final confirmada para ese último commit.

## 4. Procedimiento de respuesta a incidentes

1. **Confirmar:** consultar el registro `security_incidents`, los registros de Edge Functions y las alertas de Supabase/GitHub. Una respuesta 401, 403 o 429 aislada no demuestra por sí sola una intrusión.
2. **Clasificar:**
   - Crítico: exposición confirmada de datos, clave privada filtrada o acceso ajeno confirmado.
   - Alto: patrón repetido de accesos fallidos, fallo del control de autorización o caída del limitador.
   - Medio: bloqueo por exceso de peticiones o actividad anómala que necesita revisión.
   - Bajo: señal aislada sin indicios de impacto.
3. **Contener:** suspender la cuenta afectada cuando proceda, revocar sesiones/tokens y rotar secretos comprometidos. No publicar secretos ni datos personales en incidencias.
4. **Preservar:** conservar marcas de tiempo UTC, identificadores de ejecución, hashes de origen y evidencias necesarias. No borrar registros para ocultar el incidente.
5. **Evaluar impacto:** identificar usuarios, datos y sistemas afectados. Valorar las obligaciones RGPD y de notificación con el responsable de protección de datos.
6. **Recuperar y verificar:** corregir la causa, ejecutar pruebas negativas y positivas, revisar logs posteriores y documentar el cierre.

## 5. Revisión individual de avisos SECURITY DEFINER

Se revisaron las siete funciones públicas señaladas por el linter. No se retiraron permisos en bloque porque son puntos de entrada RPC utilizados por la aplicación y su ejecución está limitada a `authenticated` (no a `anon`); todas fijan `search_path` y las comprobaciones sensibles se apoyan en `auth.uid()` y/o funciones internas del esquema `private`, que no está expuesto por la API.

- `crear_solicitud_compra_modulo`: exige usuario autenticado, limita métodos de pago y referencia, consulta catálogo activo y crea la solicitud a nombre de `auth.uid()`.
- `get_my_plan_access`: filtra planes por `auth.uid()` y pertenencia activa a gestoría.
- `has_plan_entitlement`: exige `auth.uid()` y consulta derechos para ese usuario.
- `listar_modulos_compra`: solo devuelve el catálogo público de módulos activos; no expone solicitudes ni datos personales.
- `mis_compras_modulos`: filtra todas las compras por `auth.uid()`.
- `puede_usar_modulo`: exige usuario autenticado, comprueba suspensión, MFA AAL2 para propietario/admin y derechos/compra del usuario.
- `puede_usar_servicio`: evalúa el catálogo y permisos mediante helpers internos; las excepciones de usuario se filtran por `auth.uid()`.

**Conclusión:** avisos revisados y justificados por diseño; se mantienen como advertencias del linter, no como hallazgos críticos. No se declara que estén eliminados. Conviene migrar estos RPC a wrappers `SECURITY INVOKER`/helpers privados en una refactorización con pruebas de regresión, sin romper las llamadas del frontend.

## 6. Pendientes que impiden declarar el 100 %

1. **Protección de contraseñas filtradas:** activar en Supabase Dashboard → Authentication → Security. El linter de producción sigue mostrando este aviso.
2. **Correo de alertas:** añadir los secretos de GitHub Actions `RESEND_API_KEY` y `RESEND_FROM_EMAIL`. El workflow ya crea una incidencia de GitHub ante un fallo sin necesitar secretos externos; el correo directo sigue pendiente de esas credenciales.
3. **Pruebas con dos usuarios reales:** completar pruebas cruzadas de RLS y Storage con dos cuentas de prueba distintas, incluyendo expedientes, mensajes, documentos y planes.
4. **Pruebas autenticadas de extremo a extremo:** verificar operaciones legítimas Premium/Administrador, MFA y recuperación de sesión. El smoke test actual demuestra rechazos sin autenticar, no sustituye estas pruebas.
5. **Fuente del Ministerio de Hacienda:** corregir el acceso al RSS oficial para que el monitor pueda leerlo; no marcar esa fuente como correcta mientras devuelva contenido insuficiente.
6. **Retención del registro de incidentes:** definir y aprobar un plazo de conservación antes de programar borrados automáticos.
7. **Funciones SECURITY DEFINER:** revisión individual completada y documentada en el apartado anterior. Los siete avisos del linter permanecen por diseño; su refactorización a wrappers invoker necesita pruebas de regresión.

## 7. Regla de cierre

Una tarea solo se marca como completada cuando existe evidencia verificable: migración aplicada, función activa, política revisada o prueba ejecutada. Los puntos anteriores permanecen abiertos hasta que se cumplan sus criterios. El objetivo del 95 % describe el grado de implementación técnica alcanzado, no una certificación de ausencia de vulnerabilidades.
