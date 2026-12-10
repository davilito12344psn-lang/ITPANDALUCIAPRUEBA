# Especificación de implementación — IRPF Aragón 2025

Estado: especificación de ampliación y cierre. Premium calcula actualmente 18 de las 19 deducciones aragonesas; Básica calcula 9. La única deducción aragonesa aún no implementada es el arrendamiento de vivienda social del arrendador, que depende de rendimientos de capital inmobiliario y cuota atribuible, datos fuera del alcance salarial actual. Esta especificación conserva el diseño de datos y pruebas para la ampliación completa.

## 1. Reglas generales del motor

1. Identificar residencia fiscal autonómica del ejercicio 2025 y modalidad individual/conjunta antes de habilitar deducciones.
2. Mantener separado el régimen general y la fiscalidad diferenciada. No permitir que el usuario seleccione este último libremente: validar asentamiento, rango VIII/IX/X, ISDT <100 y permanencia cuando proceda.
3. Calcular primero bases imponibles y liquidables, mínimos y cuota íntegra autonómica. Las deducciones aragonesas minoran exclusivamente la cuota íntegra autonómica y nunca pueden producir cuota líquida autonómica negativa.
4. Cada deducción debe devolver importe calculado, importe aplicado limitado por cuota disponible, motivo de rechazo, datos justificativos requeridos y versión normativa.
5. Conservar importes brutos, ayudas públicas, prorrateos y participación de otros contribuyentes por separado; no aceptar un importe neto introducido por el usuario como sustituto de estos datos.
6. Evitar doble aplicación de la misma inversión o gasto entre deducciones incompatibles. Mantener identificador único de inversión/gasto para resolver incompatibilidades.
7. No presentar una estimación parcial como declaración Modelo 100 completa.

## 2. Datos comunes obligatorios

- taxYear: 2025.
- territory: Aragón.
- filingMode: individual / conjunta.
- differentiatedTaxRegime: sí/no, con verificación de elegibilidad.
- generalTaxableBase, savingsTaxableBase, generalLiquidableBase, savingsLiquidableBase.
- taxpayerMinimum, descendantMinimum, regionalTaxQuota.
- municipalityCode, settlementCode, settlementRange, ISDT, residenceStartDate, residenceEndDate, y confirmación de permanencia futura cuando la norma lo exija.
- Datos familiares: descendientes por persona, fecha nacimiento, discapacidad/grado, convivencia al devengo, derecho a mínimo, orden de hijo para el contribuyente, adopción nacional/internacional y fechas de resolución.
- Datos de pagos: importe satisfecho, titular del gasto, fecha, medio de pago, factura/justificante, subvenciones/ayudas, y proporción satisfecha por otros contribuyentes.
- Estado de incompatibilidades por gasto/inversión.

## 3. Captura específica por deducción

| Nº | Deducción | Datos que el formulario debe capturar antes de calcular |
|---:|---|---|
| 1 | Tercer hijo o sucesivos | ID del descendiente, orden de hijo del contribuyente, fecha nacimiento/adopción, convivencia a 31-12, otros contribuyentes con derecho, bases imponibles y mínimos, régimen general/diferenciado. |
| 2 | Hijo nacido/adoptado con discapacidad ≥33 % | ID, fecha, resolución y grado a 31-12, convivencia y otros titulares con derecho, régimen diferenciado. |
| 3 | Adopción internacional | ID, país/condición internacional, resolución judicial constitutiva y fecha, convivencia con padres adoptivos, prorrateo, régimen diferenciado. |
| 4 | Cuidado de dependientes | Persona dependiente, parentesco, edad/discapacidad, rentas no exentas, convivencia durante al menos medio año, parientes de grado más cercano y derecho de cada uno, bases imponibles y mínimos, régimen diferenciado. |
| 5 | Donaciones ecológicas/I+D | Beneficiario y registro, finalidad elegible, importe dinerario, carácter puro/simple, fecha, reparto entre cónyuges y cuota íntegra autonómica disponible (tope 10 %). |
| 6 | Vivienda habitual por terrorismo | condición legal de víctima/beneficiario subsidiario, modalidad de protección pública, vivienda nueva en Aragón, primera vivienda habitual, pagos y gastos admisibles, financiación, titularidad, situación patrimonial, base anual máxima 9.040 €. |
| 7 | Acciones segmento expansión MAB | entidad/NIF, domicilio social/fiscal y actividad, ampliación de capital, importe, porcentaje de participación, fecha de adquisición y permanencia mínima de dos años; incompatibilidades. |
| 8 | Entidades nuevas/reciente creación | entidad/NIF, tipo societario, requisitos art. 68.1 LIRPF, domicilio social/fiscal Aragón, inversión total, base estatal ya aplicada y exceso, funciones directivas/laborales, importe máximo autonómico 4.000 €, incompatibilidades. |
| 9 | Vivienda habitual núcleo rural | edad a devengo, primera vivienda, municipio/entidad elegible, pagos por adquisición/rehabilitación, fechas, base estatal transitoria y situación patrimonial, bases imponibles menos mínimos, régimen general/diferenciado y residencia plurianual. |
| 10 | Libros/material escolar | descendiente con mínimo, etapa Primaria/ESO, gasto por concepto, factura, medios de pago admitidos, becas/ayudas por descendiente, familia numerosa/categoría, modalidad de declaración y base imponible para límite individual por descendiente. |
| 11 | Alquiler por dación en pago | adjudicación por totalidad de deuda hipotecaria, contrato de arrendamiento con opción de compra de la misma vivienda, vivienda habitual, pagos, fianza depositada, bases imponibles, límite base 4.800 €, modalidad y reparto. |
| 12 | Arrendamiento de vivienda social (arrendador) | cesión de vivienda al Gobierno/entidad gestora del Plan, cada inmueble, ingresos/gastos, rendimiento neto, reducciones art. 23.2/23.3 LIRPF, cuota autonómica atribuible; no calcular como porcentaje de rentas brutas. |
| 13 | Mayores de 70 años | edad, rendimientos de trabajo/actividad económica o rentas generales no exclusivamente de capital, bases imponibles, modalidad. |
| 14 | Primer/segundo hijo en municipio <10.000 | orden, fecha de nacimiento/adopción, municipio oficial de menos de 10.000 habitantes, residencia en año actual y anterior, bases imponibles, convivencia y prorrateo. |
| 15 | Guardería menor de 3 años | hijo con mínimo, edad/fecha cumple 3, centro autorizado, meses/importe custodia, pagos bancarios, base general/ahorro, ahorro ≤4.000 €, progenitores convivientes y reparto, ayudas, régimen diferenciado. |
| 16 | Economía social | entidad/NIF, clasificación Ley 5/2011, domicilio social/fiscal Aragón, participación familiar ≤40 %, requisitos de plantilla/empleo y mantenimiento de cinco años, aportación y escritura pública, incompatibilidades. |
| 17 | Clases de apoyo/refuerzo | descendiente con mínimo, edad/etapa educativa y materia, proveedor/centro o IAE, gasto, ayudas, factura, medio de pago, familia numerosa, modalidad y bases imponibles. |
| 18 | Formación para autonomía/vida independiente | descendiente menor, discapacidad ≥65 %, actividad y proveedor elegible, gasto, ayudas, factura, medio de pago, familia numerosa, modalidad y límites por descendiente. |
| 19 | Residencia en municipios determinados | asentamiento Rango X, ISDT aplicable, residencia habitual durante ejercicio y cuatro siguientes, bases liquidables general/ahorro, base imponible ahorro ≤4.000 €, contribuyentes elegibles en conjunta. |

## 4. Modelo 100: datos y anexos

- Las casillas de bases imponibles generales y del ahorro [0435] y [0460] son necesarias para los umbrales de numerosas deducciones.
- Los mínimos del contribuyente y por descendientes [0511] y [0513] intervienen en umbrales específicos de las deducciones por nacimiento/adopción y vivienda rural.
- Las bases liquidables general y del ahorro [0500] y [0510] son relevantes para la deducción por residencia en determinados municipios.
- La cuota íntegra autonómica [0546] establece, entre otros, el límite del 10 % para donaciones ecológicas/I+D.
- Inversiones en entidades nuevas y otras deducciones de inversión requieren información adicional en el Anexo B.11.
- El alquiler vinculado a dación en pago utiliza el Anexo B.12.
- Los datos introducidos deben alimentar las casillas/anexos oficiales de captura de datos del Modelo 100, no una caja única con el resultado total.

## 5. Pruebas de aceptación antes de habilitar producción

1. Cada una de las 19 deducciones: caso límite justo por debajo, igual y justo por encima del umbral de renta.
2. Cada deducción: régimen general y, cuando proceda, fiscalidad diferenciada con cuantías/requisitos propios.
3. Prorrateo entre dos contribuyentes, convivencia y reglas de prioridad por parentesco.
4. Compatibilidad e incompatibilidad de deducciones con el mismo gasto/inversión.
5. Subvenciones, becas y ayudas reducen la base elegible según la regla concreta.
6. Pagos en efectivo deben rechazarse cuando el Manual exige medio bancario.
7. Límites de base de deducción separados de límites de cuota y de topes máximos de deducción.
8. Cuota autonómica insuficiente: la deducción aplicada nunca genera saldo negativo ni se traslada a cuota estatal.
9. Reproducción de ejemplos oficiales AEAT y comparación de resultado con Renta WEB.
10. Validación de municipio y asentamiento contra listados oficiales 2025 versionados, no contra texto libre.
11. Rechazo de datos incompletos o contradictorios; ningún valor desconocido se debe interpretar como cero.
12. Pruebas de regresión automáticas para cada corrección normativa.

## 6. Fuentes oficiales

- Manual práctico AEAT Renta 2025, Parte 2, Aragón: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon.html
- Cumplimentación Modelo 100 2025, Aragón: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/
- Manual Modelo 100, estructura de apartados: https://sede.agenciatributaria.gob.es/Sede/Ayuda/25Presentacion/100.html
- Gobierno de Aragón, IRPF y listados oficiales de municipios/asentamientos: https://www.aragon.es/administracion-tributaria-de-aragon/impuestos/irpf-en-aragon

## 7. Decisión técnica

No programar las 19 deducciones en una única función monolítica. Mantener funciones puras independientes por deducción, un validador común de residencia/territorio/año, una capa de reglas de fiscalidad diferenciada, y un agregador que aplique el límite de cuota autonómica. Para cerrar Aragón queda el arrendamiento de vivienda social del arrendador, que requiere integrar rendimientos de capital inmobiliario y calcular la cuota atribuible; no debe añadirse como porcentaje directo de rentas brutas. La Calculadora Básica, por su alcance salarial simplificado, debe rechazar o advertir los supuestos aragoneses que no pueda resolver; no debe aparentar una declaración integral.