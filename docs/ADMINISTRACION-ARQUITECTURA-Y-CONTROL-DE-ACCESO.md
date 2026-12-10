# Arquitectura administrativa y de control de acceso

**Estado:** especificación técnica; no desplegada.  
**Ámbito:** administración general de ITP ANDALUCIA.  
**Restricción expresa:** este documento no autoriza ni ejecuta asignaciones de roles, cambios de titularidad, permisos, políticas RLS, cuentas ni sesiones.

## 1. Objetivos y principios

1. La titularidad y el control último de la plataforma permanecen en la figura CREADOR.
2. La administración corresponde al titular humano de la plataforma; ningún servicio automatizado, asistente o proceso técnico se convierte en titular o administrador.
3. Separar identidad, rol funcional y nivel comercial (gratuito/Premium). No usar un único campo para representar conceptos distintos.
4. Autorizar siempre en servidor y base de datos. Ocultar botones en el navegador es solo presentación, nunca una medida de seguridad.
5. Aplicar mínimo privilegio, denegación por defecto, trazabilidad y revisión periódica.
6. No alterar expedientes, cuentas ni datos de otras áreas por una operación administrativa que no lo requiera.
7. Las acciones privilegiadas deben ser explícitas, autenticadas con MFA y registradas.

## 2. Modelo funcional de roles

Los nombres siguientes son el catálogo objetivo, no asignaciones actuales.

| Código lógico | Alcance |
|---|---|
| `creator` (CREADOR) | Control global; panel de titularidad, acceso, auditoría y configuración. Acceso global a expedientes sujeto a registro de acceso. Única figura que puede gestionar la titularidad. |
| `administrator` (ADMINISTRADOR) | Gestión general delegada. Puede gestionar roles ordinarios según permisos concedidos, nunca crear, retirar ni degradar al CREADOR ni cambiar la titularidad. La condición comercial Gratis/Premium es independiente. |
| `professional` (PROFESIONAL) | Herramientas profesionales y expedientes expresamente asignados o autorizados. Incluye la habilitación funcional Premium profesional definida por producto, sin acceso global implícito. |
| `premium_client` (CLIENTE PREMIUM) | Servicios Premium, mensajes y noticias, además de todas las funciones gratuitas. |
| `client` (CLIENTE) | Servicios gratuitos para usuario registrado. |

### Separación obligatoria: rol y membresía

- **Rol:** qué puede hacer la persona en la plataforma.
- **Membresía/entitlement:** qué producto o contenido comercial tiene contratado o habilitado.
- Un administrador puede tener membresía gratuita o Premium sin que cambie su rol.
- La membresía Premium no concede facultades administrativas ni acceso a expedientes ajenos.
- Un profesional no obtiene acceso a todos los expedientes por tener habilitación Premium.
- Las expiraciones, pagos, cancelaciones y concesiones comerciales deben afectar a la membresía, no al rol.

## 3. Matriz de capacidades propuesta

Leyenda: **Sí** = capacidad prevista; **Limitado** = solo dentro de su ámbito y permisos; **No** = no permitido.

| Capacidad | CREADOR | ADMINISTRADOR | PROFESIONAL | CLIENTE PREMIUM | CLIENTE |
|---|---:|---:|---:|---:|---:|
| Consultar su propia cuenta | Sí | Sí | Sí | Sí | Sí |
| Gestionar roles ordinarios | Sí | Limitado | No | No | No |
| Crear/modificar otro CREADOR | No desde el flujo ordinario; procedimiento excepcional protegido | No | No | No | No |
| Gestionar titularidad | Sí, mediante procedimiento separado y reforzado | No | No | No | No |
| Gestionar membresías | Sí | Limitado | No | No | No |
| Consultar todos los usuarios | Sí | Limitado | No | No | No |
| Consultar expedientes | Global, con auditoría | Según función autorizada | Asignados/autorizados | Propios | Propios |
| Modificar expedientes | Global, con auditoría | Según permiso y ámbito | Asignados y permisos de trabajo | No, salvo funciones de autoservicio | No, salvo funciones de autoservicio |
| Servicios Premium | Sí | Según membresía | Sí, por habilitación profesional | Sí | No |
| Servicios gratuitos | Sí | Sí | Sí | Sí | Sí |
| Consultar auditoría global | Sí | Solo eventos operativos autorizados | No | No | No |
| Cambiar políticas de seguridad | Procedimiento técnico restringido | No | No | No | No |

La matriz es un objetivo de diseño. Antes de convertirla en políticas ejecutables hay que revisar cada función concreta, incluidas las excepciones de soporte y obligaciones legales.

## 4. Arquitectura de autorización

### 4.1 Fuente de verdad

- Mantener la identidad en Supabase Auth.
- Mantener la titularidad en el registro privado ya existente, no en un campo editable desde el cliente.
- Evolucionar el modelo de perfiles sin reutilizar `es_admin`, `nivel` o `rango` como autorización universal.
- Propuesta de modelo normalizado futuro: catálogo de roles, asignaciones de rol con actor/fecha/estado, catálogo de permisos y relación rol-permiso.
- La membresía debe modelarse aparte con estado, producto, inicio, vencimiento y referencia de pago cuando corresponda.
- Las asignaciones deberán tener restricciones para impedir duplicados, autoelevación y la existencia de más de un CREADOR activo.

### 4.2 Decisión de acceso

Toda operación protegida debe verificar en el servidor:
1. Sesión válida y usuario activo.
2. Nivel de autenticación adecuado (MFA/AAL2 para operaciones privilegiadas).
3. Rol y permiso concreto.
4. Ámbito del recurso: propietario del expediente, profesional asignado o permiso global.
5. Estado de la membresía, solo si la función es comercial Premium.
6. Regla de denegación por defecto.

Las Edge Functions deben validar el JWT y volver a comprobar la autorización en cada petición. La clave de servicio nunca debe exponerse al navegador. No aceptar del navegador un `user_id`, rol o nivel como prueba de autorización.

### 4.3 Expedientes

- Cliente: solo expedientes vinculados a su identidad.
- Profesional: solo expedientes asignados explícitamente y dentro de su ámbito de trabajo.
- Administrador: expedientes dentro de las facultades de gestión efectivamente concedidas.
- Creador: acceso global de supervisión; cada apertura de expediente ajeno debe generar un evento de auditoría.
- Mantener separación entre leer, descargar documentos, modificar, cambiar estado, asignar profesional y cerrar.
- Los documentos requieren controles de Storage independientes de las políticas de la tabla de expedientes.

## 5. Panel de CREADOR

Panel con navegación por secciones desplegables y carga bajo demanda:

1. **Resumen:** indicadores operativos, alertas, tareas pendientes y estado de servicios.
2. **Usuarios:** búsqueda por identificador/alias, estado de cuenta, rol y membresía; evitar exponer datos personales innecesarios.
3. **Roles y permisos:** matriz de capacidades, historial y operaciones con confirmación reforzada.
4. **Control de acceso:** sesiones activas, MFA, últimos accesos, intentos fallidos y revocación de sesiones mediante flujo seguro.
5. **Expedientes:** búsqueda global, filtros por área/estado/responsable y trazabilidad de cada consulta.
6. **Actividad:** cronología en tiempo real con filtros por actor, acción, recurso, fecha y resultado.
7. **Auditoría:** exportación controlada, historial inmutable y alertas de acciones sensibles.
8. **Configuración:** parámetros de plataforma, integraciones y estado de automatizaciones.
9. **Seguridad:** estado de RLS, funciones privilegiadas, claves, políticas y alertas.

Las acciones destructivas o de impacto alto deberán exigir reautenticación MFA, confirmación contextual y registro del motivo.

## 6. Panel de ADMINISTRADOR

- Vista operativa separada del panel de CREADOR.
- Gestión de solicitudes, usuarios y membresías solo según permisos expresos.
- Puede administrar roles delegables si el titular habilita esa facultad.
- No puede crear, retirar, suspender, degradar ni modificar la titularidad del CREADOR.
- No puede concederse permisos superiores a los propios (no self-escalation).
- No puede cambiar políticas RLS, secretos, configuración de titularidad ni registros de auditoría.
- Toda acción de gestión queda asociada al administrador que la realizó.

## 7. Registro de actividad y auditoría

Se propone un registro append-only, separado de los logs técnicos de infraestructura.

Campos mínimos:
- identificador del evento;
- fecha/hora UTC generada en servidor;
- actor autenticado;
- rol y nivel de autenticación en el momento de la acción;
- acción normalizada (por ejemplo `role.assignment_attempted`, `case.read`, `case.status_changed`, `session.revoked`);
- tipo e identificador del recurso;
- resultado (`success`, `denied`, `failed`);
- motivo/código de resultado;
- identificador de correlación de petición;
- metadatos mínimos y versión de política aplicada.

Protecciones:
- Inserción solo desde funciones servidoras confiables.
- Sin UPDATE/DELETE para roles de aplicación.
- No almacenar contraseñas, tokens, cookies, claves, documentos completos ni contenido innecesario de expedientes.
- En lecturas de expedientes, registrar acceso y finalidad cuando proceda, minimizando los datos.
- Definir plazo de conservación y borrado conforme a finalidad, obligaciones legales y RGPD; la inmutabilidad operativa no elimina el derecho a limitar datos personales cuando corresponda.
- Alertas ante cambios de rol, intentos de autoelevación, accesos denegados repetidos y lecturas masivas.

La interfaz puede actualizar la actividad mediante Supabase Realtime sobre eventos ya autorizados; paginación y filtros se ejecutan en servidor. Realtime no sustituye a RLS.

## 8. Seguridad y privacidad

- RLS habilitado en tablas expuestas; revisar grants y políticas conjuntamente.
- Policies explícitas y tests negativos para anon, usuario autenticado sin rol, cliente, profesional y administrador.
- No confiar en controles de interfaz ni en datos de perfil enviados por el cliente.
- MFA obligatorio para operaciones privilegiadas y reautenticación para cambios críticos.
- Rate limiting en funciones sensibles y protección contra enumeración de usuarios.
- Validación de entradas, límites de paginación y consultas parametrizadas.
- Separación de secretos por entorno; rotación y nunca publicar claves privadas.
- Registros con minimización de datos y acceso restringido.
- Revisiones de seguridad y pruebas de regresión antes de cada despliegue.

## 9. Hallazgos actuales que condicionan el diseño

Auditoría de solo lectura realizada sobre el estado consultado:

- `public.perfiles` contiene `es_admin`, `nivel` (registrado/premium) y `rango`. Esto mezcla autorización y membresía y permite estados semánticamente ambiguos.
- La interfaz actual realiza una actualización directa de `perfiles.nivel` desde el navegador para la gestión de membresías. Debe migrarse a una operación servidor con permiso específico y validación de actor.
- La gestión de rangos existente utiliza una Edge Function `owner-manage-member`; el panel consulta `rango` y la función requiere revisión integral para asegurar coherencia entre rango, indicador administrativo y MFA.
- El control de expedientes se apoya en `cliente_id`, movimientos y una comprobación administrativa en el cliente. La autorización real debe estar garantizada por RLS/servidor y probarse por tipo de actor.
- Existen tablas de expedientes, movimientos, mensajes, avisos y directorio de usuarios que pueden integrarse con el panel sin duplicarlas.
- Hay un registro privado de propietarios y funciones de autorización existentes. Deben conservarse como frontera de seguridad hasta que exista un plan de migración revisado y aprobado.
- La auditoría previa encontró tablas con RLS sin policies y sin grants de acceso para anon/authenticated en las comprobaciones realizadas; no deben añadirse policies genéricas para silenciar avisos. Cada tabla requiere análisis de necesidad y acceso.
- La herramienta de seguridad también señaló protección contra contraseñas filtradas pendiente de activar/revisar en la configuración Auth.

## 10. Plan de ejecución por fases

### Fase 0 — Congelación y línea base
- No modificar roles, cuentas, titularidad, permisos o políticas.
- Exportar inventario de esquema, policies, grants, funciones y versiones.
- Guardar hashes/SHAs de los archivos afectados.
- Preparar entorno de pruebas aislado y respaldo verificable.

### Fase 1 — Modelo y pruebas
- Especificar catálogo de roles, permisos y membresías.
- Construir matriz de autorización como casos de prueba.
- Probar escalada horizontal y vertical, acceso cruzado a expedientes y documentos.
- Revisar MFA, Edge Functions, Storage y grants.

### Fase 2 — Backend de autorización y auditoría
- Diseñar migraciones aditivas y reversibles.
- Crear funciones de lectura/escritura privilegiada con autorización centralizada.
- Añadir eventos de auditoría append-only.
- Añadir pruebas automatizadas RLS y de funciones.

### Fase 3 — Paneles
- Construir paneles desplegables del CREADOR y ADMINISTRADOR.
- Añadir vistas específicas de profesional y clientes sin mezclar membresía con rol.
- Incorporar paginación, búsqueda, filtros y actualización en tiempo real.

### Fase 4 — Validación y despliegue controlado
- Ejecutar pruebas en entorno separado.
- Verificar compatibilidad con los flujos actuales.
- Desplegar por etapas con monitorización y plan de reversión.
- No promover cambios de titularidad ni asignar roles durante esta fase sin instrucción explícita independiente.

## 11. Criterios de aceptación

- Ningún usuario puede elevar su propio rol o membresía.
- Ningún administrador puede alterar la titularidad ni las capacidades del CREADOR.
- El rol CREADOR no puede retirarse mediante el flujo ordinario.
- Cada operación sensible genera evento de auditoría verificable.
- Cliente y profesional no pueden leer expedientes ajenos.
- Premium habilita funciones comerciales, nunca privilegios administrativos.
- El panel refleja el estado del servidor, no valores locales manipulables.
- Todas las pruebas de RLS, Storage y Edge Functions pasan antes de producción.
- La ausencia de políticas RLS se resuelve caso por caso; nunca mediante acceso general.
- Las operaciones de gestión están disponibles solo tras MFA y autorización servidor.

## 12. Límites de este cambio documental

Este documento es una especificación. No se han creado tablas, policies, funciones, pantallas operativas ni asignaciones. No se ha modificado la titularidad, ningún usuario, sesión, rol, membresía, expediente o permiso. Cualquier implementación posterior debe seguir una rama de desarrollo, migraciones revisables, pruebas y despliegue controlado.
