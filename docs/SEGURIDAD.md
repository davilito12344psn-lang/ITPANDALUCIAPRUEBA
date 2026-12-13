# Seguridad de ITPRF ANDALUCÍA

**Última revisión técnica:** 13 de diciembre de 2026  
**Repositorio:** `davilito12344psn-lang/ITPANDALUCIAPRUEBA`  
**Backend:** Supabase

Este documento distingue entre controles comprobados, avisos que requieren interpretación y tareas que dependen de permisos o configuración manual. No constituye una certificación ni una garantía de ausencia de vulnerabilidades. El detalle de las últimas defensas está en [Seguridad de mensajes, documentos, roles y Centro de Mando](SEGURIDAD-MENSAJES-ROLES-DOCUMENTOS-CENTRO-MANDO.md).

## 1. Arquitectura y límites de confianza

1. **Navegador / GitHub Pages:** entrega del sitio estático. La seguridad del navegador se apoya en HTTPS y una Content Security Policy (CSP) declarada en las páginas HTML.
2. **Supabase Auth:** autentica usuarios y aporta la identidad JWT. Las operaciones administrativas sensibles exigen MFA AAL2 en los controles de servidor y base de datos revisados.
3. **Postgres / PostgREST:** las tablas del esquema público tienen RLS habilitado. Las políticas determinan qué filas puede leer o modificar cada rol.
4. **Esquema privado:** contiene datos internos, catálogos, derechos de plan, expedientes de monitorización y registro de incidentes. Las tablas privadas revisadas no conceden privilegios directos SELECT/INSERT/UPDATE/DELETE a `anon` ni `authenticated`.
5. **Funciones privilegiadas:** las funciones `SECURITY DEFINER` usan `search_path` fijo y privilegios explícitos. Las que sirven a clientes autenticados deben validar identidad y limitar la consulta a los datos/derechos del propio usuario.
6. **Supabase Storage:** los buckets de documentos revisados son privados, con límites de tamaño y tipos MIME permitidos; las políticas vinculan el acceso al usuario y, cuando procede, al derecho Premium.
7. **GitHub Actions:** análisis estático, auditoría de seguridad, escaneo de secretos y publicación automatizada.

## 2. Controles implantados y comprobados

- RLS habilitado en las tablas públicas revisadas.
- No se detectaron tablas públicas con privilegios directos para `anon` o `authenticated` y RLS deshabilitado en la consulta de auditoría previa.
- Las tablas privadas revisadas no conceden DML directo a `anon` ni `authenticated`.
- Las políticas de suspensión en mensajería y conversaciones prioritarias son **RESTRICTIVE**, por lo que bloquean aunque otra política permisiva conceda acceso.
- La actualización de expedientes protege `cliente_id` y `creado_por` frente a cambios por usuarios no administradores.
- El acceso Premium y los cálculos Premium relevantes se verifican en funciones de servidor; no se confía únicamente en el estado visual del navegador.
- La autorización del canal prioritario exige un derecho vigente, no solo una etiqueta de perfil.
- El helper de administrador aplica MFA AAL2.
- Los buckets de documentos revisados son privados y tienen restricciones de tamaño, MIME y propiedad.
- Existen event triggers para activar RLS y retirar permisos de cliente a nuevas tablas públicas y funciones públicas creadas.
- CodeQL usa consultas `security-extended` para JavaScript/TypeScript.
- Gitleaks escanea el historial completo y las referencias Git.
- Dependabot revisa semanalmente las acciones de GitHub.
- La auditoría CI comprueba CSP, credenciales, guardas de Premium, MFA y configuración JWT de Edge Functions.

## 3. Protección reforzada de mensajes, documentación y roles

- Los mensajes privados, mensajes de expediente, mensajes prioritarios y notificaciones tienen políticas RLS por participante/propietario y controles restrictivos para cuentas suspendidas.
- Se añadieron disparadores de base de datos que impiden modificar el contenido, autor, destinatario o expediente de mensajes ya enviados. Solo se permite cambiar el indicador de lectura donde corresponde; los mensajes del canal prioritario son completamente inmutables. Además, un límite transaccional compartido bloquea más de 20 mensajes por cuenta en una ventana de 10 minutos en los tres canales (mensajería privada, expedientes y canal prioritario); el remitente se contrasta con `auth.uid()` cuando existe sesión.
- La asignación de rangos y planes se ejecuta mediante una función `SECURITY DEFINER` no invocable por `anon` ni `authenticated`. La función exige que el actor sea el propietario registrado, protege la cuenta propietaria, valida el rango/plan y registra el cambio en `private.role_change_audit`.
- El registro de cambios de rol tiene RLS habilitado, no concede lectura ni escritura a roles cliente y no permite UPDATE/DELETE a `service_role`. Es un registro de auditoría de solo anexado. El historial solo se consulta desde una acción del Centro de Mando protegida por MFA AAL2 y titularidad, y se muestra en el apartado privado de gestión de roles.
- El endpoint de asignación de roles vuelve a comprobar identidad, MFA AAL2, titularidad y estado de suspensión; la comprobación de suspensión también se repite dentro de la función de base de datos.
- El Centro de Mando se entrega únicamente a la identidad presente en `owner_registry` y requiere MFA AAL2 y cuenta no suspendida en el servidor. Ocultar el panel en HTML/JavaScript no se considera un control de seguridad.
- La mensajería usa permisos SQL por columnas: los clientes no pueden fijar IDs, fechas, estados ni asignaciones al insertar mensajes; en mensajes privados solo pueden actualizar el indicador de lectura.
- El trigger `prevent_profile_role_escalation` bloquea cambios de `es_admin`, `rango` y `nivel` desde sesiones cliente salvo propietario con AAL2; además, `role_permissions` no concede acceso directo a `anon` ni `authenticated`.
- Las comprobaciones generales de servicios y planes deniegan cuentas suspendidas, incluso si conservan un plan activo.
- El Centro de Mando mantiene acceso exclusivo del propietario con MFA AAL2. Se concedieron a `service_role` únicamente permisos SELECT por columnas concretas para las tablas que el panel necesita leer; no se concedió SELECT de tabla completa ni permisos de escritura.
- El panel de administración no puede enumerar al CREADOR ni otras cuentas administrativas, solo consulta sus propios eventos de auditoría y no puede restaurar documentos ni suspender/reactivar otros administradores.
- Los flujos de compras de módulos y solicitudes de planes vuelven a comprobar la suspensión del propietario antes de operar.

## 4. Avisos actuales que no deben confundirse con una vulnerabilidad confirmada

### Siete funciones públicas SECURITY DEFINER

Supabase señala estas funciones porque los usuarios autenticados pueden ejecutarlas. Las seis funciones de negocio no conceden ejecución a `anon` ni a `PUBLIC`, fijan `search_path` y validan identidad, propiedad o derechos. La séptima, `modelo303_normative_status()`, es una excepción deliberada: permite a `anon` y `authenticated` consultar solo un resumen agregado público del monitor, sin datos personales ni acceso directo a tablas privadas. Usa `SECURITY DEFINER` con `search_path` vacío y su warning del asesor se mantiene documentado como exposición intencionada y limitada:

- `crear_solicitud_compra_modulo`
- `get_my_plan_access`
- `listar_modulos_compra`
- `mis_compras_modulos`
- `puede_usar_modulo`
- `puede_usar_servicio`
- `modelo303_normative_status` (solo resumen agregado público del monitor Modelo 303)

No revocar su ejecución de forma indiscriminada: forman parte de flujos de compra, consulta de plan y autorización. La función de estado del Modelo 303 tiene además una finalidad pública explícita y no devuelve información personal. Cualquier cambio debe conservar la validación de identidad y probarse en un entorno seguro.

### Tablas con RLS sin políticas

El asesor informa de tablas privadas sin políticas RLS y de algunas tablas públicas auxiliares. La ausencia de políticas es de denegación por defecto; además, las tablas privadas revisadas no conceden DML directo a roles cliente. Las tablas públicas auxiliares revisadas tampoco conceden DML directo a esos roles. Mantener esta situación como control deliberado y revisar cada concesión antes de crear políticas.

### Estado público agregado del monitor Modelo 303

La función interna `private.modelo303_normative_status_data()` no concede `EXECUTE` a `anon`, `authenticated` ni `PUBLIC`; mantiene `search_path` vacío. El sitio consulta el resumen mediante `public.modelo303_normative_status()`, un wrapper `SECURITY DEFINER` con `search_path` vacío que solo devuelve fechas y contadores agregados del monitor, sin datos personales ni acceso directo a tablas privadas. La ejecución del wrapper se concede explícitamente a `anon` y `authenticated`, y se revoca a `PUBLIC`. Se verificó la llamada con el rol `anon` después de aplicar la migración `supabase/migrations/20261213053000_secure_public_modelo303_status_wrapper.sql`.

## 5. Pendientes que requieren acceso o decisión manual

1. **Protección contra contraseñas filtradas:** Supabase Auth informa que Have I Been Pwned está desactivado. Habilitarlo desde la configuración Auth cuando el plan del proyecto lo permita.
2. **Protección de `main`:** la integración no pudo leer ni modificar branch protection (403) y la API de rulesets devolvió una lista vacía. Configurar reglas en GitHub con checks obligatorios y bloqueo de force-push/borrado.
3. **Cabeceras HTTP:** GitHub Pages limita la configuración de cabeceras como `frame-ancestors` y HSTS desde el propio repositorio. Para control completo, usar un proxy/CDN o alojamiento que permita cabeceras HTTP.
4. **Revisión de funciones privilegiadas:** revisión funcional de las seis funciones anteriores antes de modificar su exposición.
5. **Recuperación y continuidad:** confirmar política de copias de seguridad, retención y procedimiento de restauración del proyecto/archivos.
6. **Operación de seguridad:** revisar destinatarios, secretos y entrega real de alertas de incidentes y configurar un contacto de respuesta.

## 6. Comprobaciones automáticas

Los workflows de GitHub Actions disponibles son:

- `CodeQL security analysis`
- `Security audit`
- `Secret scanning`
- `Dependabot`
- publicación de GitHub Pages

Un resultado `SUCCESS` significa que los controles de ese workflow terminaron sin error; no equivale a una auditoría externa ni garantiza que no existan vulnerabilidades.

## 7. Respuesta a incidentes

- Conservar registros y marcas temporales.
- No bloquear direcciones IP basándose únicamente en solicitudes 401/403: pueden ser escaneos o infraestructura compartida.
- Investigar correlacionando origen, endpoint, identidad, resultado y repetición.
- Revocar sesiones/credenciales solo tras identificar el alcance y preservar evidencias.
- Registrar el incidente y verificar recuperación.

## 8. Regla de cambios

No aplicar revocaciones globales ni activar FORCE RLS sobre tablas de negocio sin analizar previamente las dependencias de políticas, funciones, Edge Functions, cron y Storage. Priorizar cambios pequeños, migraciones versionadas y CI antes de publicar.
