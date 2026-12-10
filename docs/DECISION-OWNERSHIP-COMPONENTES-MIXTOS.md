# Decisión de propiedad para componentes mixtos y servicios compartidos

**Código:** ARC-OWN-DEC-002  
**Fecha:** 10/12/2026  
**Base de evidencia:** árbol de `main` (220 rutas), fuentes JS/Edge y migraciones recuperadas.  
**Estado:** propuesta de arquitectura documentada; códigos candidatos no aprobados como motores versionables.

## 1. Objetivo

Resolver la atribución por responsabilidad funcional para evitar que un único archivo o commit incremente motores no relacionados. Se separan identidad, administración, expediente/caso, custodia documental, mensajería prioritaria, notificación y auditoría.

## 2. Decisiones de propiedad por componente

| Componente / ruta | Propietario propuesto | Qué incluye | Qué no incluye |
|---|---|---|---|
| `cuenta.html`, `admin-mfa-setup.js`, autenticación compartida de `app.js` | PLAT-AUTH | sesión, MFA, rangos, permisos, acceso y verificación de identidad | moderación de usuarios, contenido de expediente |
| `administracion.html`, `administracion.js`, `administracion.css`, `supabase/functions/admin-moderation/index.ts` | PLAT-ADMIN | panel de administración, suspensión/restauración de cuentas, moderación y auditoría de las acciones administrativas | identidad/MFA; el endpoint exige usuario, rol y AAL2, pero esas reglas comunes son PLAT-AUTH |
| `documentos.html`, `premium-document-upload.js`, `extract-premium-document`, `map-premium-document-fields`, bucket de documentos Premium | PLAT-DOC | carga, validación MIME, custodia, extracción, mapeo genérico, limpieza y permisos de archivos | cálculo fiscal final o elegibilidad jurídica |
| `expedientes.js`, `expedientes.css`, `supabase/migrations/*professional_case*`, tablas `expedientes`, `expediente_mensajes` | Candidato PLAT-CASE | alta/consulta/gestión del caso, asignación a profesional, estados, mensajes internos, historial y papelera del expediente | contenido binario y almacenamiento documental; orientación legal de extranjería |
| `comunicacion-prioritaria.js`, tablas `priority_conversations`, `priority_messages`, RPC `priority_*`, migraciones `*_priority_communications_channel.sql` | Candidato PLAT-COMMS | conversaciones prioritarias, asignación a profesional, participantes, mensajes y estado de atención | correo saliente y entrega de avisos; identidad/MFA y autorización común |
| `contacto-form.js`, `supabase/functions/notify-owner/index.ts`, `email_rate_events`, migraciones de rate limit | PLAT-NOTIFY | formulario autenticado de consulta, límites de envío, saneamiento, envío de correo al propietario | bandeja de conversaciones persistentes del canal prioritario |
| `supabase/functions/site-activity/index.ts`, tabla `site_activity_events`, migraciones `site_activity*`, scripts de auditoría | PLAT-AUDIT | telemetría de eventos y controles técnicos | moderación y expedientes; una vista administrativa no cambia la propiedad del dato |
| `app.js`, `index.html`, `select-cards.js`, `ui-controls.js`, `ui-motion.js`, `styles.css` | Candidato PLAT-SHELL | arranque, navegación, layout y utilidades globales | funciones de negocio incorporadas mediante módulos separados |
| `agraria-orientador.js`, `agraria.html` | Candidato LEGAL-AGR (provisional) | orientación de trámites y requisitos administrativos agrarios | cálculo fiscal agrario no implementado |
| `empresa-desde-cero.html`, `audit/empresa-desde-cero/*` | Candidato BIZ-START (provisional) | servicio de orientación y revisión para constitución/puesta en marcha de empresa | asistente IA, custodia documental, autenticación y shell compartidos |

## 3. Evidencia funcional y límites

### 3.1 Administración frente a identidad

`administracion.js` obtiene sesión y token a través del cliente compartido, consulta `premium-access` y llama a `admin-moderation` para operaciones administrativas. La Edge de moderación valida sesión, MFA AAL2, pertenencia a propietario/administrador y registra acciones. Por tanto:
- el panel y las acciones de moderación pertenecen a PLAT-ADMIN;
- sesión, identidad, MFA y modelo de roles pertenecen a PLAT-AUTH;
- una modificación de la política común de MFA puede afectar ambos, pero no convierte todo el panel en Auth.

Migraciones relacionadas: `20261208113000_member_ranks_owner_roles.sql`, `20261208120000_require_mfa_aal2_for_admin_rls.sql`, `20261210032036_admin_moderation_and_storage_recovery.sql`.

### 3.2 Expedientes frente a documentos

La migración `20261210032203_professional_case_workflow.sql` crea asignación profesional, mensajería del caso y políticas de acceso sobre `expedientes` y `expediente_mensajes`. La interfaz `expedientes.js` gestiona estados, participantes, papelera y restauración. Esto es un flujo de casos y no solo un repositorio de documentos.

La carga, extracción y mapeo de archivos siguen en PLAT-DOC. Los adjuntos pueden pertenecer a un caso, pero la propiedad se divide: el expediente/caso y su flujo en PLAT-CASE; el objeto binario, almacenamiento y extracción en PLAT-DOC; el contenido jurídico específico en LEGAL-IMM o el dominio correspondiente.

### 3.3 Comunicación prioritaria frente a notificación

`comunicacion-prioritaria.js` trabaja con conversaciones y mensajes persistentes, estados, asignaciones y RPC dedicadas. Las migraciones `20261210041228_20261210043000_priority_communications_channel.sql` y las siguientes crean las tablas, reglas y controles del canal. Se propone PLAT-COMMS para este servicio.

`contacto-form.js` llama a `notify-owner`, que verifica sesión/correo, registra límite de envíos y entrega un correo al propietario. Esto es PLAT-NOTIFY. Una notificación disparada por una conversación puede tener dos propietarios: la lógica que genera el evento pertenece a PLAT-COMMS o PLAT-CASE; la entrega de correo pertenece a PLAT-NOTIFY.

### 3.4 Auditoría frente a administración

La Edge `site-activity` y la tabla `site_activity_events` registran actividad técnica/de usuario. El panel de administración puede mostrarla, pero la propiedad de la captura, almacenamiento y consulta de actividad es PLAT-AUDIT. Las suspensiones y acciones moderadoras siguen en PLAT-ADMIN.

### 3.5 Shell frente a negocio

`app.js` e `index.html` son superficies de integración con muchos cambios cruzados. No deben convertirse en un motor único. El detector futuro debe clasificar el componente/selector/función tocado, no asignar la ruta completa al shell. Si no puede separar el bloque, debe detenerse.


## 3.6 Descomposición de cuenta.html

La página `cuenta.html` es un contenedor con módulos de varios propietarios; no debe atribuirse íntegramente a PLAT-AUTH.

| Bloque / selector | Propietario |
|---|---|
| `#account-area`, estado de sesión y perfil autenticado | PLAT-AUTH |
| `#owner-member-management`, selección y asignación de rangos | PLAT-AUTH; interfaz de gestión del propietario |
| `#admin-mfa-setup` y configuración/verificación MFA | PLAT-AUTH |
| `#case-tracking-panel`, `#my-case-list`, `#case-professional-workspace`, formularios `#case-workflow-*` | Candidato PLAT-CASE |
| `#priority-communications`, `#priority-create-form`, `#priority-conversation-list` | Candidato PLAT-COMMS |
| `#profile-alias-form`, `#client-message-form`, `#client-message-list`, `#admin-message-form` | Candidato PLAT-COMMS (mensajería privada general); separar de avisos del sistema |
| `#my-notification-list`, `#client-notice-list`, publicación de avisos y mensajes de notificación | PLAT-NOTIFY, con autorización de administración en PLAT-ADMIN |
| `#admin-case-create-form`, `#admin-case-update-form` | Candidato PLAT-CASE; autorización de administrador/rol pertenece a PLAT-AUTH |
| `#admin-membership-form`, herramientas de avisos y controles administrativos | PLAT-ADMIN para la acción de gestión; PLAT-AUTH para el permiso efectivo |

El HTML define los contenedores, no siempre la lógica. Los cambios en `expedientes.js`, `comunicacion-prioritaria.js`, `app.js` y `admin-mfa-setup.js` deben clasificarse por módulo consumidor y no por la página contenedora.

## 3.7 Página premium.html y supuesto cobro

La inspección de `premium.html` muestra una página de presentación de membresía y una cesta local informativa. El propio texto indica que la pasarela está próximamente y el botón de checkout solo presenta un aviso; no realiza cobros ni activa membresías.

Por tanto:
- presentación, navegación y cesta estática: shell/UX de la página, sin motor de pagos activo;
- comprobación de cuenta, roles y acceso Premium: PLAT-AUTH;
- activación/cambio de membresía desde herramientas administrativas: PLAT-ADMIN con autorización PLAT-AUTH;
- no crear todavía un motor PLAT-BILLING ni asignar versiones a una pasarela inexistente en el código examinado.

## 3.8 calculadora-premium.js

La inspección estática de 306 líneas confirma que este archivo contiene el flujo de ITP de vehículos: selección de marca/modelo, carga de `vehicles-catalog.json`, lookup servidor `premium-itp-vehicle-lookup` y cálculo `premium-itp-calculate`.

La propiedad se divide por responsabilidad:
- selección y consulta de catálogo/lookup: PLAT-VEH-DATA;
- validación fiscal, base, tipo y cuota de ITP: TAX-ITP-VEH.

No se atribuye todo el archivo a PLAT-VEH-DATA ni todo a TAX-ITP-VEH. El detector deberá identificar bloques/funciones o detenerse si no puede hacerlo.


## 3.9 Descomposición por funciones de app.js

La inspección de `app.js` (797 líneas) confirma que el archivo contiene varios módulos. El detector no puede tratarlo como un único propietario:

| Función / bloque | Propietario |
|---|---|
| `recordSiteActivity()` | PLAT-AUDIT |
| `setAuthMessage()`, `ensureAuthUI()`, `openAuth()`, `closeAuth()`, `setAuthMode()`, `submitAuth()`, `refreshProfile()` | PLAT-AUTH |
| `getVerifiedServerAccess()`, `updateProtectedAreas()` | PLAT-AUTH (puerta de acceso y permisos Premium) |
| `renderClientWorkspace()` | Composición de cuenta; atribuir por el submódulo que renderiza, no por el wrapper |
| `renderCaseTracking()` | Candidato PLAT-CASE |
| `loadNotices()` | PLAT-NOTIFY |
| `loadMessages()` | Candidato PLAT-COMMS |
| `initBudgetRequestForm()` | PLAT-NOTIFY para la solicitud enviada; posible dominio comercial pendiente si evoluciona a contratación |
| `renderOwnerMemberManagement()` | PLAT-AUTH |
| `initAuth()`, `loadSupabase()` | PLAT-AUTH para sesión/cliente; cambios de carga global pueden ser PLAT-SHELL si no alteran reglas de acceso |
| `initializeSite()` y listeners de navegación/UX | Candidato PLAT-SHELL, salvo que un bloque sea atribuible a un servicio concreto |

Las funciones de renderizado pueden contener consultas y operaciones pertenecientes a otros dominios. La asignación anterior es una primera separación por responsabilidad; debe confirmarse al revisar diffs por función antes de activar el detector.

## 3.10 Modelos complementarios y página de inicio

- `modelos-complementarios.js` es un único archivo que contiene simulaciones independientes de los modelos 111, 115, 180, 190, 390, 347, 349, 720 y 036. No atribuir todo el archivo a IVA ni a IRPF. Cada formulario/función debe quedar identificado por su ID y su obligación; se mantiene un agrupador técnico pendiente hasta separar y probar cada bloque.
- El bloque del Modelo 390 es resumen anual de IVA, pero no equivale por sí solo al motor de liquidación trimestral Modelo 303.
- Modelos 111/115/180/190 son obligaciones de retenciones; 347 y 349 tienen obligaciones informativas distintas; 720 y 036 son procedimientos censales/informativos diferenciados.
- `index.html` contiene un estimador gratuito de ITP de vehículos (`#home-itp-quick`, `#home-itp-calculate`) que pertenece a TAX-ITP-VEH. El slider, navegación, tarjetas y presentación general pertenecen al shell. No atribuir toda la página a ITP vehículos.


## 3.11 Función Edge mixta admin-moderation

La inspección de `supabase/functions/admin-moderation/index.ts` (290 líneas) muestra tres grupos de acciones bajo una misma puerta de autorización:

| Acciones / bloque | Propietario funcional |
|---|---|
| Verificación de sesión, MFA AAL2, propietario/administrador y suspensión propia | PLAT-AUTH (control común de identidad/permiso) |
| `list_users`, `suspend_user`, `lift_suspension`, `list_audit` | PLAT-ADMIN |
| `get_storage_status`, `enable_versioning`, `list_versions`, `restore_file` | PLAT-DOC para el ciclo de vida y recuperación de archivos; PLAT-ADMIN para la interfaz/operación administrativa |
| Escritura en `admin_moderation_audit` | PLAT-ADMIN como auditoría de moderación; no confundir con la telemetría general PLAT-AUDIT |

La función no debe asignarse en bloque a PLAT-ADMIN. El futuro detector tendrá que reconocer los handlers por acción o clasificar el archivo como mixto y bloquearlo si no dispone de diffs/ownership suficientemente precisos.

## 4. Candidatos de código canónico

| Código candidato | Dominio | Estado |
|---|---|---|
| PLAT-CASE | Gestión de expedientes y casos profesionales | Propuesto; requiere aprobación de alcance |
| PLAT-COMMS | Conversaciones y mensajería prioritaria | Propuesto; requiere aprobación de alcance |
| PLAT-SHELL | Shell y utilidades globales | Propuesto; propiedad por módulo aún incompleta |
| LEGAL-AGR | Orientación de trámites agrarios | Provisional; no se ha decidido alcance legal completo |
| BIZ-START | Orientación de constitución/puesta en marcha empresarial | Provisional; componentes mixtos por separar |

No se incorporan todavía estos candidatos al manifiesto como motores activos, ni se les asigna versión. Su inclusión definitiva requiere decidir nombre, alcance, entradas/salidas, dependencias, contratos y pruebas.

## 5. Reglas para cambios cruzados

- Un cambio de política MFA puede afectar PLAT-AUTH y PLAT-ADMIN si modifica también la capacidad de administración.
- Un cambio de mensajes o asignación del expediente afecta PLAT-CASE; si altera el archivo adjunto, puede afectar además PLAT-DOC.
- Un cambio de conversación prioritaria afecta PLAT-COMMS; la entrega de correo, si se cambia el mecanismo común, afecta PLAT-NOTIFY.
- Un evento registrado en site_activity afecta PLAT-AUDIT, aunque se visualice en un panel administrativo.
- Un cambio en app.js solo afecta al shell cuando modifica inicialización/navegación común. Si modifica la integración específica de un motor, se registra el motor concreto además del shell solo si hay cambio funcional real del shell.
- Los cambios de CSS, caché y recursos estáticos se clasifican por separado y no generan versión funcional por defecto.

## 6. Pendientes

1. Confirmar si se aprueban los códigos PLAT-CASE, PLAT-COMMS, PLAT-SHELL, LEGAL-AGR y BIZ-START.
2. Descomponer app.js y páginas mixtas en componentes identificables.
3. Auditar todas las migraciones de cada dominio y su historial completo.
4. Vincular cada componente con tests/contratos y evidencia de aceptación.
5. Mantener el detector bloqueado ante cualquier propiedad ambigua.

## 7. Seguridad y alcance

Documento de arquitectura. No cambia código, migraciones, datos, RLS, roles, permisos, secretos, configuración ni despliegues. Las migraciones se han leído como evidencia; no se han ejecutado. Los candidatos no son versiones ni motores aprobados.
