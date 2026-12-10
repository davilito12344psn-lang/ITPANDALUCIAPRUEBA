# Clasificación preliminar de hitos funcionales para versionado

**Código:** VER-MILESTONES-001  
**Fecha de reconstrucción:** 10/12/2026  
**Repositorio:** `davilito12344psn-lang/ITPANDALUCIAPRUEBA`  
**Rama documental:** `docs/inventario-versiones-motores-2026-12`  
**Estado:** clasificación histórica preliminar; no asigna sufijos funcionales definitivos ni activa automatización.

## 1. Objetivo y criterio

Convertir el historial técnico de Git en una secuencia comprensible de entregas funcionales por motor. El sufijo futuro `CODIGO_CANONICO.N` representará hitos funcionales aceptados, no el número de commits, despliegues o cambios de archivos.

Reglas:
- Un conjunto de commits que implementa una misma capacidad constituye, como máximo, un hito.
- Correcciones consecutivas de una misma capacidad se agrupan con el hito que completan; no generan versiones separadas automáticamente.
- Cambios de seguridad, interfaz, documentación y pruebas se registran como evidencia o subhitos. Solo incrementan la versión del motor cuando cambian de forma material su comportamiento/contrato y forman parte de una entrega aceptada.
- Un cambio transversal de pruebas no incrementa la versión funcional de cada motor probado.
- La asignación es provisional mientras no se contraste el estado completo del código, contratos, casos de prueba y criterios de aceptación.
- No se asigna todavía `.1`, `.2` ni ningún otro número.

## 2. Motores clasificados en esta tanda

### 2.1 `TAX-ITP-HOU` — ITP de vivienda

**Historial observado:** 249 commits distintos en las rutas previamente consultadas. En esta tanda se contrastaron, entre otras, `itp-vivienda-territorios.js` (68 commits), `calculadora-itp-viviendas-server.js` (90) y `supabase/functions/premium-itp-housing-calculate/index.ts` (91). Los recuentos por ruta se solapan y no se suman como entregas.

| Hito funcional preliminar | Evidencia histórica representativa | Tratamiento |
|---|---|---|
| HOU-H01. Incorporación del motor territorial 2026 | `ad5435362ac7d34232771ae253cc3ac33d77c0a7` — 09/12 11:16 UTC; `1a0c905c84bcf41978032cb0503e9420e16e22d6` — cálculo protegido en servidor | Hito fundacional del motor territorial y su cálculo Premium servidor. |
| HOU-H02. Cobertura territorial y reglas autonómicas/forales | Asturias, Canarias, Cantabria, Cataluña, País Vasco, Navarra, Álava y otras ampliaciones; por ejemplo `5ce6262f7d80c3e4675c294da63c45f719ba2353`, `a26e44ca9d118274b7ee56fb9eb623b8192214cd`, `0aaf77a796ce9e530494bbe4206201213eef0884` | Agrupar por paquetes de cobertura normativa coherentes, no por cada comunidad o commit. El número de entregas requiere cotejo del diff y la norma de cada paquete. |
| HOU-H03. Validación de titularidad, porcentajes y base imponible | `65aa1a2f130fd0e28d03b75d3950fbe5ab13de07`, `f95753040fd793a7b144ee1e88cc285473ad75d5`, `e7e617093a` (prefijo de SHA observado en historial) | Hito de cálculo proporcional y coherencia entre valor íntegro del inmueble y participación adquirida. |
| HOU-H04. Controles de elegibilidad y acreditaciones | Bloques de commits de requisitos de Andalucía, Aragón, Baleares, Cantabria y otras regiones; por ejemplo `ad8b3d583c`, `508a3f1e9c`, `bc9fd9ef65` | Agrupar por entrega territorial/funcional. Varias correcciones son endurecimiento de una misma regla, no nuevas versiones independientes. |
| HOU-H05. Supuestos especiales y bloqueo seguro | Sustitución por siniestro/tormenta, reventa profesional, dación en pago, opción de compra, anejos y casos complejos | Registrar como subhitos separados solo cuando se verifique que son capacidades completas y aceptadas. Casos incompletos deben permanecer bloqueados y no contarse como cobertura. |
| HOU-H06. Sincronización UI-servidor y contratos | Envío de fechas, pruebas documentales, requisitos de compradores, flags territoriales y sincronización de motor Premium | Hito de contrato de extremo a extremo. Requiere pruebas de payload cliente-servidor para considerar cerrado. |
| HOU-H07. Robustez de interfaz y datos | Parser de euros españoles, actualización de resultados, reinicio de formulario, avisos de cobertura | Correcciones y UX; normalmente PATCH o mantenimiento, no hito MINOR separado. |

**Riesgo de clasificación:** existen cambios en archivos de cliente, servidor y Edge que describen el mismo supuesto. Antes de contar hitos hay que deduplicar por SHA y verificar que cada flujo esté conectado. La cantidad 249 no permite inferir el sufijo.

### 2.2 `LEGAL-IMM` — Extranjería

**Historial observado:** 44 commits distintos en el conjunto de rutas documentado. Rutas contrastadas: orientador (8), cliente Premium (25) y Edge (11), con solapamientos y otras rutas potenciales.

| Hito funcional preliminar | Evidencia representativa | Tratamiento |
|---|---|---|
| IMM-H01. Simulador guiado inicial y API privada | `194a8777a81eca1c37c769272501a3ed571f37c8`; `5cbb1164b4346044b5457a06ea3c97f3f1fc7de0` | Hito fundacional del orientador Premium conectado a servidor. |
| IMM-H02. Criterios jurídicos y resultados preliminares | `cb98082ceed07387dc300f510c16b45e0e0cc946`; `3b6a645b5aeff876ef694b71ae683a9cef7a1bbf` | Entrega de orientación basada en reglas, pasos y citas aprobadas. |
| IMM-H03. Expediente documental y checklist | `5d7161fa50110fa90b8f0595e59ac9b296cbe2d6`; `9412205444228331e42addb33531d99c764f26d0`; `05de9ee1098093cadd3f3cc2545242f45d38386b` | Agrupar checklist, estado y caducidad como capacidad documental, separando custodia técnica de `PLAT-DOC`. |
| IMM-H04. Archivos privados y recuperación de expedientes | `84913231f27de84c1a9c677a89b8696ce05d6be9`; `dfad5928b6e162ce6c1ef414ca7b1cf796b1bb0c`; `a2c4a5be202dcd9ab0340b77f28fd3eda2273efc` | Hito de gestión privada, validación de adjuntos y recuperación; requiere prueba de autorización y aislamiento. |
| IMM-H05. Asistente paso a paso y preguntas condicionales | `2becff44f45d8bb0438009c04f92d30d22448a1b`; `6975c454212b5b5d036b445c816115bf1d7bc769`; `0bbf0d14f43193513b01b404eac7a864cf292472` | Agrupar como evolución del flujo guiado y su interfaz. |
| IMM-H06. Actualización jurídica 2026 | `fd0053352fc9f2c7c859ce7a782423f28e76bab1`; `709da35c1d273c49f94ad7b8839ffc1dd277d75a`; `a86f0ad396af29045ca005e3f60915f8630de8ff` | Cambio material de reglas por reforma y supuestos de arraigo/estudios; requiere revisión jurídica y casos de regresión. |
| IMM-H07. Controles de acceso y endurecimiento de archivos | MFA, validación MIME/extensión, firma/tamaño y rutas privadas | Evidencia de seguridad. No atribuir todo el trabajo al motor si corresponde al servicio documental o identidad transversal. |

**Riesgo de clasificación:** la cifra de 44 procede de rutas conocidas y no equivale a 44 hitos. Separar custodia de documentos (`PLAT-DOC`), identidad/MFA (`PLAT-AUTH`) y orientación jurídica (`LEGAL-IMM`).

### 2.3 `TAX-ITP-VEH` — ITP de vehículos

**Historial observado:** 38 commits distintos en rutas conocidas. Rutas contrastadas: estimador gratuito (4), Edge Premium (27) y bloque ITP de `calculadora-premium.js` (10), con solapamientos.

| Hito funcional preliminar | Evidencia representativa | Tratamiento |
|---|---|---|
| VEH-H01. Estimador gratuito básico | `7489d326f41a88793608b93da2b347b75c7e7f7e` | Hito inicial del estimador gratuito. |
| VEH-H02. Cálculo Premium autenticado en servidor | `43eb146bf2eb1f360e804cb2dede6510b485e10d`; `630df68a8f8d3739dbfbefb2103940c51b5ce392` | Hito de cálculo Premium servidor y desarrollo nacional. |
| VEH-H03. Depreciación, antigüedad y usos especiales | `940bfbd8fb173827c28aef552f0e53d4a7609eb0`; `05291b6f09321c841a30021833bfe040bb1b4790` | Agrupar las reglas de depreciación y uso como capacidad de cálculo. |
| VEH-H04. Consulta y validación de tablas BOE 2026 | `8bac705487c306963e87a1d4da9cd2301a9d0daa`; `b011bb74e2cb5c8e3035ff1702af419751ede4ce`; `e952e7c2214f7155a8d1008b14e6582bc7c1e1f1` | Separar proveedor de datos/lookup (`PLAT-VEH-DATA)) de la aplicación de la valoración al impuesto (`TAX-ITP-VEH)). |
| VEH-H05. Reglas territoriales y supuestos de reventa | Canarias, Galicia, Ceuta/Melilla, Aragón, Cantabria y reventa profesional | Entregas funcionales territoriales o de régimen, tras cotejo normativo. No contar cada corrección aislada. |

**Riesgo de clasificación:** `calculadora-premium.js` es un archivo mixto. Solo los cambios del bloque ITP vehículos pueden incrementar este motor.

### 2.4 `LEGAL-REVIEW` — Revisión jurídica

**Historial observado:** 41 commits en las rutas conocidas; se contrastaron 15 del cliente y 12 de la Edge administrativa.

| Hito funcional preliminar | Evidencia representativa | Tratamiento |
|---|---|---|
| REV-H01. Panel protegido con MFA y checklist | `410564ad4aa823ddb726a7eb29f928389d2f5cdd`; `524a086e233b290bfd0d2af684e37961acfe2d76` | Hito fundacional del panel de revisión. |
| REV-H02. Citas a nivel de artículo y fuentes oficiales | `a33acc48377a7c6281e419747a087ca34ad6c120`; `60361a32fa5f1a161e7f6ecce785bf48ef847b76` | Hito de trazabilidad de citas jurídicas. |
| REV-H03. Monitorización y cotejo de fuentes | `e1408e55fb7584cea4c571c817d3297fb61cf052`; `a9c3f2792e441791c22c396f3a6045ab1d818569`; `4155267c6da02fc2990057df3d8e750efc49db8b` | Agrupar detección de cambios, huellas y revalidación en tiempo real. |
| REV-H04. Edición y aprobación con trazabilidad | `e71074945589df0b1e815163fd6d8a119222fafc`; `de3f98174cb268b489b59b3c0128b60d2020d83c` | Hito de cotejo manual y registro de revisor/versión. |
| REV-H05. Estado de activación y transparencia | `13e170ca7323c6741438c89941bafcbbfa7edfc2`; `2e6345f411db955a147f413990a601d5068d2fa2` | Mejoras de estado, bloqueos y claridad; valorar si son PATCH o parte del hito de aprobación. |

**Riesgo de clasificación:** este panel no certifica por sí solo la validez jurídica de cada motor ni debe incrementar la versión de todos los motores cuyas citas revisa.

### 2.5 `PLAT-AUDIT` — Auditoría y pruebas de seguridad

**Historial observado:** el recuento agregado anterior sigue siendo un límite inferior de al menos 116 commits en rutas conocidas. La ruta `scripts/security-audit.mjs` se ha paginado y devuelve 110 commits (100 en página 1 y 10 en página 2; página 3 vacía). Otras rutas consultadas: `scripts/security-runtime-smoke.mjs` (16), `scripts/security-edge-config-audit.mjs` (1) y `supabase/functions/site-activity/index.ts` (1). Los recuentos por ruta se solapan; no deben sumarse.

Hitos transversales observados:
1. Auditoría inicial de CSP, secretos y comprobaciones de sintaxis.
2. Pruebas de rechazo de llamadas anónimas y controles JWT en Edge Functions.
3. Verificación de MFA administrativo y privilegios.
4. Extensión progresiva de pruebas a modelos fiscales, documentos, correo y asistente IA.
5. Regresiones específicas para ITP vivienda, ITP vehículos, ISD, Modelo 202 y Extranjería.
6. Comprobaciones de recursos, versiones de assets y configuración.
7. Pruebas de humo y endurecimiento final de configuración Edge.

**Regla de propiedad:** la suite y sus scripts pertenecen a `PLAT-AUDIT`; que una prueba cubra ITP, IRPF o ISD no significa que cambie la versión funcional de esos motores. El recuento 110 corresponde solo a `scripts/security-audit.mjs`; el agregado se conserva como mínimo 116 hasta reconstruir todas las rutas y deduplicar SHA.

## 3. Resumen de madurez de la clasificación

| Motor | Hitos candidatos identificados | Estado |
|---|---:|---|
| `TAX-ITP-HOU` | 7 grupos | Requiere deduplicación y validación de cada paquete normativo |
| `LEGAL-IMM` | 7 grupos | Requiere separar propiedad de documentos, identidad y reglas jurídicas |
| `TAX-ITP-VEH` | 5 grupos | Requiere separar lookup de datos y motor de liquidación |
| `LEGAL-REVIEW` | 5 grupos | Requiere revisar entregas del panel y trazabilidad |
| `PLAT-AUDIT` | 7 grupos transversales | Requiere terminar deduplicación de todas las rutas |

Los grupos anteriores son categorías de trabajo, **no números de versión ni una decisión de que cada grupo deba incrementar MINOR**. Algunas filas pueden acabar fusionadas o divididas tras leer diffs y pruebas.

## 4. Pendientes para cerrar la línea base

1. Recuperar el conjunto completo de SHA por todas las rutas de cada motor, con paginación y deduplicación.
2. Leer los diffs de commits que parecen fundacionales y de cada frontera entre hitos; confirmar si hay entregas funcionales completas.
3. Revisar rutas históricas renombradas, páginas contenedoras y bloques mixtos.
4. Vincular cada hito a contrato de entrada/salida, casos de prueba y estado de validación.
5. Separar correcciones normativas, funcionalidades, seguridad, interfaz y documentación.
6. Establecer el último estado funcional conocido por motor y proponer una línea base inicial.
7. Simular el futuro detector de propietario e idempotencia sin escribir en archivos funcionales.
8. Mantener el modo automático desactivado hasta que la simulación no produzca incrementos falsos.

## 5. Límites y salvaguardas

- Esta clasificación se basa en mensajes, fechas y rutas de commits de GitHub. Un mensaje de commit no prueba por sí solo que la implementación sea correcta o esté desplegada.
- No se han ejecutado pruebas de cálculo ni pruebas de aceptación como parte de esta reconstrucción.
- No se han consultado PR, Actions, ramas de trabajo ni despliegues para esta fase.
- No se han modificado código funcional, contratos, datos, migraciones, permisos, RLS, secretos ni despliegues.
- Los tres monitores desplegados sin fuente localizada siguen en estado de procedencia pendiente.
- Las versiones funcionales permanecen sin asignar y la automatización continúa desactivada.


## 6. Segunda tanda: motores fiscales restantes

Esta tanda contrasta las rutas principales de los modelos 100, 303, 130, 202, módulos, Sociedades e ISD. Los SHA se han recogido por ruta y se agrupan por capacidad. El número de commits por ruta no se interpreta como número de hitos.

### 6.1 `TAX-IRPF-100` — Modelo 100

**Historial previo observado:** 11 commits distintos en las rutas asignadas.

| Hito candidato | Evidencia representativa | Tratamiento |
|---|---|---|
| IRPF100-H01. Asistente multipágina del Modelo 100 | `065d817c1458`, `1ee4819dc5e8` | Hito de navegación guiada y estructura documental. |
| IRPF100-H02. Referencias a casillas oficiales y validación de datos | `7a581dd6d850`, `ec7ffc3c34e2` | Capacidad de identificación y validación de campos; cotejar las casillas con el modelo oficial. |
| IRPF100-H03. Cálculo gratuito de ingresos y retenciones | `f154f42d8dfa`, `6e42553591fa`, `42dd6ec5d9fb` | Agrupar creación, cálculo estatal/autonómico 2025 y confirmación de supuestos. |
| IRPF100-H04. Cálculo Premium protegido en servidor | `b92cec22190e`, `0c0f033866c9`, `850c245ea418` | Hito de backend y control explícito de JWT. |

**Límite:** el alcance documentado del cálculo servidor es acotado (ejercicio 2025 y supuestos personales concretos). No presentar el hito como cobertura completa de toda la declaración del Modelo 100.

### 6.2 `TAX-IVA-303` — IVA general / Modelo 303

**Historial previo observado:** 11 commits distintos en las rutas asignadas.

| Hito candidato | Evidencia representativa | Tratamiento |
|---|---|---|
| IVA303-H01. Calculadora básica y vista Premium | `aa385709deef` | Hito fundacional de UI/preview. |
| IVA303-H02. Cálculo Premium de servidor y desglose de cuotas | `74c1cffe1222`, `f38ae300cd9c` | Hito de cálculo de servidor con desglose. |
| IVA303-H03. Integración de anualización REDA | `ad6c0d73ba97`, `7675bbdf6a46`, `85dac1801e7f` | Capacidad complementaria de anualización y evaluación REDA. |
| IVA303-H04. Control de acceso y regresión | `3553a1766aba`, `13e6d3f04983` | JWT y auditoría/corrección del simulador. La auditoría no debe contarse automáticamente como nueva funcionalidad fiscal. |
| IVA303-H05. Indicador de monitorización BOE en UI | `66f0aadd2fb1` | El indicador cliente no demuestra que la Edge monitor tenga su código fuente localizado. Propiedad separada de monitorización normativa. |

**Límite:** no mezclar este motor con IVA simplificado/módulos. La presencia de REDA en los mensajes tampoco convierte el 303 en propietario de todos los flujos REDA sin revisar el contrato.

### 6.3 `TAX-IRPF-130` — Modelo 130

**Historial previo observado:** 7 commits distintos en las rutas asignadas.

| Hito candidato | Evidencia representativa | Tratamiento |
|---|---|---|
| IRPF130-H01. Cálculo Premium protegido en servidor | `7160598f276b`, `a0274fceae2b` | Hito fundacional de backend y conexión del cliente. |
| IRPF130-H02. Desglose de liquidación | `f1d16accc9b1` | Capacidad de desglose visible. |
| IRPF130-H03. Anualización de cifra de negocios y umbrales 2027 | `18aa87c084ac`, `12841ad04772` | Hito de regla temporal y comprobación de límites; requiere pruebas por trimestre y ejercicio. |
| IRPF130-H04. JWT y endurecimiento de acceso | `5b02de4c1958` | Evidencia de seguridad; PATCH/seguridad, no necesariamente MINOR funcional. |

### 6.4 `TAX-IS-202` — Pagos fraccionados / Modelo 202

**Historial previo observado:** 10 commits distintos en las rutas asignadas.

| Hito candidato | Evidencia representativa | Tratamiento |
|---|---|---|
| IS202-H01. Cálculo gratuito 40.2 y Premium 40.3 | `bc809149475b`, `3ec4d8a3784e` | Hito fundacional con dos modalidades separadas. |
| IS202-H02. Validación de período, opción y minoraciones | `718930a12561`, `e84be9a754e7`, `15d8182e7a9b`, `ad713ceeeace` | Agrupar como reglas de modalidad 40.3 y secuencia de minoraciones. |
| IS202-H03. Bloqueo de supuestos forales conjuntos | `ac48d576bd99`, `c7a7e99739fb` | Restricción de seguridad/cobertura cuando no se soporta tributación conjunta foral. |
| IS202-H04. Control de acceso servidor | `5accf136346c` | Endurecimiento JWT. |

**Límite:** la modalidad gratuita 40.2 y la Premium 40.3 tienen contratos diferentes. No tratarlas como una sola modalidad implementada en servidor.

### 6.5 `TAX-IVA-SIM` — IVA simplificado y módulos

**Historial previo observado:** 7 commits distintos en las rutas asignadas.

| Hito candidato | Evidencia representativa | Tratamiento |
|---|---|---|
| IVASIM-H01. Cálculo servidor de Modelo 131 y módulos | `755bba6b2f56`, `97ffcfc912e1` | Hito de conexión protegida al servidor. |
| IVASIM-H02. Validación de campos activos y minoraciones | `d75069545aa4`, `e7b552126ca6`, `5edd551222b6` | Agrupar controles de campos, minoraciones y amortizaciones no aplicables. |
| IVASIM-H03. Desglose de negativos/vivienda del Modelo 131 | `76104f14d470` | Evolución del desglose del módulo IRPF 131. |
| IVASIM-H04. JWT | `13307ab6a9de` | Seguridad de acceso, sin asumir nueva funcionalidad de IVA. |

**Límite:** Modelo 131 e IVA simplificado aparecen en rutas compartidas, pero sus contratos y responsabilidades deben seguir separados. No fusionar Modelo 131 con el motor IVA 303 general.

### 6.6 `TAX-IS-200` — Impuesto sobre Sociedades / Modelo 200

**Historial previo observado:** 17 commits distintos en las rutas asignadas.

| Hito candidato | Evidencia representativa | Tratamiento |
|---|---|---|
| IS200-H01. Calculadora gratuita básica | `2213fa269f81` | Hito fundacional gratuito. |
| IS200-H02. Cálculo Premium autenticado en servidor | `706491946bd0`, `20efe3f06143`, `a3e180422be3` | Hito de cálculo completo y conexión servidor. |
| IS200-H03. Ajustes fiscales y compensación de BIN | `04ea24cb036e`, `a194aeda470c`, `9f6d9537c8e0`, `39ade7cde4a7` | Agrupar desglose fiscal, límites y controles de regímenes. |
| IS200-H04. Confirmación de régimen y tributación mínima | `7a90b3924872` | Guard/validación material del supuesto. |
| IS200-H05. Informe imprimible e identificación de entidad | `ce501f0eb75b`, `f2c3b9bf5711` | Evolución de salida e informe; no necesariamente MINOR separada. |
| IS200-H06. Escala microempresa 19/21 por tramos | `356656dd09f9` | Regla fiscal propia de la calculadora gratuita; exige vigencia por ejercicio. |
| IS200-H07. Protección de datos identificativos y JWT | `70b8de62f023`, `94df05b1ebd4` | Separar controles de privacidad y autenticación de las reglas fiscales. |

**Límite:** no fusionar este motor con Modelo 202. La identificación fiscal de entidad no debe enviarse al cálculo si no es necesaria; la ficha debe diferenciar dato de informe y dato de cálculo.

### 6.7 `TAX-ISD` — Sucesiones y Donaciones

**Historial previo observado:** 20 commits distintos en las rutas asignadas.

| Hito candidato | Evidencia representativa | Tratamiento |
|---|---|---|
| ISD-H01. Cálculo inicial de modelos 650, 660 y 651 | `b3cff8a33683`, `fa678069394b` | Hito fundacional de cálculo Andalucía y backend Premium. |
| ISD-H02. Tarifa progresiva, masa hereditaria y Modelo 660 | `5037945fdfc9`, `02ccd4aa1c0e`, `ddfb900f7c49` | Agrupar base, masa hereditaria, legados y tarifa. |
| ISD-H03. Bonificación de donaciones y declaración espontánea | `77a99eade490`, `0606ee051fbc`, `8d6cb4798526` | Hito de requisitos materiales/documentales y exenciones. |
| ISD-H04. Documento público y excepción de menor cuantía | `779c8bd0023a`, `298f1c2691cd` | Capacidad jurídica concreta que debe vincularse a su umbral y fecha. |
| ISD-H05. Fechas de devengo y plazo de prórroga | `f1645b82c7cf`, `75d0538be21c`, `5dc4b31bc2aa` | Agrupar validación temporal, devengo y plazos de modelos. |
| ISD-H06. Reglas temporales de bonificación 2026 | `4ddbe4039e87`, `53b00cfa993b` | Hito de vigencia temporal coordinado entre cliente y servidor. |
| ISD-H07. Seguridad de acceso | `39eb044587b4` | Seguridad JWT; verificar que no se contabiliza dos veces con correcciones de fecha. |

## 7. Estado de la segunda tanda

Los motores fiscales anteriores ya tienen una primera agrupación por capacidades basada en mensajes de commits y rutas. No se declaran versiones iniciales porque todavía falta leer los diffs completos de cada frontera, revisar pruebas y comprobar el alcance normativo efectivo.

La lista de hitos candidatos no debe sumarse directamente para producir un número `.N`: varios hitos pueden formar parte de una misma versión funcional aceptada, y un hito puede no superar revisión o pruebas.
