# Clasificación preliminar de hitos funcionales transversales

**Código:** VER-XMILESTONES-001  
**Fecha:** 10/12/2026  
**Estado:** reconstrucción documental preliminar; no asigna sufijos funcionales ni activa automatización.

## 1. Criterio

Se agrupan cambios por capacidad y responsabilidad técnica. Los contadores de commits por ruta no equivalen a versiones. Una prueba transversal, un cambio de caché o una modificación del shell no incrementa automáticamente todos los motores consumidores. Los componentes mixtos requieren propiedad por bloque o función.

## 2. PLAT-AUTH — Identidad, acceso y permisos

Ruta contrastada: supabase/functions/premium-access/index.ts (6 commits). El mapa previo identifica cuenta.html, premium.html, admin-mfa-setup.js, owner-manage-member y migraciones de roles/MFA.

Hitos candidatos:
1. AUTH-H01. Control de acceso Premium autenticado y versionado: 3878e1a6b9d5.
2. AUTH-H02. Exigencia de MFA para administración y reconocimiento de propietario: 59ebc187450d, ba4a50cbcc46, 0af662e28306.
3. AUTH-H03. Validación explícita de JWT en acceso Premium: 6d03631db545.
4. AUTH-H04. Integración con administración profesional: 9dec5078cf4e; separar autorización/identidad de las funciones administrativas.

Pendiente: completar las rutas de cuenta, MFA, gestión de miembros, roles y migraciones. El recuento previo de 99 commits es provisional y no se recalcula a partir de una sola Edge Function.

## 3. PLAT-DOC — Custodia, carga y mapeo documental

Rutas contrastadas: premium-document-upload.js (12 commits), extract-premium-document (3), map-premium-document-fields (2), expedientes.js (3).

Hitos candidatos:
1. DOC-H01. Interfaz común de carga privada para simuladores: af52bc0fefbe.
2. DOC-H02. Normalización MIME, límites y endurecimiento de carga: f5df175b0166, 139ed944ada8, c9a1316733c8, 170ed92989a8.
3. DOC-H03. Extracción privada y control JWT: 88b91d9e475c, a247d095484b.
4. DOC-H04. Reconocimiento y propuesta de campos fiscales: 5c405777cfcc, eeba02ca4296.
5. DOC-H05. Integración documental con ITP vivienda Andalucía: 20d4c82e1eb4, 943dd6bee204.
6. DOC-H06. Mapeador Premium y ampliación territorial/regresión Aragón: 048cf6dab652, 8cc506afb4b3.
7. DOC-H07. Gestión de expedientes separada de custodia documental: se excluye como hito PLAT-DOC y queda pendiente de crear/aprobar PLAT-CASE. Evidencia: 9dec5078cf4e, ec5bfc8f274b, c22272b921aa.

Regla de propiedad: custodia, extracción, mapeo genérico, carga y expediente pertenecen a PLAT-DOC; las reglas que interpretan un dato para liquidar un impuesto pertenecen al motor consumidor.

## 4. PLAT-AI — Asistente general

Rutas contrastadas: asistente-ia.js (12 commits) e itprf-site-assistant Edge (2).

Hitos candidatos:
1. AI-H01. Interfaz contextual del asistente: 8e9946af104e.
2. AI-H02. Contexto de página, capacidades y tratamiento de errores/timeouts: 17fff29ca604, a48de9bc5639, f9d53519383e, 91d599e3c1ec.
3. AI-H03. Seguridad de enlaces y presentación de fuentes: cd50f41e10fb, 7f59170f6de3.
4. AI-H04. Límites de contexto y tamaño de la Edge: 5c7bc28b2b51.
5. AI-H05. Historial y mensajes duplicados: 2e75183b49c1.
6. AI-H06. Integración global, bienvenida híbrida y posición: 20ce8e002166, f873c5e1750c, 0d0b31e20f84.

Regla: el asistente general no adquiere la propiedad de las reglas ni de los cálculos especializados. Cambios de caché y carga en app.js no son por sí solos una versión funcional del asistente.

## 5. PLAT-NOTIFY — Notificaciones y correo

Ruta contrastada: supabase/functions/notify-owner/index.ts (6 commits); comunicacion-prioritaria.js está en el mapa de propiedad.

Hitos candidatos:
1. NOTIFY-H01. Función versionada de envío de consultas por correo: 187699f60bba.
2. NOTIFY-H02. Límites de tamaño y control de envíos: c9a1316733c8, 27d9649cca56.
3. NOTIFY-H03. Saneamiento de asunto/cuerpo y caracteres de control: 76b8ba2819ca, ebd11debcb09.
4. NOTIFY-H04. Validación explícita JWT: b41ee5a73469.

Pendiente: verificar historial del cliente, migraciones de rate limit y flujos de contacto. No confundir contacto general, canal prioritario y panel de propietario.

## 6. PLAT-ADMIN — Administración y moderación

Evidencia contrastada: 9dec5078cf4e publica gestión profesional/panel administrativo; c22272b921aa habilita supervisión global y papelera de expedientes; ec5bfc8f274b corrige inicio y paginación de expedientes.

Hitos candidatos:
1. ADMIN-H01. Gestión profesional y panel administrativo: 9dec5078cf4e.
2. ADMIN-H02. Supervisión global y papelera: c22272b921aa (propiedad mixta con PLAT-DOC; dividir por bloque).
3. ADMIN-H03. Panel privado de actividad: 379f172fc6a8 pertenece a PLAT-AUDIT, no a moderación solo por su uso administrativo.

Pendiente recuperar historial completo de administracion.js y admin-moderation Edge. La moderación es PLAT-ADMIN; MFA es PLAT-AUTH; gestión de expedientes/casos se propone como PLAT-CASE; custodia de archivos PLAT-DOC; telemetría PLAT-AUDIT.


## 6 bis. Candidatos PLAT-CASE y PLAT-COMMS

La revisión de migraciones y clientes demuestra dos servicios persistentes distintos que antes podían confundirse con documentos o notificaciones.

### PLAT-CASE — Gestión de expedientes y casos

**Evidencia:** `expedientes.js` (3 commits observados); migraciones `professional_case_workflow`, `professional_case_notifications`, `professional_case_assignment_guard`, `consolidate_case_staff_notifications_policy` y `professional_case_editable_fields`, incorporadas en la entrega `9dec5078cf4e`.

Hitos candidatos:
1. CASE-H01. Creación del flujo profesional, asignación de expedientes, mensajería privada y RLS de participantes: `9dec5078cf4e`.
2. CASE-H02. Corrección de inicialización y paginación: `ec5bfc8f274b`.
3. CASE-H03. Supervisión global, papelera, trazabilidad de eliminación/restauración: `c22272b921aa`.

No se cuenta la incorporación de cinco migraciones como cinco versiones: forman parte de una misma entrega funcional inicial. La custodia y extracción de archivos siguen en PLAT-DOC.

### PLAT-COMMS — Canal de comunicación prioritaria

**Evidencia:** `comunicacion-prioritaria.js` y migración inicial del canal, incorporados en `4fcdfe3774e1`; migraciones de endurecimiento y optimización de helpers/RLS presentes en el árbol `main`.

Hitos candidatos:
1. COMMS-H01. Conversaciones privadas persistentes para Premium y profesionales, con asignación, mensajes y estados: `4fcdfe3774e1`.
2. COMMS-H02. Endurecimiento de helpers, creación del solicitante y controles RLS: revisar diffs de las migraciones posteriores antes de separarlo en un hito adicional.

La entrega de correo desde el formulario general permanece en PLAT-NOTIFY. Las notificaciones que se originen en un caso o conversación pueden cruzar propietarios: origen PLAT-CASE/PLAT-COMMS y transporte PLAT-NOTIFY.

## 7. PLAT-VEH-DATA — Catálogo y lookup de vehículos

vehicles-catalog.json y premium-itp-vehicle-lookup Edge figuran en el mapa de propiedad. El historial de la Edge no se recuperó con la ruta alternativa consultada; se conserva provisionalmente el recuento previo de 3 commits.

Hitos candidatos:
1. VEH-DATA-H01. Catálogo estructurado y fuente de datos.
2. VEH-DATA-H02. Lookup autenticado/servidor y validación de filas de tablas 2026.
3. VEH-DATA-H03. Integración con cálculo Premium ITP vehículos.

Regla: catálogo, búsqueda y validación de fila son PLAT-VEH-DATA; aplicación del valor a cuota y reglas tributarias son TAX-ITP-VEH.

## 8. Shell y utilidades compartidas

Rutas: app.js (66 commits observados), index.html (83), select-cards.js, ui-controls.js, ui-motion.js y styles.css.

Los historiales contienen integración, caché, diseño, navegación, tarjetas, recursos del asistente y paneles. No debe crearse un único motor de 149 commits ni incrementar todas las calculadoras cuando cambia cualquiera de estos archivos.

Hitos transversales candidatos:
1. SHELL-H01. Integración de cliente Supabase para calculadoras Premium: 197ff425dc32.
2. SHELL-H02. Navegación accesible y eliminación de handlers inline: 66a5d9810f5f, 146cf3f57839.
3. SHELL-H03. Integración del asistente general en páginas: 20ce8e002166; separar lógica PLAT-AI de carga global del shell.
4. SHELL-H04. Hub de calculadoras y accesos rápidos: f4dd1c0881c0, b1ba7c4fe619.
5. SHELL-H05. Diseño, imágenes y correcciones de layout: 30a1e9b183dc; commits exclusivamente de caché no son hitos funcionales.
6. SHELL-H06. Integración de paneles de actividad y gestión profesional: dividir propiedad entre auditoría, administración y autenticación.

Decisión pendiente: no crear todavía un código canónico nuevo para el shell. Registrar provisionalmente como PLAT-SHELL-PENDING hasta dividir componentes, definir contrato público y enumerar consumidores.

## 9. Dominios sin decisión definitiva

### 9.1 Agraria

agraria-orientador.js tiene 3 commits: 7c0e9160fcc8 crea asistente dinámico de documentos; dc8b3a9ac11c crea simulador guiado de 18 trámites; 7d4833d1344f corrige duplicación de campos.

Conclusión provisional: tiene comportamiento de dominio propio, no solo una plantilla documental. Candidato a LEGAL-AGR o TAX-AGR según alcance final, pero no asignar hasta decidir si orienta trámites administrativos agrarios o calcula obligaciones tributarias. El CSV/plantilla no convierte por sí solo el servicio en motor fiscal.

### 9.2 Empresa desde cero

empresa-desde-cero.html tiene 21 commits, pero muchos corresponden a carga del asistente, caché, permisos, seguridad, documentos y configurador de trámites. No son 21 versiones de un motor empresarial.

Candidato a servicio independiente de asesoría/constitución empresarial. Pendiente identificar componentes funcionales y separar PLAT-AI, PLAT-DOC, PLAT-AUTH y shell antes de decidir un código canónico.

### 9.3 Contacto y comunicación

Separar contacto general/formulario, canal de comunicación prioritaria, Edge de notificación por correo, rate limit y registro de actividad. No agruparlos en un único motor ni duplicar el mismo cambio en PLAT-NOTIFY, PLAT-AUTH y PLAT-AUDIT sin ownership por componente.

## 10. Pendientes para línea base

1. Recuperar rutas y migraciones restantes de Auth, Admin, Notify y Vehicle Data, con paginación y deduplicación.
2. Revisar diffs completos en cada frontera candidata.
3. Separar commits que afectan simultáneamente a varios servicios.
4. Crear mapa de ownership por archivo + bloque/función para app.js, index.html, cuenta.html, premium.html, calculadora-premium.js y empresa-desde-cero.html.
5. Decidir códigos canónicos para Agraria, Empresa y shell compartido.
6. Resolver procedencia de los tres monitores desplegados sin fuente.
7. Vincular cada hito a contrato, pruebas y evidencia de aceptación.
8. Simular detección e idempotencia sin escritura funcional.
9. Mantener functionalVersion=null y automaticMode=DISABLED hasta aprobación expresa.

## 11. Salvaguardas

Esta fase es documental. No modifica código funcional, contratos, migraciones, datos, RLS, permisos, secretos, configuración ni despliegues. No se asignan sufijos .N, no se activa un workflow y no se inspeccionan PR/Actions/ramas de trabajo. Los hitos son hipótesis hasta verificar diffs y pruebas.
