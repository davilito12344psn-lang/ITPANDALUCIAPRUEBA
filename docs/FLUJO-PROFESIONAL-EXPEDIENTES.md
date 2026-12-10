# Flujo profesional de trámites y expedientes

## Alcance funcional

El área «Gestión de trámites y expedientes» aparece como desplegable dentro de «Mi cuenta» para CREADOR, ADMINISTRADOR y PROFESIONAL.

- CREADOR y ADMINISTRADOR: pueden consultar y gestionar todos los expedientes, crear expedientes para clientes, asignar un profesional responsable, editar título, área, estado y resumen, publicar movimientos y comunicarse con el cliente.
- PROFESIONAL: puede crear expedientes para clientes y consultar/modificar únicamente los expedientes que tenga asignados o que haya creado. No puede consultar expedientes ajenos.
- CLIENTE: consulta exclusivamente sus propios expedientes, ve el historial publicado y puede comunicarse desde cada expediente con el profesional responsable.
- Los mensajes quedan vinculados al expediente y se conservan como conversación privada. Las actualizaciones de estado generan un movimiento visible y una notificación interna para el cliente.

## Controles de seguridad

- La autorización se aplica en PostgreSQL mediante RLS; ocultar el panel en el navegador no es el control de seguridad.
- El rango profesional se valida en servidor mediante `perfiles.rango = 'profesional'`.
- El acceso global se limita a `private.es_administrador()`, que incluye CREADOR/ADMINISTRADOR y mantiene el requisito MFA AAL2.
- Los profesionales solo pueden insertar expedientes asignándose a sí mismos como responsable.
- En las actualizaciones, el profesional debe seguir siendo el responsable; no puede reasignar un expediente a otra cuenta.
- Los clientes solo pueden leer y escribir mensajes vinculados a sus propios expedientes.
- No se cambia la titularidad ni se asignan o retiran roles en esta implementación.

## Migraciones aplicadas en Supabase

- `admin_moderation_and_storage_recovery`: tablas de suspensiones/auditoría y barrera RLS para cuentas suspendidas.
- `professional_case_workflow`: responsable profesional, tabla de mensajes privados y políticas RLS por participante.
- `professional_case_notifications`: notificación al cliente por parte del profesional autorizado.
- `professional_case_assignment_guard`: impide que un profesional se quite o cambie la asignación al modificar el expediente.
- `consolidate_case_staff_notifications_policy`: consolida la política de avisos.
- `professional_case_editable_fields`: permisos de edición de título y área.

## Validación realizada

- Sintaxis JavaScript comprobada para `app.js` y `expedientes.js`.
- CREADOR simulado con AAL2: ve todos los expedientes de prueba y supera la comprobación administrativa.
- Cliente simulado: ve únicamente su expediente de prueba.
- Cliente pudo insertar un mensaje en su expediente de prueba; CREADOR pudo leerlo.
- Las pruebas utilizaron filas temporales dentro de transacciones revertidas; no se conservaron expedientes ni mensajes de prueba.
- No se pudo probar la ruta de un PROFESIONAL con una cuenta real porque actualmente no hay perfiles con rango `profesional`.

## Publicación

El código web está preparado en la rama `professional-case-workflow`. No se ha fusionado a `main` ni se ha publicado la web. La rama está 15 commits por detrás de `main`, por lo que requiere sincronización y revisión antes de cualquier fusión.

La Edge Function `admin-moderation` y la actualización de `premium-access` continúan preparadas en esa rama, pero no se han desplegado. El versionado de Storage tampoco se ha activado; solo protege operaciones futuras y es una función Public Alpha.
