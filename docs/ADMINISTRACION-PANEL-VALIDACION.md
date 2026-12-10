# Panel administrativo de consulta — validación

**Estado:** implementado en rama de desarrollo; no desplegado.
**Ruta prevista:** `administracion.html`.
**Dependencia de autorización:** Edge Function existente `premium-access`.

## Alcance implementado

- Acceso a la ruta desde el menú de Mi cuenta únicamente cuando la comprobación de servidor devuelve `admin: true`.
- Verificación de sesión y autorización en servidor antes de consultar tablas.
- Indicadores agregados de perfiles, expedientes, mensajes y avisos.
- Consultas `SELECT` con recuento exacto y `head: true`; no se recuperan correos, cuerpos de mensajes, documentos ni datos personales de expedientes.
- Estados de error cuando las políticas actuales no permiten una consulta.
- Botón de actualización que repite exclusivamente las consultas de lectura.

## Operaciones excluidas

No hay formularios ni llamadas para:
- asignar, retirar o modificar roles;
- cambiar titularidad, propietarios o cuentas;
- modificar membresías o pagos;
- crear, editar o cerrar expedientes;
- enviar mensajes o publicar avisos;
- revocar sesiones, cambiar MFA, grants, RLS o políticas;
- consultar el contenido de conversaciones privadas.

## Validación antes de integrar

1. Abrir la ruta sin sesión: debe mostrarse el acceso privado y no debe consultarse ninguna tabla.
2. Abrir con una cuenta autenticada sin autorización administrativa: debe mostrarse denegación y no deben consultarse tablas.
3. Abrir con cuenta autorizada: debe aparecer el panel y los recuentos permitidos.
4. Si una tabla devuelve error RLS/grants, su indicador debe quedar como no disponible, sin intentar ampliar permisos.
5. Usar Actualizar datos: solo se repiten los cuatro recuentos.
6. Revisar la pestaña Network: no debe haber peticiones POST/PATCH/DELETE desde el panel.
7. Confirmar que no se han modificado archivos de calculadoras, especialmente la calculadora gratuita, ni funciones de ITP Vivienda.
8. Probar visualización móvil y escritorio, y comprobar que el menú Administración no aparece para una sesión no autorizada.

## Límite de despliegue

Esta rama no está fusionada con `main` ni desplegada en GitHub Pages. No se han ejecutado migraciones ni cambios en Supabase. La prueba real con sesiones de cada tipo debe realizarse en el entorno de la plataforma antes de aprobar una integración.
