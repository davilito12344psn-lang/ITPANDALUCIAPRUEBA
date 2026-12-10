# ADENDA DE AUDITORÍA JURÍDICA Y TÉCNICA — ISD ANDALUCÍA

**Fecha de revisión:** 10/12/2026  
**Rama de trabajo:** `audit/isd-legal-and-engine-fixes`  
**Alcance:** exclusivamente `sucesiones-donaciones.html`, `sucesiones-donaciones.js` y `supabase/functions/premium-isd-calculate/index.ts`.  
**Estado:** auditoría en curso; no constituye certificación ni autoriza presentar autoliquidaciones.

## 1. Corrección expresa del informe preliminar

### ISD-001 — Coeficientes multiplicadores
**Estado: CERRADO COMO FALSO POSITIVO. No requiere corrección de código.**

El informe preliminar afirmó que el motor debía incorporar el patrimonio preexistente. Esa conclusión no es correcta para la normativa autonómica andaluza aplicable desde el 1 de enero de 2022. El artículo 38.1 de la Ley 5/2021 fija coeficientes por grupo de parentesco, sin discriminar por patrimonio preexistente:

- Grupos I y II: 1,0.
- Grupo III: 1,5.
- Grupo IV: 1,9.

La exposición de motivos de la Ley 5/2021 confirma expresamente que la reforma eliminó la discriminación por patrimonio preexistente. El código aplica esos tres coeficientes correctamente. No se debe añadir el patrimonio preexistente al motor andaluz ordinario como si fuera un factor vigente de la escala autonómica.

**Fuentes:** Ley 5/2021, arts. 37 y 38; BOE-A-2021-17915, texto consolidado y exposición de motivos.

## 2. Contrastes normativos confirmados

### 2.1 Tarifa autonómica
La escala progresiva implementada (7 %, 8 %, 10 %, 12 %, 14 %, 16 %, 18 %, 20 %, 22 %, 24 % y 26 %, con cuotas acumuladas) coincide con el artículo 37 de la Ley 5/2021. El motor debe conservar pruebas automatizadas de todos los límites de tramo y de los valores inmediatamente inferiores/superiores.

### 2.2 Coeficientes
Los coeficientes 1 / 1,5 / 1,9 por grupos I-II / III / IV coinciden con el artículo 38.1. No se incorpora patrimonio preexistente al coeficiente andaluz general.

### 2.3 Reducción por parentesco en sucesiones
La lógica de 1.000.000 € para grupos I y II y 10.000 € para grupo III coincide, en términos generales, con la mejora autonómica descrita en la Ley 5/2021. No obstante, la aplicación individual exige verificar grupo, equiparaciones, normativa temporal y compatibilidades con otras reducciones. El importe fijo no autoriza a omitir los restantes requisitos de la liquidación.

### 2.4 Bonificación mortis causa
La bonificación del 99 % para grupos I y II y supuestos equiparados está prevista en el artículo 39 de la Ley 5/2021. La aplicación por el motor es coherente para el caso ordinario, pero el cálculo solo será válido cuando la base individual y el grupo se hayan determinado correctamente.

### 2.5 Bonificación inter vivos desde 1/1/2026
La redacción anterior del artículo 40 de la Ley 5/2021 fue sustituida por la disposición final novena, apartado seis, de la Ley 8/2025, con entrada en vigor el 1 de enero de 2026. La regla vigente establece:
- Bonificación del 99 % para grupos I y II y equiparaciones del artículo 26.
- Solo sobre la parte de cuota proporcional a los bienes y derechos declarados espontáneamente, sin requerimiento previo.
- Para elementos cuya transmisión no requiere documento público, documento público con entrega simultánea cuando la base imponible supere 5.000 €.
- Para metálico y bienes/derechos del artículo 12 de la Ley 19/1991, cuando la base imponible supere 5.000 €, documento público dentro del mes desde la entrega y justificación y manifestación documental del origen de los fondos.
- Para donaciones en metálico con entregas aplazadas, una única escritura debe comprender la totalidad de las entregas previstas; se regula cuándo se entiende cumplida la simultaneidad.
- Para calcular el umbral de 5.000 €, se computan los negocios gratuitos inter vivos del mismo donante al mismo donatario en los tres años anteriores, con exclusión de transmisiones de elementos que requieran documento público para su eficacia.

La lógica actual cubre parte de estos requisitos mediante casillas, pero no modela explícitamente el cómputo acumulado de tres años ni distingue adecuadamente el conjunto de entregas aplazadas. Aunque el campo de donaciones anteriores bloquea el cálculo si se introduce un importe positivo, la interfaz no garantiza que el usuario haya identificado y declarado todas las operaciones relevantes. **No se considera validada la bonificación de donaciones de 2026 hasta reforzar este control y probar los escenarios legales.**

## 3. Hallazgos que permanecen abiertos

| ID | Severidad | Hallazgo / trabajo necesario |
|---|---|---|
| ISD-002 | Alta | Ajuar doméstico introducido como cifra libre. Separar regla legal, presunciones, exclusiones, titularidad y prueba en contrario; bloquear o advertir cuando no exista información suficiente. |
| ISD-003 | Alta | El campo «exenciones comunes» se resta del caudal relicto sin identificar concepto ni norma. Eliminarlo del cálculo genérico o convertirlo en conceptos individualizados con fundamento legal. |
| ISD-004 | Alta | Los legados se restan globalmente antes de distribuir participaciones. Modelar adjudicación, legatarios, bienes concretos y cargas; no asumir que todo legado reduce proporcionalmente la adquisición de cada heredero. |
| ISD-005 | Alta | No se calculan reducciones especiales y la captura no cubre sus requisitos. Bloquear la estimación cuando el usuario declare vivienda habitual, empresa/negocio, explotación agraria, discapacidad, usufructo u otro supuesto no implementado. |
| ISD-006 | Alta | Bonificación inter vivos 2026 incompleta: acumulación trienal por donante/donatario, exclusiones, entregas aplazadas y trazabilidad de declaración espontánea. |
| ISD-007 | Alta | Faltan datos de competencia territorial, residencia, ubicación de bienes, titularidad, régimen económico matrimonial, parentesco/equiparaciones y documentación. La calculadora no puede producir una cuota final fiable sin resolverlos. |
| ISD-008 | Media | Uso de `Number` y `Math.round` en aritmética monetaria. Adoptar decimal exacto y una política de redondeo explícita y común en cliente/servidor. |

## 4. Hallazgos técnicos adicionales

1. **Doble motor cliente/servidor.** La tarifa y las reglas de bonificación están duplicadas en JavaScript y en la Edge Function. Deben compartir especificación y casos de prueba para impedir divergencias.
2. **Datos insuficientes para herencias.** Una única participación porcentual y una cifra agregada de legados no describen el reparto real del caudal ni la atribución individual de seguros y bienes.
3. **Exenciones y gastos.** No deben admitirse como cantidades libres sin clasificación legal, justificación, beneficiario y tratamiento individual.
4. **Fechas.** La Edge Function rechaza fechas futuras y valida formato estricto; el simulador gratuito no replica completamente esa validación. Unificar controles.
5. **Trazabilidad normativa.** Cada regla debe llevar identificador, fuente oficial, fecha inicial/final de vigencia, territorio, supuesto, tests y versión del motor.
6. **Bloqueos explícitos.** El mensaje de resultado debe diferenciar estimación parcial, supuesto no soportado y cálculo completo; no llamar «cuota» final a una estimación con datos incompletos.

## 5. Decisión de auditoría

- La tarifa, los coeficientes andaluces y la bonificación mortis causa ordinaria han superado el primer contraste normativo.
- El hallazgo preliminar sobre patrimonio preexistente queda retirado.
- La bonificación inter vivos desde 2026 necesita una revisión funcional adicional, especialmente el umbral acumulado trienal.
- Los defectos de masa hereditaria, ajuar, legados, datos territoriales y reducciones especiales impiden certificar el motor para autoliquidaciones reales.
- No se despliega a producción ni se modifica ningún módulo ajeno al ISD durante esta auditoría.

## 6. Fuentes oficiales consultadas

- Ley 5/2021, de 20 de octubre, de Tributos Cedidos de Andalucía: https://www.boe.es/eli/es-an/l/2021/10/20/5/con
- Ley 8/2025, de 22 de diciembre, del Presupuesto de Andalucía para 2026, disposición final novena, apartado seis y disposición final decimoctava: https://www.boe.es/eli/es-an/l/2025/12/22/8
- ATRIAN, información oficial de Sucesiones y Donaciones: https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos.html

**Próxima fase:** convertir los hallazgos abiertos en especificación de corrección, implementar pruebas de frontera y de regresión en esta rama, y solo después modificar los motores ISD.


## 7. Corrección implementada en la rama de auditoría

### ISD-009 — Plazo de escritura para donaciones dinerarias anteriores a 2026
**Severidad: alta. Estado: corregido en la rama; pendiente de pruebas integrales.**

Se detectó que el motor aplicaba el requisito del plazo máximo de un mes para formalizar en documento público una donación dineraria solo en ciertos supuestos de 2026, pero podía aceptar una donación dineraria anterior a 2026 con documento público fuera de plazo. La redacción anterior del artículo 40 de la Ley 5/2021 ya exigía, para metálico, formalizar el documento público dentro del mes siguiente a la entrega, además de justificar y manifestar el origen de los fondos.

**Cambio aplicado en rama `audit/isd-legal-and-engine-fixes`:**
- JavaScript gratuito: la bonificación por donación dineraria requiere ahora que la casilla de escritura dentro de plazo esté marcada, salvo la excepción legal de metálico de hasta 5.000 € para hechos imponibles desde 2026.
- Edge Function Premium: misma condición aplicada en servidor.
- HTML: se aclara que el plazo también afecta a hechos imponibles anteriores a 2026.

**Commits:**
- `12c7130f47f1ebf5c0f3821cad581ab3d04c2c2a` — JavaScript.
- `be0491e5ba44c3c1facead917ee0d6cb672a2782` — Edge Function.
- `cea13826864e626d6fc9b65289d543b21316acad` — etiqueta explicativa HTML.

### Matriz mínima de regresión pendiente

| Fecha del devengo | Tipo | Base imponible | Documento público | Dentro de 1 mes | Resultado esperado del requisito documental |
|---|---|---:|---|---|---|
| 2025 | Metálico | 2.000 € | Sí | No | No cumple |
| 2025 | Metálico | 2.000 € | Sí | Sí | Cumple, si origen de fondos justificado y manifestado |
| 2026 | Metálico | 5.000 € | No | No aplica | Excepción documental, si se declara espontáneamente |
| 2026 | Metálico | 5.000,01 € | Sí | No | No cumple |
| 2026 | Metálico | 5.000,01 € | Sí | Sí | Cumple, si origen de fondos justificado y manifestado |
| 2026 | Bien no dinerario cuya transmisión no exige escritura | 5.000 € | No | No aplica | Excepción documental |
| 2026 | Bien no dinerario cuya transmisión no exige escritura | 5.000,01 € | Sí | Entrega simultánea | Cumple |
| 2026 | Bien cuya transmisión exige documento público | Cualquier importe | No | No aplica | No cumple |

La tabla no cubre por sí sola el umbral acumulado trienal ni las donaciones dinerarias aplazadas; ambos continúan como bloqueos/pendientes de modelado y pruebas. No se ha desplegado la Edge Function ni publicado la rama.


## 8. Segunda corrección: bloqueo de componentes hereditarios no modelados

### ISD-010 — Ajuar, exenciones globales y legados agregados
**Severidad: alta. Estado: mitigado mediante bloqueo preventivo en rama.**

Se ha aplicado una medida conservadora en el simulador gratuito y en la Edge Function Premium:
- Si el usuario introduce ajuar doméstico mayor que cero, se detiene el cálculo. El motor todavía no determina los bienes comunes o particulares, titularidad, presunciones, exclusiones ni prueba en contrario.
- Si introduce una cantidad en «exenciones comunes», se detiene el cálculo. No se permite reducir globalmente el caudal con un importe no identificado; las reducciones deben analizarse con su norma y adquirente.
- Si introduce legados, se detiene el cálculo. El modelo actual no identifica legatarios, bienes concretos, cargas ni adjudicación testamentaria y no puede restar correctamente una cifra global.
- Las etiquetas de la interfaz advierten que estos campos no deben utilizarse como importes libres.

La medida evita emitir una cifra aparentemente válida a partir de datos que el motor no sabe tratar. No constituye una implementación del cálculo de ajuar, reducciones o legados; esos casos quedan pendientes de un modelo jurídico y de datos adecuado.

**Commits:**
- `2c50dbd1dfee260650c2df8f230fbf990d4c0e40` — bloqueo en JavaScript gratuito.
- `555a9b01586284eaff2fa722a78a86f7e764f607` — validación equivalente en servidor.
- `0dc259209db02fb46909c709ec97c0281c3638e9` — etiquetas de interfaz.

## 9. Precisión adicional sobre el umbral de 5.000 € en donaciones

La Ley 8/2025 exige computar los negocios gratuitos inter vivos realizados por el mismo donante al mismo donatario en los tres años anteriores, con la exclusión legal de los elementos que requieren documento público para su eficacia. El campo genérico «donaciones anteriores» bloquea actualmente cualquier importe positivo, lo que es conservador, pero no es un cálculo legal del umbral ni permite discriminar donante, donatario, fecha y naturaleza de cada operación. La mejora correcta exige un historial estructurado por operación y una regla temporal; no se debe sustituir por una casilla afirmativa/negativa.

Para donaciones de elementos que no requieren documento público y superan el umbral, también debe comprobarse expresamente la entrega simultánea al otorgamiento del documento público. La interfaz actual no captura esa circunstancia de forma inequívoca. Hasta que se incorpore, estos supuestos deben quedar bloqueados o no recibir la bonificación automáticamente.

**Fuente principal:** Ley 8/2025, disposición final novena, apartado seis, que da nueva redacción al artículo 40 de la Ley 5/2021.


## 10. Requisito de entrega simultánea en donaciones no dinerarias

Se añadió un control específico para el supuesto del artículo 40.2.a de la Ley 5/2021, en la redacción dada por la Ley 8/2025: cuando el elemento no requiere documento público para su eficacia y la base imponible supera 5.000 €, se exige documento público y entrega simultánea.

- La interfaz incorpora una casilla específica para declarar la simultaneidad.
- El simulador gratuito solo considera cumplido el requisito si se marca documento público y, cuando procede, entrega simultánea.
- La Edge Function recibe y valida el mismo dato en servidor.
- En elementos cuya transmisión requiere documento público, el control se basa en el documento exigido; la casilla de simultaneidad no se utiliza para sustituir los requisitos propios del negocio.

**Commits:**
- `c06bdc5a0d85962c9cd260d2b75f1088411b4280` — JavaScript y payload.
- `4c13074a0bf3dcdc93b445816eacd6241bff8b28` — Edge Function.
- `a1cc232d95197babb01c788ce6ef889e469f637f` — interfaz.

La captura de esta casilla es una declaración del usuario, no verificación documental. El motor debe mantener el carácter estimativo y pedir revisión de la escritura y la prueba de entrega. La acumulación trienal permanece protegida por bloqueo conservador cuando el usuario declara donaciones anteriores; falta estructurar ese historial para un cálculo completo.


## 11. Rectificación adicional tras cotejar la redacción anterior y la de 2026 del artículo 40

La comparación literal del artículo 40 vigente a 31/12/2025 con la nueva redacción dada por la Ley 8/2025 permite precisar dos extremos que no deben atribuirse exclusivamente a 2026:

1. **Declaración espontánea:** el requisito de que la parte bonificada corresponda a bienes y derechos declarados espontáneamente, sin requerimiento previo, ya figuraba en la redacción anterior. El motor lo exigía solo para fechas desde 2026. Se ha corregido para exigirlo en todos los devengos cubiertos por el artículo 40. Si no se acredita la declaración espontánea, el motor no aplica bonificación alguna (criterio conservador; no calcula bonificaciones parciales).
2. **Umbral documental de 5.000 €:** la redacción anterior ya contemplaba el umbral de 5.000 € para los elementos cuya transmisión no requiere documento público y para metálico/activos del artículo 12 de la Ley 19/1991. La reforma de 2026 simplifica y clarifica el requisito formal, pero no crea desde cero la excepción de importes reducidos. Se ha ajustado el motor para no exigir escritura ni plazo de un mes en donaciones dinerarias de base no superior a 5.000 €, con independencia del año de devengo cubierto por la norma.

La acumulación de negocios del mismo donante al mismo donatario en los tres años anteriores sigue siendo relevante para el umbral y continúa bloqueada preventivamente si se declara cualquier donación anterior. No se calcula el umbral agregado hasta que exista un registro estructurado de operaciones previas.

**Cambios en rama:**
- `890c0c4efa30f8f7baca0ae49a6a192b155d9d42` — cliente: umbral de 5.000 € y espontaneidad en todos los devengos.
- `3fd63fa5526d0b2655c8fa733ad04e832ad65d87` — servidor: reglas equivalentes.

**Fuentes:** artículo 40 de la Ley 5/2021, texto consolidado a 31/12/2025; Ley 8/2025, disposición final novena, apartado seis. La redacción anterior ya exigía espontaneidad y recogía el umbral, y la nueva redacción conserva esos elementos mientras detalla el tratamiento de entregas aplazadas.


## 12. Correcciones de alcance de validaciones entre operaciones

Durante la revisión de regresión se detectó que los bloqueos preventivos de ajuar, exenciones y legados, así como el bloqueo de donaciones anteriores, debían ejecutarse únicamente en la operación a la que pertenecen. Se corrigió el ámbito:
- Ajuar, exenciones globales y legados solo bloquean la operación de herencia.
- Donaciones anteriores solo bloquean la operación de donación.
- El cliente y la Edge Function aplican la misma separación.

Commits:
- `9fe9a07bfc8fb1d0e7cd075ba5eb0d15d5be4375` — bloqueo hereditario limitado a herencias.
- `25d41b8a2aeb2f9d7f961fec0b9b423fd5dd443b` — bloqueo de donaciones anteriores en cliente.
- `2cb16e3ecd2a04497aafb145bd08687f84c7d1e2` — validación equivalente en servidor.

Esta corrección evita que campos no aplicables a una operación impidan calcular la otra. Sigue pendiente ejecutar pruebas de integración reales de la interfaz y la Edge Function en entorno de pruebas.


## 13. Verificación lógica de reglas de bonificación

Se ha ejecutado una matriz lógica de 12 escenarios que cubre:
- Donaciones dinerarias en 2025 y 2026, por debajo/igual y por encima de 5.000 €.
- Escritura fuera y dentro del mes.
- Justificación del origen de fondos.
- Donaciones no dinerarias con y sin exigencia de documento público.
- Entrega simultánea.
- Declaración no espontánea.

**Resultado: 12/12 escenarios coinciden con el resultado esperado de la regla modelada.** También se ha comprobado por inspección estática que cliente y servidor incluyen la condición de declaración espontánea, el umbral, la justificación del origen de fondos, la entrega simultánea y los bloqueos específicos de cada operación.

**Límite de esta prueba:** es una prueba lógica de las condiciones aisladas, no una prueba automatizada ejecutada contra el DOM real ni contra una Edge Function desplegada. Tampoco acredita por sí sola el historial trienal de donaciones, entregas aplazadas, veracidad de documentos o competencia territorial. Estos puntos siguen pendientes y el motor no se certifica.


## 14. Tercera corrección: seguros de vida separados de la adquisición hereditaria ordinaria

### ISD-011 — Acumulación de seguros de vida
**Severidad: alta. Estado: bloqueado preventivamente en cliente y servidor.**

Se ha añadido un bloqueo cuando se informa un importe de seguro de vida. El motor anterior sumaba el seguro directamente a la adquisición hereditaria y aplicaba la reducción ordinaria por parentesco como si se tratara de un único concepto. No se debe emitir una cuota conjunta sin determinar beneficiario, póliza, parentesco, reducciones específicas, acumulación con el resto de la adquisición y normativa temporal.

El simulador solicita revisión individual hasta que se modele el seguro como hecho imponible y adquisición diferenciada, evitando duplicidades y aplicación incorrecta de reducciones.

## 15. Cuarta corrección: aritmética monetaria en céntimos enteros

### ISD-012 — Precisión decimal
**Severidad: alta. Estado: implementado en cliente y Edge Function; pendiente de compilación/integración real.**

Se ha sustituido la aritmética monetaria basada en `Number`, `Math.round` y decimales binarios por operaciones en céntimos con `BigInt`:
- Conversión decimal a céntimos con redondeo explícito de medio céntimo hacia arriba.
- Cálculo de tramos de tarifa con límites y cuotas acumuladas expresados en céntimos.
- Coeficientes multiplicadores aplicados como décimas enteras (10, 15 o 19).
- Participación hereditaria calculada como porcentaje con dos decimales.
- Bonificación del 99 % calculada como el 1 % restante de la cuota, redondeado a céntimos.
- Conversión a número decimal solo al construir la respuesta JSON o presentar el resultado.

Se corrigieron además los tipos del acumulador de la Edge Function y el divisor de la participación, que debe operar sobre el porcentaje expresado en centésimas.

**Pruebas aritméticas de referencia ejecutadas sobre la misma lógica:**
- Conversión: 0,01 € → 1 céntimo; 5.000,01 € → 500.001 céntimos.
- Conversión científica: 1,234 × 10² → 12.340 céntimos; 1,239 × 10⁻² € → 1 céntimo.
- Tarifa: 8.000 € → 560 €; 9.000 € → 640 €; 15.000 € → 1.120 €; 800.000 € → 171.620 €; 900.000 € → 197.620 €.
- Participación: 33,33 % de 123.456,78 € → 41.148,14 €.
- Ejemplo de cuota: 9.000 € de base → 640 € de cuota íntegra; coeficiente 1,5 → 960 €; bonificación del 99 % → 9,60 €.

**Limitación:** estas son pruebas unitarias lógicas de la conversión y fórmulas, no una compilación Deno ni una invocación real de la Edge Function. Deben ejecutarse en entorno local de Supabase antes de desplegar.

## 16. Control de ajuar doméstico

Se ha añadido una confirmación expresa en la interfaz y una validación equivalente en servidor. La estimación hereditaria no continúa si no se confirma que el ajuar se ha revisado y que no procede incluirlo. Si existe ajuar sujeto a presunción o cálculo, el caso debe salir del simulador hasta implementar la regla legal, la titularidad y la prueba en contrario. La casilla es una declaración del usuario, no una verificación documental.

**Commits relacionados:**
- `627be017b72c0ce82fea3a2f50899e28c3468a81` y `b5f1f49bf78fd809310ba089e68d73f29e956762` — primera implantación de céntimos enteros.
- `5f1b5caad2907e21d52f3b004cdad90c3d260684`, `ec13ce61ddbd889ac05e9c4293242473d6b21bd7`, `18327d45df3acefaa23216be29861ef2d87d7cfd`, `f000a161f47c007f18e3631b985a8ff63d3c81ad`, `a73cd26023f806d8923150a4b341d6b1fde989fd`, `34c74e4490390229d9fdca31ddbf57365757808d` — correcciones de escala, tipos y parser decimal.
- `9a4937dafac83adacebfc785fa5162840cf3dc59`, `2d11c193183da2ed82b0e93b01f38243330a668f`, `2fac0efb4f0da48cd1a1447ca87d53a81d6f975d` — confirmación de revisión del ajuar.
- `87531c5b65eb3968c0977a5513d3e252d4f9cafc` y `62444b5ab698907d2422eee12b7e50c24f6df3da` — bloqueo de seguros de vida.

## 17. Compatibilidad Supabase revisada

La Edge Function continúa utilizando TypeScript sobre el runtime Deno compatible de Supabase. La documentación oficial consultada describe ese runtime y recomienda pruebas locales con Supabase CLI antes de desplegar. No se identificó en el changelog consultado un cambio de compatibilidad que impida el uso de `BigInt` en la lógica de la función. No se ha desplegado ningún cambio.


## 18. Pruebas automatizadas preparadas y validaciones de entrada

Se ha extraído la aritmética exacta del servidor a `money.ts` y se ha añadido `money_test.ts` con pruebas Deno para:
- Conversión decimal a céntimos y notación científica.
- Límites de todos los tramos de la tarifa.
- Participación hereditaria.
- Coeficiente multiplicador y bonificación del 99 %.

La Edge Function importa ahora esos helpers desde el módulo aislado. Las pruebas están guardadas en el repositorio, pero **no se afirma que hayan sido ejecutadas**: este entorno no dispone de un runner Deno/Supabase local conectado al código de la rama. Se deben ejecutar con `deno test supabase/functions/premium-isd-calculate/money_test.ts` en el entorno de desarrollo.

Se ha reforzado además la validación del servidor para que un valor positivo inferior a un céntimo en ajuar, seguros, exenciones, legados o donaciones anteriores no se convierta en cero por redondeo y eluda los bloqueos preventivos. La participación se valida contra el valor original antes de su conversión a céntimos, manteniendo paridad con el cliente.


La batería Deno se amplió con pruebas de redondeo de medio céntimo, rechazo de importes negativos y monotonicidad de la tarifa por debajo, en el límite y por encima de cada tramo. La matriz se encuentra preparada; la ejecución real sigue pendiente de un runtime Deno local.


## 19. RECTIFICACIÓN NORMATIVA PRIORITARIA — artículo 40 antes y después del 1/1/2026

**Esta sección deja sin efecto las afirmaciones incompatibles de la sección 11 y cualquier texto anterior de esta adenda que atribuyera a la redacción de 2022–2025 el umbral de 5.000 € o el requisito de declaración espontánea.**

El cotejo directo de la redacción original publicada en el BOE en 2021 con la redacción vigente desde 1/1/2026 permite fijar la siguiente regla temporal:

### Hechos imponibles desde 1/1/2022 hasta 31/12/2025
- No existía umbral general de 5.000 € para la formalización.
- La bonificación del 99 % exigía documento público y entrega simultánea del bien.
- Si el objeto era metálico, el documento público debía formalizarse dentro del mes siguiente a la entrega.
- Si el objeto era metálico o un bien/derecho del artículo 12 de la Ley 19/1991, debía justificarse el origen de los fondos y manifestarse en el propio documento público.
- La redacción original no contenía el requisito autónomo de declaración espontánea sin requerimiento previo introducido en 2026.

### Hechos imponibles desde 1/1/2026
- La bonificación se limita a la parte proporcional de cuota correspondiente a bienes/derechos declarados espontáneamente, sin requerimiento previo.
- Para bienes cuya transmisión no requiere documento público, el documento público con entrega simultánea se exige cuando la base imponible supera 5.000 €.
- Para metálico y bienes/derechos del artículo 12 de la Ley 19/1991, cuando la base imponible supera 5.000 €, el documento público debe formalizarse dentro del mes y debe justificarse y manifestarse el origen de fondos.
- El umbral para bienes no sujetos a documento público se calcula agregando los negocios gratuitos inter vivos del mismo donante al mismo donatario en los tres años anteriores, con la exclusión legal de los elementos que requieren documento público para su eficacia.
- Las donaciones dinerarias con entregas aplazadas requieren una única escritura que contenga todas las entregas y reglas específicas de simultaneidad. El simulador bloquea este supuesto.

### Corrección técnica aplicada
- El cliente y el servidor separan ya la regla de 2022–2025 de la vigente desde 2026.
- Se han separado las categorías «metálico» y «bienes/derechos del artículo 12 de la Ley 19/1991», porque no tienen idéntico tratamiento temporal de formalización.
- El cliente y el servidor bloquean las entregas dinerarias aplazadas y las categorías contradictorias.
- La declaración espontánea solo se exige desde 1/1/2026.
- Se mantiene el bloqueo preventivo si se informa cualquier donación anterior, porque aún no existe historial estructurado por donante, donatario, fecha y naturaleza que permita calcular la acumulación trienal.

**Pruebas Deno añadidas:** `donation-rules_test.ts` cubre el régimen anterior, el régimen desde 2026, umbrales, origen de fondos, escritura, simultaneidad, espontaneidad, categorías incompatibles y entregas aplazadas. Las pruebas están preparadas, pero no se afirma que se hayan ejecutado en un runtime Deno.

**Fuentes oficiales:**
- Texto original del artículo 40, BOE-A-2021-17915: https://www.boe.es/eli/es-an/l/2021/10/20/5/con/20211026
- Texto consolidado con vigencia desde 1/1/2026, artículo 40: https://boe.es/buscar/act.php?id=BOE-A-2021-17915&p=20251231&tn=1
- Ley 8/2025, disposición final novena, apartado seis: https://www.boe.es/eli/es-an/l/2025/12/22/8

**Estado:** corrección de alto impacto aplicada en la rama; pendiente de ejecución de pruebas Deno y revisión final.


## 20. Verificación técnica de los módulos aislados

Se ha compilado con TypeScript en modo estricto el código de los módulos de cálculo monetario y de requisitos de bonificación por donaciones. Se ha ejecutado un harness de pruebas en Node.js sobre esos mismos módulos:
- 12 vectores de tarifa progresiva.
- Conversión decimal a céntimos, redondeo de medio céntimo, notación científica y participación individual.
- 14 escenarios temporales de bonificación (2025 frente a 2026).
- 2 bloqueos expresos: categorías de activo contradictorias y entregas aplazadas.

**Resultado del harness: todos los casos superados.** Esta comprobación no equivale a ejecutar `deno test` ni a compilar el archivo completo de la Edge Function con el runtime Supabase. La prueba Deno permanece preparada y la integración final continúa pendiente.

La función Premium activa del proyecto se ha inspeccionado en modo lectura: sigue en versión 12 y conserva la implementación anterior con aritmética decimal `Number/Math.round`. Los cambios de esta rama no están desplegados ni activos en producción.


### Confirmación expresa del historial previo
Se añadió una confirmación obligatoria en el cliente y en servidor para que el usuario declare que no existen donaciones anteriores del mismo donante al mismo donatario que deban acumularse. Si hay operaciones previas que puedan afectar al cálculo, el motor se bloquea. Esto evita que dejar el importe numérico en cero se interprete silenciosamente como ausencia de donaciones anteriores. La confirmación no sustituye la comprobación documental ni el historial estructurado, que siguen pendientes.


## 21. Acumulación de donaciones en donaciones y herencias — artículo 30 LISD

Se amplía el bloqueo preventivo del historial anterior a ambas operaciones. El artículo 30 de la Ley 29/1987 establece:
- Para donaciones entre el mismo donante y donatario: acumulación de las adquisiciones inter vivos dentro de los tres años anteriores.
- Para una sucesión causada por el donante a favor del mismo adquirente: las donaciones acumulables se integran a efectos de determinar el tipo medio si no han transcurrido más de cuatro años.

El motor no calcula todavía el tipo medio ni deduce cuotas ya ingresadas por donaciones anteriores. Por ello, ahora exige confirmación expresa de ausencia de adquisiciones acumulables y bloquea si se informa un importe previo positivo, tanto en donaciones como en herencias. Se evita así calcular una tarifa ordinaria omitiendo acumulaciones que pueden modificar el tipo medio y la cuota.

**Fuente oficial:** artículo 30 de la Ley 29/1987, texto consolidado: https://www.boe.es/eli/es/l/1987/12/18/29/con


## 22. Masa hereditaria: titularidad y deducciones — bloqueo preventivo

La revisión del motor ha identificado un riesgo de sobreestimación o infravaloración si el usuario introduce el valor bruto de todos los bienes familiares sin separar previamente la parte del causante. En particular, el régimen económico matrimonial y la titularidad de terceros pueden alterar la masa hereditaria.

Se ha incorporado una confirmación obligatoria, validada tanto en cliente como en servidor, de que:
- El importe de bienes y derechos corresponde exclusivamente a la parte que pertenecía al causante.
- Se ha liquidado previamente el régimen económico matrimonial cuando proceda.
- Se han excluido bienes pertenecientes al cónyuge u otros terceros.

También se bloquea el cálculo si se introducen importes globales en:
- Bienes adicionables.
- Cargas o gravámenes.
- Deudas del causante.
- Gastos deducibles.

Motivo: el motor todavía no identifica los supuestos, documentos, límites ni requisitos legales de cada partida. No debe restar automáticamente cualquier importe introducido en esos campos.

La validación se realiza en cliente y se repite en servidor. La confirmación es una manifestación del usuario, no una verificación documental. Sigue pendiente implementar un inventario por bien, titular, porcentaje, régimen económico, naturaleza de la carga/deuda/gasto y precepto legal aplicable.

**Estado:** mitigación preventiva incorporada; cálculo individual completo todavía no implementado.


## 23. Reducciones especiales en donaciones — artículos 32 a 36 de la Ley 5/2021

La revisión de la normativa andaluza vigente a 31/12/2025 confirma que el régimen inter vivos contiene reducciones propias y mejoras específicas que el motor no calcula:
- Art. 32: donación de dinero de ascendientes a descendientes para adquirir vivienda habitual (reducción del 99 %, con condiciones personales, patrimonio preexistente, destino, localización, plazo y límites de 150.000/250.000 €).
- Art. 33: donación de vivienda habitual a descendientes (99 %, condiciones personales, patrimonio preexistente, destino, mantenimiento y límites de 150.000/250.000 €).
- Art. 34: donación de dinero para constituir o ampliar empresa individual o negocio profesional (99 %, requisitos de parentesco, destino, sede/gestión en Andalucía, plazo, escritura y límite de 1.000.000 €).
- Art. 35: mejora del 99 % para adquisición inter vivos de empresa individual o negocio profesional, sujeta a requisitos de actividad, parentesco, mantenimiento y valor neto afecto.
- Art. 36: mejora del 99 % para adquisición inter vivos de participaciones en entidades, con requisitos de participación, actividad, funciones y mantenimiento.

**Hallazgo:** el simulador aplicaba tarifa y coeficiente ordinarios a las donaciones sin un control explícito de estas reducciones. Aunque la cuota podía resultar superior a la correcta, no era aceptable presentar esa cifra como estimación completa.

**Mitigación:** se ha incorporado una confirmación obligatoria en el cliente y en el servidor para que el usuario declare haber revisado que no concurre ninguna reducción especial no soportada. Si no confirma, se bloquea el cálculo. Si puede aplicarse alguna de estas reducciones, el simulador debe abandonarse y el caso requiere cálculo individual. Esta confirmación no sustituye la verificación documental.

**Pendiente:** implementar formularios y motores separados para los artículos 32 a 36, con acumulación de donaciones, límites conjuntos, requisitos personales, plazos de inversión/mantenimiento, localización y compatibilidad con la bonificación del artículo 40.

**Fuente oficial:** Ley 5/2021, de 20 de octubre, texto consolidado a 31/12/2025, artículos 32 a 36: https://www.boe.es/eli/es-an/l/2021/10/20/5/con/20251231


## 24. Control de reducciones no soportadas y automatización de pruebas

Se exige una confirmación expresa, tanto en el cliente como en la Edge Function, de que se han revisado las reducciones especiales y que no concurre ninguna no contemplada por el motor. La advertencia identifica vivienda habitual, empresa/negocio, participaciones, explotaciones agrarias, discapacidad y otros beneficios. Si el usuario no confirma, se bloquea el cálculo.

La confirmación es una salvaguarda de uso y no una comprobación jurídica automática. El motor debe seguir sin certificarse para supuestos que puedan beneficiarse de reducciones especiales.

Se ha añadido el workflow aislado `.github/workflows/isd-tests.yml`, que ejecuta exclusivamente:
- `money_test.ts`
- `donation-rules_test.ts`

**Estado de ejecución actualizado en 10/12/2026:** GitHub Actions ha ejecutado la suite aislada; la ejecución correctiva 14 terminó correctamente con 13 pruebas superadas y 0 fallidas. La ejecución inicial 13 detectó una expectativa de test obsoleta, corregida posteriormente.


## 25. Motor de adquisición hereditaria individualizado

Se ha extraído la lógica de masa y adquisición individual a `inheritance-rules.ts`, con pruebas específicas en `inheritance-rules_test.ts`. El servidor utiliza ahora ese módulo para:
- Tomar como masa únicamente el valor declarado como perteneciente al causante.
- Aplicar el porcentaje de adquisición individual con aritmética entera en céntimos.
- Asignar la reducción ordinaria según grupo I/II, III o IV.
- Bloquear titularidad no revisada, ajuar no resuelto, bienes adicionables, cargas, deudas, gastos, exenciones globales, legados y seguros de vida no individualizados.
- Rechazar participaciones superiores al 100 %.

El workflow aislado se ha ampliado para ejecutar también `inheritance-rules_test.ts`.

**Limitación:** la suite Deno aislada sí ha superado 13 pruebas en GitHub Actions. Esto no equivale a una prueba de integración completa de la Edge Function ni a una validación de formularios, persistencia o despliegue.


## 26. Competencia territorial y normativa autonómica aplicable

El motor utiliza tarifa y beneficios de Andalucía. Se ha identificado que no puede presumir que esa normativa sea aplicable por el mero hecho de acceder a la web o introducir una dirección andaluza.

Conforme al artículo 32 de la Ley 22/2009, para contribuyentes residentes en España:
- Sucesiones: el punto de conexión es la residencia habitual del causante en la fecha del devengo.
- Donación de inmuebles: el territorio donde radiquen los inmuebles.
- Donación de otros bienes y derechos: la residencia habitual del donatario.
- Las donaciones de bienes situados o conectados con varias comunidades pueden exigir distribuir el rendimiento y aplicar reglas de tipo medio.

Los supuestos de no residentes, elementos internacionales, territorios forales y reglas especiales de residencia habitual exigen un análisis específico y no se resuelven mediante una simple selección de Andalucía.

**Mitigación:** se ha añadido una confirmación obligatoria en el cliente y en el servidor de que se ha comprobado el punto de conexión y que la competencia normativa corresponde a Andalucía. Si no se confirma, el cálculo se bloquea.

**Limitación:** la confirmación no calcula ni verifica por sí sola el punto de conexión. Sigue pendiente un formulario estructurado de residencia habitual, período de residencia, ubicación de bienes, residencia del donante/donatario y condición de residente/no residente, con motor de competencia territorial. No se debe usar el simulador para casos dudosos, internacionales, forales o con bienes repartidos entre territorios.

**Fuente oficial:** artículo 32 de la Ley 22/2009: https://www.boe.es/buscar/act.php?id=BOE-A-2009-20375


## 27. Estado de integración y control de cambios

En la última comparación con `main`, la rama de auditoría mantiene divergencia respecto de `main`; consultar la comparación actual antes de cualquier integración y está 42 commits por detrás. Los cambios exclusivos de `main` observados corresponden a otros módulos y trabajos paralelos; no se han incorporado automáticamente para evitar mezclar responsabilidades ni sobrescribir cambios de otros agentes. La configuración de `verify_jwt` de `premium-isd-calculate` coincide entre ambas referencias.

Los cambios ISD de esta rama afectan a 11 archivos:
- HTML y JavaScript del simulador.
- Edge Function y módulos aislados de dinero, donaciones y herencias.
- Tres archivos de pruebas.
- Workflow de pruebas ISD.
- Esta adenda de auditoría.

No se ha creado PR, no se ha hecho merge y no se ha desplegado ninguna función. La ejecución de GitHub Actions todavía no aparece asociada a los commits consultados. La integración con `main` queda pendiente de una reconciliación controlada cuando finalicen los cambios concurrentes.


## 28. Corrección del importe de reducción hereditaria efectivamente aplicado

**Hallazgo detectado en revisión de salida:** el motor limitaba la base liquidable a cero cuando la adquisición individual era inferior a la reducción máxima por parentesco, pero devolvía y mostraba el importe nominal completo de la reducción. Por ejemplo, una adquisición individual de 150.000 € en grupo II podía mostrar una reducción aplicada de 1.000.000 €, aunque el efecto sobre la base fuera solo de 150.000 €. La cuota resultante no se alteraba, pero el desglose era contablemente engañoso.

**Corrección aplicada en la rama:**
- El motor servidor calcula la reducción efectivamente aplicada como el menor importe entre la adquisición individual y la reducción estatutaria.
- El simulador gratuito replica el mismo criterio.
- Se rechaza una participación individual igual a cero; se mantiene el límite máximo del 100 %.
- Se amplían las pruebas para cubrir adquisiciones por debajo y por encima del umbral de reducción y el rechazo de participación nula.

**Commits:**
- `ade537ee074f68878d69567727027da7e52307ce` — motor hereditario servidor.
- `1870b765edd282c7f758360aa60a1671432a3c35` — pruebas de regresión.
- `9d1b76368c7d16494ddded9c52640f4cefa303ac` — simulador gratuito.

**Base normativa:** artículo 28 de la Ley 5/2021, de 20 de octubre, que fija la reducción por parentesco en 1.000.000 € para los grupos I y II y 10.000 € para el grupo III. La reducción aplicada no puede exceder de la adquisición individual sobre la que opera.

**Verificación:** revisión de código y consistencia de los casos de prueba añadidos. No se afirma que la suite Deno ni GitHub Actions se hayan ejecutado. La integración completa y el despliegue siguen pendientes.


## 29. Ejecución real de pruebas Deno y cierre de regresión

El workflow `.github/workflows/isd-tests.yml` se ha ejecutado en GitHub Actions sobre la rama de auditoría:

- **Ejecución 13:** falló por una expectativa obsoleta en el test de adquisición hereditaria. El test esperaba que se mostrase la reducción nominal de 1.000.000 € en una adquisición individual de 150.000 €, mientras que la corrección del motor ya limitaba la reducción efectivamente aplicada a 150.000 €.
- **Corrección:** se actualizó la expectativa del test, sin revertir la corrección jurídica/técnica del motor.
- **Ejecución 14:** finalizada correctamente. Resultado: **13 pruebas superadas, 0 fallidas**. Incluye 4 pruebas monetarias, 6 de reglas de donaciones y 3 de adquisición hereditaria.
- **Ejecución 15:** finalizada correctamente tras actualizar el workflow. Resultado satisfactorio.
- **Ejecución 17:** repetición posterior a la corrección de validación de fechas del cliente. Finalizada correctamente con **13 pruebas superadas y 0 fallidas**.

Referencias de ejecución:
- Run 14: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48479805704
- Run 15: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48479825143
- Run 17: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48479904362

**Alcance de esta aprobación:** únicamente las tres suites unitarias Deno enumeradas en el workflow. No acredita la compilación ni invocación integral de la Edge Function, el comportamiento DOM del simulador, la integración con Supabase, el cálculo de supuestos sucesorios complejos ni la aptitud para presentar autoliquidaciones. No se ha desplegado ni fusionado a producción.


## 30. Paridad de validación de fechas entre simulador gratuito y servidor

Se detectó que el simulador gratuito solo rechazaba años anteriores a 2022, mientras que la Edge Function también rechazaba fechas futuras, formatos inválidos y fechas de calendario inexistentes. Esta diferencia permitía que el cliente mostrase una estimación para un hecho imponible futuro que el servidor no aceptaría.

**Corrección aplicada:** el cliente valida ahora el formato ISO de fecha, el intervalo desde el 1/1/2022 hasta la fecha actual y la existencia real de la fecha de calendario, con el mismo criterio temporal del servidor.

**Commits:**
- `f0b0f06aa62d110bad75bd8dc6cc8b6b83403038` — primera incorporación de la validación estricta.
- `d3b300e4b9d682b21821348b0df4829966766981` — corrección de escape de la expresión regular.

**Verificación:** inspección del código final y comparación del criterio cliente/servidor. El workflow Deno no contiene pruebas de navegador para esta validación; sigue pendiente una prueba DOM automatizada. La validación no altera el cálculo de hechos imponibles válidos.


## 31. Inventario hereditario individualizado y atribución de titularidad por bien

**Objetivo:** dejar de introducir la masa hereditaria como una cifra única sin trazabilidad y permitir identificar cada elemento patrimonial antes de sumar la parte atribuible al causante.

**Cambios realizados:**
- El formulario incorpora filas de inventario para inmuebles, cuentas y depósitos, vehículos, acciones/participaciones, empresas/negocios y otros bienes o derechos.
- Cada fila exige descripción, naturaleza, valor íntegro y porcentaje de titularidad del causante.
- El simulador gratuito calcula la suma de las partes atribuibles al causante, con redondeo monetario a céntimos.
- El formulario permite añadir y eliminar bienes, con máximo de 100 registros; el reinicio limpia también el inventario.
- La Edge Function Premium exige el inventario estructurado para herencias y vuelve a validar en servidor descripción, categoría, valor y porcentaje. No confía en el total calculado por el navegador.
- El resultado devuelve el desglose por bien: valor íntegro, porcentaje declarado y valor imputado al causante.
- Se incorporan pruebas de titularidad parcial y total, suma de varios bienes, categorías no válidas, valor negativo, descripción vacía y porcentajes fuera de rango.
- La fecha inicial del simulador se establece en la fecha local actual para evitar que un valor fijo quede obsoleto.

**Límite jurídico y funcional importante:** el porcentaje por bien lo declara el usuario. El inventario no determina por sí solo el régimen económico matrimonial, la titularidad real, cargas, usufructos, nuda propiedad, bienes gananciales, cotitularidades controvertidas ni puntos de conexión territoriales. Antes de introducir porcentajes debe liquidarse el régimen económico matrimonial cuando proceda y documentarse la titularidad. Los bienes adicionables, ajuar, cargas, deudas, gastos, legados y seguros siguen sujetos a las salvaguardas ya descritas; no se han incorporado como deducciones automáticas.

**Pruebas automatizadas:** GitHub Actions, ejecución 24, finalizada correctamente: **15 pruebas superadas y 0 fallidas** (4 monetarias, 6 de donaciones y 5 hereditarias). Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48483679129

**Pendiente:** pruebas DOM reales del formulario, prueba de extremo a extremo de la Edge Function autenticada, validación con Supabase de extremo a extremo y revisión jurídica de cada clase de activo y régimen económico matrimonial. La ejecución unitaria no certifica el módulo completo ni autoriza su uso como autoliquidación definitiva. No se ha desplegado ni fusionado a producción.


## 32. Reparto de la adquisición y liquidación individual de cada heredero

**Hallazgo anterior:** el motor permitía introducir una única participación y un único grupo de parentesco por cálculo. Esto obligaba a repetir manualmente la operación y no verificaba que el conjunto de porcentajes adjudicados cubriese toda la masa hereditaria.

**Cambios realizados:**
- El formulario incorpora un listado de entre 1 y 50 herederos, con nombre/identificador, grupo I–IV y porcentaje de participación.
- Se exige que la suma de porcentajes sea exactamente el 100 %. Se bloquean participaciones nulas, negativas, superiores al 100 %, grupos no válidos y repartos incompletos o excedidos.
- El motor servidor calcula separadamente para cada heredero su adquisición, reducción ordinaria, base liquidable, tarifa, coeficiente multiplicador, bonificación aplicable y cuota.
- La cuota total es la suma de las cuotas individuales. No se aplica un único grupo o coeficiente a toda la herencia.
- El simulador gratuito replica el reparto individual y muestra el desglose por heredero.
- La Edge Function usa el módulo de dominio `calculateInheritanceDistribution`; no confía en los importes ni en la suma de participaciones calculados por el navegador.

**Pruebas añadidas:** validación de reparto exacto, infrarreparto, sobrerreparto, heredero sin identificar, grupo no válido y participación cero. Se añade una prueba de liquidación separada para grupos II y IV, incluyendo reducción ordinaria, tarifa y coeficiente.

**CI observado:** ejecución 40 finalizada correctamente: **17 pruebas superadas y 0 fallidas**. El paso `node --check sucesiones-donaciones.js` también terminó correctamente. Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48484471035. La ejecución 41 repitió las 17 pruebas y añadió deno check de la Edge Function Premium; todos los pasos finalizaron correctamente: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48484605728. La ejecución 44 incorpora el reparto de céntimos y termina con 18 pruebas superadas y 0 fallidas, manteniendo correctos node --check y deno check: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48484800747.

**Alcance pendiente:** el reparto implementado es porcentual y homogéneo sobre la masa neta inventariada. No sustituye el análisis de testamento, legítimas, usufructos, nuda propiedad, legados, colación, partición civil, seguros de vida ni adjudicaciones de bienes concretos a herederos concretos. Los casos con esas particularidades siguen excluidos del cálculo automático. Se necesita además la validación de extremo a extremo de la Edge Function y del formulario; la suite unitaria no certifica el módulo completo.

**Seguridad de cambios:** continúa en rama aislada. Sin despliegue, merge ni modificación de otros módulos.


## 33. Reparto exacto de céntimos entre herederos

**Hallazgo detectado al ampliar el reparto:** redondear cada porcentaje individual de forma independiente puede dejar céntimos sin asignar o asignar más céntimos que la masa total cuando existen porcentajes fraccionarios y varios herederos.

**Corrección aplicada:** el motor distribuye primero los céntimos enteros por truncamiento y asigna los céntimos residuales mediante el método de mayores restos, con desempate estable por orden de entrada. Así, la suma de las adquisiciones individuales coincide exactamente con la masa hereditaria inventariada. El simulador gratuito replica el mismo método para mantener paridad con Premium.

**Prueba de regresión:** masa de 0,02 € distribuida entre tres herederos con participaciones 33,33 %, 33,33 % y 33,34 %. Se comprueba que la suma de las tres adquisiciones es exactamente 0,02 €, sin céntimos perdidos ni duplicados.

**Verificación:** ejecución 44 de GitHub Actions: 18 pruebas superadas, 0 fallidas; comprobación sintáctica del simulador y deno check de la Edge Function completados correctamente. La ejecución 46 repitió los mismos controles después de ampliar el límite de petición para inventarios estructurados y volvió a terminar con 18 pruebas superadas y 0 fallidas: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48484941165

**Límite:** el criterio de mayores restos distribuye únicamente el redondeo monetario; no resuelve controversias civiles sobre adjudicación, legítimas, usufructos, bienes específicos ni derechos sucesorios. El reparto porcentual debe corresponder a una partición jurídicamente válida.


## 34. Límites operativos del inventario y reinicio del formulario

- Se amplía el límite del cuerpo HTTP de la Edge Function de 4 KiB a 64 KiB, manteniendo un límite estricto y acotado. La ampliación permite transportar inventarios de hasta 100 bienes y repartos de hasta 50 herederos con descripciones y porcentajes, sin eliminar la protección contra peticiones excesivas.
- Se corrige el reinicio del simulador para que, al volver a herencia, reactive los paneles de inventario y reparto y oculte el selector de parentesco reservado a donaciones.
- Se verifica sintaxis del JavaScript del navegador, tipado de la Edge Function y suites unitarias.

**CI:** ejecución 46 satisfactoria: node --check, deno check y 18 pruebas superadas, 0 fallidas. https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48484941165

**Pendiente:** pruebas DOM reales y de extremo a extremo con autenticación y datos de prueba en Supabase. No se ha desplegado ni fusionado a producción.


## 35. Bloqueo expreso de usufructo, nuda propiedad y consolidación de dominio

Se añade una salvaguarda específica para adquisiciones que incluyan usufructo, nuda propiedad, derechos de uso o habitación o consolidación de dominio. El formulario exige confirmar que ninguno de estos supuestos concurre; si no se confirma, el simulador gratuito y la Edge Function Premium bloquean el cálculo.

La medida evita tratar como pleno dominio una adquisición que requiere reglas específicas de valoración, desmembración o consolidación. La confirmación es una manifestación del usuario, no una verificación documental ni un cálculo automático. Estos casos quedan pendientes de desarrollo jurídico y matemático propio.

Se añade prueba unitaria de bloqueo en el motor hereditario. **Ejecución 52:** 18 pruebas superadas, 0 fallidas; node --check del simulador y deno check de la Edge Function completados correctamente. https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48485181583


## 36. Regresión corregida: requisitos documentales y espontaneidad en donaciones

**Hallazgo reabierto tras inspección del código ejecutable:** la implementación y sus pruebas habían quedado desalineadas con el criterio jurídico expuesto en los apartados 11 y 13. En particular, el cliente y el servidor mantenían ramas anteriores a 2026 que exigían escritura incluso bajo el umbral de 5.000 € y no exigían declaración espontánea. La prueba anterior afirmaba expresamente que la espontaneidad no era necesaria antes de 2026, contradiciendo la conclusión jurídica documentada.

**Corrección en la rama:**
- Se unifica la regla de umbral de 5.000 € (50.000.000 céntimos) para las categorías contempladas, sin exigir escritura cuando la excepción resulte aplicable y el negocio no requiera documento público por su naturaleza.
- Para metálico y bienes/derechos del artículo 12 de la Ley 19/1991 por encima del umbral, se exige escritura pública dentro del mes y justificación del origen de fondos.
- Para otros elementos que no requieren escritura para su eficacia y superan el umbral, se exige documento público y entrega simultánea.
- Se exige declaración espontánea sin requerimiento previo para aplicar la bonificación, con independencia de la fecha del devengo.
- Se mantiene el requisito de escritura cuando el tipo de bien o negocio la exige por su propia naturaleza.
- Se mantiene el bloqueo de entregas dinerarias aplazadas, porque no se ha implementado el modelo de escritura única y calendario de entregas.

**Pruebas añadidas:** escenarios en ambas fechas (31/12/2025 y 01/01/2026), límite exacto de 5.000 €, exceso de un céntimo, falta de origen de fondos, escritura fuera de plazo, entrega no simultánea, declaración no espontánea, escritura legalmente necesaria y operaciones aplazadas.

**Límite:** no se ha implementado todavía el historial trienal de negocios gratuitos del mismo donante al mismo donatario. El bloqueo preventivo del campo de operaciones anteriores debe mantenerse hasta que se modele dicho historial. Estas correcciones no certifican el tratamiento de donaciones complejas ni sustituyen la revisión del título y de la documentación.



## 37. Verificación automatizada de la corrección del apartado 36

La ejecución de GitHub Actions **48486020754 (run 55)** terminó correctamente:
- node --check sucesiones-donaciones.js: correcto.
- deno check de la Edge Function Premium: correcto.
- Pruebas Deno: **16 superadas, 0 fallidas** (4 monetarias, 4 de bonificación de donaciones y 8 de herencias).

La suite cubre ahora el límite exacto de 5.000 €, el exceso de un céntimo, espontaneidad, origen de fondos, escritura en plazo, entrega simultánea, escritura legalmente necesaria y bloqueo de entregas aplazadas, para devengos anteriores y posteriores al 1/1/2026.

**Alcance de la evidencia:** son pruebas unitarias de reglas y comprobaciones estáticas/tipado. No son pruebas de integración con Supabase real, navegador, autenticación, ni validación de documentos. La rama sigue sin desplegarse ni fusionarse.


## 38. Historial estructurado de transmisiones gratuitas y acumulaciones

**Hallazgo ISD-006: corrección de captura y bloqueo conservador.**

Se sustituye el campo único de importe «donaciones anteriores» y la casilla genérica de inexistencia de donaciones por un historial estructurado de hasta 100 operaciones, con:
- fecha de cada operación;
- referencia interna anonimizada del donante o causante;
- referencia interna anonimizada del adquirente;
- valor/base de la operación;
- naturaleza: donación, otro negocio gratuito inter vivos o pacto/contrato sucesorio;
- indicación de si la transmisión requiere documento público para su eficacia.

La operación actual identifica igualmente al donante/causante y al donatario. En herencias se exige una referencia por heredero, para comparar individualmente las adquisiciones previas de cada sucesor. La interfaz recomienda referencias internas como D1/H1 y no solicita DNI, NIE ni números de cuenta.

### Reglas de ventana y coincidencia

- Donación actual: se buscan operaciones del mismo donante y mismo adquirente dentro de los tres años anteriores al devengo.
- Herencia actual: se buscan operaciones del causante al mismo heredero dentro de los cuatro años anteriores al fallecimiento.
- Se valida que las fechas sean reales y anteriores al devengo, que las referencias estén completas, que los importes sean positivos y que la naturaleza esté dentro del catálogo admitido.
- La evaluación distingue las operaciones que requieren documento público para el subtotal que interviene en el umbral del artículo 40 andaluz. No obstante, esa exclusión del umbral no implica que la operación quede automáticamente excluida de la acumulación del artículo 30 LISD.

### Decisión de seguridad fiscal

**No se liquida automáticamente una operación coincidente.** Cuando aparece una coincidencia en la ventana legal, cliente y servidor bloquean el cálculo y remiten a la determinación del tipo medio y de las cuotas acumuladas conforme al artículo 30 LISD, así como al cómputo específico del artículo 40 de la Ley 5/2021 para donaciones. No se descuentan cuotas previas ni se calcula tipo medio porque aún no existe un modelo completo de bases liquidables anteriores, cuotas ingresadas, pactos sucesorios y reparto de adquisiciones.

La casilla de revisión del historial es una manifestación del usuario; no verifica por sí sola escrituras, declaraciones ni documentos. Las referencias internas tampoco prueban la identidad jurídica de las partes.

### Cambios técnicos

- Nuevo módulo `supabase/functions/premium-isd-calculate/transfer-history.ts`.
- Nueva suite `transfer-history_test.ts`.
- Integración de validación en Edge Function Premium.
- Captura dinámica de operaciones anteriores y referencias de las partes en el simulador gratuito.
- Referencia individual obligatoria para cada heredero.
- Eliminación del importe libre «donaciones anteriores» y del checkbox que afirmaba de forma genérica que no existían operaciones.
- Workflow ISD actualizado para ejecutar las pruebas de historial.

### Límites pendientes

No se ha implementado la liquidación acumulada del tipo medio ni la deducción de cuotas previamente satisfechas; los casos coincidentes permanecen bloqueados. La clasificación de qué transmisión exige documento público debe basarse en la naturaleza jurídica concreta y requiere validación documental. La captura del valor histórico no sustituye la base imponible/liquidable definitiva de la autoliquidación previa.

**Fundamento normativo:** artículo 40.2.a de la Ley 5/2021, de Tributos Cedidos de Andalucía, y artículo 30 de la Ley 29/1987, del Impuesto sobre Sucesiones y Donaciones.


## 39. Integridad de referencias del historial

Se refuerza la calidad del historial para impedir que una misma referencia interna identifique a la vez al transmitente y al adquirente, y para impedir que dos herederos compartan la misma referencia. Las mismas validaciones se ejecutan en cliente y servidor. Se aclara también que el importe histórico solicitado es la base imponible o valor fiscal pertinente, no la cuota ingresada ni un importe arbitrario.

Se amplía la suite con pruebas de referencias duplicadas y autoidentificación. Estas comprobaciones son controles de integridad del formulario; no acreditan identidad civil ni sustituyen la documentación de cada negocio.


## 40. Corrección del reinicio y valores iniciales del historial

La revisión de interfaz ha detectado que el botón de reinicio debía incorporar los nuevos controles de historial. Se ha ajustado para:
- eliminar las operaciones previas introducidas;
- vaciar las referencias actuales del donante/causante y donatario;
- desmarcar la confirmación de revisión del historial;
- restaurar la referencia H1 del heredero inicial;
- asignar referencias secuenciales por defecto al añadir herederos, manteniendo validación de unicidad.

La referencia autogenerada es una ayuda de captura, no una identidad verificada. El usuario debe mantener la misma referencia para la misma persona en el historial y en la operación actual.


### Verificación de la implementación del historial (run 67)

GitHub Actions run 48487677522 finalizó correctamente:
- node --check sucesiones-donaciones.js: correcto.
- deno check de la Edge Function Premium: correcto.
- 24 pruebas superadas, 0 fallidas, incluidas 8 pruebas del historial estructurado.

La revisión del reinicio de la interfaz añadió la limpieza de operaciones previas y referencias actuales. Las referencias automáticas de herederos buscan el siguiente identificador libre para evitar duplicados al eliminar y volver a añadir filas. Se exige que la referencia del causante sea distinta de las referencias de los herederos tanto en cliente como en servidor.

**Límite:** no se ha ejecutado una prueba real de navegador/DOM ni una integración autenticada contra Supabase. No se ha desplegado ni fusionado.


## 41. Coherencia de los textos de ayuda sobre la bonificación inter vivos

Se corrigen las etiquetas del formulario que limitaban por error la declaración espontánea y el plazo de un mes a determinados devengos desde 2026. El requisito de declaración espontánea se presenta ahora como aplicable a todos los devengos incluidos en el ámbito temporal del motor. También se aclara que la escritura dentro del mes para metálico y bienes/derechos del artículo 12 cuando se supera el umbral no se debe confundir con la entrega simultánea exigida para otros bienes no dinerarios que no requieren escritura para su eficacia.

La casilla de entrega simultánea queda descrita para el supuesto correcto: otros bienes no dinerarios, distintos del metálico y de los bienes/derechos del artículo 12, cuya transmisión no exige documento público para su eficacia. La corrección evita que el usuario marque un requisito documental equivocado por una etiqueta ambigua.


### Verificación posterior a los ajustes de interfaz (run 69)

GitHub Actions run 48487838622 completó correctamente: JavaScript sintáctico correcto, Edge Function tipada correctamente y **24 pruebas superadas, 0 fallidas**. Esta ejecución incorpora los ajustes de texto legal de las casillas de espontaneidad, escritura en plazo y entrega simultánea.



## 42. Operaciones previas en la misma fecha

Se adopta un criterio conservador para operaciones previas con la misma fecha natural que el devengo actual. Como la interfaz recoge fecha, pero no hora/minuto de entrega, no puede determinar con certeza el orden de dos operaciones realizadas el mismo día. Por ello, las operaciones con las mismas referencias y fecha igual al devengo se consideran potencialmente previas y bloquean el cálculo para revisión. Se rechazan únicamente las fechas posteriores.

Se añade una prueba específica de coincidencia en el mismo día. La precisión temporal sigue siendo insuficiente para resolver la liquidación: el bloqueo evita asumir un orden que el formulario no puede demostrar.


### Verificación de coincidencias en la misma fecha (run 72)

GitHub Actions run 48488004986 terminó correctamente: comprobación sintáctica de JavaScript y tipado de la Edge Function superados; **25 pruebas superadas, 0 fallidas**. Se incluye el caso de operaciones coincidentes en la misma fecha natural, bloqueadas por falta de precisión horaria.


## 43. Modelo técnico de acumulación del artículo 30 LISD: especificación y motor aislado

### 43.1 Regla legal aplicable

El artículo 30 vigente de la Ley 29/1987 establece:
- Acumulación de donaciones y transmisiones inter vivos equiparables del mismo transmitente al mismo adquirente dentro de tres años.
- Aplicación a la base liquidable de la adquisición actual del tipo medio correspondiente a la base liquidable teórica del conjunto.
- Extensión a las adquisiciones inter vivos acumulables a la sucesión del transmitente/causante cuando entre ambas no medien más de cuatro años.
- La base liquidable teórica comprende las bases liquidables anteriores y la base liquidable de la adquisición actual.

El cálculo no debe sustituirse por sumar cuotas antiguas ni por deducir automáticamente el impuesto pagado en las liquidaciones previas. La resolución del TEAC consultada explica que el mecanismo de tipo medio de la redacción vigente sustituyó el sistema anterior de deducción de cuotas; los artículos 60 y 61 del Reglamento conservan texto que refleja el sistema previo y no debe copiarse de forma automática contra el artículo 30 actual.

### 43.2 Fórmula aislada implementada

Se ha creado `accumulation.ts` con importes enteros en céntimos:
1. Sumar las bases liquidables acreditadas de las operaciones anteriores acumulables.
2. Añadir la base liquidable de la adquisición actual.
3. Aplicar la tarifa andaluza a esa base liquidable teórica.
4. Aplicar el coeficiente andaluz de parentesco correspondiente (1,0 / 1,5 / 1,9) a la cuota teórica.
5. Dividir la cuota tributaria teórica entre la base liquidable teórica y expresar el tipo medio porcentual con dos decimales.
6. Aplicar ese tipo medio únicamente a la base liquidable de la adquisición actual.

La bonificación autonómica que corresponda a la adquisición actual se aplica después, sobre la cuota actual resultante, no reduciendo la base liquidable teórica.

### 43.3 Datos que deben acreditarse

El historial previo actual solo recoge un valor/base fiscal orientativo. Ese importe no equivale necesariamente a la base liquidable de la autoliquidación anterior. Antes de activar la acumulación en la calculadora deben añadirse, por cada operación:
- base liquidable efectivamente determinada en la liquidación anterior;
- identificación interna del transmitente y adquirente;
- fecha de devengo y naturaleza jurídica;
- para el umbral documental del artículo 40 andaluz, importe/base que corresponda computar según ese precepto, con su clasificación documental independiente.

Si no se conoce o no se puede acreditar la base liquidable anterior, el caso debe seguir bloqueado y derivarse a revisión. No debe inferirse a partir del valor del bien, base imponible o cuota ingresada.

### 43.4 Separación de regímenes

La acumulación del artículo 30 LISD y el cómputo del umbral de 5.000 euros del artículo 40 de la Ley 5/2021 son cálculos distintos:
- el artículo 30 opera con bases liquidables anteriores y actuales para obtener un tipo medio;
- el artículo 40 utiliza su propio criterio de cómputo de negocios gratuitos previos y exclusiones documentales para la bonificación.

Una operación puede ser acumulable a efectos del artículo 30 y tener un tratamiento diferente en el subtotal documental del artículo 40. No se deben reutilizar indistintamente los importes de ambos cálculos.

### 43.5 Estado y límites de la entrega

**Estado: motor aritmético aislado creado y cubierto por pruebas; integración con el historial, el cálculo gratuito y la Edge Function todavía pendiente.**

Archivos nuevos:
- `supabase/functions/premium-isd-calculate/accumulation.ts`
- `supabase/functions/premium-isd-calculate/accumulation_test.ts`

El workflow de pruebas ISD se ha ampliado para ejecutar la nueva suite. La creación del motor aislado no elimina los bloqueos existentes ni habilita todavía la liquidación automática de operaciones acumuladas. No se ha desplegado ni se ha modificado producción.


## 44. Verificación y corrección de la primera versión del motor de acumulación

La primera ejecución del workflow (run 75, commit `3ca19818d39705461b9b3df57847b9059c5f5d49`) detectó un error de TypeScript en la construcción del resultado. Se corrigió la referencia a la base actual y se revisaron los vectores numéricos: los límites de la tarifa se expresan en céntimos, por lo que la primera expectativa de prueba no correspondía a los tramos reales. La prueba principal se corrigió usando la tarifa andaluza vigente.

Comprobación independiente de aritmética entera:
- Base liquidable anterior: 600.000,00 €.
- Base liquidable actual: 600.000,00 €.
- Base liquidable teórica: 1.200.000,00 €.
- Cuota íntegra teórica de tarifa: 275.620,00 €.
- Coeficiente grupo III: 1,5.
- Cuota tributaria teórica: 413.430,00 €.
- Tipo medio efectivo redondeado: 34,45 %.
- Cuota de la adquisición actual antes de bonificaciones: 206.700,00 €.

La corrección se ha incorporado a `accumulation.ts` y `accumulation_test.ts`. El workflow quedó actualizado para incluir la suite. **No se ha obtenido todavía un resultado CI satisfactorio posterior a estas correcciones**; por tanto, no se declara superada la suite ni se integra el helper en el cálculo productivo. El motor sigue aislado y no modifica las liquidaciones existentes.


## 45. Integración de acumulación del artículo 30 LISD y umbral documental separado

### 45.1 Criterio oficial de cálculo contrastado

Se ha contrastado la fórmula con la Guía del Impuesto sobre Donaciones de la Agencia Tributaria de Andalucía, actualización 12/05/2025, apartado 13.c, páginas 33–34:
- La base liquidable teórica suma las bases liquidables de las operaciones acumuladas y la adquisición actual.
- Sobre esa base se aplica la tarifa vigente en el devengo de la última adquisición.
- A la cuota íntegra teórica se aplica el coeficiente multiplicador para obtener la cuota tributaria teórica.
- El tipo medio resulta de dividir la cuota tributaria teórica entre la base liquidable teórica y multiplicar por 100.
- Ese tipo medio se aplica únicamente a la base liquidable de la última adquisición.

La guía oficial ofrece el ejemplo de 10.000 €, 20.000 € y 15.000 €: base teórica 45.000 €, cuota teórica 4.420 €, tipo medio 9,82 % y cuota de la última adquisición 1.473 € antes de la bonificación. Se ha incorporado como prueba de regresión exacta.

Fuente: https://www.juntadeandalucia.es/sites/default/files/inline-files/2025/05/Gu%C3%ADa%20Donaciones%2012-05-2025.pdf

### 45.2 Datos históricos separados

La interfaz y el contrato de servidor distinguen ahora dos importes por operación anterior:
- **Base imponible/importe computable para el artículo 40 andaluz:** se utiliza exclusivamente para el subtotal del umbral documental, excluyendo las operaciones marcadas como transmisiones que requieren documento público para su eficacia.
- **Base liquidable acreditada en la autoliquidación anterior:** se utiliza para la base liquidable teórica del artículo 30 LISD.

No se permite confundir valor del bien, base imponible, base liquidable y cuota ingresada. Se admite base liquidable anterior igual a cero cuando así resulte de la liquidación anterior; se rechazan importes negativos o campos omitidos. La persona usuaria debe transcribir el dato desde la autoliquidación anterior: el simulador no verifica documentos ni acredita por sí mismo la veracidad del dato.

### 45.3 Integración funcional

La acumulación ya no se bloquea por sistema cuando existe una coincidencia válida:
- Donaciones: se calcula por donante y donatario, con operaciones acumulables en los tres años anteriores.
- Sucesiones: se calcula separadamente por heredero, con operaciones del mismo causante a favor de ese heredero dentro de los cuatro años anteriores.
- Se utiliza la base liquidable de cada operación previa, la base liquidable actual y el grupo del adquirente actual.
- El tipo medio se redondea a dos decimales porcentuales, siguiendo el ejemplo oficial andaluz.
- La bonificación autonómica de la adquisición actual se aplica después del cálculo de la cuota por tipo medio.
- En herencias, cada heredero conserva su propio cálculo y su propio historial; no se mezclan las bases de los demás herederos.

La lógica está conectada al simulador gratuito y a la Edge Function Premium. El resultado muestra el tipo medio aplicado cuando existe acumulación.

### 45.4 Independencia del artículo 40 de la Ley 5/2021

El subtotal del artículo 40 permanece separado del cálculo del artículo 30. El importe de operaciones anteriores que sí computa para el umbral documental se suma a la base/importe actual. Las operaciones anteriores marcadas como transmisiones que requieren documento público para su eficacia se excluyen de ese subtotal, pero permanecen dentro del conjunto de bases liquidables que se acumulan conforme al artículo 30 cuando cumplen sus requisitos.

Se ha ampliado `donation-rules.ts` y su suite para comprobar que una donación actual de 4.000 € más operaciones anteriores computables por 2.000 € supera el umbral de 5.000 € y exige los requisitos de formalización y origen de fondos correspondientes.

### 45.5 Archivos y pruebas añadidas o modificadas

- `transfer-history.ts`: nuevo campo `taxableBase`, independiente del importe computable para el artículo 40.
- `transfer-history_test.ts`: validación de base liquidable previa, no negatividad y separación de importes.
- `accumulation.ts` y `accumulation_test.ts`: tipo medio, redondeo, base previa cero, base actual cero y ejemplo oficial andaluz.
- `donation-rules.ts` y `donation-rules_test.ts`: suma de operaciones previas al umbral documental del artículo 40.
- `index.ts`: integración en Premium, con cálculo individual por heredero.
- `sucesiones-donaciones.js` y `sucesiones-donaciones.html`: campos históricos diferenciados, cálculo gratuito y presentación del tipo medio.

### 45.6 Límites pendientes

La base liquidable anterior es una declaración introducida por el usuario y no una extracción/validación de la autoliquidación previa. Siguen requiriendo revisión especializada los expedientes con operaciones de varios donantes, atribución de bienes gananciales entre cónyuges, transmisiones con particularidades de usufructo/nuda propiedad, reglas internacionales o puntos de conexión entre varias comunidades autónomas, y cualquier reducción especial que afecte a la base liquidable teórica. La integración no constituye una presentación de modelos ni sustituye la revisión de las autoliquidaciones anteriores.

**Estado:** integración funcional realizada en cliente y servidor; pendiente de CI satisfactorio y pruebas reales de navegador/Edge Function en entorno de pruebas. No se ha desplegado.


### 45.7 Controles de orden temporal y trazabilidad del tipo medio

Se conserva un bloqueo específico cuando una operación histórica coincidente tiene la misma fecha natural que la adquisición actual. El formulario no recoge hora ni minuto, por lo que no permite demostrar si la operación anterior precedió al devengo actual. La Edge Function y el simulador gratuito rechazan ese caso para revisión individual.

Los resultados acumulados muestran la base liquidable teórica, la cuota tributaria teórica y el tipo medio efectivo aplicado, además de la cuota calculada sobre la base liquidable actual. Esto permite reconciliar el cálculo con el esquema publicado por la Agencia Tributaria de Andalucía.



## 46. Cierre del CI de acumulación y siguiente bloque de reducciones especiales

### 46.1 Resultado comprobado del workflow

El workflow **ISD isolated tests**, ejecución **106**, ha finalizado con estado `completed` y conclusión `success` para el commit:

`689dcfdc643d8c5ded81fa0a6645e12972ffb992`

La ejecución incluyó y superó:
- `node --check sucesiones-donaciones.js` — validación de sintaxis del cliente.
- `deno check` de la Edge Function Premium.
- Suite de pruebas unitarias ISD, incluida la acumulación del artículo 30 LISD.

Job: `Deno unit tests (ISD only)`, conclusión `success`.  
Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48489764707

Este resultado acredita únicamente los controles automatizados ejecutados en ese commit. No acredita todavía pruebas de navegador, integración desplegada, revisión documental ni validación de todos los supuestos jurídicos. No se ha desplegado ni fusionado la rama.

### 46.2 Reducción por discapacidad en adquisiciones mortis causa: regla confirmada y brecha del motor

El contraste con la información vigente de la Agencia Tributaria de Andalucía y la Ley 5/2021 confirma, para fallecimientos desde el 1 de enero de 2022, una mejora autonómica de la reducción estatal por discapacidad:
- 250.000 € para grado igual o superior al 33 % e inferior al 65 %.
- 500.000 € para grado igual o superior al 65 %.
- Es compatible con la mejora por parentesco del artículo 28 de la Ley 5/2021.
- Se aplica con independencia del grupo de parentesco y del patrimonio preexistente, siempre que se acredite la condición legal de discapacidad y el grado exigido.

Por tanto, el límite de reducción personal por parentesco y la reducción por discapacidad son conceptos distintos y acumulables cuando concurran sus requisitos. No debe sustituirse una por otra ni incluir la discapacidad como simple incremento del límite de parentesco.

**Brecha detectada:** el motor actual mantiene una reducción ordinaria por parentesco (1.000.000 € en grupos I/II; 10.000 € en grupo III) pero no modela la reducción por discapacidad. La interfaz y el servidor bloquean actualmente el supuesto cuando se declara discapacidad. Ese bloqueo es conservador y debe mantenerse hasta que exista captura individual por heredero, grado acreditado y reglas de compatibilidad. No se debe retirar el bloqueo mediante una casilla genérica.

### 46.3 Especificación obligatoria antes de habilitar el cálculo

La futura implementación debe:
1. Capturar discapacidad por cada heredero, no como dato global de la herencia.
2. Capturar el grado en intervalos jurídicos inequívocos: inferior al 33 %, desde 33 % hasta menos de 65 %, y desde 65 %.
3. Distinguir reconocimiento/acreditación y fecha de efectos a la fecha del devengo; una declaración del usuario no equivale a prueba.
4. Aplicar 250.000 € o 500.000 € únicamente cuando se cumpla el umbral legal y la condición esté acreditada.
5. Mantener separada y compatible la reducción por parentesco, con el límite conjunto de la adquisición individual.
6. Aplicar cada reducción en la base imponible del heredero correspondiente, antes de calcular tarifa, coeficiente, tipo medio por acumulación y bonificación, respetando la secuencia legal.
7. Definir expresamente qué ocurre con adquisiciones acumuladas y reducciones de operaciones anteriores; no reutilizar automáticamente la reducción de discapacidad actual en bases históricas sin respaldo normativo.
8. Replicar la regla en el motor gratuito y en Premium, con tests de frontera al 32,99 %, 33 %, 64,99 % y 65 %, compatibilidad con los grupos I–IV, topes por adquisición y redondeo en céntimos.
9. Mantener bloqueado el supuesto si no se aporta información suficiente o si concurre otra reducción especial aún no modelada.

### 46.4 Otras reducciones especiales: orden de implementación

- **Vivienda habitual:** 99 % en Andalucía para beneficiarios y supuestos legalmente habilitados; revisar parentesco/equiparación, colateral mayor de 65 años y convivencia, mantenimiento de tres años, porcentaje atribuible al causante y límite estatal de valor/base. No calcular sobre el valor total del inmueble si solo una parte pertenecía al causante.
- **Empresa individual y negocio profesional:** mejora del 99 % y requisitos de actividad habitual, personal y directa, parentesco/equiparaciones y situaciones de jubilación/incapacidad; verificar bienes afectos, exclusiones y mantenimiento.
- **Participaciones en entidades:** modelar participación individual/familiar, funciones de dirección y remuneración cuando procedan, activos afectos y no afectos, beneficios no distribuidos, alcance de parentesco y mantenimiento de los bienes adquiridos. No usar una simple casilla de “empresa familiar”.
- **Explotaciones agrarias:** desde 2022 quedan integradas en el tratamiento de empresa/negocio previsto por la Ley 5/2021 en Andalucía; las referencias antiguas a una reducción autonómica agraria independiente no deben aplicarse sin controlar la fecha del devengo.
- **Donaciones para vivienda o constitución/ampliación de negocio:** son beneficios inter vivos propios con requisitos y límites específicos; no deben mezclarse con las reducciones mortis causa.

### 46.5 Fuentes oficiales de contraste

- ATRIAN, beneficios fiscales en sucesiones: https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/preguntas-frecuentes/impuestos-sucesiones/beneficios.html
- Ley 5/2021, de Tributos Cedidos de Andalucía, texto consolidado: https://www.boe.es/eli/es-an/l/2021/10/20/5/con
- Junta de Andalucía, información general del ISD: https://www.juntadeandalucia.es/organismos/economiahaciendayfondoseuropeos/areas/tributos-juego/tributos/paginas/impuestos-cedidos-sucesiones.html

**Estado:** CI del bloque de acumulación cerrado satisfactoriamente. La discapacidad y las restantes reducciones especiales siguen bloqueadas en el motor hasta implementar y probar su captura individual y requisitos completos. Sin merge ni despliegue.


## 47. Implementación individual de la reducción por discapacidad en herencias

### 47.1 Fundamento normativo contrastado

Se ha contrastado la regla con el texto consolidado de la Ley 5/2021, de 20 de octubre, de Tributos Cedidos de Andalucía, actualizado a 31/12/2025, y con la información vigente de ATRIAN:
- Artículo 29: reducción de 250.000 € para discapacidad igual o superior al 33 % e inferior al 65 %.
- Artículo 29: reducción de 500.000 € para discapacidad igual o superior al 65 %.
- La reducción del artículo 29 es compatible con la mejora por parentesco del artículo 28.
- El beneficio se aplica en adquisiciones mortis causa y a los beneficiarios de pólizas de seguros de vida, si bien los seguros siguen fuera de este motor por sus reglas específicas.
- El artículo 29 se aplica a hechos imponibles desde el 1/1/2022, que coincide con el intervalo temporal admitido por el simulador.

Fuentes:
- BOE, Ley 5/2021 consolidada, artículos 28 y 29: https://boe.es/buscar/act.php?id=BOE-A-2021-17915&p=20251231&tn=0
- ATRIAN, beneficios fiscales en sucesiones, apartado discapacidad: https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/preguntas-frecuentes/impuestos-sucesiones/beneficios.html

### 47.2 Regla técnica incorporada

Se ha incorporado la reducción por discapacidad como concepto individual y separado de la reducción por parentesco:
- Grupo I/II: mejora por parentesco de hasta 1.000.000 € más la reducción por discapacidad que corresponda.
- Grupo III: mejora por parentesco de hasta 10.000 € más la reducción por discapacidad.
- Grupo IV: no se aplica mejora autonómica por parentesco del artículo 28; puede aplicarse la reducción por discapacidad del artículo 29 si se cumplen sus requisitos.
- Discapacidad de 33 % a menos de 65 %: límite de 250.000 €.
- Discapacidad igual o superior al 65 %: límite de 500.000 €.
- Cada reducción queda limitada al remanente de la adquisición individual tras aplicar la reducción por parentesco; nunca se genera una base liquidable negativa.
- El cálculo se realiza por heredero, antes de tarifa, coeficiente, tipo medio por acumulación y bonificación.

El formulario ya no pregunta por discapacidad en una casilla global. Ahora recoge por cada heredero:
1. Grado de discapacidad (sin reducción, 33–64 %, o 65 % o más).
2. Confirmación de que se dispone de acreditación revisada a la fecha del fallecimiento.

La Edge Function Premium exige estos campos y vuelve a validar el grado y la confirmación. El motor gratuito aplica la misma regla. Los resultados desglosan reducción por parentesco, reducción por discapacidad y reducción total.

### 47.3 Límites y salvaguardas

- La casilla de acreditación es una manifestación de la persona usuaria. La aplicación no recibe ni verifica el certificado, resolución administrativa o documento acreditativo.
- La aplicación no determina por sí sola el grado, la fecha de efectos, la vigencia ni la validez jurídica del reconocimiento.
- Si se selecciona discapacidad y no se confirma que existe acreditación revisada a la fecha del devengo, el cálculo se rechaza.
- Solo se admiten las categorías de grado necesarias para los umbrales legales; no se aceptan porcentajes arbitrarios.
- Se mantienen bloqueados seguros de vida y otros supuestos especiales no modelados.
- La reducción por discapacidad no habilita automáticamente otros beneficios por vivienda habitual, empresa, participaciones o explotaciones agrarias.
- Esta implementación cubre el supuesto ordinario de adquisición hereditaria individualizada; cualquier supuesto de seguros, usufructo, acumulaciones especiales, no residentes o puntos de conexión complejos sigue requiriendo revisión.

### 47.4 Pruebas añadidas

Se han añadido pruebas para:
- Compatibilidad entre reducción por parentesco y discapacidad.
- Aplicación por separado a herederos de grupos II, III y IV.
- Límites de 250.000 € y 500.000 €.
- Reducción por discapacidad limitada al remanente de la adquisición individual.
- Rechazo de grados no admitidos.
- Rechazo cuando no se confirma la acreditación revisada.

Archivos modificados:
- `supabase/functions/premium-isd-calculate/inheritance-rules.ts`
- `supabase/functions/premium-isd-calculate/inheritance-rules_test.ts`
- `supabase/functions/premium-isd-calculate/index.ts`
- `sucesiones-donaciones.js`
- `sucesiones-donaciones.html`

### 47.5 Estado

**Implementación realizada en la rama de auditoría; pendiente de CI posterior a estos cambios, revisión del resultado visual en navegador y prueba de integración Premium en entorno de pruebas.** No se ha desplegado ni fusionado.

Este apartado actualiza el estado descrito en el apartado 46. La discapacidad deja de estar completamente bloqueada para el supuesto ordinario individualizado; los demás beneficios especiales continúan bloqueados hasta su implementación específica.


## 48. Reducción por vivienda habitual: requisitos jurídicos y bloqueo técnico

### 48.1 Regla vigente contrastada

Para fallecimientos desde el 1/1/2022:
- Artículo 27 de la Ley 5/2021: la reducción estatal por adquisición mortis causa de la vivienda habitual del causante pasa al 99%.
- Beneficiarios: cónyuge, ascendientes, descendientes y personas equiparadas por el artículo 26; también pariente colateral mayor de 65 años que hubiera convivido con el causante durante los dos años anteriores al fallecimiento.
- Mantenimiento de la adquisición durante los tres años siguientes al fallecimiento, salvo fallecimiento del adquirente dentro de ese plazo.
- El artículo 27 modifica el porcentaje y el plazo de mantenimiento, pero no elimina el límite cuantitativo estatal del artículo 20.2.c LISD: la reducción queda limitada a 122.606,47 € por sujeto pasivo.

Fuentes:
- Ley 5/2021, artículo 27, texto consolidado: https://boe.es/buscar/act.php?id=BOE-A-2021-17915&p=20251231&tn=0
- LISD, artículo 20.2.c, límite por sujeto pasivo: https://www.boe.es/buscar/act.php?id=BOE-A-1987-28141
- ATRIAN, requisitos de vivienda habitual: https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/preguntas-frecuentes/impuestos-sucesiones/beneficios.html

### 48.2 Cálculo que deberá implementar el motor

La reducción no puede aplicarse sobre el valor íntegro del inmueble sin conocer:
1. Qué inmueble era la vivienda habitual del causante y si cumple la definición fiscal aplicable.
2. Valor fiscal del inmueble en la fecha del devengo.
3. Porcentaje de titularidad real del causante, una vez separado el régimen económico matrimonial y los derechos de terceros.
4. Porción del inmueble adjudicada a cada heredero.
5. Parentesco/equiparación o convivencia y edad del colateral, cuando proceda.
6. Cumplimiento del mantenimiento de tres años.
7. Límite máximo de reducción de 122.606,47 € para cada sujeto pasivo.

La fórmula debe operar por heredero: 99% del valor fiscal de la parte de vivienda habitual efectivamente adquirida por ese sujeto pasivo, limitado a 122.606,47 €, y sin superar la base imponible que corresponda. No debe multiplicarse el límite por el número de inmuebles ni duplicarse entre coherederos.

### 48.3 Brecha actual

El inventario actual registra descripción, tipo, valor bruto y porcentaje del causante, pero no identifica:
- cuál de los inmuebles era la vivienda habitual;
- la porción de cada bien adjudicada a cada heredero;
- los requisitos personales de cada adquirente;
- la obligación de mantenimiento.

Por tanto, el motor no puede determinar con seguridad qué valor de vivienda habitual corresponde a cada Modelo 650. Se mantiene el bloqueo general de beneficios especiales y no se habilita una casilla genérica que pueda duplicar la reducción entre herederos.

### 48.4 Requisitos de aceptación

La futura implementación deberá incorporar distribución por bien y por heredero, controles para que las participaciones asignadas no superen el 100% del valor atribuible al causante, validación de elegibilidad individual, límite por sujeto pasivo, prueba de mantenimiento y escenarios de incumplimiento. El beneficio se aplicará antes de tarifa y acumulación, respetando la secuencia legal y el cálculo de tipo medio cuando corresponda.

**Estado:** regla jurídica documentada; implementación pendiente por falta de asignación de bienes concretos a cada heredero. Bloqueado para evitar cálculos duplicados o excesivos.

## 49. Revisión de seguridad del acceso Premium ISD y perfiles

### 49.1 Comprobaciones de código

Se ha revisado la Edge Function `premium-isd-calculate`:
- Comprueba el método HTTP y restringe el origen del navegador al dominio configurado.
- Exige token Bearer y valida el usuario mediante `auth.getUser(token)`.
- Obtiene el nivel y rol administrativo desde la tabla `perfiles`, no desde `user_metadata` del JWT.
- Requiere nivel Premium para usuarios ordinarios.
- Exige AAL2 para administradores.
- Limita el cuerpo de la petición a 64 KiB, incluso cuando falta o es incorrecto `Content-Length`, mediante lectura limitada del stream.
- Devuelve respuestas sin caché y cabeceras defensivas.
- El cliente utiliza clave publicable/anon y token de sesión; no se ha encontrado uso de service-role en el código de navegador de este módulo.

### 49.2 Verificación de base de datos en solo lectura

En el proyecto Supabase activo se ha comprobado:
- `public.perfiles` tiene RLS habilitado.
- La política SELECT permite consultar el perfil propio o el acceso administrativo autorizado.
- La política UPDATE está limitada a administradores y exige la condición tanto en `USING` como en `WITH CHECK`.
- El rol `authenticated` tiene permiso de columna UPDATE sobre `nivel`, pero la política RLS limita la actualización efectiva a administradores.
- El rol `authenticated` solo tiene SELECT sobre `es_admin`; no aparece permiso UPDATE de esa columna.
- Las funciones auxiliares `private.es_administrador()` y `private.es_propietario()` están en el esquema privado, usan `SECURITY DEFINER` con `search_path` fijado y comprueban el nivel de autenticación/identidad.

No se han consultado datos personales de usuarios ni se ha modificado la base de datos.

### 49.3 Riesgos todavía abiertos

- No se ha probado una llamada real de Premium con cuentas de prueba de cada perfil (Premium, usuario ordinario, administrador sin AAL2 y administrador con AAL2).
- No se ha verificado el ciclo de vida de la suscripción (caducidad, cancelación, impago y sincronización del campo `nivel`).
- No se ha implantado ni probado limitación de frecuencia específica para esta Edge Function; debe evaluarse para prevenir abuso de consumo.
- La comprobación de origen es una defensa adicional, no sustituye autenticación ni autorización.
- La confirmación de acreditación de discapacidad es una declaración de usuario; el servidor no recibe ni verifica el documento.

**Estado:** controles estáticos de autenticación, RLS y privilegios revisados sin cambios de base de datos. Pendientes pruebas de integración autenticadas y revisión de límites de uso. No se ha desplegado.


## 50. Empresa familiar, participaciones y explotaciones agrarias: requisitos autonómicos y control territorial

### 50.1 Empresa individual y negocio profesional — Andalucía

Para fallecimientos desde el 1/1/2022, el artículo 30 de la Ley 5/2021 establece una reducción del 99% sobre el valor neto de los bienes y derechos necesarios para desarrollar la actividad, calculado conforme al artículo 11 de la Ley 19/1991:
- Adquirentes de grupos I, II y III o personas equiparadas por el artículo 26.
- El causante debe ejercer la actividad de forma habitual, personal y directa en la fecha del fallecimiento y percibir rendimientos por ella.
- Si el causante estaba jubilado o tenía incapacidad permanente absoluta o gran invalidez, la actividad debe desarrollarse por una persona del grupo I, II o III en los términos del precepto.
- Se incluyen los bienes y derechos comunes de ambos cónyuges o pareja equiparada usados en la actividad, si se cumplen los requisitos.
- Mantenimiento de los bienes y derechos adquiridos durante tres años, salvo fallecimiento del adquirente.
- El artículo 30.3 extiende la reducción a determinados adquirentes del grupo IV que acrediten contrato laboral o de servicios vigente, antigüedad de cinco años y tareas de responsabilidad en gestión o dirección durante tres años ininterrumpidos.

No basta con marcar que se hereda una empresa: hay que identificar el valor neto afecto, titularidad, persona que ejercía la actividad, rendimientos, parentesco/equiparación y mantenimiento.

### 50.2 Participaciones en entidades — Andalucía

El artículo 31 de la Ley 5/2021 contempla una reducción del 99%, sujeta, entre otros, a estos requisitos:
- Adquirente de grupos I, II y III o equiparado; extensión al grupo IV en los supuestos y condiciones especiales del apartado 3.
- Participación del causante de al menos el 5% individual o el 20% conjuntamente con el grupo de parentesco legalmente definido, que puede alcanzar colaterales hasta sexto grado.
- El causante o alguna de las personas del grupo debe ejercer funciones efectivas de dirección y percibir remuneración.
- La entidad no puede tener como actividad principal la gestión de un patrimonio mobiliario o inmobiliario.
- El adquirente debe mantener las participaciones durante tres años, salvo fallecimiento.
- El porcentaje de reducción se calcula sobre la parte del valor de las participaciones correspondiente a activos necesarios para la actividad, minorados por deudas de actividad, en relación con el patrimonio neto; hay reglas específicas para beneficios no distribuidos y participaciones indirectas.

La valoración de participaciones y el cálculo de activos afectos requieren datos contables y fiscales que el inventario actual no recoge. No se aplica una reducción del 99% a todo el valor nominal o contable sin efectuar el prorrateo legal.

### 50.3 Explotaciones agrarias

ATRIAN indica expresamente que, para fallecimientos desde el 1/1/2022, la reducción autonómica agraria independiente desaparece y queda integrada en las reducciones por adquisición de empresas o negocios individuales. Los hechos imponibles anteriores requieren análisis de la normativa temporal anterior. El motor no debe aplicar simultáneamente una reducción agraria antigua y la mejora actual por empresa/negocio.

### 50.4 Control territorial y novedades de otras comunidades

Se ha detectado una novedad normativa publicada en 2026 para la Comunidad de Madrid (Ley 3/2026, de 30 de junio, BOE-A-2026-16019), con reglas propias de empresa familiar, participaciones, discapacidad y mantenimiento que no deben trasladarse a Andalucía.

La normativa aplicable debe fijarse mediante el punto de conexión del devengo antes de seleccionar una tabla autonómica. Una confirmación manual de Andalucía no debe tratarse como comprobación del sistema: siguen pendientes la automatización y la revisión de residencia habitual, inmuebles, no residentes y elementos forales.

### 50.5 Fuentes oficiales

- Ley 5/2021 de Andalucía, artículos 30 y 31: https://boe.es/buscar/act.php?id=BOE-A-2021-17915&p=20251231&tn=0
- ATRIAN, requisitos de empresa individual y participaciones: https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/preguntas-frecuentes/impuestos-sucesiones/beneficios.html
- ATRIAN, desaparición de reducción agraria independiente desde 2022: misma fuente, apartado de explotaciones agrarias.
- Ley 3/2026 de la Comunidad de Madrid, BOE-A-2026-16019: https://www.boe.es/boe/dias/2026/07/23/pdfs/BOE-A-2026-16019.pdf

**Estado:** requisitos jurídicos y datos necesarios documentados. Empresa familiar, participaciones y explotaciones agrarias permanecen bloqueadas hasta implementar captura y valoración individual y validar el punto de conexión autonómico.


## 51. Verificación CI posterior a la implementación de discapacidad y ajustes de interfaz

La ejecución **117** del workflow `ISD isolated tests` ha finalizado correctamente:
- Run ID: `48493160479`
- Commit probado: `f4fe31b4036fabb5a75e1f71fc9d870dd4c24562`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis de `sucesiones-donaciones.js`, comprobación de tipos de la Edge Function Premium y todas las suites unitarias incluidas en el workflow, entre ellas `inheritance-rules_test.ts` con los nuevos casos de discapacidad.
- URL: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48493160479

Este run incluye los cambios de lógica del motor gratuito y Premium, pruebas de discapacidad y cambios de HTML/CSS de la interfaz. El posterior trabajo de documentación de los apartados 48–50 no modifica código ejecutable.

**Estado actualizado:** implementación de discapacidad y ajustes de interfaz superan el CI automatizado. Continúan pendientes las pruebas de navegador/DOM y las pruebas de integración autenticadas contra Edge Function en entorno de pruebas. No se ha desplegado ni fusionado.


## 52. Base técnica para asignar bienes concretos a herederos

Se ha añadido en `inheritance-rules.ts` una función pura `allocateAssetValueByBeneficiary` que:
- Distribuye el valor en céntimos de un bien atribuible al causante entre los herederos que lo reciben.
- Exige referencias internas válidas y únicas.
- Exige que las participaciones asignadas al bien sumen exactamente el 100%.
- Rechaza porcentajes nulos, negativos o superiores al 100%, así como referencias duplicadas.
- Utiliza el método de mayores restos para repartir los céntimos sin pérdida ni duplicación.
- Admite hasta 50 herederos por bien.

Se han añadido pruebas para conservación exacta del valor y rechazo de asignaciones inválidas.

**Límite importante:** esta función es una base técnica aislada; todavía no está conectada al formulario de inventario, al reparto global ni al cálculo de reducciones. No habilita aún vivienda habitual, empresa familiar ni participaciones. Su finalidad es preparar una asignación verificable por bien y por heredero, necesaria para no duplicar beneficios fiscales entre coherederos.

Archivos:
- `supabase/functions/premium-isd-calculate/inheritance-rules.ts`
- `supabase/functions/premium-isd-calculate/inheritance-rules_test.ts`

**Estado:** implementación aislada realizada; ejecución CI 119 pendiente. No se ha desplegado.


## 53. CI de la asignación por bien y heredero

La ejecución **119** del workflow `ISD isolated tests` ha finalizado con éxito:
- Run ID: `48493567113`
- Commit probado: `8c94895326335640c24fb0bf7fa74368816e2da1`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente, `deno check` de la Edge Function y todas las suites unitarias, incluida la nueva prueba de asignación de céntimos por bien.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48493567113

La prueba valida la función aislada, no su integración con el formulario ni con una reducción fiscal. La integración funcional por bien y heredero sigue pendiente.


## 54. Integración de la mejora por vivienda habitual del causante (art. 27 Ley 5/2021)

### 54.1 Regla jurídica verificada

Para devengos desde el 1/1/2022, el artículo 27 de la Ley 5/2021 de Andalucía mejora al 99% la reducción estatal por adquisición mortis causa de la vivienda habitual. Requiere:
- Adquirente cónyuge, ascendiente o descendiente, persona equiparada conforme al artículo 26, o pariente colateral mayor de 65 años que hubiera convivido con el causante durante los dos años anteriores.
- Mantenimiento de la adquisición durante los tres años siguientes al fallecimiento, salvo fallecimiento del adquirente dentro de ese plazo.
- La reducción estatal del artículo 20.2.c LISD conserva el límite de 122.606,47 euros por sujeto pasivo. El artículo 27 autonómico mejora el porcentaje al 99%, no elimina ese límite.

Fuentes oficiales:
- BOE, Ley 5/2021, artículo 27, texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2021-17915
- BOE, Ley 29/1987, artículo 20.2.c: https://www.boe.es/buscar/act.php?id=BOE-A-1987-28141
- ATRIAN, beneficios fiscales en sucesiones: https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/preguntas-frecuentes/impuestos-sucesiones/beneficios.html

### 54.2 Integración realizada

La reducción se ha conectado en el motor gratuito y en la Edge Function Premium:
- El inventario permite marcar un único inmueble como vivienda habitual del causante.
- El servidor comprueba que sea un inmueble y rechaza marcar más de uno.
- Cada heredero dispone de dos confirmaciones individuales: elegibilidad personal del artículo 27 y mantenimiento durante tres años.
- El cálculo aplica el 99% del valor de vivienda atribuible al causante y asignado al heredero.
- El importe se limita a 122.606,47 euros por heredero y al remanente de su base imponible después de las reducciones personales ya modeladas.
- La reducción aparece desglosada por heredero, junto a parentesco y discapacidad.
- Se ha añadido la transmisión y validación de estos datos en Premium.

### 54.3 Salvaguarda de reparto

El inventario actual permite repartir la masa global por porcentajes de heredero, pero aún no permite documentar adjudicaciones distintas para cada bien. Para evitar atribuir a un heredero una parte de vivienda que realmente no recibe:
- El cálculo solo aplica esta reducción si el usuario confirma que la vivienda se adjudica a los herederos en la misma proporción que su participación hereditaria global.
- Si la vivienda se adjudica en porcentajes distintos, el cálculo se bloquea y exige revisión individual.
- La distribución de céntimos usa mayores restos, sin pérdida ni duplicación.
- Esta confirmación es una declaración del usuario; la aplicación no comprueba escritura de partición, cuaderno particional ni adjudicación registral.

### 54.4 Límites restantes

- No se verifica documentalmente la condición de vivienda habitual del causante.
- No se verifica certificado de empadronamiento, convivencia, edad o parentesco/equiparación.
- No se controla automáticamente el cumplimiento futuro del plazo de mantenimiento ni una eventual regularización por incumplimiento.
- Los supuestos de usufructo, nuda propiedad, legado, seguros de vida, adjudicación desigual, no residentes y puntos de conexión complejos continúan bloqueados o fuera de este motor.
- La reducción se calcula sobre la participación del causante previamente introducida en el inventario; la exactitud de esa titularidad depende de los documentos y de la revisión del usuario.

### 54.5 Pruebas incorporadas

Se han añadido pruebas para:
- Aplicación del 99% y límite individual de 122.606,47 euros por sujeto pasivo.
- Compatibilidad con la reducción por parentesco y limitación al remanente de adquisición.
- Exclusión cuando no se confirma elegibilidad o mantenimiento.
- Rechazo de más de una vivienda habitual o de marcar como vivienda habitual un activo que no sea inmueble.
- Flujo del valor de vivienda marcado en el inventario hacia el reparto individual, conservando los céntimos.

Archivos modificados:
- `supabase/functions/premium-isd-calculate/inheritance-rules.ts`
- `supabase/functions/premium-isd-calculate/inheritance-rules_test.ts`
- `supabase/functions/premium-isd-calculate/index.ts`
- `sucesiones-donaciones.js`
- `sucesiones-donaciones.html`

**Estado:** integración técnica implementada en la rama de auditoría. Pendiente CI posterior a los últimos cambios, comprobación de interfaz en navegador y prueba autenticada Premium. No desplegado ni fusionado.


## 55. CI satisfactoria de la reducción por vivienda habitual

La ejecución **131** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48494429911`
- Commit probado: `7c196800a2e924383131a75baa93d99f150e0aba`
- Job `Deno unit tests (ISD only)`: `success`
- Validaciones superadas: sintaxis del cliente JavaScript, comprobación de tipos de la Edge Function Premium y todas las suites unitarias ISD, incluidas las pruebas nuevas de vivienda habitual, límites individuales, elegibilidad, mantenimiento, inventario y conservación de céntimos.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48494429911

El commit probado contiene la integración del motor y de la interfaz, el envío Premium y las nuevas pruebas. La documentación de los apartados 54–55 se ha añadido después sin modificar código ejecutable.

**Estado:** CI automatizada superada para la integración de vivienda habitual. No equivale a una prueba visual de navegador, revisión documental de un expediente real ni prueba de integración Premium autenticada. No se ha desplegado ni fusionado.


## 56. Actualización del artículo 40 LISD andaluz: donaciones dinerarias con entregas aplazadas (vigencia 2026)

### 56.1 Cambio normativo que estaba pendiente

La Ley 8/2025, de 22 de diciembre, del Presupuesto de Andalucía para 2026, modificó el artículo 40 de la Ley 5/2021 con efectos desde el 1/1/2026. El nuevo texto:
- Mantiene la exigencia de documento público para los negocios gratuitos inter vivos que no necesitan documento público para su eficacia cuando la base imponible supera 5.000 euros, computando los negocios gratuitos entre el mismo donante y donatario de los tres años anteriores y excluyendo del cómputo los bienes cuya transmisión ya exige documento público.
- Para metálico y bienes/derechos del artículo 12 de la Ley 19/1991, cuando se supera el umbral, exige escritura dentro del mes desde la entrega y justificación y manifestación del origen de fondos.
- Añade una regla expresa para donaciones en metálico de cuantía total determinada con entregas aplazadas: una única escritura pública debe recoger la totalidad de las entregas previstas; la entrega simultánea se entiende cumplida si la primera entrega se realiza al firmar la escritura o si esta se otorga en el plazo máximo de un mes desde la primera entrega.

Fuentes oficiales:
- Ley 8/2025, de 22 de diciembre, disposición final novena, apartado seis: https://www.boe.es/buscar/act.php?id=BOE-A-2026-945
- Texto consolidado del artículo 40: https://www.boe.es/buscar/act.php?id=BOE-A-2021-17915&p=20251231&tn=0
- BOJA, Ley 8/2025: https://www.juntadeandalucia.es/boja/2025/251/2
- Consulta 24-25 de ATRIAN sobre devengo en donaciones con entregas diferidas: https://www.juntadeandalucia.es/sites/default/files/inline-files/2025/12/Consulta%2024-25%20web.pdf

### 56.2 Corrección técnica realizada

Se ha eliminado el bloqueo general que impedía calcular cualquier donación dineraria con entregas aplazadas, sustituyéndolo por una regla temporal:
- Devengos anteriores al 1/1/2026: continúan bloqueados para revisión individual por la normativa temporal anterior.
- Devengos desde el 1/1/2026: se admite el supuesto especial únicamente para metálico, nunca para bienes del artículo 12 ni otras categorías.
- Se exige confirmación de una única escritura pública que recoja la cuantía total y todas las entregas previstas.
- Se recogen la fecha de la primera entrega y la fecha de otorgamiento de la escritura.
- Se valida que la escritura sea posterior o coincidente con la primera entrega y que no exceda de un mes natural desde ella (por ejemplo, del 31 de enero al 28 de febrero).
- La fecha de devengo introducida en el simulador debe coincidir con la fecha de aceptación/otorgamiento de la escritura, de acuerdo con la Consulta 24-25 de ATRIAN.
- Se mantienen los requisitos de declaración espontánea y, cuando se supera el umbral acumulado de 5.000 euros, origen de fondos justificado y manifestado en la escritura.

La lógica está conectada al motor común `donationBonusEligible`, por lo que se aplica tanto al simulador gratuito como a Premium.

### 56.3 Límites y salvaguardas

- La aplicación no verifica la escritura ni que incluya realmente todas las entregas; la casilla es una manifestación del usuario.
- La aplicación no comprueba extractos bancarios, origen material de los fondos ni la aceptación civil de la donación.
- Los campos de fecha permiten validar el plazo de un mes natural, pero no sustituyen la revisión del documento público ni del cómputo jurídico en un expediente real.
- Las donaciones dinerarias aplazadas anteriores a 2026 permanecen bloqueadas.
- La regla no se extiende a bienes o derechos del artículo 12 de la Ley 19/1991 ni a otras donaciones aplazadas.

### 56.4 Pruebas añadidas

- Devengo 2025: rechazo preventivo.
- Devengo 2026: aceptación de escritura única completa y dentro de plazo.
- Rechazo si faltan entregas previstas en la escritura, si la escritura excede un mes o si falta el origen de fondos cuando se supera el umbral.
- Aceptación de la primera entrega en la misma fecha de escritura.
- Rechazo si la fecha de devengo no coincide con la fecha de otorgamiento/aceptación.
- Validación del mes natural de fin de mes (31 de enero a 28 de febrero).
- Supuesto inferior a 5.000 euros.

Archivos modificados:
- `supabase/functions/premium-isd-calculate/donation-rules.ts`
- `supabase/functions/premium-isd-calculate/donation-rules_test.ts`
- `supabase/functions/premium-isd-calculate/index.ts`
- `sucesiones-donaciones.js`
- `sucesiones-donaciones.html`

**Estado:** lógica actualizada y pruebas añadidas; pendiente CI posterior a los últimos cambios. No desplegado ni fusionado.


## 57. CI satisfactoria de la regla 2026 para donaciones dinerarias aplazadas

La ejecución **150** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48495269018`
- Commit probado: `46c8fb39e663fc75b1f9eb361e0c5bc94ec092f2`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis de `sucesiones-donaciones.js`, comprobación de tipos de la Edge Function Premium y todas las suites unitarias ISD.
- La suite de donaciones verifica la regla de escritura única, la inclusión de todas las entregas, el plazo de un mes natural, el origen de fondos cuando se supera el umbral, la coincidencia entre devengo y fecha de escritura y el rechazo de fechas imposibles.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48495269018

**Estado:** CI automatizada superada para esta actualización normativa. Continúan pendientes la prueba visual/DOM y la prueba de integración Premium autenticada. No se ha desplegado ni fusionado.


### 56.5 Precisión adicional sobre el umbral de 5.000 euros

La exigencia formal del artículo 40.2 se aplica cuando la base imponible, computada con los negocios anteriores que legalmente correspondan, supera 5.000 euros. Por ello, el motor no exige escritura pública para una donación dineraria aplazada que permanezca por debajo del umbral. Si existe escritura voluntaria, el simulador exige que incluya el calendario completo y valida sus fechas para no atribuirle efectos que no consten en el documento. Por encima del umbral, la escritura única, su contenido, el plazo y el origen de fondos son condiciones necesarias para la bonificación.


## 57.1 CI final tras ajustar el umbral y los supuestos de escritura obligatoria

La ejecución **156** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48495464340`
- Commit probado: `66b41d0123ec39539c4a357e764a3fee368ea4b1`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente, `deno check` de Premium y todas las suites unitarias.

La ejecución incorpora el ajuste final del artículo 40.2: por debajo de 5.000 euros no se exige escritura por este umbral; si existe una exigencia independiente de escritura, esta se respeta. Por encima del umbral se requieren escritura única completa, plazo, origen de fondos y coincidencia del devengo con la fecha de aceptación.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48495464340

## 58. Seguimiento legislativo del proyecto de Presupuestos de Andalucía para 2027

Se ha localizado el Proyecto de Ley del Presupuesto de Andalucía para 2027 y enmiendas parlamentarias publicadas en diciembre de 2026 que contienen propuestas relacionadas con el ISD, entre ellas:
- Modificaciones proyectadas del artículo 27 y un nuevo artículo 27 bis.
- Enmiendas que proponen modificar las bonificaciones de los artículos 39 y 40.

Estas publicaciones son un proyecto y enmiendas parlamentarias, no una norma vigente por el mero hecho de estar publicadas. El motor mantiene para devengos de 2026 la Ley 5/2021 en su redacción vigente, modificada por la Ley 8/2025, y no aplica anticipadamente propuestas de 2027.

Fuentes de seguimiento:
- Proyecto de Ley de Presupuestos de Andalucía para 2027, documento publicado por la Junta: https://www.juntadeandalucia.es/sites/default/files/2026-10/Proy_Ley_Presupuesto2027.pdf
- BOPA núm. 90, 2/12/2026, enmiendas parlamentarias: https://www.parlamentodeandalucia.es/webdinamica/portal-web-parlamento/pdf.do?id=208014&tipodoc=bopa
- Normativa vigente de referencia para 2026: Ley 8/2025, de 22 de diciembre: https://www.boe.es/buscar/act.php?id=BOE-A-2026-945

**Control:** revisar la publicación definitiva en BOJA/BOE, fecha de entrada en vigor y disposiciones transitorias antes de incorporar cualquier cambio para devengos de 2027.


## 57.2 CI final de la regla de donaciones aplazadas con umbral y escritura independiente

La ejecución **156** también valida los últimos ajustes:
- Se permite el supuesto dinerario aplazado por debajo de 5.000 euros sin exigir escritura por este umbral.
- Si existe otra causa independiente que exige escritura, el motor no la ignora.
- Por encima de 5.000 euros se exige escritura pública única y completa, fecha válida, plazo máximo de un mes y origen de fondos.
- La fecha de devengo debe coincidir con la fecha de aceptación/otorgamiento de la escritura.

El workflow terminó con `success` en los pasos de sintaxis, comprobación de tipos y pruebas unitarias. No se han realizado despliegues.


## 59. Base de reglas para reducciones por donación de vivienda habitual (arts. 32 y 33)

### 59.1 Normativa contrastada

Para devengos desde el 1/1/2022, los artículos 32 y 33 de la Ley 5/2021 contemplan reducciones propias del 99% de la base imponible, con una base máxima general de 150.000 euros y de 250.000 euros cuando el donatario tiene la consideración legal de persona con discapacidad.

Requisitos comunes:
- Donante ascendiente o persona equiparada conforme al artículo 26.
- Donatario menor de 35 años, persona con discapacidad, víctima de violencia doméstica, víctima del terrorismo o persona afectada.
- Patrimonio preexistente dentro del primer tramo estatal: hasta 402.678,11 euros.
- Límite agregado entre donaciones comprendidas en cada artículo, según la regla específica de donantes del artículo 32 o cotitulares del artículo 33.

Artículo 32 (donación de dinero para adquirir vivienda):
- El importe íntegro de la donación debe destinarse a la compra.
- La vivienda debe estar situada en Andalucía.
- Debe mantenerse como vivienda habitual durante tres años.
- La compra debe realizarse dentro del período de autoliquidación correspondiente a la donación.
- La escritura de compraventa debe identificar la donación recibida y su aplicación al precio.

Artículo 33 (donación de vivienda):
- El donatario debe recibir el pleno dominio del inmueble.
- El inmueble debe destinarse a vivienda habitual del donatario.
- Debe mantenerse ese destino durante tres años.
- La escritura pública de donación debe recoger el destino y el compromiso de mantenimiento.

Fuentes:
- BOE, Ley 5/2021, artículos 32 y 33, redacción consolidada a 31/12/2025: https://www.boe.es/eli/es/an/l/2021/10/20/5/con/20251231
- ATRIAN, beneficios fiscales en donaciones: https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/preguntas-frecuentes/impuestos-donaciones/beneficios.html
- Ley 29/1987, artículo 22, primer tramo de patrimonio preexistente: https://www.boe.es/buscar/act.php?id=BOE-A-1987-28141

### 59.2 Implementación técnica realizada

Se han añadido dos funciones puras al motor común de reglas de donaciones:
- `calculateDonationForHabitualHomePurchase` para el artículo 32.
- `calculateDonationOfHabitualHome` para el artículo 33.

Ambas:
- Trabajan en céntimos enteros (`bigint`), sin aritmética monetaria binaria.
- Rechazan importes negativos, fechas no válidas y devengos anteriores a 2022.
- Aplican el límite agregado restante de 150.000 euros o 250.000 euros cuando se declara la condición legal de discapacidad.
- Calculan el 99% de la base elegible, con redondeo a céntimo.
- Devuelven cero cuando falta cualquiera de los requisitos declarados.

Las pruebas cubren requisitos individuales, límites generales y por discapacidad, agregación de donaciones anteriores, pleno dominio, aplicación íntegra del dinero a la compra, ubicación en Andalucía, plazo de compra, escritura y mantenimiento trienal.

### 59.3 Límite de integración

**Estas funciones son todavía una base de cálculo aislada. No están conectadas al formulario gratuito, al resultado del Modelo 651 ni al payload/Edge Function Premium.** No deben presentarse al usuario como beneficios ya aplicados en una liquidación.

Para integrarlas faltan:
- Captura estructurada de la condición habilitante sin solicitar detalles innecesarios de situaciones personales.
- Identificación de donante ascendente/equiparado y trazabilidad de las donaciones previas computables para el límite agregado.
- Fechas de donación, compraventa y vencimiento de presentación, con cálculo exacto del período legal.
- Importe total donado y prueba de aplicación íntegra al precio; control de financiación mixta y devolución de cantidades.
- Ubicación y valoración del inmueble, pleno dominio, cotitulares y adjudicación, según el artículo aplicable.
- Declaraciones diferenciadas de requisitos y documentación de las escrituras.
- Verificación de compatibilidad con bonificación del artículo 40 y cálculo de la base liquidable sin duplicar beneficios.

**Estado:** funciones y pruebas unitarias incorporadas en rama de auditoría. Pendiente resultado final de CI 158, integración de interfaz/servidor y validación de navegador. Sin despliegue ni fusión.


## 59.4 CI satisfactoria de la base de reglas de vivienda habitual en donaciones

La ejecución **158** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48499585350`
- Commit probado: `b8adcd902569473799f420e7f757c1abacee4792`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente JavaScript, comprobación de tipos de Premium y todas las suites unitarias, incluidas las nuevas funciones puras de los artículos 32 y 33.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48499585350

La CI valida la base técnica aislada, no una integración de la reducción en Modelo 651 ni una comprobación visual del formulario. Se mantiene expresamente bloqueada la aplicación automática hasta cerrar los requisitos del apartado 59.3.


## 60. Base de reglas para donación de dinero destinada a empresa o negocio (art. 34)

### 60.1 Requisitos legales verificados

El artículo 34 de la Ley 5/2021 establece una reducción del 99% de la base imponible, con límite agregado de 1.000.000 euros, para donaciones dinerarias destinadas íntegramente a constituir o ampliar una empresa individual o negocio profesional. Requisitos:
- El donante debe estar comprendido, respecto del donatario, en los grupos I, II o III o en los supuestos de equiparación del artículo 26.
- El importe íntegro debe destinarse a la constitución o ampliación.
- La gestión administrativa y dirección deben estar centralizadas en Andalucía y mantenerse allí durante tres años, salvo fallecimiento del donatario.
- La constitución o ampliación debe realizarse dentro de los seis meses siguientes a la formalización.
- La donación debe formalizarse en documento público, que expresará que el destino exclusivo del dinero es la constitución o ampliación de la empresa o negocio.
- La empresa o negocio no puede tener como actividad principal la gestión de un patrimonio mobiliario o inmobiliario, conforme al artículo 4.Ocho.Dos.a) de la Ley 19/1991.
- Las donaciones computables de uno o varios donantes elegibles se agregan para el límite de 1.000.000 euros.

Fuente oficial: BOE, Ley 5/2021, artículo 34, texto consolidado: https://www.boe.es/eli/es/an/l/2021/10/20/5/con/20251231

### 60.2 Implementación técnica

Se ha incorporado la función pura `calculateDonationForBusinessCreationExpansion`:
- Cálculo monetario en céntimos enteros.
- Límite agregado de 1.000.000 euros.
- Aplicación del 99% sobre la base elegible.
- Rechazo si el donante pertenece al grupo IV, si no se destina todo el dinero, o si falta cualquiera de las condiciones de territorio, mantenimiento, plazo de constitución/ampliación, escritura o actividad económica no patrimonial.

Pruebas: límite máximo, agregación de donaciones de varios donantes, grupos de parentesco, destino íntegro, localización y mantenimiento de dirección, plazo de seis meses, escritura y exclusión de entidades patrimoniales.

### 60.3 Límite de integración

La función es una base aislada. No se ha conectado al formulario, al resultado del Modelo 651 ni a Premium. La interfaz debe capturar importes y fechas verificables, identificar la actividad y su condición no patrimonial, documentar la relación donante-donatario y agregar las donaciones previas sin mezclar este límite con el de los artículos 32 y 33. No se debe aplicar la reducción en un cálculo real hasta completar dicha integración y validación.

**Estado:** función y pruebas incorporadas a la rama de auditoría. Pendiente CI 160 e integración posterior. Sin despliegue ni fusión.


## 60.4 CI satisfactoria de la base de reglas del artículo 34

La ejecución **160** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48499707380`
- Commit probado: `b5953295bce9f477b66834477257a6eec52b793b`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente JavaScript, comprobación de tipos de Premium y todas las suites unitarias, incluidas las pruebas del artículo 34.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48499707380

La CI cubre la función pura y no significa que la reducción esté integrada en Modelo 651. Se mantiene el bloqueo de aplicación automática descrito en el apartado 60.3.


## 61. Base de reglas para donación de empresa individual o negocio profesional (art. 35)

El artículo 35 de la Ley 5/2021 establece una mejora del 99% sobre el valor neto de los bienes y derechos necesarios para la actividad, calculado conforme al artículo 11 de la Ley 19/1991. Para donaciones inter vivos se han recogido estas condiciones:
- Donante comprendido en grupos I, II o III respecto del donatario, o equiparación del artículo 26.
- Ejercicio habitual, personal y directo de la actividad por el donante a la fecha de la donación y percepción de rendimientos.
- Supuesto de jubilación o incapacidad permanente absoluta/gran invalidez: la continuidad debe quedar acreditada por persona habilitada legalmente conforme al precepto.
- Mantenimiento por el donatario de los bienes y derechos adquiridos durante tres años, salvo fallecimiento.
- Para grupo IV: contrato laboral o de servicios vigente y antigüedad mínima de cinco años; tareas de responsabilidad en gestión/dirección durante tres años ininterrumpidos, con evidencia legalmente admisible.

Fuente: BOE, Ley 5/2021, artículo 35: https://www.boe.es/eli/es/an/l/2021/10/20/5/con/20251231

Se ha añadido la función pura `calculateDonationOfIndividualBusiness`. Recibe como entrada el valor neto cualificado ya revisado conforme al artículo 11 de la Ley del Impuesto sobre el Patrimonio; no calcula por sí misma el inventario contable, los bienes afectos ni las deudas. Aplica el 99% al valor neto cualificado y exige las confirmaciones de actividad, rendimientos, mantenimiento y, en grupo IV, contrato, antigüedad y dirección.

**Límite:** no está integrada en la interfaz ni en el cálculo de Modelo 651/Premium. La excepción de jubilación/incapacidad se mantiene como confirmación de revisión individual y no se presume automáticamente por una casilla genérica. Antes de integrar debe revisarse la evidencia de quién continúa la actividad y la regla de bienes comunes a cónyuges/parejas equiparadas. Sin despliegue ni fusión.


## 61.1 CI satisfactoria de la base de reglas del artículo 35

La ejecución **162** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48499853693`
- Commit probado: `d530731e0436c63d9c3648b9dec207b15d5ecaf2`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente JavaScript, comprobación de tipos de Premium y todas las suites unitarias, incluidas las pruebas del artículo 35 y los requisitos adicionales de grupo IV.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48499853693

La función utiliza como entrada un valor neto cualificado ya revisado; no sustituye la valoración fiscal ni está conectada todavía al Modelo 651. No se ha desplegado.


## 62. Base de reglas para donación de participaciones en entidades (art. 36)

El artículo 36 de la Ley 5/2021 establece una mejora del 99% para adquisiciones inter vivos de participaciones en entidades, con estos requisitos principales:
- Donatario en grupos I, II o III o equiparado por el artículo 26. Para grupo IV se exige, además, contrato laboral o de servicios vigente y antigüedad de cinco años, más tareas de responsabilidad en gestión/dirección durante tres años ininterrumpidos, con prueba admisible.
- Participación del donante de al menos el 5% individual o del 20% del grupo familiar conjunto (cónyuge, ascendientes, descendientes y colaterales hasta sexto grado, por consanguinidad, afinidad o adopción, incluyendo equiparaciones).
- El donante o una persona del grupo familiar debe ejercer funciones efectivas de dirección y percibir remuneración por ellas.
- La entidad no puede tener como actividad principal la gestión de un patrimonio mobiliario o inmobiliario.
- El donatario debe mantener las participaciones durante tres años, salvo fallecimiento.
- El valor reducible se limita a la proporción de activos necesarios para la actividad, minorados en deudas de la actividad, sobre el patrimonio neto; la norma contempla además determinadas tesorerías, activos financieros y créditos a terceros vinculados a beneficios no distribuidos de actividad económica de los diez ejercicios anteriores, con regla especial de dividendos de participadas.

Fuente: BOE, Ley 5/2021, artículo 36: https://www.boe.es/eli/es/an/l/2021/10/20/5/con/20251231

Se ha incorporado la función pura `calculateDonationOfEntityParticipation`. Esta función exige como entrada el valor neto cualificado ya calculado y revisado conforme al artículo 36; no calcula por sí misma el balance, los activos afectos, las deudas, la cadena de participadas ni los beneficios no distribuidos. Comprueba los umbrales de participación (5% individual o 20% familiar), la relación hasta sexto grado revisada, la dirección remunerada, la naturaleza operativa de la entidad, el mantenimiento trienal y los requisitos adicionales de grupo IV.

**Límite:** no está integrada en el formulario ni en Modelo 651/Premium. El cálculo de la proporción de activos afectos, deudas, filiales, tesorería y beneficios acumulados requiere una captura contable estructurada y revisión específica; no se debe inferir de una casilla de confirmación. Sin despliegue ni fusión.


## 62.1 CI satisfactoria de la base de reglas del artículo 36

La ejecución **164** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48499957896`
- Commit probado: `68869ed237415f8f66571397c494b92653194a6a`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente JavaScript, comprobación de tipos de Premium y todas las suites unitarias, incluidas las pruebas de participación individual, umbral familiar, dirección remunerada, entidad operativa, mantenimiento y requisitos de grupo IV.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48499957896

La CI valida la función aislada y no la valoración contable de participaciones ni la integración en el Modelo 651. No se ha desplegado.


## 63. Correcciones de precisión y validación de reducciones inter vivos

La revisión de las funciones de los artículos 32–36 ha introducido controles adicionales:

1. **Importe donado frente a base imponible.** Los artículos 32, 33 y 34 distinguen el importe bruto destinado a la compra, inmueble o negocio del importe de base imponible al que se aplica la reducción. Las funciones reciben ambos importes por separado, comprueban su coherencia y aplican el límite sobre la base imponible, no sobre el importe bruto.
2. **Plazo de compra del artículo 32.** Se sustituye una casilla declarativa por la fecha real de adquisición. El motor calcula dos meses desde el día siguiente al devengo, conforme al artículo 68 de la Ley 5/2021, y exige que la compra no sea anterior a la donación ni posterior al vencimiento calculado.
3. **Excepción de jubilación/incapacidad del artículo 35.** Si el donante está jubilado o en incapacidad permanente absoluta/gran invalidez, la función ya no exige que el propio donante siga ejerciendo la actividad. Exige, en su lugar, confirmación revisada de que una persona habilitada legalmente continúa la actividad de forma habitual, personal y directa y obtiene rendimientos.
4. **Validación defensiva.** Se rechazan categorías de parentesco o cualificación desconocidas, porcentajes de participación fuera de 0–100%, antigüedades no finitas, valores negativos y bases imponibles superiores al importe bruto donado.

Fuentes:
- BOE, artículo 68 Ley 5/2021: https://www.boe.es/eli/es/an/l/2021/10/20/5/con/20251231
- ATRIAN, plazo de presentación de donaciones: https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/preguntas-frecuentes/impuestos-donaciones/presentar-pagar.html
- BOE, artículos 32–36 Ley 5/2021: https://www.boe.es/eli/es/an/l/2021/10/20/5/con/20251231

**Límite de calendario:** el cálculo de plazo utiliza el vencimiento ordinario de dos meses y no incorpora por sí mismo calendarios de festivos nacionales, autonómicos y locales ni incidencias de notificación. Si el último día cae en inhábil o concurre una circunstancia que pueda desplazar el vencimiento, debe revisarse manualmente; la función no debe utilizarse para denegar definitivamente la reducción por ese solo motivo.

**Estado:** correcciones incorporadas en el motor aislado; pendiente CI posterior a los últimos cambios. La integración con el formulario y la Edge Function continúa pendiente.


## 63.1 CI satisfactoria de las correcciones de precisión

La ejecución **174** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48500357245`
- Commit probado: `9ed3db89a9139ef2fc79ddf88371ab07829d22b9`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente, comprobación de tipos de Premium y todas las suites unitarias, incluidas las pruebas del vencimiento de dos meses del artículo 32, fechas de fin de mes, importes brutos/base imponible y condiciones de empresa.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48500357245

El commit posterior solo incorpora esta documentación. La CI no sustituye la integración funcional ni la revisión manual de festivos y supuestos excepcionales.


## 64. Integración del artículo 32 en el simulador gratuito y Premium

La reducción por donación de dinero para compra de vivienda habitual ya no queda solo como función aislada: se ha conectado al flujo de cálculo del Modelo 651.

### 64.1 Datos incorporados al formulario

El apartado específico solicita:
- Confirmación de donación dineraria y relación de ascendiente/equiparado.
- Confirmación de que el donatario cumple una condición personal del artículo 32; la discapacidad se distingue únicamente para aplicar el límite de 250.000 euros.
- Patrimonio preexistente.
- Importe bruto de la donación y cantidad aplicada al precio.
- Fecha de compraventa, ubicación en Andalucía, escritura que identifica la donación y su aplicación, y mantenimiento como vivienda habitual durante tres años.
- Base de reducciones previas que consume el límite agregado de 150.000/250.000 euros.

No se solicitan certificados, DNI ni detalles de situaciones personales especialmente sensibles.

### 64.2 Cálculo y controles

- Se exige grupo I o II, dinero en metálico y donante ascendente/equiparado.
- Se contrasta el importe bruto donado con el importe aplicado íntegramente al precio.
- Se calcula la base imponible neta separadamente del importe bruto.
- Se calcula el plazo de compra de dos meses desde el día siguiente al devengo, conforme al artículo 68.
- Se aplica el 99% sobre la base elegible, con el límite agregado restante.
- La reducción se resta antes de tarifa y coeficiente; la bonificación del artículo 40 se evalúa después, sin confundir ambos beneficios.
- El simulador gratuito y Premium usan los mismos requisitos declarados y devuelven el importe de reducción aplicado.

### 64.3 Límites y salvaguardas

- Las confirmaciones son declaraciones del usuario; la aplicación no verifica escrituras, certificados, origen de fondos, justificantes bancarios ni patrimonio preexistente.
- El cálculo ordinario de plazo no incorpora por sí mismo calendarios de festivos; los vencimientos que puedan desplazarse por día inhábil requieren revisión.
- El límite agregado previo se introduce por el usuario y debe contrastarse con todas las donaciones que legalmente computan, incluidas las de diferentes ascendientes.
- Si se marca el beneficio y falta algún requisito, el cálculo se detiene en vez de aplicar una reducción parcial no justificada.
- Los artículos 33–36 siguen sin integrarse en el formulario.

### 64.4 CI

La ejecución **187** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48500818129`
- Commit probado: `0c1a0e71b03100303a2249ada480bc8d6b794e5f`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente JavaScript, comprobación de tipos de Premium y todas las suites unitarias.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48500818129

**Estado:** integración técnica en ambas vías y CI superada. Pendiente prueba visual/DOM en navegador, comprobación autenticada de Premium y validación documental de casos reales. Sin despliegue ni fusión.


## 65. Integración del artículo 33 en el simulador gratuito y Premium

La reducción por donación directa de vivienda habitual a descendientes también se ha conectado al flujo de cálculo del Modelo 651.

### 65.1 Datos y requisitos capturados

El formulario solicita:
- Donante ascendente o equiparado.
- Condición personal habilitante del donatario y, separadamente, si concurre discapacidad para el límite de 250.000 euros.
- Patrimonio preexistente.
- Recepción del pleno dominio.
- Ubicación del inmueble en Andalucía, destino como vivienda habitual y mantenimiento durante tres años.
- Escritura pública y confirmación de que recoge expresamente el destino y el compromiso de mantenimiento.
- Base de donaciones anteriores que consume el límite agregado entre donantes cotitulares.

### 65.2 Cálculo y controles

- Se exige grupo I o II.
- Se exige que la operación sea una donación de inmueble formalizada en escritura pública; no se acepta marcar metálico ni activos del artículo 12.
- Se comprueba el pleno dominio, ubicación, destino habitual, condición personal, patrimonio preexistente y mantenimiento.
- Se separa valor bruto del inmueble y base imponible neta.
- Se aplica el 99% sobre la base elegible, con límite agregado restante de 150.000/250.000 euros.
- La reducción se resta antes de tarifa, coeficiente y bonificación.
- El simulador impide combinar simultáneamente los artículos 32 y 33 para una misma donación.

### 65.3 Límites

Las confirmaciones son declaraciones del usuario. No se verifican escrituras, títulos de propiedad, certificado de discapacidad, parentesco, valoración fiscal ni cumplimiento futuro del mantenimiento. El límite agregado previo se introduce manualmente y requiere conciliación con las donaciones de todos los cotitulares. Los supuestos de usufructo, nuda propiedad, donaciones parciales que no transmitan pleno dominio y situaciones internacionales requieren revisión individual.

### 65.4 CI

La ejecución **197** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48501159760`
- Commit probado: `4c9782ea2243b40ec7de92209a94b97d1c53c8f8`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente JavaScript, comprobación de tipos de Premium y todas las suites unitarias.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48501159760

**Estado:** artículos 32 y 33 integrados en simulador gratuito y Premium, con CI superada. Pendiente prueba visual/DOM en navegador, comprobación Premium autenticada y revisión documental de expedientes reales. Sin despliegue ni fusión.


## 66. Integración del artículo 34 en el simulador gratuito y Premium

La reducción por donación de dinero para constituir o ampliar una empresa individual o negocio profesional se ha conectado al Modelo 651.

### 66.1 Datos y requisitos capturados

El formulario solicita:
- Donación de dinero y grupo de parentesco I, II o III.
- Importe bruto destinado íntegramente al negocio y base imponible neta.
- Fecha de constitución o ampliación.
- Base de donaciones anteriores que consume el límite agregado de 1.000.000 euros.
- Gestión administrativa y dirección centralizadas en Andalucía y mantenimiento durante tres años.
- Escritura pública que recoja expresamente el destino exclusivo.
- Confirmación de que la actividad principal no es la gestión de patrimonio mobiliario o inmobiliario.

### 66.2 Cálculo y controles

- Se calcula el plazo de seis meses desde la fecha de donación mediante fechas de calendario, con ajuste al último día del mes cuando no exista día equivalente.
- Se exige que el importe bruto íntegro se aplique a la empresa/negocio.
- Se distingue importe bruto de base imponible neta.
- Se exige escritura pública para esta reducción aunque el artículo 40 no la exija por el umbral general de 5.000 euros.
- Se aplica el 99% sobre la base elegible, con límite agregado restante de 1.000.000 euros.
- La reducción se resta antes de tarifa, coeficiente y bonificación.
- El simulador impide combinar esta reducción con los artículos 32 o 33 en la misma donación.

### 66.3 Límites

Las confirmaciones no sustituyen la revisión de escritura, alta censal, documentación de constitución/ampliación, localización efectiva de la dirección, actividad económica ni estructura patrimonial. El importe de donaciones anteriores que consume el límite se introduce manualmente y debe conciliarse con las operaciones de todos los donantes computables. El vencimiento que coincida con día inhábil requiere revisión del calendario aplicable.

### 66.4 CI

La ejecución **205** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48501528902`
- Commit probado: `de1105eace5da1afe87b967f0a1c70695731f38d`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente JavaScript, comprobación de tipos de Premium y todas las suites unitarias, incluidas las pruebas del plazo de seis meses y los requisitos del artículo 34.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48501528902

**Estado:** artículos 32, 33 y 34 integrados en simulador gratuito y Premium. Pendiente prueba visual/DOM, prueba Premium autenticada y revisión documental de expedientes reales. Sin despliegue ni fusión.


## 67. Salvaguarda de valor máximo en reducciones por empresa y participaciones

En las funciones puras de los artículos 35 y 36 se ha añadido una comprobación adicional: el valor neto cualificado de los bienes empresariales o participaciones no puede superar la base imponible total de la donación. La función rechaza el supuesto en lugar de generar una reducción superior a la adquisición gravada.

La valoración sigue siendo una entrada previamente revisada:
- Artículo 35: valor neto de bienes y derechos necesarios para la actividad, conforme al artículo 11 de la Ley 19/1991.
- Artículo 36: valor neto de participaciones atribuible a activos afectos, deudas y partidas expresamente admitidas por el precepto.

No se automatiza la valoración contable ni se integran todavía estas dos reducciones en el formulario o en Premium.

### CI 207

La ejecución **207** del workflow `ISD isolated tests` finalizó correctamente:
- Run ID: `48501669589`
- Commit probado: `cecede565312afbd3c7258d2271060cb17472bac`
- Job `Deno unit tests (ISD only)`: `success`
- Pasos superados: sintaxis del cliente JavaScript, comprobación de tipos de Premium y todas las suites unitarias.

Ejecución: https://github.com/davilito12344psn-lang/ITPANDALUCIAPRUEBA/actions/runs/48501669589

**Estado:** salvaguarda y pruebas superadas. Los artículos 35 y 36 continúan pendientes de integración funcional, mientras que los artículos 32, 33 y 34 ya están conectados al simulador y a Premium.
