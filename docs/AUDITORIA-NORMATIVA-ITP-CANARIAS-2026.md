# AUDITORÍA NORMATIVA Y FUNCIONAL — ITP VIVIENDA CANARIAS 2026
**ID:** AUD-ITP-CAN-2026-12-10-01  
**Fecha:** 10-12-2026  
**Rama revisada:** `main`  
**Tipo:** revisión estática UI → Edge Function y contraste con fuentes oficiales.  
**Pruebas dinámicas:** NOT RUN.  
**Cambios de aplicación:** ninguno.

## 1. Alcance y fuentes

Archivos revisados:
- `supabase/functions/premium-itp-housing-calculate/index.ts`
- `calculadora-itp-viviendas-server.js`
- `calculadora-itp-viviendas.html`

SHA:
- Edge: `7f5b6431a76089eaf25b51eb7308651d1cb89755`
- Cliente: `0dcf7e029291c411ed1e466b3f1bb525f313380f`
- HTML: `397964b421e8d6fb20b882a73f85da763471de34`

Fuentes oficiales:
- Decreto Legislativo 1/2009, de 21 de abril, texto refundido de tributos cedidos, BOE, redacción vigente desde 01-01-2026: https://www.boe.es/buscar/act.php?id=BOC-j-2009-90008&p=20251229&tn=1
- Ley 9/2025, de 23 de diciembre, de Presupuestos Generales de Canarias para 2026, BOC núm. 256 de 29-12-2025: https://www.gobiernodecanarias.org/boc/archivo/2025/256/pda/4414.html
- Agencia Tributaria Canaria, TPO y AJD, actualización 30-10-2026: https://www3.gobiernodecanarias.org/tributos/atc/w/ttpp-y-aajjdd
- Texto presupuestario 2026, modificación de los arts. 31 a 35 del Decreto Legislativo 1/2009: https://www.gobiernodecanarias.org/cmsgob1/export/sites/hacienda/planificacionypresupuesto/galeria/Presupuestos/2026/ley/TOMO-1-Texto-articulado.pdf

## 2. Contraste de reglas 2026

| Materia | Norma vigente | Implementación | Resultado |
|---|---|---|---|
| Tipo general inmuebles, art. 31.1.a | 6,5 % | `tax=base*.065` | Coincide |
| Vivienda habitual general, art. 31.1.a | 5 % si base imponible total ≤200.000 €, todos los compradores personas físicas y vivienda habitual; ausencia de otra vivienda o transmisión en escritura pública en dos años | `propertyValue<=200000`, `canariasAllBuyers`, `canariasPropertyRule` | Coincidencia aparente; validar que `propertyValue` representa la base imponible total con anejos |
| Familia numerosa, art. 32 | 1 %; renta conjunta de los miembros de la familia ≤46.455 € +18.200 € por cada hijo que exceda el mínimo legal; no otra vivienda o transmisión en dos años | `familyIncomeOk`, título, condición de vivienda habitual y regla de vivienda | Fórmula coincide; alcance del dato de renta pendiente |
| Discapacidad, art. 33 | 1 %; discapacidad ≥65 % del adquirente o persona con mínimo familiar; renta ≤46.455 € +6.825 € por persona adicional; no otra vivienda o transmisión en dos años | `dependentIncomeOk`, certificado y regla de vivienda | Coincide en condiciones visibles |
| Familia monoparental, art. 33 bis | 1 %; condición legal y renta familiar ≤46.455 € +6.825 € por persona con mínimo familiar; no otra vivienda o transmisión en dos años | título, `dependentIncomeOk`, regla de vivienda | Fórmula coincide; alcance del dato de renta pendiente |
| Vivienda protegida, art. 34 | 0 % si es primera vivienda habitual | `profile==="vpo"`, primera vivienda, certificado, compromiso de residencia | Coincidencia sustancial |
| Bonificación primera vivienda, art. 35 | 20 % de cuota del 5 % para primera vivienda habitual, sin titularidad previa de otro bien inmueble; adquirente ≤40 años con límite de renta o mujer víctima de violencia de género | `firstHome`, `canariasNoHome`, edad ≤40 y renta o `canariasVawg`; bonificación prorrateada por participación | **H-CAN-01: el test de patrimonio previo es más estrecho que la ley** |
| Requisitos formales, art. 38 | Certificación acreditativa de los requisitos de tipos reducidos y bonificaciones | Casillas declarativas y mensajes de requisitos | No hay verificación documental electrónica; debe advertirse que el simulador no acredita elegibilidad |

## 3. Hallazgo confirmado

### H-CAN-01 — La bonificación del 20 % comprueba «otra vivienda» en lugar de «otro bien inmueble»
**Prioridad:** P2 — fiscal/funcional.  
**Estado:** confirmado por comparación del texto legal con el contrato UI/Edge.

**Norma:** el artículo 35.1 exige que el adquirente no haya sido titular propietario, nudo propietario o usufructuario de **otro bien inmueble**. Es una condición más amplia que no ser titular de otra vivienda.

**Evidencia técnica:**
- El HTML define `house-premium-canarias-no-home` como «no soy propietario, nudo propietario ni usufructuario de otra vivienda».
- El cliente envía el valor como `canariasNoHome`.
- La Edge aplica la bonificación del artículo 35 cuando `firstHome && canariasNoHome` y se cumplen edad/renta o violencia de género.
- No hay una entrada separada que pregunte por titularidad previa de cualquier otro bien inmueble.

**Impacto:** un usuario que no tenga otra vivienda, pero sí haya sido titular de un local, terreno, garaje independiente u otro inmueble, podría marcar la casilla y obtener la bonificación del 20 % aunque no cumpla el requisito legal del artículo 35. El supuesto concreto debe analizarse con la titularidad y naturaleza del derecho; la diferencia literal basta para confirmar que el formulario no recoge el requisito con amplitud suficiente.

**Corrección recomendada, no ejecutada:**
- Separar la condición de «no ser titular de otra vivienda» usada por el tipo del 5 % del artículo 31 de la condición de «no haber sido titular de otro bien inmueble» del artículo 35.
- Incorporar pregunta específica para la bonificación y advertencia sobre propiedad, nuda propiedad o usufructo de cualquier otro inmueble.
- No conceder automáticamente el 20 % si la respuesta no está acreditada; derivar a revisión cuando existan derechos previos o dudas.
- Añadir pruebas diferenciadas para titularidad previa de vivienda, local, terreno, garaje independiente y usufructo.

## 4. Riesgo de contrato pendiente de aclaración

### H-CAN-02 — La suma de renta de familia numerosa/monoparental puede no abarcar a todos los miembros exigidos por la norma
**Prioridad:** P2 preventivo.  
**Estado:** diferencia de alcance identificada; impacto exacto pendiente de validación funcional.

Los artículos 32 y 33 bis se refieren a la suma de las bases imponibles de los miembros de la familia numerosa o monoparental, respectivamente. El campo visible del formulario se denomina «suma de bases imponibles generales del IRPF de los adquirentes». La Edge reutiliza ese único dato para calcular los límites de familia numerosa y monoparental.

La terminología no garantiza que se incluyan todos los miembros de la unidad familiar legal cuando alguno no adquiere la vivienda. No se afirma que el dato se introduzca siempre incorrectamente: puede que los usuarios sumen manualmente las rentas de todos los miembros pese a la etiqueta. La interfaz debe aclararlo y separar, si procede, el conjunto de miembros cuya renta se computa para cada beneficio.

**Recomendación, no ejecutada:** cambiar la etiqueta e instrucciones para indicar expresamente los miembros cuyas bases deben sumarse conforme a cada artículo; añadir casos con familiares no adquirentes. No modificar la fórmula sin validar antes el alcance legal y el cálculo de las bases.

## 5. Controles positivos

- El tipo general del 6,5 % está actualizado.
- El tipo del 5 % para vivienda habitual utiliza el límite de 200.000 € y la condición de todos los adquirentes personas físicas y residentes habituales.
- Los límites de renta de familia numerosa (46.455 € +18.200 € por hijo adicional) y discapacidad/familia monoparental (46.455 € +6.825 € por persona con mínimo familiar) coinciden con la redacción aplicable en 2026.
- El tipo del 1 % se distingue para familia numerosa, discapacidad y familia monoparental.
- La vivienda protegida tiene un flujo diferenciado al 0 % y exige primera vivienda habitual y certificado.
- La bonificación del 20 % contempla edad máxima de 40 años inclusive o mujer víctima de violencia de género con acreditación, y limita la reducción a la participación elegible.
- El HTML informa de la transmisión en escritura pública dentro de dos años si existía otra vivienda, coherente con los artículos 31 a 33 bis.

## 6. Pruebas de regresión propuestas

Todas **NOT RUN**.

| ID | Caso | Resultado esperado |
|---|---|---|
| CAN-01 | Vivienda general con base 200.000 € y requisitos del art. 31 | 5 % |
| CAN-02 | Base imponible 200.000,01 € | 6,5 % |
| CAN-03 | Varios compradores, uno no persona física | No aplicar automáticamente el 5 % |
| CAN-04 | Otro inmueble residencial que se transmite en escritura dentro de dos años | Verificar condición y plazo del 5 % |
| CAN-05 | Familia numerosa, renta justo en 46.455 € | 1 % si se cumplen los demás requisitos |
| CAN-06 | Familia numerosa con un hijo por encima del mínimo | Límite incrementado en 18.200 € |
| CAN-07 | Familia numerosa con renta un céntimo superior al límite | No aplicar 1 % |
| CAN-08 | Discapacidad del 64 % | No aplicar el supuesto del art. 33 |
| CAN-09 | Discapacidad del 65 % y renta dentro del límite | 1 % si se cumplen los demás requisitos |
| CAN-10 | Discapacidad de ascendiente/descendiente con mínimo familiar | Comprobar acreditación y mínimo familiar |
| CAN-11 | Familia monoparental con renta justo en el límite | 1 % si se cumplen los requisitos del art. 11 ter |
| CAN-12 | Familia monoparental con renta superior al límite | No aplicar 1 % |
| CAN-13 | VPO de promoción pública, primera vivienda habitual y certificado | 0 % |
| CAN-14 | VPO que no es primera vivienda habitual | No aplicar 0 % |
| CAN-15 | Adquirente de 40 años con primera vivienda y renta en límite | Bonificación 20 % sobre cuota del 5 % si cumple el resto |
| CAN-16 | Adquirente de 41 años sin condición de víctima | No aplicar bonificación por edad |
| CAN-17 | Mujer víctima de violencia de género con orden de protección vigente o sentencia firme | Bonificación 20 % si cumple primera vivienda y resto |
| CAN-18 | Titularidad previa de otra vivienda | No aplicar bonificación del art. 35 salvo que la condición legal se cumpla, lo que requiere revisar el supuesto |
| CAN-19 | Titularidad previa de local comercial, sin otra vivienda | No conceder automáticamente bonificación del art. 35 |
| CAN-20 | Titularidad previa de terreno, sin otra vivienda | No conceder automáticamente bonificación del art. 35 |
| CAN-21 | Usufructo previo de otro inmueble | Revisar impedimento del art. 35 |
| CAN-22 | Familia con miembro legal no adquirente y renta propia | Verificar suma de rentas que exige el art. 32/33 bis |
| CAN-23 | Certificación documental ausente | No presentar el resultado como beneficio acreditado |
| CAN-24 | Devengo anterior y posterior a 01-01-2026 | Aplicar versión normativa correspondiente |

## 7. Decisión y límites

- No se ha modificado código, base de datos, migraciones, RLS, permisos, secretos ni funciones desplegadas.
- No se han ejecutado pruebas dinámicas ni consultas a producción o staging.
- La tarifa general 6,5 %, el 5 % de vivienda habitual, los tipos reducidos del 1 %, el 0 % de vivienda protegida y los umbrales de renta revisados coinciden sustancialmente con la normativa 2026.
- H-CAN-01 requiere corrección del contrato y de la condición de elegibilidad de la bonificación del artículo 35.
- H-CAN-02 requiere aclarar el alcance de la suma de bases imponibles de los miembros familiares.
- El artículo 38 exige certificación acreditativa: las casillas del simulador son declaraciones del usuario, no comprobación administrativa ni documental.
- El análisis se limita al flujo de ITP de vivienda. No certifica AJD, IGIC, transmisiones especiales, ni la autoliquidación completa del Modelo 600.

---
**Fin del informe.**
