# Administración: sanciones de cuentas y recuperación de archivos

**Rama:** `professional-case-workflow`
**Estado:** migración aplicada en Supabase el 10/12/2026. El código web y las Edge Functions siguen preparados en la rama, sin publicar ni desplegar. El versionado de Storage permanece desactivado.
**Acceso:** CREADOR o ADMINISTRADOR con MFA AAL2.
**Protección de jerarquía:** el usuario registrado como CREADOR en `owner_registry` no puede ser suspendido desde este módulo.

## 1. Sanciones de usuarios

El panel incluye:
- listado paginado de cuentas;
- suspensión temporal entre 1 hora y 365 días;
- expulsión permanente, sin eliminar la cuenta ni sus documentos;
- restauración del acceso y levantamiento de una suspensión;
- motivo obligatorio en toda sanción;
- registro de auditoría con actor, usuario afectado, fecha, motivo y metadatos de la operación.

La acción se realiza exclusivamente en la Edge Function `admin-moderation`, que vuelve a comprobar identidad, MFA AAL2 y rol contra datos del servidor. La interfaz no decide permisos.

La suspensión temporal usa `auth.admin.updateUserById` con `ban_duration`. La expulsión permanente usa un bloqueo de Auth de larga duración junto con una suspensión permanente en base de datos. No se elimina ninguna cuenta.

### Bloqueo de sesiones y solicitudes ya emitidas

Supabase no invalida instantáneamente los JWT de acceso ya emitidos al bloquear una cuenta. La migración añade una política RLS restrictiva a todas las tablas públicas y a `storage.objects` que ya tienen RLS habilitado, de modo que una cuenta suspendida queda bloqueada en consultas de datos y almacenamiento incluso durante la vida residual de su JWT. El cliente muestra además una pantalla de cuenta suspendida. Los tokens ya emitidos pueden seguir siendo válidos hasta su caducidad para servicios externos o funciones que no consulten RLS; por ello, antes de producción se deben revisar las Edge Functions que utilizan `service_role` y añadir la comprobación de suspensión donde procesen datos de usuario.

## 2. Recuperación de archivos

Se han identificado los dos almacenes privados actuales:
- `immigration-case-documents`
- `premium-calculator-documents`

Ambos tenían `versioning_status = DISABLED` en la auditoría. La interfaz permite activar el historial de versiones por almacén, buscar versiones archivadas y restaurar una versión o deshacer una marca de eliminación.

La función de versionado de Supabase Storage es **Public Alpha**. Al activarla:
- las nuevas sobrescrituras conservan la versión anterior;
- las nuevas eliminaciones crean una marca de eliminación y conservan la versión previa;
- el panel puede listar versiones y restaurarlas.

**Límite esencial:** el versionado solo protege operaciones posteriores a su activación. No recupera archivos que ya se eliminaron o sobrescribieron antes. La consulta de auditoría encontró actualmente cero filas en `storage.objects`; no se encontraron objetos presentes en esos dos almacenes en el momento de la comprobación. Si existían archivos fuera de esos buckets o copias externas, no se han inventariado.

La activación del versionado incrementa el uso de almacenamiento. Aunque puede suspenderse más adelante, no se puede volver al estado DISABLED. Cada activación requiere confirmación explícita desde el panel.

## 3. Migración de base de datos

**Estado: aplicada y registrada en el historial de migraciones de Supabase.**

Archivo:
`supabase/migrations/20261210032036_admin_moderation_and_storage_recovery.sql`

Crea:
- `public.admin_user_suspensions`: estado e historial de suspensiones;
- `public.admin_moderation_audit`: registro de sanciones y recuperaciones;
- `private.mi_cuenta_suspendida()`: comprobación de suspensión de la sesión actual;
- políticas RLS restrictivas para impedir acceso de cuentas suspendidas sin reemplazar las políticas de acceso existentes.

Las tablas nuevas tienen RLS activado y no conceden acceso directo a `anon` ni `authenticated`; las operaciones se realizan desde la Edge Function con la clave de servidor.

## 4. Edge Functions

- `admin-moderation`: lista usuarios, aplica/levanta sanciones, consulta estado de buckets, activa versionado, lista versiones, restaura archivos y consulta auditoría.
- `premium-access`: reconoce al CREADOR además de los administradores y devuelve el estado de suspensión para bloquear el acceso de la interfaz.

Las funciones necesitan las variables de entorno estándar de Supabase `SUPABASE_URL`, `SUPABASE_ANON_KEY` o `SUPABASE_PUBLISHABLE_KEY`, y `SUPABASE_SERVICE_ROLE_KEY`. La clave de servicio solo se usa en servidor y nunca se incorpora al navegador.

## 5. Orden de despliegue y pruebas obligatorias

1. Migración aplicada y comprobada en el proyecto Supabase.
2. Revisar las Edge Functions que usan `service_role` para que consulten el estado de suspensión cuando proceda.
3. Desplegar `premium-access` y `admin-moderation`.
4. Sincronizar la rama con `main` y publicar los archivos estáticos solo tras revisión y autorización.
5. Verificar con una cuenta CREADOR con MFA AAL2.
6. Verificar con una cuenta ADMINISTRADOR con MFA AAL2.
7. Verificar que una cuenta normal no puede llamar a la Edge Function aunque manipule la interfaz.
8. Verificar que un ADMINISTRADOR no puede suspender ni restaurar la cuenta CREADOR.
9. Probar una suspensión temporal, comprobar bloqueo RLS y restaurar la cuenta.
10. Probar una expulsión permanente en una cuenta de prueba y levantarla.
11. Activar versionado en un bucket de prueba, cargar un archivo de prueba, sobrescribirlo y borrarlo; listar versiones y restaurar.
12. Confirmar que no se puede restaurar una versión que no aparece en el historial y que no se modifica el contenido de documentos durante la búsqueda.
13. Revisar logs, auditoría, RLS, Storage y Edge Functions que usen `service_role`.

## 6. Límites y cambios no realizados

- No se ha suspendido ni expulsado a ningún usuario.
- No se ha restaurado, movido ni eliminado ningún archivo.
- No se ha activado el versionado en los buckets de producción.
- No se ha aplicado la migración en Supabase.
- No se ha desplegado ninguna Edge Function.
- No se ha fusionado a `main`.
- No se han cambiado roles, titularidad, membresías ni propietarios.
- No se han modificado ITP Vivienda, la calculadora gratuita ni las calculadoras Premium.
