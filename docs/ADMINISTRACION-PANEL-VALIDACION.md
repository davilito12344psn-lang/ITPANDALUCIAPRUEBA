# Panel administrativo — validación actual

La implementación inicial de consulta se ha ampliado con sanciones de cuentas y recuperación de archivos.

La especificación de alcance, arquitectura, limitaciones, orden de despliegue y pruebas obligatorias está en:
`docs/ADMINISTRACION-MODERACION-RECUPERACION.md`.

## Validaciones estáticas realizadas en esta rama
- La UI invoca las acciones sensibles únicamente a través de la Edge Function `admin-moderation`.
- El servidor vuelve a validar sesión, MFA AAL2, rol y protección del CREADOR.
- Las tablas de moderación no conceden acceso directo a usuarios autenticados.
- La migración incorpora políticas RLS restrictivas para suspender el acceso a datos y Storage.
- La restauración exige un bucket permitido, ruta válida y un versionId presente en el historial.
- No se realizan operaciones de borrado de cuenta, modificación de roles ni cambio de titularidad.
- No se han tocado las calculadoras gratuitas ni ITP Vivienda.

## Pendiente antes de producción
Las pruebas de integración requieren aplicar la migración en un entorno de desarrollo y desplegar las funciones en ese entorno. Esta rama no se ha fusionado ni desplegado.
