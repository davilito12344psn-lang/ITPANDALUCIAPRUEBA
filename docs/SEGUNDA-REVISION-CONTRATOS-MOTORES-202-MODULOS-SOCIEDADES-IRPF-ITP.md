# Segunda revisión de contratos entre interfaz y motores

**ID:** QA-CONTRACT-REG-002  
**Fecha:** 2026-12-10  
**Referencia inspeccionada:** rama `main` (lectura estática de cliente y Edge Functions)  
**Rama del documento:** `docs/inventario-versiones-motores-2026-12`  
**Estado:** AUDITORÍA ESTÁTICA COMPLETADA · PRUEBAS DINÁMICAS NOT RUN

## 1. Alcance y seguridad

Se han contrastado los payloads y respuestas de:
- Modelo 202: `calculadora-202.js` ↔ `premium-modelo202-calculate`.
- Régimen de módulos: `calculadora-modulos-server.js` ↔ `premium-modulos-calculate`, modos `m131`, `s303` y `annual`.
- Sociedades: `calculadora-sociedades-premium.js` ↔ `premium-sociedades-calculate`.
- Modelo 100: `irpf-modelo100-server.js` ↔ `premium-irpf-calculate`.
- ITP vehículos: `itp-vehiculos-gratis.js` y `premium-itp-vehicle-lookup` (el endpoint Premium consultado es un buscador de valores, no un motor de liquidación).

No se han modificado archivos de aplicación, funciones, base de datos, permisos, RLS, secretos, workflows ni despliegues. No se han invocado endpoints ni realizado cálculos con datos reales.

## 2. Hallazgos nuevos

### H-202-01 · El ejercicio seleccionado no viaja al endpoint Premium

**Prioridad: P2 · integridad del contrato temporal.**

- La interfaz `calculadora-202.html` ofrece ejercicios 2026 y 2027.
- El cliente `calculadora-202.js` construye el payload con `mode`, `turnover`, `period`, bases, tipo, bonificaciones, retenciones, pagos previos, resultado contable y flags, pero no incluye `year`.
- La Edge Function `premium-modelo202-calculate` no lee ni valida `year`.
- Por tanto, el ejercicio elegido no interviene en la solicitud Premium ni queda asociado al resultado del servidor.
- **Riesgo:** trazabilidad insuficiente y posibilidad de presentar el mismo cálculo genérico bajo ejercicios distintos sin que el backend pueda aplicar o verificar las reglas temporales correspondientes.
- **Recomendación:** incluir `year` en el contrato y validar explícitamente ejercicios soportados y su normativa antes de habilitar el cálculo. No se propone reutilizar automáticamente porcentajes entre ejercicios.
- **Estado:** confirmado por inspección estática; NOT RUN.

### H-202-02 · El selector 40.2 también puede enviar una petición al endpoint Premium 40.3

**Prioridad: P3 · coherencia de interfaz.**

- La sección Premium se titula “Modalidad artículo 40.3” y el botón indica “Calcular modalidad 40.3 Premium”.
- Sin embargo, el selector general de modalidad sigue disponible y el handler envía `mode: mode.value` sin una comprobación previa de que sea `40.3`.
- La Edge rechaza cualquier modo distinto de `40.3`, de modo que no se ha observado riesgo de cálculo silenciosamente incorrecto: se obtiene un error controlado.
- **Recomendación:** deshabilitar/ocultar el botón Premium cuando el selector no esté en 40.3 o mostrar una explicación antes de enviar.
- **Estado:** discrepancia de experiencia confirmada; no se ha ejecutado.

## 3. Contratos verificados sin defecto confirmado

### 3.1 Módulos: tres contratos diferenciados

| Modo | Payload de cliente | Respuesta de Edge | Consumo de UI | Resultado |
|---|---|---|---|---|
| `m131` | `year, quarter, activity, staff, moduleNet, moduleRate, manualRate, noBaseIncome, agriClass, agriIncome, agriRetentionRate, youngFarmer, ceuta, palma, withheld, prevNet, prevNetProvided, negative, home, homePrior, previous` | `status, mode, base, rate, payment, withheld, minoration, negativeApplied, homeApplied, previous, amount, noObligation, message, note` | `amount` y desglose | Coincidencia estructural observada |
| `s303` | `period, annual, percent, input, paid, minimum, adjust` | `status, mode, amount, message, note` | `amount` | Coincidencia estructural observada |
| `annual` | `year, activity, prior, amortization, index, diesel, fertilizer` | `status, mode, result, diesel, fertilizer, amort, amortIgnored, agriInputsIgnored, moduleNet, reduction, note` | `result` y desglose | Coincidencia estructural observada |

**Conclusión:** no se deben unificar los tres contratos ni cambiar `amount` por `result` de forma global. La diferencia es deliberada y cada modo tiene semántica y respuesta propias. Los tests futuros deben comprobar el discriminador `mode` y su esquema específico.

**Límite importante:** esta comprobación solo acredita que los campos enviados y consumidos/mostrados tienen correspondencia estructural. No certifica la corrección fiscal de las fórmulas, porcentajes, módulos, reducciones ni instrucciones AEAT.

### 3.2 Sociedades: NIF opcional no enviado al servidor

- La UI incluye un campo local `soc-nif` y lo muestra en el resumen desde el propio navegador.
- El payload Premium no incluye `entityNif`.
- La Edge admite `entityNif` como cadena opcional y la devuelve, pero no la usa en las operaciones aritméticas.
- **Clasificación:** P3 informativa / contrato no esencial para el cálculo observado; no se confirma defecto de cálculo.
- **Decisión:** conservar el NIF en la capa de presentación mientras no exista una necesidad funcional o documental de persistirlo en el backend. No añadirlo por defecto al payload.

### 3.3 Modelo 100: límites de alcance reflejados en la respuesta

- El cliente transmite ejercicio, comunidad, situación individual/conjunta, edad, descendientes, discapacidad, salario, especie, Seguridad Social, retenciones y otras rentas/deducciones.
- La Edge admite cálculo solo para ejercicio 2025 y un supuesto de contribuyente individual de 18 a 64 años, sin descendientes ni discapacidad, solo salario dinerario y sin otras rentas.
- Para 2026, tributación conjunta, descendientes, discapacidad, rentas adicionales o retribución en especie devuelve `status: unsupported` con motivo; el cliente lo presenta como “Resultado fiscal no calculado”.
- **Conclusión:** el contrato de estados `calculated/unsupported` está alineado y evita presentar una estimación parcial como declaración completa.
- **Riesgo de producto a vigilar:** la UI debe mantener visible el ejercicio realmente soportado y no anunciar el módulo como Modelo 100 completo. No se ha inspeccionado aquí todo el contenido editorial de la página.

### 3.4 ITP vehículos: separación entre valoración y liquidación

- El script gratuito calcula una estimación local a partir de precio/valor declarado/valor de tablas, categoría, distintivo ambiental y CVF.
- `premium-itp-vehicle-lookup` no devuelve una cuota tributaria: consulta `vehicle_price_tables_2026` y devuelve datos técnicos y valor 2026, referencia y fuente.
- El endpoint exige marca y modelo, valida filtros técnicos y limita los resultados a 50, informando `total` y `limited`.
- **Conclusión:** son funciones distintas (estimación local y búsqueda de valor oficial); no deben confundirse ni documentarse como si el lookup Premium liquidara el ITP.
- **Pendiente:** una auditoría de extremo a extremo debe localizar el consumidor UI del endpoint y comprobar cómo gestiona `total`, `limited`, ausencia de coincidencias, selección del registro y discrepancias técnicas. Este documento no certifica ese recorrido completo.

## 4. Casos añadidos a la batería QA

| ID | Motor | Caso | Resultado esperado | Prioridad | Estado |
|---|---|---|---|---|---|
| 202-CT-01 | Modelo 202 | Ejercicio 2026 seleccionado | El payload debe incluir 2026 y la Edge validar soporte normativo del ejercicio | P1 | NOT RUN · afectado por H-202-01 |
| 202-CT-02 | Modelo 202 | Ejercicio 2027 seleccionado | El payload debe incluir 2027; la Edge acepta solo si el motor declara reglas 2027 verificadas | P1 | NOT RUN · afectado por H-202-01 |
| 202-CT-03 | Modelo 202 | Selector 40.2 y botón Premium 40.3 | UI bloquea la acción o explica que 40.2 se calcula en el flujo gratuito; nunca enviar un cálculo 40.2 al endpoint 40.3 | P2 | NOT RUN |
| 202-CT-04 | Modelo 202 | 40.3 con INCN inferior a 6 M sin `opted403` | Rechazo explícito | P1 | NOT RUN |
| 202-CT-05 | Modelo 202 | 40.3 con INCN inferior a 6 M y `opted403=true` | Supera el control de opción y continúa validaciones | P1 | NOT RUN |
| 202-CT-06 | Modelo 202 | INCN ≥ 6 M | Requiere 40.3; no aceptar 40.2 | P1 | NOT RUN |
| 202-CT-07 | Modelo 202 | `foral=true`, `noncalendar=true` o `special=true` | Rechazo explícito de supuestos excluidos | P1 | NOT RUN |
| MOD-CT-01 | Módulos | Cada modo `m131/s303/annual` | El discriminador y el esquema de respuesta son específicos del modo | P1 | NOT RUN |
| MOD-CT-02 | Módulos | `s303` período 1–3 y período 4 | Fórmula/semántica de período diferenciada; resultado `amount` | P1 | NOT RUN |
| MOD-CT-03 | Módulos | `annual` actividad forestal con amortización | `amortIgnored=true` y amortización aplicada cero | P2 | NOT RUN |
| MOD-CT-04 | Módulos | `annual` actividad distinta de agraria en 2026 con gasóleo/fertilizante | `agriInputsIgnored=true` y minoraciones cero | P2 | NOT RUN |
| SOC-CT-01 | Sociedades | Petición sin `entityNif` | Se calcula si el resto de datos es válido; NIF devuelto vacío | P3 | NOT RUN |
| SOC-CT-02 | Sociedades | `entityRegime` distinto de ordinary | Rechazo específico de régimen excluido | P1 | NOT RUN |
| SOC-CT-03 | Sociedades | `minimumTax` distinto de `no` | Rechazo que exige confirmar no aplicación de tributación mínima | P1 | NOT RUN |
| IRPF-CT-01 | Modelo 100 | Ejercicio distinto de 2025 | `unsupported`; no mostrar cuota | P1 | NOT RUN |
| IRPF-CT-02 | Modelo 100 | Conjunta, edad fuera de rango, hijos, discapacidad, especie u otras rentas | `unsupported` con mensaje, no cuota parcial | P1 | NOT RUN |
| ITPV-CT-01 | ITP vehículos | Filtros técnicos negativos, no numéricos o sobre máximo | HTTP 400; no consultar catálogo | P1 | NOT RUN |
| ITPV-CT-02 | ITP vehículos | Marca/modelo vacío o longitud excesiva | HTTP 400 | P1 | NOT RUN |
| ITPV-CT-03 | ITP vehículos | Más de 50 coincidencias | `limited=true`, `total` conserva el recuento | P2 | NOT RUN |

## 5. Prioridad de trabajo recomendada

1. Resolver el contrato de ejercicio del Modelo 202 antes de certificar ejercicios 2026/2027.
2. Corregir la protección visual del botón Premium 40.3 para evitar envíos desde 40.2.
3. Integrar la matriz de pruebas de módulos respetando sus tres contratos separados.
4. Mantener el Modelo 100 explícitamente limitado a su alcance implementado.
5. Completar la inspección del consumidor de lookup ITP vehículos, sin alterar tablas ni catálogo.

Las correcciones propuestas requieren autorización independiente. No se ha modificado código.

## 6. Evidencia técnica de la inspección

| Archivo | SHA observado en `main` |
|---|---|
| `calculadora-202.js` | `9d21f99668af8a688dbc7e6b711a8ca362a9eeb2` |
| `calculadora-202.html` | `726b56c5067e86e4f632d10326fc90547277f22a` |
| `premium-modelo202-calculate/index.ts` | `1cc8af522ef8b971f02741aca243601afc940816` |
| `calculadora-modulos-server.js` | `90b3ef3aa48e6daa16b988daaf8f3f9cb0fa6668` |
| `premium-modulos-calculate/index.ts` | `32a92fc6a389105fb0c819c2b1c8067b1ba51b10` |
| `calculadora-sociedades-premium.js` | `671df202b9bd186b83123eb93cce65a85eb477fa` |
| `premium-sociedades-calculate/index.ts` | `bcba748534ed4d33782a28badb03cbb89aa70cfc` |
| `irpf-modelo100-server.js` | `95578930b04d1eb33f6bf608815aa12ba4890031` |
| `premium-irpf-calculate/index.ts` | `d7df818a965b714e0ead985a4ff815eeec66da73` |
| `itp-vehiculos-gratis.js` | `2718b7df5d8bb20d4c5633df79d30ea78867214f` |
| `premium-itp-vehicle-lookup/index.ts` | `ea5e3faa649e23eaf8dfd44cb6e89c112f3987a5` |

Los SHA identifican las versiones de los archivos leídos en la rama `main`; no son versiones funcionales SemVer.

## 7. Estado final

- Auditoría estática de los contratos indicados: completada.
- Hallazgos nuevos confirmados: H-202-01 (P2) y H-202-02 (P3).
- Discrepancias no críticas / decisiones de contrato: NIF opcional en Sociedades; contratos distintos por modo en módulos; separación lookup/estimación en ITP vehículos.
- Pruebas dinámicas: **NOT RUN**.
- Cambios de código, Supabase, Auth, RLS, datos, workflows o despliegues: **NINGUNO**.
