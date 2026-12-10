# Fixtures de diffs reales para validar propiedad de componentes

**Código:** VER-FIXTURES-REAL-001  
**Fecha:** 10/12/2026  
**Estado:** fixtures documentados a partir de commits reales; clasificación manual; no son salida de un detector automático.

## 1. Objetivo

Convertir cambios concretos de `main` en casos reproducibles para una futura prueba del detector. Los propietarios son propuestas de clasificación basadas en rutas y lectura estática de los diffs. Un mismo commit puede afectar varios propietarios; cada propietario debe incrementarse como máximo una vez por entrega aceptada.

## 2. Fixtures

### FX-01 — Gestión profesional y panel administrativo

- Commit: `9dec5078cf4e`.
- Archivos representativos: `administracion.html/js/css`, `app.js`, `cuenta.html`, `expedientes.js/css`, `admin-moderation/index.ts`, `premium-access/index.ts` y cinco migraciones `professional_case_*` más migración de moderación/recuperación.
- Propietarios candidatos:
  - PLAT-ADMIN: panel y acciones de moderación.
  - PLAT-CASE: flujo de expediente profesional y asignación.
  - PLAT-AUTH: acceso Premium, sesión, rol y autorización.
  - PLAT-DOC: recuperación/historial de almacenamiento dentro de admin-moderation.
- No incrementar por los documentos de diseño ni por cada migración individual: una entrega, una vez por propietario.
- Condición: los bloques de `admin-moderation` deben separarse por acción antes de automatizar.

### FX-02 — Supervisión global y papelera de expedientes

- Commit: `c22272b921aa`.
- Archivo: `expedientes.js`.
- Propietario candidato: PLAT-CASE.
- No incrementar PLAT-DOC solo porque el expediente pueda contener documentos; este cambio gestiona borrado lógico, metadatos de eliminación y restauración del caso.

### FX-03 — Panel de actividad privada

- Commit: `379f172fc6a8`.
- Archivos: `administracion.html/css/js`, `app.js`, `site-activity/index.ts`, migraciones `site_activity_*` y configuración de la Edge.
- Propietarios candidatos:
  - PLAT-AUDIT: captura/consulta de actividad, Edge, tabla y migraciones.
  - PLAT-ADMIN: integración de la vista dentro del panel administrativo.
- La presencia del panel no transfiere la propiedad de eventos a PLAT-ADMIN. El bloque `recordSiteActivity()` de `app.js` es PLAT-AUDIT.

### FX-04 — Canal prioritario privado

- Commit: `4fcdfe3774e1`.
- Archivos: `comunicacion-prioritaria.js`, `cuenta.html`, `expedientes.css`, documentación del flujo y cuatro migraciones del canal.
- Propietario candidato: PLAT-COMMS.
- No incrementar PLAT-NOTIFY por el mero hecho de que los mensajes se muestren al usuario; la conversación persistente y sus estados pertenecen al canal de comunicación. Si en otra entrega se cambia el transporte de correo, ese cambio sí puede afectar PLAT-NOTIFY.

### FX-05 — Mapeo documental Premium en ITP vivienda

- Commit: `8cc506afb4b3`.
- Archivos: `premium-document-upload.js`, `calculadora-itp-viviendas.html`, Edge `map-premium-document-fields`, pruebas de regresión y workflow de validación.
- Propietarios candidatos:
  - PLAT-DOC: extracción/mapeo y salvaguardas de datos.
  - TAX-ITP-HOU: integración de campos y uso en el formulario de ITP vivienda.
- Los tests y el workflow registran cobertura; no son motores adicionales ni generan incrementos por sí solos.

## 3. Matriz de expectativa del detector

| Fixture | Propietarios esperados | Comportamiento |
|---|---|---|
| FX-01 | PLAT-ADMIN, PLAT-CASE, PLAT-AUTH, PLAT-DOC | Una vez por propietario; separar bloques de Edge mixta |
| FX-02 | PLAT-CASE | Un único incremento de caso |
| FX-03 | PLAT-AUDIT, PLAT-ADMIN | Auditoría + integración visual, no todos los motores |
| FX-04 | PLAT-COMMS | No PLAT-NOTIFY por transporte no modificado |
| FX-05 | PLAT-DOC, TAX-ITP-HOU | Un incremento por propietario si ambos cambios funcionales son aceptados |

## 4. Límites y criterios

- Esta clasificación es manual y revisable; no es una salida de un algoritmo.
- Los commits se usan como fixtures de entrada, no como versiones funcionales.
- Si un diff contiene varios subcomponentes de un mismo archivo, la unidad de propiedad debe ser la función/bloque.
- Si no puede determinarse el impacto funcional real, el resultado correcto es BLOQUEAR, no adivinar.
- Los fixtures deben reproducirse en un entorno local aislado y sin escritura sobre el manifiesto.
- Para pasar a detector real, hay que añadir pruebas de rebase/cherry-pick, merges, renames, cambios solo de comentarios, cambios normativos y cambios de contrato.

## 5. Seguridad

No se modificaron los commits de origen ni el código funcional. No se creó workflow, no se accedió a Supabase, no se modificaron permisos ni despliegues. Este documento solo registra fixtures para pruebas futuras.
