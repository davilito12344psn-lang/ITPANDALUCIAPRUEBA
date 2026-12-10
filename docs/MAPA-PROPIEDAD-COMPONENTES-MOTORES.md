# Mapa de propiedad de componentes y motores

**Código:** ARC-OWN-001  
**Fecha:** 10/12/2026  
**Base examinada:** árbol recursivo de la rama `main` (186 rutas de archivo en la consulta).  
**Estado:** mapa preliminar de atribución; no habilita por sí mismo renombrados ni automatización.

## 1. Objetivo

Establecer qué motor o servicio es propietario de cada componente para que los cambios futuros incrementen únicamente el contador funcional que corresponda. La propiedad se asigna por responsabilidad, no por parecido del nombre ni por proximidad de carpetas.

## 2. Motores fiscales

| Código | Componentes/rutas principales conocidas | Regla de propiedad |
|---|---|---|
| `TAX-ITP-VEH` | `itp-vehiculos-gratis.js`; `calculadora-premium.js` (solo bloque/flujo ITP vehículos); `supabase/functions/premium-itp-calculate/index.ts`; `itp-vehiculos-premium-rules-2026.json` | Cálculo y reglas de liquidación de ITP de vehículos. El catálogo y lookup de tablas quedan en `PLAT-VEH-DATA`. |
| `TAX-ITP-HOU` | `itp-vivienda-territorios.js`; `itp-vivienda-ui.js`; `itp-vivienda-progressive-ui.js`; `calculadora-itp-viviendas-server.js`; `supabase/functions/premium-itp-housing-calculate/index.ts`; `calculadora-itp-viviendas.html` | Cálculo, requisitos territoriales y presentación de resultados de ITP de vivienda. |
| `TAX-IRPF-100` | `irpf-gratis.js`; `irpf-modelo100-server.js`; `irpf-wizard.js`; `supabase/functions/premium-irpf-calculate/index.ts`; `irpf.html`; `irpf-premium.html` | IRPF anual / Modelo 100. No absorber Modelo 130. |
| `TAX-IVA-303` | `calculadora-303-ui.js`; `calculadora-303-server.js`; `calculadora-303-free-preview.js`; `supabase/functions/premium-modelo303-calculate/index.ts`; `calculadora-303.html` | Régimen general del IVA / Modelo 303. No absorber IVA simplificado. |
| `TAX-IRPF-130` | `calculadora-130-server.js`; `supabase/functions/premium-modelo130-calculate/index.ts`; `calculadora-130.html` | Pagos fraccionados IRPF / Modelo 130. |
| `TAX-IS-202` | `calculadora-202.js`; `supabase/functions/premium-modelo202-calculate/index.ts`; `calculadora-202.html` | Pagos fraccionados del Impuesto sobre Sociedades / Modelo 202. |
| `TAX-IVA-SIM` | `calculadora-modulos-server.js`; `supabase/functions/premium-modulos-calculate/index.ts`; `calculadora-modulos.html` | IVA simplificado y módulos, según contrato de operación. La Edge compartida puede implementar varios contratos; no fusiona motores. |
| `TAX-IS-200` | `calculadora-sociedades-premium.js`; `sociedades-gratis.js`; `supabase/functions/premium-sociedades-calculate/index.ts`; `sociedades.html`; `calculadora-sociedades.html` | Impuesto sobre Sociedades / Modelo 200. No absorber Modelo 202. |
| `TAX-ISD` | `sucesiones-donaciones.js`; `sucesiones-donaciones.html`; `supabase/functions/premium-isd-calculate/index.ts` | Sucesiones y Donaciones. |
 
## 3. Motores jurídicos y vigilancia

| Código | Componentes/rutas principales conocidas | Regla de propiedad |
|---|---|---|
| `LEGAL-IMM` | `extranjeria-orientador.js`; `extranjeria-premium.js`; `extranjeria.html`; `plazos-extranjeria.html`; `supabase/functions/extranjeria-premium/index.ts`; migraciones `20261209...extranjeria...` | Orientación y expediente de extranjería. Los documentos subidos y el almacenamiento siguen bajo servicio documental, salvo lógica jurídica específica. |
| `LEGAL-REVIEW` | `legal-review.js`; `legal-review.html`; `supabase/functions/legal-review-admin/index.ts` | Flujo de revisión y aprobación jurídica; no es el propio motor fiscal ni sustituye la fuente normativa. |
| `LEGAL-NORM` | `normativa-calculadoras.js` | Presentación compartida de estado/avisos normativos. No atribuirle el código de las Edge monitoras que no aparece en el árbol. |
| `MON-BOE-303` | `.github/workflows/modelo303-check.yml` (workflow visible); procedencia de Edge desplegada pendiente | Workflow de comprobación y monitor BOE no deben confundirse. La función desplegada sin fuente localizada permanece sin propietario de código confirmado. |
| `MON-TAX-SOURCES` | `.github/workflows/security-alert-email.yml` es un workflow de alertas de seguridad, no evidencia suficiente de monitor de fuentes tributarias | Propiedad y relación con `official-tax-pages-monitor` pendientes; no atribuir esta ruta por nombre aproximado. |
| `MON-LEGAL-NORM` | `normativa-calculadoras.js` (solo indicador cliente); procedencia de Edge desplegada pendiente | La UI que muestra el estado no acredita el origen ni implementación del monitor. |

## 4. Servicios transversales

| Código | Componentes/rutas principales conocidas | Observaciones de propiedad |
|---|---|---|
| `PLAT-AUTH` | `cuenta.html`; `premium.html` (acceso/cuenta); `admin-mfa-setup.js`; `supabase/functions/premium-access/index.ts`; `supabase/functions/owner-manage-member/index.ts`; migraciones de roles/MFA | Las páginas contienen navegación y contenido además de autenticación; separar módulos internos antes de automatizar. |
| `PLAT-DOC` | `documentos.html`; `premium-document-upload.js`; `supabase/functions/extract-premium-document/index.ts`; `supabase/functions/map-premium-document-fields/index.ts`; migraciones de almacenamiento/documentos | Custodia, carga, extracción y mapeo genérico de archivos. La interpretación fiscal pertenece al motor consumidor. La gestión del caso/expediente se propone separar como PLAT-CASE. |
| `PLAT-AI` | `asistente-ia.js`; `asistente-ia.css`; `supabase/functions/itprf-site-assistant/index.ts` | Asistente general. No sustituye a los motores especializados ni al panel de revisión. |
| `PLAT-AUDIT` | `supabase/functions/site-activity/index.ts`; `scripts/security-audit.mjs`; `scripts/security-edge-config-audit.mjs`; `scripts/security-runtime-smoke.mjs`; migraciones `site_activity...` | Auditoría, telemetría y pruebas. Los scripts de pruebas pueden cubrir muchos motores; no deben incrementar automáticamente la versión de todos ellos. |
| `PLAT-NOTIFY` | `contacto-form.js`; `supabase/functions/notify-owner/index.ts`; migraciones de rate limit | Entrega de correo y avisos. El contenido jurídico del mensaje pertenece al emisor. Las conversaciones persistentes del canal prioritario se proponen separar como PLAT-COMMS. |
| `PLAT-ADMIN` | `administracion.html`; `administracion.js`; `administracion.css`; `supabase/functions/admin-moderation/index.ts`; documentos de administración | Panel, moderación, suspensiones y recuperación administrativa. No apropiarse de MFA/identidad, que pertenece a `PLAT-AUTH`. La consulta de actividad pertenece a PLAT-AUDIT. |
| `PLAT-VEH-DATA` | `vehicles-catalog.json`; `supabase/functions/premium-itp-vehicle-lookup/index.ts`; migración `20261210000000_create_vehicle_price_tables_2026.sql` | Catálogo, búsqueda y datos de valoración. No calcula la liquidación tributaria. |

## 5. Componentes que requieren decisión de arquitectura

El árbol contiene componentes y dominios funcionales que no deben asignarse a la fuerza a un motor existente:

- `agraria-orientador.js`, `agraria.html` y `plantilla-registro-agrario.csv`: orientación/registro agrario. Decidir si será un motor de dominio independiente o una herramienta documental.
- `empresa-desde-cero.html` y las rutas de auditoría de empresa: servicio de creación/asesoría empresarial, sin código canónico independiente en el mapa actual.
- `modelos-complementarios.js`, `modelos-complementarios.html`, `modelos-online.html`, `tramitacion-irpf.html`, `tramitacion-itp.html`: navegación y tramitación de modelos; asignar componentes internos a su motor, no necesariamente la página contenedora completa.
- `app.js`, `index.html`, `select-cards.js`, `ui-controls.js`, `ui-motion.js`, `styles.css`: shell y utilidades compartidas. Requieren un propietario transversal de plataforma o submódulos claramente separados.
- `contacto-form.js`, `contacto.html`, `comunicacion-prioritaria.js`: distinguir contacto general del canal prioritario y su servicio de envío.
- Workflows y scripts de auditoría que validan múltiples áreas: propiedad de `PLAT-AUDIT`, aunque detecten regresiones en motores concretos.

## 6. Reglas para la futura automatización

1. Un archivo puede contener varios bloques con propietarios distintos; cuando sea así, se registrará la ruta más el identificador de componente/función, no solo el archivo.
2. Una migración se asigna al servicio/dominio cuya tabla o política modifica. Si afecta a permisos comunes, la propiedad será `PLAT-AUTH` o el servicio transversal correspondiente.
3. Un test o auditoría transversal no incrementa la versión funcional de cada motor probado. Puede registrar cobertura y evidencia sin cambiar la versión del dominio.
4. Si el cambio cruza motores, se deben enumerar explícitamente todos los propietarios afectados en la entrega; cada motor incrementa una vez.
5. Si el propietario no puede determinarse, el proceso automático falla de forma cerrada y solicita clasificación.
6. Los nombres de assets y sus query strings de caché no son identificadores de versión funcional.
7. No renombrar rutas técnicas ni modificar imports como parte de esta fase documental.

## 7. Pendientes para cerrar propiedad

- Identificar subcomponentes dentro de páginas mixtas (`cuenta.html`, `premium.html`, `calculadora-premium.js`, `app.js`).
- Aprobar o descartar los códigos candidatos PLAT-CASE, PLAT-COMMS, PLAT-SHELL, LEGAL-AGR y BIZ-START.
- Revisar migraciones de casos profesionales y asignarlas a un servicio de expedientes/casos, no asumir que pertenecen a documentos.
- Resolver propiedad de los tres monitores desplegados sin fuente localizada.
- Definir si Agraria y Empresa desde cero serán motores canónicos propios.
- Completar historial de rutas transversales, especialmente `PLAT-AUDIT`, cuyo recuento actual es mínimo por límite de resultados.
- Probar la detección de propietario en modo simulación antes de cualquier workflow de incremento.

## 8. Límite de alcance

Este documento organiza la propiedad conceptual y técnica a partir de rutas localizadas. No certifica que cada consumidor esté conectado, no valida cálculos, no modifica código, migraciones, permisos, secretos, configuración ni despliegues. Cualquier implementación automática requerirá revisión y autorización específica.


## 9. Decisión de propiedad ampliada: expedientes, comunicación y shell

La revisión de las fuentes y migraciones de `main` distingue responsabilidades que antes estaban agrupadas de forma demasiado amplia. Véase [DECISION-OWNERSHIP-COMPONENTES-MIXTOS.md](DECISION-OWNERSHIP-COMPONENTES-MIXTOS.md).

- `expedientes.js`, las tablas `expedientes`/`expediente_mensajes` y las migraciones `professional_case_*` forman un flujo de casos y asignación profesional. Candidato separado `PLAT-CASE`; no confundirlo con custodia documental PLAT-DOC.
- `comunicacion-prioritaria.js`, `priority_conversations`, `priority_messages` y sus RPC/migraciones forman un canal de conversación persistente. Candidato `PLAT-COMMS`; `notify-owner` y el correo del formulario general siguen en PLAT-NOTIFY.
- `site_activity_events` y `site-activity` son PLAT-AUDIT aunque su panel se encuentre en el área administrativa.
- `app.js`/ `index.html` siguen como shell pendiente de descomposición; no se asigna el archivo entero a un motor.
- Agraria y Empresa desde cero permanecen como dominios candidatos sin código canónico aprobado.

Los códigos candidatos PLAT-CASE, PLAT-COMMS, PLAT-SHELL, LEGAL-AGR y BIZ-START no se añaden todavía al manifiesto como motores activos ni reciben versión. Su aprobación de alcance queda pendiente.


## 10. Descomposición adicional de páginas mixtas

- `cuenta.html` es un contenedor, no propiedad exclusiva de PLAT-AUTH: `#account-area`, gestión de rangos y MFA son PLAT-AUTH; expedientes y formularios `case-workflow` se proponen como PLAT-CASE; mensajería/alias y canal prioritario se proponen como PLAT-COMMS; avisos y notificaciones como PLAT-NOTIFY; herramientas de sanción/gestión como PLAT-ADMIN con autorización de PLAT-AUTH.
- `premium.html` contiene presentación comercial y carrito local informativo. El botón de checkout solo informa de que el cobro no está habilitado; no hay pasarela activa ni motor de pagos que versionar. Acceso y membresía efectiva pertenecen a PLAT-AUTH/PLAT-ADMIN según la acción.
- `calculadora-premium.js` se divide: selección de catálogo y lookup de vehículo en PLAT-VEH-DATA; cálculo fiscal ITP en TAX-ITP-VEH.
- `administracion.html` muestra actividad dentro del panel, pero la captura y consulta de eventos pertenece a PLAT-AUDIT; moderación y sanciones pertenecen a PLAT-ADMIN.
