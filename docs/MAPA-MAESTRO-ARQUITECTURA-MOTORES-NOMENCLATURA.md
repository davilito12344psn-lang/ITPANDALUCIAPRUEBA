# MAPA MAESTRO DE ARQUITECTURA, IDENTIDAD Y NOMENCLATURA DE MOTORES

**Proyecto:** ITPRF Andalucía  
**Código:** ARC-MAP-001  
**Fecha:** 10/12/2026  
**Estado:** estándar documental propuesto; no implica renombrado ni refactorización de código.  
**Rama:** `docs/inventario-versiones-motores-2026-12`

## 1. Propósito

Este documento ordena la plataforma por responsabilidades. Su finalidad es que cualquier desarrollador, auditor o agente pueda reconocer:
- qué producto o capacidad representa cada motor;
- qué cálculos y decisiones le corresponden;
- qué elementos son interfaz, API, dominio, datos, vigilancia o infraestructura;
- qué motores son independientes y cuáles solo prestan servicios;
- cómo identificar sus versiones sin confundirlas con el ejercicio fiscal o el contador de despliegues.

**Regla fundamental:** un motor representa una responsabilidad de negocio; un archivo, una página, una Edge Function, una tabla o un agente no constituyen por sí solos un motor independiente.

## 2. Modelo mental de la plataforma

La arquitectura se entiende en seis capas:

1. **Experiencia / UI:** formularios, asistentes, vistas gratuitas y Premium. Recoge datos y representa resultados; no debe ser la autoridad final de reglas tributarias.
2. **Contrato / API:** recibe peticiones, valida estructura, identidad y permisos, aplica límites y orquesta el acceso al dominio.
3. **Dominio / motor:** aplica reglas de negocio, cálculos, estados, excepciones y criterios de elegibilidad de su área.
4. **Datos de referencia:** tablas fiscales, catálogos, coeficientes, parámetros, documentos y fuentes. Los datos deben llevar procedencia y vigencia.
5. **Gobierno normativo y calidad:** vigilancia de fuentes, revisión jurídica, pruebas, auditoría, versiones y aprobación.
6. **Plataforma transversal:** autenticación, permisos, documentos, IA, notificaciones, administración y registro de actividad.

No debe haber dependencias circulares. Los motores tributarios no deben invocar directamente la interfaz ni depender de otro motor para calcular su propia obligación. Los servicios comunes prestan capacidades; no deciden el resultado fiscal de un motor.

## 3. Catálogo canónico de motores tributarios

Los siguientes códigos son identidades funcionales estables propuestas. Se mantienen los nombres de archivos, rutas y Edge Functions existentes como identificadores técnicos/alias mientras no exista una migración aprobada.

| Código | Nombre funcional | Responsabilidad exclusiva | No debe confundirse con |
|---|---|---|---|
| `TAX-ITP-VEH` | ITP — Vehículos usados | Valoración de vehículo, reglas de transmisión de vehículos y cálculo ITP correspondiente | ITP de vivienda; consulta de catálogo por sí sola |
| `TAX-ITP-HOU` | ITP — Inmuebles y vivienda | TPO de inmuebles, reglas autonómicas, base, tipos, beneficios y cuota | ITP de vehículos; AJD/IGIC como si fueran TPO |
| `TAX-IRPF-100` | IRPF — Declaración anual (Modelo 100) | Liquidación anual de IRPF del contribuyente | Pagos fraccionados del Modelo 130 |
| `TAX-IVA-303` | IVA — Régimen general (Modelo 303) | Autoliquidación periódica del IVA general: devengado, deducible, ajustes y resultado | IVA simplificado/módulos; Modelo 390 |
| `TAX-IVA-SIM` | IVA — Régimen simplificado (Módulos) | Cuotas y regularizaciones del IVA simplificado según módulos y ejercicio | IRPF de módulos; Modelo 303 general |
| `TAX-IRPF-130` | IRPF — Pagos fraccionados (Modelo 130) | Pagos a cuenta IRPF de actividades económicas | Declaración anual Modelo 100 |
| `TAX-IS-200` | Impuesto sobre Sociedades (Modelo 200) | Liquidación anual del Impuesto sobre Sociedades | Pagos fraccionados Modelo 202 |
| `TAX-IS-202` | Impuesto sobre Sociedades — Pagos fraccionados (Modelo 202) | Cálculo de pagos fraccionados, modalidades y período | Liquidación anual Modelo 200 |
| `TAX-ISD` | Sucesiones y Donaciones | Sucesiones y donaciones, sujetos, grupos, reducciones, base y cuota | ITP; impuesto de patrimonio; trámites notariales |

### Reglas de separación obligatoria

- ITP vehículos e ITP inmuebles son dos motores diferentes.
- Modelo 100 y Modelo 130 son motores diferentes aunque ambos pertenezcan al IRPF.
- Modelo 200 y Modelo 202 son motores diferentes aunque ambos pertenezcan al Impuesto sobre Sociedades.
- IVA general Modelo 303 y régimen simplificado de módulos son motores diferentes.
- El Modelo 390 es una declaración-resumen/obligación formal relacionada con IVA, no un motor de cálculo que deba mezclarse con el 303.
- En módulos, el cálculo de IVA simplificado y el rendimiento/pago fraccionado de IRPF deben permanecer separados. Compartir datos de actividad no significa compartir fórmula.
- Sucesiones y donaciones comparten el impuesto y motor de dominio, pero sus operaciones deben identificarse como modalidades diferenciadas dentro de contratos y pruebas.

## 4. Área jurídica y de extranjería

| Código | Nombre | Responsabilidad | Límite |
|---|---|---|---|
| `LEGAL-IMM` | Extranjería e inmigración | Orientación de procedimientos, requisitos, documentación, plazos y expediente | No presentar trámites ni declarar una resolución administrativa |
| `LEGAL-NORM` | Normativa y fuentes jurídicas | Catálogo de fuentes, artículos, vigencia, historial y trazabilidad normativa | No sustituye la revisión jurídica de cada motor |
| `LEGAL-REVIEW` | Revisión jurídico-documental | Revisar expedientes, reglas, evidencias y propuestas de contenido | No aprueba automáticamente ni suplanta al profesional/órgano competente |

La información de extranjería debe distinguir siempre: nacionalidad, situación administrativa, procedimiento, fase, fecha, oficina/órgano competente, documentos, plazo y fuente. Las fichas normativas deben registrar fecha de publicación, entrada en vigor, vigencia, derogaciones y ámbito territorial.

## 5. Vigilancia normativa

| Código | Servicio | Objeto |
|---|---|---|
| `MON-BOE-303` | Monitor BOE — IVA 303 | Detectar publicaciones oficiales relevantes para el Modelo 303 |
| `MON-TAX-SOURCES` | Monitor de fuentes tributarias | Vigilar páginas y fuentes tributarias oficiales |
| `MON-LEGAL-NORM` | Monitor normativo jurídico | Vigilar cambios normativos y fuentes jurídicas |

Los monitores detectan, registran y notifican cambios. **No deben actualizar automáticamente una regla productiva ni declarar un motor validado.** Un cambio detectado abre una revisión; la actualización del dominio requiere contraste, pruebas y aprobación.

Las tres funciones desplegadas sin fuente localizada en las rutas esperadas de `main` permanecen como elementos de procedencia pendiente. No se renombrarán, reemplazarán ni retirarán hasta recuperar fuente y cadena de custodia.

## 6. Servicios transversales de plataforma

| Código | Servicio | Función común | Lo que no debe hacer |
|---|---|---|---|
| `PLAT-AUTH` | Identidad y acceso | Sesión, roles, Premium, MFA y autorización | Decidir reglas fiscales |
| `PLAT-DOC` | Gestión documental | Carga, extracción, almacenamiento temporal y mapeo asistido | Autoconfirmar datos extraídos |
| `PLAT-AI` | Asistencia IA | Conversación, orientación y orquestación permitida | Saltarse permisos o emitir aprobaciones oficiales |
| `PLAT-AUDIT` | Auditoría y trazabilidad | Eventos, evidencias, historial y correlación | Alterar resultados de dominio |
| `PLAT-NOTIFY` | Notificaciones | Avisos y comunicaciones de sistema | Ser fuente de verdad del estado de un trámite |
| `PLAT-ADMIN` | Administración | Moderación, gestión de miembros y operaciones autorizadas | Eludir MFA, controles o segregación |
| `PLAT-VEH-DATA` | Datos de vehículos | Catálogos, tablas de valoración y consulta técnica | Calcular por sí solo el ITP final |

## 7. Correspondencia con nombres técnicos existentes

Los nombres técnicos se conservan; el código canónico se utiliza en documentación, tickets, contratos y trazabilidad.

| Código canónico | Cliente / UI conocido | Edge Function conocida |
|---|---|---|
| TAX-ITP-VEH | `itp-vehiculos-gratis.js`, `calculadora-premium.js` | `premium-itp-calculate`; `premium-itp-vehicle-lookup` (PLAT-VEH-DATA) |
| TAX-ITP-HOU | `itp-vivienda-territorios.js`, `calculadora-itp-viviendas-server.js` | `premium-itp-housing-calculate` |
| TAX-IRPF-100 | `irpf-gratis.js`, `irpf-modelo100-server.js`, `irpf-wizard.js` | `premium-irpf-calculate` |
| TAX-IVA-303 | `calculadora-303-ui.js`, `calculadora-303-server.js`, `calculadora-303-free-preview.js` | `premium-modelo303-calculate` |
| TAX-IVA-SIM | `calculadora-modulos-server.js` | `premium-modulos-calculate` (solo subdominio IVA simplificado cuando corresponda) |
| TAX-IRPF-130 | `calculadora-130-server.js` | `premium-modelo130-calculate` |
| TAX-IS-200 | `calculadora-sociedades-premium.js`, `sociedades-gratis.js` | `premium-sociedades-calculate` |
| TAX-IS-202 | `calculadora-202.js` | `premium-modelo202-calculate` |
| TAX-ISD | `sucesiones-donaciones.js` | `premium-isd-calculate` |
| LEGAL-IMM | `extranjeria-orientador.js`, `extranjeria-premium.js` | `extranjeria-premium` |
| LEGAL-NORM | Catálogo de fuentes y normativa | `legal-normative-monitor` (fuente desplegada pendiente de localizar) |
| LEGAL-REVIEW | `legal-review.js` | `legal-review-admin` |
| PLAT-AI | `asistente-ia.js` | `itprf-site-assistant` |
| PLAT-DOC | `premium-document-upload.js` | `extract-premium-document`, `map-premium-document-fields` |
| PLAT-AUTH | Clientes de acceso y áreas Premium | `premium-access`, `owner-manage-member` |
| PLAT-ADMIN | Consola de administración | `admin-moderation`, `owner-manage-member` |
| PLAT-NOTIFY | Consumidores de avisos | `notify-owner` |
| PLAT-AUDIT | Eventos de actividad | `site-activity` |
| MON-BOE-303 | Monitor normativo | `boe-modelo303-monitor` (fuente desplegada pendiente de localizar) |
| MON-TAX-SOURCES | Monitor de fuentes tributarias | `official-tax-pages-monitor` (fuente desplegada pendiente de localizar) |

**Nota de clasificación:** `premium-itp-vehicle-lookup` se clasifica como servicio de datos auxiliar y no como motor de liquidación: devuelve coincidencias y datos técnicos; el cálculo final y su validación pertenecen a TAX-ITP-VEH.

La función `premium-modulos-calculate` puede exponer contratos de IVA simplificado (`s303`) y pagos fraccionados IRPF (`m131`). Por tanto, es una **función técnica compartida por dos dominios** y no convierte ambos dominios en un único motor. La asignación definitiva de propiedad y separación interna queda pendiente de diseño, sin refactorizar ahora.

## 8. Convención de nombres

### 8.1 Identificadores canónicos
Formato: `<DOMINIO>-<ÁREA>-<OBJETO>`, mayúsculas, ASCII, sin espacios ni acentos, estable y no dependiente del nombre de pantalla.

Ejemplos: `TAX-IVA-303`, `TAX-IS-202`, `LEGAL-IMM`, `PLAT-AUTH`.

### 8.2 Archivos y funciones
Los nombres técnicos actuales son alias de compatibilidad. Para componentes nuevos:
- archivos cliente: `<dominio>-<objeto>-ui.js` o `<dominio>-<objeto>-client.js`;
- dominio: `<dominio>-<objeto>-domain.ts`;
- Edge/API: `<dominio>-<objeto>-api` o nombre de función acordado;
- pruebas: `<dominio>-<objeto>.test.ts`;
- contratos: `docs/contracts/<CODIGO>.md`.

No renombrar los activos actuales hasta localizar todas las referencias HTML, JS, imports dinámicos, workflows, despliegues, documentación y consumidores externos.

### 8.3 Nombres visibles
El nombre visible debe incluir obligación y modelo cuando exista: «IVA — Modelo 303», «IRPF — Modelo 100», «Sociedades — Modelo 200». Evitar nombres ambiguos como «calculadora de Hacienda», «módulos» sin especificar impuesto o «IRPF» cuando se habla del pago fraccionado.

## 9. Sistema de versiones

Cada motor tendrá cuatro identificadores separados:

1. **Versión de motor (SemVer):** `MAJOR.MINOR.PATCH`. No asignar una versión inicial hasta aprobar línea base y pruebas.
2. **Versión normativa:** identificador del conjunto de reglas, por ejemplo `ES-IVA-303-2026.1` o `ES-CAN-ITP-2026.1`; debe enlazar a fuentes y fechas de vigencia.
3. **Revisión de código:** SHA del commit de Git que contiene la implementación.
4. **Revisión desplegada:** contador de despliegue y huella del artefacto remoto, con fecha y entorno.

Además, registrar:
- ejercicio fiscal;
- territorio y ámbito;
- fecha de inicio y fin de vigencia;
- responsable técnico;
- revisor jurídico-funcional;
- estado: experimental, en revisión, candidato, validado, retirado;
- matriz de pruebas y evidencia CI.

Nunca usar `?v=` de caché, contador de Edge Function o ejercicio fiscal como sustituto de SemVer.

## 10. Dependencias permitidas y prohibidas

**Permitidas:**
- UI → contrato/API del motor.
- API → dominio del mismo motor.
- Dominio → catálogo/datos versionados de su ámbito.
- Motor → PLAT-AUTH para autorización y PLAT-AUDIT para trazabilidad, a través de interfaces controladas.
- Motores → LEGAL-NORM para consultar fuentes aprobadas, sin delegar el cálculo.
- PLAT-DOC → propone datos al formulario; el motor valida de nuevo todos los campos.

**Prohibidas:**
- UI como autoridad de cálculo o de elegibilidad Premium.
- Motor 100 calculando Modelo 130 o viceversa.
- Motor 200 calculando Modelo 202 o viceversa.
- IVA general 303 reutilizando directamente la fórmula del IVA simplificado.
- ITP vivienda utilizando reglas de ITP vehículos.
- Monitor normativo cambiando automáticamente reglas de producción.
- IA o extracción documental saltándose validaciones, permisos o aprobación humana.
- Dependencias circulares entre motores.

## 11. Orden de normalización

1. **Mapa e identidad:** aprobado el catálogo canónico de este documento.
2. **Conciliación de fuentes:** relacionar cada motor con archivos, Edge, tablas y funciones desplegadas.
3. **Fichas individuales:** responsabilidad, límites, contratos, datos, normativa, pruebas, versiones y responsables.
4. **Contratos:** normalizar entradas, salidas, errores y estados sin romper consumidores.
5. **Versionado:** fijar baseline solo cuando exista evidencia reproducible.
6. **Nombres técnicos:** preparar mapa de alias, impacto, migración compatible y rollback.
7. **Evolución:** separar módulos técnicos compartidos solo después de conocer dependencias y contratos reales.

## 12. Criterios de aceptación global

- Todo motor tiene código único y alcance no solapado.
- Cada Edge Function tiene propietario funcional y técnico, aunque una función pueda servir a más de un dominio.
- Ningún motor está confundido con su UI, API, catálogo o monitor.
- Las versiones funcional, normativa, código y despliegue están separadas.
- Toda dependencia tiene dirección y motivo.
- Los nombres antiguos siguen funcionando mientras existan consumidores.
- Las excepciones de procedencia y despliegue están registradas.
- No se declara validación funcional sin pruebas ejecutadas y revisión correspondiente.

## 13. Límites de esta entrega

Este documento clasifica y ordena la arquitectura conocida a partir del inventario y fichas existentes. No afirma que todos los módulos estén implementados con esta separación interna. En especial:
- la función de módulos comparte contratos relacionados con IVA simplificado e IRPF;
- tres monitores desplegados no tienen fuente localizada en las rutas esperadas de `main`;
- algunos componentes pueden compartir archivos o endpoints;
- la propiedad exacta de cada tabla y función debe quedar cerrada en la conciliación técnica.

No se renombraron archivos ni funciones, no se cambió código funcional, no se tocaron datos, RLS, permisos, secretos, configuración o despliegues.

---
**Documento rector de nomenclatura y arquitectura: ARC-MAP-001.**


## 14. Versionado visible por motor y actualización automática

### 14.1 Identificador

El identificador visible de cada motor se expresará como `CODIGO_CANONICO.N`, por ejemplo `TAX-IVA-303.5`. El sufijo entero `N` es la revisión funcional acumulada de ese motor. Cada motor mantiene su propio contador independiente; actualizar un motor no modifica la versión de los demás.

### 14.2 Regla de incremento

- La línea base inicial se registrará como `.1` únicamente cuando se haya conciliado el estado real del motor y quede documentada la evidencia. No se inventará una versión histórica.
- Cada cambio aceptado que altere cálculo, reglas, validaciones, elegibilidad, contrato de entrada/salida o comportamiento funcional incrementará en una unidad el contador del motor afectado.
- Cambios exclusivamente editoriales, de formato, comentarios, documentación o refactorizaciones demostrablemente equivalentes no incrementan la versión funcional. Se registran como revisión técnica/documental.
- Una actualización que afecte a varios motores incrementa el contador de cada motor afectado, una sola vez por entrega integrada.
- Los números no se reutilizan ni se reducen. Una reversión del código no borra el historial: se registra como nueva revisión y se conserva la trazabilidad.

### 14.3 Automatización requerida

El objetivo es que el cambio del sufijo sea automático y no dependa de que una persona recuerde editarlo. Para ello, la automatización futura deberá:

1. Detectar los archivos y componentes modificados y resolverlos mediante un registro explícito de propiedad archivo/componente → código canónico del motor.
2. Clasificar el cambio. La clasificación funcional deberá declararse en la solicitud de cambio y validarse mediante revisión; no se inferirá solo por el número de líneas modificadas.
3. Calcular el siguiente contador desde el registro versionado, evitando incrementos dobles en reintentos o commits de la misma entrega.
4. Actualizar el manifiesto central de versiones y, cuando proceda, el identificador de versión mostrado en la interfaz/documentación del motor.
5. Guardar evidencia: motor afectado, versión anterior/nueva, commit, motivo, pruebas ejecutadas y estado de aprobación.
6. Bloquear la publicación si el registro no coincide con los cambios o si no se puede determinar con seguridad qué motor es propietario del componente.

**Límite de seguridad:** hasta que exista un mapa completo y probado de propiedad de archivos, contratos y consumidores, el proceso será asistido y documental. No se habilitará un bot que incremente versiones a partir de cualquier cambio de archivo, porque podría falsear el número o asignar una actualización al motor equivocado. Esta norma no autoriza por sí misma cambios de código, workflows, permisos o despliegues.

### 14.4 Versiones que nunca deben confundirse

- Versión funcional visible: `TAX-IVA-303.5`.
- Versión normativa: ejercicio/periodo y fecha de vigencia de las reglas aplicadas.
- Revisión técnica: SHA del commit o identificador equivalente.
- Despliegue: identificador/fecha del despliegue, independiente de la versión funcional.
- Versión de documentación: historial del documento, sin alterar el contador funcional.

### 14.5 Estado inicial

Los motores que aún no tengan una línea base conciliada figurarán como `VERSIÓN PENDIENTE DE BASELINE`, no como `.1` ni con un número estimado. El sufijo definitivo se asignará después de revisar el historial disponible y aprobar una línea base verificable.
