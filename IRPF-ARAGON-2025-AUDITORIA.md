# Auditoría autonómica IRPF 2025 — Aragón

Estado: auditoría normativa avanzada. Se han implementado 18 de las 19 deducciones aragonesas en Premium y 9 en Básica. Premium incluye: nacimiento/adopción del tercer hijo o sucesivos (0866), hijo con discapacidad (0867), adopción internacional (0868), cuidado de dependientes (0869), donaciones ecológicas/I+D (0870), vivienda protegida por víctimas del terrorismo (0871), inversión MAB (0872), inversión en entidades nuevas (0873), vivienda en núcleo rural (0874), libros/material escolar (0875), alquiler por dación en pago (0876), mayores de 70 años (0878), inversión en economía social (0879), nacimiento del primer/segundo hijo en municipio pequeño (0880), guardería (0881), residencia en asentamiento de riesgo extremo (1850), clases de apoyo/refuerzo (0885) y formación para autonomía/vida independiente (0888). La única pendiente es el arrendamiento de vivienda social para arrendadores (0877), que requiere datos de rendimientos de capital inmobiliario y atribución de cuota autonómica no disponibles en el alcance salarial actual.

## 1. Fuentes oficiales y marco normativo

- AEAT, Manual práctico de Renta 2025, Parte 2, capítulo «Comunidad Autónoma de Aragón»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon.html
- AEAT, cumplimentación Modelo 100 2025, apartado 10.2 Aragón: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/
- Decreto Legislativo 1/2005, de 26 de septiembre, texto refundido aragonés de tributos cedidos, texto consolidado: https://www.boe.es/buscar/act.php?id=BOA-d-2005-90006&p=20250707&tn=0
- Gobierno de Aragón, IRPF en Aragón: https://www.aragon.es/administracion-tributaria-de-aragon/impuestos/irpf-en-aragon

La normativa aplicable debe fijarse a 31-12-2025, distinguiendo régimen general y régimen de fiscalidad diferenciada. La fiscalidad diferenciada exige residencia en determinados asentamientos rurales (rangos VIII, IX o X, según la deducción y el índice territorial) y, para varias medidas, mantener la residencia durante el ejercicio y los cuatro siguientes. No debe inferirse solo por el municipio o por una etiqueta genérica de «zona rural».

## 2. Parámetros autonómicos verificados

### Escala autonómica 2025

La escala codificada en Básica y Premium coincide con la publicada por la AEAT:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 13.072,50 € | 9,50 % |
| 21.210,00 € | 12,00 % |
| 36.960,00 € | 15,00 % |
| 52.500,00 € | 18,50 % |
| 60.000,00 € | 20,50 % |
| 80.000,00 € | 23,00 % |
| 90.000,00 € | 24,00 % |
| 130.000,00 € | 25,00 % |
| En adelante | 25,50 % |

Fuente AEAT, cuota íntegra autonómica y escala de Aragón: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/8-cumplimentacion-irpf/8_4-cuota-integra/8_4_3-gravamen-base-liquidable-general/8_4_3_2-cuota-integra-autonomica.html

### Mínimo personal y familiar

Aragón no ha ejercido para 2025 competencias normativas para modificar las cuantías del mínimo personal y familiar. Se aplica el mínimo estatal tanto al gravamen estatal como al autonómico. Para el supuesto básico de 18–64 años, sin familiares ni discapacidad, son 5.550 €. La tabla común usa correctamente ese importe para Aragón. El motor añade ya los incrementos estatales por edad en Aragón: 1.150 € cuando la edad es superior a 65 años y 1.400 € adicionales cuando es superior a 75 años. Los mínimos por descendientes, ascendientes y discapacidad siguen fuera del alcance aragonés; por eso el motor los bloquea en este territorio.

Fuente AEAT, Manual Renta 2025, ejemplo de Aragón y mínimos: https://sede.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/IRPF/IRPF-2025/ManualRenta2025Parte1_es_es.pdf

### Prueba de cálculo reproducible

Para una base liquidable general de 23.900 € y un mínimo de 5.550 €, el motor reproduce el ejemplo AEAT:
- Cuota íntegra estatal general: 2.140,50 €.
- Cuota íntegra autonómica de Aragón: 2.094,64 €.

La comprobación confirma la escala y el método de minorar la cuota calculada sobre el mínimo. No sustituye una batería completa de casos.

## 3. Inventario de las 19 deducciones autonómicas

El orden siguiente coincide con los apartados 10.2.1–10.2.19 del Manual AEAT y con las casillas del anexo B.1 del Modelo 100 2025.

1. **Nacimiento o adopción del tercer hijo o sucesivos.** En régimen general: 500 € por cada hijo tercero o sucesivo nacido/adoptado en el ejercicio; 600 € si la suma de bases imponibles general y del ahorro menos mínimo del contribuyente y mínimo por descendientes no supera 21.000 € individual / 35.000 € conjunta. En fiscalidad diferenciada: 600 € o 720 € según el mismo umbral. Solo en el ejercicio del nacimiento/adopción; corresponde al contribuyente con quien conviva el hijo al devengo y se prorratea si convive con más de uno. Compatible con nacimiento de hijo con discapacidad y adopción internacional.


2. **Nacimiento o adopción de hijo con discapacidad igual o superior al 33 %.** 200 € por hijo nacido/adoptado en el ejercicio; 240 € en fiscalidad diferenciada. Discapacidad reconocida a 31 de diciembre; prorrateo si convive con más de un contribuyente. Compatible con la deducción por tercer hijo y adopción internacional; incompatible con la deducción por primer/segundo hijo en municipio pequeño para el mismo hijo.


3. **Adopción internacional.** 600 € por hijo adoptado internacionalmente en el ejercicio; 720 € en fiscalidad diferenciada. El hecho imponible se entiende producido en el año de la resolución judicial constitutiva. Si convive con ambos padres adoptivos, prorrateo por partes iguales. Compatible con las deducciones por nacimiento/adopción tercera y por hijo con discapacidad, así como con la de primer/segundo hijo en municipio pequeño.


4. **Cuidado de personas dependientes.** 150 € en régimen general o 300 € en fiscalidad diferenciada. Se consideran dependientes los ascendientes mayores de 75 años y ascendientes/descendientes con discapacidad ≥65 %, cualquiera que sea su edad; convivencia al menos durante la mitad del ejercicio; rentas anuales del dependiente ≤8.000 €; base imponible general + ahorro menos mínimo del contribuyente y mínimo por descendientes ≤21.000 € individual / 35.000 € conjunta. Prorrateo y preferencia por el pariente de grado más cercano.


5. **Donaciones ecológicas y de I+D científica/técnica.** 20 % de donaciones dinerarias puras y simples a la Comunidad Autónoma/entidades públicas aragonesas o entidades sin fines lucrativos elegibles inscritas en Aragón. Límite: 10 % de la cuota íntegra autonómica. Exige certificación y verificación del destino.


6. **Adquisición de vivienda habitual por víctimas del terrorismo.** 3 % de cantidades satisfechas por adquisición de vivienda nueva situada en Aragón, acogida a protección pública y destinada a primera residencia habitual. Beneficiario: víctima del terrorismo o, subsidiariamente y por orden, cónyuge/pareja de hecho o hijos convivientes. Base máxima anual 9.040 €, incluidos gastos de adquisición y determinados gastos de financiación, y requisito de comprobación patrimonial conforme al régimen estatal transitorio vigente a 31-12-2012.


7. **Inversión en acciones de entidades cotizadas en el segmento de empresas en expansión del MAB.** 20 % de cantidades invertidas en suscripción de acciones por ampliación de capital; máximo de deducción 10.000 €. Participación no superior al 10 %, mantenimiento mínimo dos años y requisitos de domicilio social/fiscal y actividad de la entidad previstos en el art. 110-8. Incompatible, para la misma inversión, con las deducciones por entidades nuevas y economía social.


8. **Inversión en acciones/participaciones de entidades nuevas o de reciente creación.** 20 %, máximo 4.000 €. Solo sobre la parte de inversión que exceda la base máxima de la deducción estatal del art. 68.1 LIRPF; se aplican los requisitos estatales y requisitos autonómicos adicionales, incluido domicilio social y fiscal en Aragón y prohibición de funciones ejecutivas/de dirección o relación laboral. Incompatible con MAB y economía social para la misma inversión.


9. **Adquisición o rehabilitación de vivienda habitual en núcleos rurales o análogos.** 5 % de cantidades satisfechas, con base máxima de 9.040 €. En régimen general exige residencia habitual en Aragón, edad inferior a 36 años, primera vivienda y localización en municipio de menos de 3.000 habitantes o entidad local menor/singular separada de la capitalidad; base imponible general + ahorro menos mínimos personales/descendientes ≤21.000 € individual / 35.000 € conjunta. En fiscalidad diferenciada la deducción asciende al 7,5 % y exige los requisitos adicionales de asentamiento y residencia continuada previstos en la norma.


10. **Libros de texto y material escolar.** 100 % del gasto elegible de libros de Primaria/ESO y material escolar admitido; excluye dispositivos informáticos salvo currículo exclusivamente digital. Límites por descendiente según base imponible general + ahorro: en individual, hasta 50/37,50/25 € por descendiente en los tramos ≤6.500/10.000/12.500 €; familia numerosa, hasta 75 € por descendiente con base ≤30.000 €. Esta implementación se limita a tributación individual y un descendiente con gasto. Se descuentan becas y ayudas. Solo descendientes con derecho al mínimo; exige factura y pago bancario/medio admitido. En fiscalidad diferenciada, los topes por descendiente son: conjunta, 120/60/45 € en los mismos tramos de base y 180 € para familia numerosa; individual, 60/45/30 € y 90 € para familia numerosa.


11. **Arrendamiento de vivienda habitual vinculado a dación en pago.** 10 % de cantidades satisfechas, con base máxima de deducción 4.800 € anuales. Requiere adjudicación de la vivienda habitual al acreedor en pago de toda la deuda pendiente del préstamo/crédito hipotecario y contrato de arrendamiento con opción de compra de esa misma vivienda; base imponible general + ahorro ≤15.000 € individual / 25.000 € conjunta y depósito de fianza conforme a la normativa aragonesa.


12. **Arrendamiento de vivienda social (deducción del arrendador).** 30 % de la parte de cuota íntegra autonómica que corresponda a la base liquidable general derivada de los rendimientos netos del capital inmobiliario de las viviendas puestas a disposición del Gobierno de Aragón o de la entidad gestora del Plan de Vivienda Social, aplicando las reducciones de los arts. 23.2 y 23.3 LIRPF que procedan. No es un porcentaje directo sobre la renta cobrada: exige cálculo atribuible de rendimiento neto reducido y cuota.


13. **Mayores de 70 años.** 75 € por contribuyente de 70 años o más que obtenga rendimientos integrables en base general y no procedan exclusivamente del capital; base imponible general + ahorro ≤23.000 € individual / 35.000 € conjunta.


14. **Inversión en entidades de economía social.** 20 % de aportaciones para adquirir condición de socio; máximo 4.000 €. Entidad de economía social con domicilio social y fiscal en Aragón, empleo a jornada completa y demás requisitos de plantilla/mantenimiento durante cinco años; participación conjunta familiar ≤40 %; aportación mantenida al menos cinco años y formalizada en escritura pública. Incompatible con MAB y entidades nuevas para la misma inversión.


15. **Nacimiento/adopción del primer o segundo hijo en municipios de menos de 10.000 habitantes.** 100 € por primer hijo y 150 € por segundo; 200/300 € si la suma de bases imponibles general y ahorro no supera 23.000 € individual / 35.000 € conjunta. El contribuyente debe residir en el municipio en el año del nacimiento y en el anterior; aplica solo en el ejercicio del nacimiento/adopción; prorrateo si convive con más de un contribuyente.


16. **Gastos de guardería de menores de 3 años.** 15 % de gastos de custodia en centros autorizados; máximo 250 € por hijo inscrito antes de cumplir 3 años y 125 € en el ejercicio en que cumple 3. Descendiente con derecho al mínimo; base liquidable general + ahorro <35.000 € individual / 50.000 € conjunta y base imponible del ahorro ≤4.000 €. Pago por medios admitidos y prorrateo por convivencia. En fiscalidad diferenciada, los topes pasan a 300 € por hijo inscrito antes de cumplir 3 años y 150 € en el ejercicio en que cumple 3 (frente a 250/125 € en régimen general). El porcentaje se mantiene en el 15 %.


17. **Residencia en determinados municipios.** 600 € si el contribuyente mantiene residencia habitual durante el ejercicio y los cuatro siguientes en asentamiento rural de riesgo extremo (rango X) con ISDT inferior a 100; base liquidable general + ahorro <35.000 € individual / 50.000 € conjunta y base imponible del ahorro ≤4.000 €.



18. **Clases de apoyo o refuerzo.** 25 % de pagos por clases extraescolares de materias de Educación Infantil, Educación Básica Obligatoria o Formación Profesional Básica, en centros o por personas físicas dadas de alta en el IAE. Límite máximo por descendiente: en conjunta, 200/100/80 € por tramos de base hasta 12.000/20.000/25.000 €; en individual, 100/80/50 € por tramos hasta 6.500/10.000/12.500 €. Para familia numerosa, máximo 300 € por descendiente, con base ≤30.000 € individual / 40.000 € conjunta. Se descuentan ayudas públicas, solo descendientes con mínimo y pagos por medios admitidos.


19. **Formación para autonomía y vida independiente de menores con discapacidad.** 25 % de cantidades pagadas por actividades de formación de descendientes menores con discapacidad ≥65 %. Límites por descendiente según renta: individual, 100/80/50 € por tramos de base imponible general + ahorro ≤6.500/10.000/12.500 €; familia numerosa, 300 € hasta base imponible 30.000 €. Conjunta: 200/100/80 € hasta 25.000 €; familia numerosa, 300 € hasta 40.000 €. Se minoran ayudas públicas.


## 4. Modelo 100: cumplimentación y trazabilidad

El Manual oficial de cumplimentación del Modelo 100 2025 contiene los apartados 10.2.1 a 10.2.19 para Aragón. La captura de varias deducciones se hace mediante datos estructurados (número de hijos, dependientes, condición de fiscalidad diferenciada, inversión, NIF de entidades, importes y reparto «Común/Del titular»), no mediante un importe libre único.

| Deducción | Casilla Modelo 100 |
|---|---:|
| Tercer hijo o sucesivos | 0866 |
| Hijo con discapacidad | 0867 |
| Adopción internacional | 0868 |
| Cuidado de dependientes | 0869 |
| Donaciones ecológicas e I+D | 0870 |
| Vivienda por víctimas del terrorismo | 0871 |
| Inversión MAB | 0872 |
| Inversión en entidades nuevas | 0873 |
| Vivienda en núcleos rurales | 0874 |
| Libros y material escolar | 0875 |
| Arrendamiento por dación en pago | 0876 |
| Arrendamiento de vivienda social | 0877 |
| Mayores de 70 años | 0878 |
| Inversión en economía social | 0879 |
| Primer/segundo hijo en municipio pequeño | 0880 |
| Guardería | 0881 |
| Residencia en municipios determinados | 1850 |
| Clases de apoyo o refuerzo | 0885 |
| Formación para autonomía y vida independiente | 0888 |
| Total de deducciones autonómicas | 0564 |

La información de inversión en MAB, entidades nuevas y economía social se traslada al Anexo B.11 (casillas 1142, 1136 y 1179, respectivamente); el arrendamiento por dación en pago al Anexo B.12 (casilla 1170). Los límites de renta se contrastan con las casillas [0435], [0460], [0511], [0513], [0500] y [0510], según cada deducción. La casilla 0564 suma las casillas autonómicas de Aragón según la Orden HAC/277/2026, no debe reconstruirse como una suma libre del motor.

Fuentes oficiales de cumplimentación: AEAT, https://sede.agenciatributaria.gob.es/Sede/Ayuda/25Presentacion/100.html (apartado 10.2 Aragón); Orden HAC/277/2026, anexo B.1, casillas de Aragón, https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf.

## 5. Reglas comunes y riesgos

- La normativa aragonesa condiciona determinadas deducciones por gastos al pago mediante tarjeta, transferencia, cheque nominativo o ingreso en cuenta; no se debe admitir efectivo cuando la regla lo excluya.
- Las deducciones de gasto escolar, clases de apoyo y formación por discapacidad exigen identificar descendientes, derecho al mínimo, reparto entre contribuyentes, ayudas públicas recibidas y justificantes.
- La fiscalidad diferenciada no es una opción libre: requiere asentamiento específico de rango VIII, IX o X, ISDT inferior a 100 y residencia habitual en el ejercicio y los cuatro siguientes (con particularidades expresas por deducción). Sus importes y requisitos no son un incremento uniforme: cada deducción establece cuantías, porcentajes y límites propios. Debe validarse contra los listados oficiales de asentamientos por rangos.
- Las deducciones implementadas requieren confirmaciones del contribuyente y no verifican por sí mismas documentación, padrón, entidades, informes médicos ni mantenimiento futuro. La única deducción autonómica sin fórmula es la 0877 (arrendamiento de vivienda social), que requiere rendimientos de capital inmobiliario y atribución de cuota autonómica. El resto de límites pendientes corresponden a supuestos fuera del alcance salarial actual: tributación conjunta, fiscalidad diferenciada, prorrateos y otras rentas.
- No se puede limitar la cuota autonómica mediante una simple suma sin comprobar los límites y el orden aplicable. La AEAT indica que las deducciones autonómicas minoran la cuota íntegra autonómica y no pueden generar cuota líquida autonómica negativa.
- Las diecinueve deducciones se han asociado a sus casillas de resultado del Modelo 100 y a los anexos auxiliares que correspondan. Dieciocho tienen fórmula activa en Premium (nueve también en Básica); se han trazado los anexos B.11 y B.12 para las deducciones implementadas. La única restante en Premium es la 0877 (arrendamiento de vivienda social), pendiente de captura de rendimientos inmobiliarios y cálculo de cuota atribuible.

## 6. Estado de implementación

- Escala de Aragón: incorporada en Básica y Premium y contrastada con la escala oficial AEAT 2025.
- Mínimo general: 5.550 € en ambos motores para el supuesto básico; coincide con el mínimo estatal aplicable en Aragón.
- Ejemplo AEAT de 23.900 € de base liquidable general y mínimo 5.550 € reproducido: cuota estatal 2.140,50 € y cuota autonómica 2.094,64 €.
- Deducciones autonómicas: 18 de 19 implementadas en Premium (0866, 0867, 0868, 0869, 0870, 0871, 0872, 0873, 0874, 0875, 0876, 0878, 0879, 0880, 0881, 0885, 0888 y 1850); 9 de 19 en Básica, que no incluye cuidado de dependientes (0869), nacimiento en municipio pequeño (0880), tercer hijo o sucesivos (0866), hijo con discapacidad (0867) ni adopción internacional (0868). La única pendiente en Premium es la deducción por arrendamiento de vivienda social (0877); las 18 restantes están limitadas a las condiciones descritas y no equivalen a un Modelo 100 integral.
- Pendiente para completar el Modelo 100 aragonés: implementar la deducción 0877 con rendimientos de capital inmobiliario; ampliar fiscalidad diferenciada, tributación conjunta y prorrateos; completar las confirmaciones/campos auxiliares que Renta WEB exige para nacimientos y otras deducciones; y validar todos los casos en Renta WEB. Las dieciocho fórmulas activas siguen siendo un módulo limitado, no una autoliquidación completa.
- La Calculadora Básica sigue siendo una estimación salarial simplificada; aplica nueve deducciones aragonesas: vivienda protegida por víctimas del terrorismo (0871), donaciones ecológicas/I+D (0870), inversión MAB (0872), inversión en entidades nuevas (0873), vivienda en núcleo rural (0874), alquiler por dación en pago (0876), mayores de 70 años (0878), inversión en economía social (0879) y residencia en asentamiento rural de riesgo extremo (1850); no calcula las otras diez, incluida la deducción por cuidado de personas dependientes (0869), que solo está disponible en Premium.
- La Edge Function Premium no se ha desplegado en producción; esta auditoría y sus cambios siguen en la rama aislada.


### Implementación verificada: donaciones ecológicas e I+D

La deducción se ha incorporado a Básica y Premium para Aragón 2025: 20% de las donaciones dinerarias puras y simples a la Comunidad Autónoma/entidades públicas dependientes con fines de defensa medioambiental o I+D, o a entidades sin fines lucrativos de los arts. 2 y 3 de la Ley 49/2002 con fin exclusivo o principal medioambiental/I+D inscritas en los registros de Aragón. La cuantía queda limitada al 10% de la cuota íntegra autonómica (antes de deducciones), con cálculo en céntimos y bloqueo si se introduce para otro territorio o no se confirma la elegibilidad. Se refleja en la casilla 0870 del Modelo 100.

Fuentes: AEAT, Modelo 100 2025, apartado 10.2.5: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/10_2_5-donaciones-finalidad-ecologica.html ; Orden HAC/277/2026, anexo de casillas del Modelo 100 2025: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf

### Implementación verificada: inversión MAB

Se ha incorporado a Básica y Premium la deducción por suscripción de acciones como consecuencia de ampliaciones de capital en el segmento de empresas en expansión del MAB: 20% de la inversión, máximo 10.000 € por contribuyente. La captura admite hasta dos entidades, NIF y cuantía por cada una; si existen más de dos, el supuesto queda fuera de alcance. y exige confirmación de participación no superior al 10%, mantenimiento de las acciones durante al menos dos años, domicilio social y fiscal en Aragón, actividad real y ausencia de actividad principal de gestión patrimonial. Se bloquea la aplicación si la misma inversión se usa en deducciones incompatibles. La casilla de resultado es 0872 y el Anexo B.11 recoge NIF/importe en 1137–1140, total de inversión en 1141 y deducción en 1142.

Fuente oficial: AEAT, Manual práctico de Renta 2025, «Por inversión en acciones de entidades que cotizan en el segmento de empresas en expansión del Mercado Alternativo Bursátil»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/inversion-acciones-entidades-cotizan-mercado-bursatil.html

### Implementación verificada: mayores de 70 años

Se incorpora la deducción de 75 € para contribuyentes de 70 años o más que obtengan rendimientos integrables en la base imponible general que no procedan exclusivamente del capital y cuya suma de bases imponibles general y del ahorro no supere 23.000 € en tributación individual. En el motor limitado a rendimientos del trabajo, el salario positivo satisface el requisito de renta general; se usa la base general calculada antes de reducciones y no se admiten otras rentas. También se han añadido los incrementos estatales del mínimo personal por edad en Aragón: 1.150 € cuando la edad es superior a 65 años y 1.400 € adicionales cuando es superior a 75 años; Aragón aplica el mínimo estatal. Se refleja en la casilla 0878. La edad superior a 64 años solo se admite para residentes en Aragón; los demás territorios siguen bloqueados para evitar mínimos autonómicos por edad no auditados.

Fuente oficial: AEAT, Manual práctico de Renta 2025, «Para mayores de 70 años» y «Mínimo del contribuyente»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/mayores-70-anos.html ; https://sede.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/IRPF/IRPF-2025/ManualRenta2025Parte1_es_es.pdf

### Corrección normativa: edad mínima en la deducción por mayores de 70 años

La revisión del Manual AEAT 2025 y del apartado de cumplimentación 10.2.13 confirma que el requisito es tener **70 o más años**, no más de 70. Se ha corregido la condición en Básica y Premium de `age > 70` a `age >= 70`, y se han ajustado las pruebas de regresión para verificar los límites de 69 y 70 años. El límite de base imponible general + ahorro de 23.000 € en individual se mantiene.

Fuentes:
- AEAT, «Para mayores de 70 años»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/mayores-70-anos.html
- AEAT, cumplimentación Modelo 100, apartado 10.2.13: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/10_2_13-mayores-70-anos.html

### Cuarta deducción implementada: alquiler vinculado a dación en pago

Se ha incorporado en Básica y Premium la deducción del 10% de las cantidades satisfechas por el alquiler de la vivienda habitual cuando el inmueble fue adjudicado al acreedor en pago de la totalidad de la deuda hipotecaria y existe contrato de arrendamiento con opción de compra de esa misma vivienda. La base máxima anual es 4.800 €; se exige depósito de la fianza, NIF del arrendador y base imponible general + ahorro no superior a 15.000 € en tributación individual. El motor pide una confirmación expresa de todos los requisitos, devuelve la deducción en la casilla 0876 y los datos auxiliares del arrendador/importe en el Anexo B.11 (1155, 1159 y 1170). En este motor salarial sin otras rentas, el control de 15.000 € se aproxima mediante la base imponible general calculada; no se admiten rentas del ahorro.

Fuentes:
- AEAT, «Arrendamiento de vivienda habitual vinculado a determinadas operaciones de dación en pago»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/arrendamiento-vivienda-habitual-dacion-pago.html
- AEAT, cumplimentación Modelo 100, apartado 10.2.11: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/10_2_11-arrendamiento-vivienda-habitual-dacion-pago.html

### Precisión del umbral de edad

La deducción de 75 € para mayores de 70 años se aplica desde los 70 años inclusive. La condición está corregida en los dos motores y la suite de regresión comprueba expresamente los casos de 69 y 70 años.

### Implementación verificada: arrendamiento por dación en pago

Se incorpora la deducción del 10% de las cantidades satisfechas durante 2025 por el alquiler de la vivienda habitual adjudicada al acreedor en pago de la totalidad de la deuda hipotecaria, siempre que exista contrato de arrendamiento con opción de compra de esa misma vivienda y se haya depositado la fianza ante el órgano competente de Aragón en plazo. La base máxima anual es 4.800 € (deducción máxima 480 €); la suma de las bases imponibles general y del ahorro no puede superar 15.000 € en declaración individual. El motor admite un único contrato/arrendador, pide su NIF y confirmación de los requisitos, y lo traslada a la casilla 0876 y al Anexo B.12 (1155 identificación fiscal, 1156 indicador de identificación extranjera, 1159 importes satisfechos, 1170 deducción).

Fuente oficial: AEAT, Manual práctico de Renta 2025, «Por arrendamiento de vivienda habitual vinculado a determinadas operaciones de dación en pago»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/arrendamiento-vivienda-habitual-vinculado-operaciones-pago.html

### Precisión del Anexo B.12: arrendador no residente

La cumplimentación oficial prevé tanto el NIF/NIE del arrendador (casilla 1155) como una marca específica (casilla 1156) cuando se consigna un identificador fiscal de otro país. La captura se ha ampliado en Básica y Premium para distinguir este supuesto, permitir identificadores extranjeros de hasta 30 caracteres y trasladar la marca 1156 al resultado Premium. Se mantiene la validación de nueve caracteres para un NIF español. El importe pagado se refleja en 1159 y la deducción en 1170.

Fuente: AEAT, modelo 100, información adicional del arrendamiento por dación en pago (Anexo B.12): https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/10_2_11-arrendamiento-vivienda-habitual-vinculado.html

### Pruebas automatizadas

El flujo CI `.github/workflows/irpf-modelo100-tests.yml` ejecuta la suite con Node 22 en cada actualización de esta rama. Última ejecución comprobada: **72 pruebas superadas, 0 fallos**. Incluye regresiones de las dieciocho deducciones Premium (nueve en Básica), mínimos de ascendientes, los datos auxiliares de los anexos B.11/B.12 y la identificación fiscal extranjera del arrendador.

### Implementación verificada: vivienda habitual en núcleos rurales

Se incorpora el régimen general de la deducción del 5% de las cantidades satisfechas en 2025 por adquisición o rehabilitación de la primera vivienda habitual, con base máxima de 9.040 € (deducción máxima 452 €). Requiere residencia habitual en Aragón, edad inferior a 36 años, no haber sido propietario de ninguna otra vivienda, adquisición/rehabilitación desde 1-1-2012 y ubicación en municipio aragonés de menos de 3.000 habitantes o entidad local menor/singular separada de la capitalidad. También se exige cumplir el requisito patrimonial de la normativa estatal vigente a 31-12-2012 y que la suma de bases imponibles general y del ahorro menos el mínimo del contribuyente y el de descendientes no supere 21.000 € en individual. Como el motor bloquea descendientes en Aragón, el umbral se calcula como base general menos mínimo personal (5.550 €); no se admite fiscalidad diferenciada (7,5%), ni tributación conjunta. Casilla 0874.

Fuente oficial: AEAT, Manual práctico de Renta 2025, «Por adquisición o rehabilitación de vivienda habitual en núcleos rurales o análogos»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adquisicion-rehabilitacion-vivienda-habitual-nucleos-analogos.html

### Quinta deducción implementada: adquisición o rehabilitación de vivienda en núcleo rural

Se incorpora en Básica y Premium la deducción del 5% de las cantidades satisfechas en 2025 por la adquisición o rehabilitación de la primera vivienda habitual situada en un municipio aragonés de menos de 3.000 habitantes, o en entidad local menor/singular separada de la capitalidad. Requiere residencia habitual en Aragón, edad inferior a 36 años, adquisición/rehabilitación desde 1-1-2012, no haber sido propietario de ninguna otra vivienda, vivienda habitual y cumplimiento del requisito patrimonial estatal. La base máxima anual es 9.040 € (deducción máxima 452 €). El límite de renta para declaración individual es base imponible general + ahorro menos mínimo personal y descendientes ≤21.000 €. El motor limitado a nómina individual sin descendientes/ahorro utiliza base general menos mínimo personal de 5.550 €. La fiscalidad diferenciada (7,5%) y los asentamientos de riesgo se excluyen y no se simulan. Se devuelve en la casilla 0874.

Fuente: AEAT, Manual práctico de Renta 2025, apartado «Por adquisición o rehabilitación de vivienda habitual en núcleos rurales o análogos»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adquisicion-rehabilitacion-vivienda-habitual-nucleos-analogos.html

### Suite automatizada

La suite CI de la rama contiene 85 pruebas; la última ejecución CI finalizó con 85 correctas y 0 fallos en Node 22.... Incluye las dieciocho deducciones aragonesas implementadas en Premium, los topes de vivienda rural, economía social, vivienda protegida y entidades nuevas, la permanencia en asentamientos Rango X, el cuidado de dependientes, el nacimiento en municipio pequeño y los datos de los anexos B.11/B.12.

### Sexta deducción implementada: inversión en entidades de economía social

Se incorpora en Básica y Premium la deducción del 20% de las aportaciones realizadas en 2025 para adquirir la condición de socio en entidades de economía social, con máximo de 4.000 € por contribuyente. Se captura hasta dos entidades. Requiere que la participación del contribuyente junto con cónyuge y familiares hasta tercer grado no supere el 40% del capital o derechos de voto; que la entidad figure en el catálogo de economía social, tenga domicilio social y fiscal en Aragón y al menos una persona empleada con contrato laboral a jornada completa y alta en Régimen General; que mantenga esos requisitos cinco años; que la operación conste en escritura pública y que la aportación permanezca en el patrimonio del contribuyente durante cinco años. Es incompatible con MAB y con inversión en entidades nuevas para las mismas cantidades. Se devuelve en la casilla 0879 y los datos auxiliares se trasladan al Anexo B.11, casillas 1174–1179. El motor pide una confirmación expresa de los requisitos y no verifica de forma independiente el catálogo, la plantilla ni el mantenimiento futuro.

Fuentes:
- AEAT, «Por inversión en entidades de la economía social»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/inversion-entidades-economia-social.html
- AEAT, Modelo 100 2025, casilla 0879 y Anexo B.11: https://www.boe.es/eli/es/o/2025/03/13/hac242/dof/spa/pdf

### Séptima deducción implementada: adquisición de vivienda habitual por víctimas del terrorismo

Se incorpora en Básica y Premium la deducción del 3% de las cantidades satisfechas en 2025 por la adquisición de vivienda nueva situada en Aragón, acogida a alguna modalidad de protección pública y que constituya la primera residencia habitual. El derecho corresponde a la víctima del terrorismo o, subsidiariamente y por este orden, a su cónyuge/pareja de hecho o hijos que convivieran con ella. La base máxima anual es 9.040 € (deducción máxima 271,20 €). Se exige el requisito de comprobación de la situación patrimonial conforme a la normativa estatal vigente a 31-12-2012. Si ambos cónyuges tienen derecho, cada uno consigna el 50% de las cantidades satisfechas. Se devuelve en la casilla 0871. El motor pide confirmación de los requisitos y no verifica de forma independiente la condición de víctima, la protección pública ni el historial patrimonial.

Fuente: AEAT, Manual práctico de Renta 2025, «Por adquisición de vivienda habitual por víctimas del terrorismo»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adquisicion-vivienda-habitual-victimas-terrorismo.html

### Octava deducción implementada: residencia en asentamientos de riesgo extremo

Se incorpora en Básica y Premium la deducción fija de 600 € para el contribuyente individual que mantenga su residencia habitual en 2025 y durante los cuatro ejercicios siguientes en un asentamiento rural de riesgo extremo de despoblación (Rango X del sistema de asentamientos de Aragón). Requiere que la suma de las bases liquidables general y del ahorro sea inferior a 35.000 € en individual y que la base imponible del ahorro no supere 4.000 €. Como el motor limitado solo admite rendimientos del trabajo como única renta, no hay base del ahorro y se contrasta el límite de 35.000 € con la base liquidable general calculada. No admite tributación conjunta ni valida automáticamente el asentamiento: el usuario debe confirmar que figura en el listado oficial Rango X y que mantendrá la residencia cinco años. Se devuelve en la casilla 1850.

Fuente: AEAT, Manual práctico de Renta 2025, «Por residencia en determinados municipios»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/residencia-determinados-municipios.html

### Octava deducción implementada: residencia en asentamiento rural de riesgo extremo

Se incorpora la deducción fija de 600 € para contribuyentes que mantengan su residencia habitual durante 2025 y los cuatro ejercicios siguientes en un asentamiento rural de riesgo extremo de despoblación (Rango X del listado oficial de Aragón; índice sintético de desarrollo territorial inferior a 100). En declaración individual, la suma de las bases liquidables general y del ahorro debe ser inferior a 35.000 € y la base imponible del ahorro no puede superar 4.000 €. El motor admite solo rendimientos del trabajo, sin base del ahorro, por lo que la segunda condición queda satisfecha dentro del alcance limitado; no admite tributación conjunta. El usuario confirma el municipio y el mantenimiento de residencia; el motor no contrasta por sí mismo el listado oficial ni los cinco años de permanencia. Se refleja en la casilla 1850 del Modelo 100.

Fuente oficial: AEAT, Manual práctico de Renta 2025, deducción aragonesa por residencia en determinados municipios/asentamientos rurales de riesgo extremo: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/residencia-determinados-municipios.html

### Novena deducción implementada: inversión en entidades nuevas o de reciente creación

Se incorpora en Básica y Premium la deducción autonómica del 20% de la parte de inversión que excede la base máxima estatal de 100.000 € de la deducción del art. 68.1 LIRPF, con máximo autonómico de 4.000 €. El contribuyente introduce por entidad únicamente el importe excedente que cumple los requisitos autonómicos, hasta dos entidades, con sus NIF; el importe debe excluir las reinversiones no elegibles conforme al art. 38.2 LIRPF. Se exige además el cumplimiento de los requisitos estatales del art. 68.1 (tipo societario, actividad económica, fondos propios, momento de suscripción, participación y mantenimiento) y que la entidad tenga domicilio social y fiscal en Aragón; el inversor no puede ejercer funciones ejecutivas ni de dirección ni mantener relación laboral con la entidad. La deducción autonómica es incompatible con MAB y economía social para las mismas inversiones. Se traslada a la casilla 0873 y al Anexo B.11 (NIF/importe 1131–1134, total 1135 y deducción 1136). La deducción estatal del 50% sobre los primeros 100.000 € no se calcula en esta herramienta; el resultado sigue siendo parcial.

Fuentes:
- AEAT, ejemplo oficial de aplicación de la deducción estatal y autonómica en Aragón: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c16-deducciones-generales-cuota/deduccion-inversion-empresas-nueva-reciente-creacion/ejemplo-aplicacion-deduccion-inversion.html
- AEAT, cumplimentación Modelo 100 2025, apartado 10.2.8: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/10_2_8-inversion-adquisicion-acciones-participaciones-sociales.html

### Suite automatizada

La suite CI de la rama contiene 42 pruebas y la última ejecución ha finalizado con 42 correctas y 0 fallos en Node 22.

### Décima deducción implementada en Premium: cuidado de personas dependientes

Premium admite una o varias personas dependientes cualificadas para la deducción única de 150 € (casilla 0869): ascendientes mayores de 75 años y ascendientes/descendientes con discapacidad ≥65%, convivientes al menos medio año, rentas anuales no exentas ≤8.000 €, parentesco de grado más cercano y un único contribuyente con derecho. El límite es base imponible general + ahorro menos mínimo del contribuyente y mínimo por descendientes ≤21.000 € individual. El motor calcula e informa el número de ascendientes/descendientes que cumplen la definición y el número de contribuyentes con derecho en `modelo100AuxiliaryData`; deben incluirse en los datos de mínimos familiares para que la cuota refleje sus mínimos. La Calculadora Básica no aplica esta deducción porque no admite datos familiares.

La cumplimentación de Renta WEB exige consignar el número de personas dependientes en «Del titular» y el número de contribuyentes con derecho. El motor calcula el número de ascendientes/descendientes que cumplen la definición y, dado que la pantalla bloquea el prorrateo, informa un único contribuyente con derecho. Estos datos se muestran ahora en `modelo100AuxiliaryData`, sin inventar casillas numéricas independientes.

### Undécima deducción implementada en Premium: nacimiento/adopción del primer o segundo hijo en municipio pequeño

Premium calcula 100 € por el primer hijo nacido/adoptado en 2025 y 150 € por el segundo cuando el contribuyente tiene residencia habitual en un municipio aragonés de menos de 10.000 habitantes en 2024 y 2025. Las cuantías se duplican a 200/300 € si la base imponible general + ahorro, minorada por el mínimo del contribuyente y el mínimo por descendientes, no supera 23.000 € en individual. El motor solo admite declaración individual y exige que el hijo tenga derecho al mínimo por descendientes y que el contribuyente sea el único con derecho a la deducción; no admite reparto entre progenitores. Se incluyen todos los descendientes con derecho al mínimo para calcular correctamente la cuota estatal y autonómica; Aragón aplica el mínimo estatal. Se devuelve en la casilla 0880. Básica no implementa esta deducción porque no admite datos familiares.

Fuente: AEAT, Manual práctico de Renta 2025, «Por nacimiento o adopción del primer y/o segundo hijo en poblaciones de menos de 10.000 habitantes»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/nacimiento-adopcion-primer-segundo-hijo-poblaciones.html

### Duodécima deducción implementada en Premium: nacimiento/adopción del tercer hijo o sucesivos

Premium calcula 500 € por cada hijo tercero o sucesivo nacido/adoptado en 2025; la cuantía asciende a 600 € por hijo cuando la base imponible general + ahorro, minorada por el mínimo del contribuyente y el mínimo por descendientes, no supera 21.000 € en individual. El hijo debe convivir con el contribuyente y tener derecho al mínimo por descendientes. El motor requiere confirmar que el hijo es el tercero o sucesivo, que el contribuyente es el único con derecho a la deducción y que no aplica fiscalidad diferenciada. Se incluyen todos los descendientes con derecho al mínimo para calcular la cuota. Se devuelve en la casilla 0866. La deducción es compatible legalmente con las deducciones por hijo con discapacidad y adopción internacional, aunque esas otras deducciones no están todas implementadas en el alcance actual.

Fuente: AEAT, Manual práctico de Renta 2025, «Por nacimiento o adopción del tercer hijo o sucesivos»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/nacimiento-adopcion-tercer-hijo-sucesivos.html

### Decimotercera deducción implementada en Premium: hijo nacido/adoptado con discapacidad

Premium calcula 200 € por cada hijo nacido o adoptado en 2025 con discapacidad reconocida igual o superior al 33% a 31 de diciembre, siempre que conviva con el contribuyente y tenga derecho al mínimo por descendientes. Se exige confirmación de que el contribuyente es el único con derecho a la deducción; si también se aplica la deducción 0880 por primer/segundo hijo en municipio pequeño, los hijos declarados deben ser distintos, ya que ambas deducciones son incompatibles para el mismo hijo. Es compatible con la deducción por tercer hijo/sucesivos y con adopción internacional. Se devuelve en la casilla 0867. La Calculadora Básica no implementa deducciones familiares.

Fuente: AEAT, Manual práctico de Renta 2025, «Por nacimiento o adopción de hijo con discapacidad»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/nacimiento-adopcion-hijo-discapacidad.html

### Decimocuarta deducción implementada en Premium: adopción internacional

Premium calcula 600 € por cada hijo adoptado internacionalmente cuando la resolución judicial constitutiva de la adopción se produce en 2025. El hijo debe convivir con el contribuyente y tener derecho al mínimo por descendientes. Se exige que el contribuyente sea el único con derecho a la deducción; si ambos adoptantes tienen derecho, esta versión no admite el reparto del 50%. La deducción es compatible con las deducciones por tercer hijo/sucesivos y por hijo con discapacidad. Se devuelve en la casilla 0868. La Calculadora Básica no implementa deducciones familiares.

Fuente: AEAT, Manual práctico de Renta 2025, «Por adopción internacional»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adopcion-internacional.html

### Corrección normativa: libros de texto y material escolar (casilla 0875)

La auditoría del apartado oficial AEAT 2025 detectó que el límite individual por descendiente estaba mal parametrizado: se habían introducido umbrales de 12.500/20.000/25.000 € y 30.000 € para familia numerosa, cuando los tramos individuales correctos son 6.500/10.000/26.000 € y, para familia numerosa, 26.000 €. Además, la magnitud de comparación es la suma de las bases imponibles general y del ahorro, casillas [0435]+[0460], no el rendimiento neto previo. Como este simulador solo admite nómina como única renta, se usa la base imponible general calculada. Se corrigieron los límites de Premium, la explicación visible y las pruebas; el alcance de esta pantalla sigue limitado a un descendiente con gasto. La deducción sigue topada por el gasto efectivamente satisfecho, minorado por becas y ayudas públicas.

Fuente: AEAT, Manual práctico de Renta 2025, «Por adquisición de libros de texto y material escolar» (Aragón): https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adquisicion-libros-texto-material-escolar.html

## 7. Fuentes de contraste directo consultadas

- AEAT, índice de las 19 deducciones autonómicas de Aragón: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon.html
- AEAT, nacimiento/adopción tercer hijo o sucesivos: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/nacimiento-adopcion-tercer-hijo-sucesivos.html
- AEAT, nacimiento/adopción de hijo con discapacidad: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/nacimiento-adopcion-atencion-grado-discapacidad-alguno.html
- AEAT, adopción internacional: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adopcion-internacional-ninos.html
- AEAT, cuidado de personas dependientes: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/cuidado-personas-dependientes.html
- AEAT, vivienda habitual en núcleos rurales: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adquisicion-rehabilitacion-vivienda-habitual-nucleos-analogos.html
- AEAT, libros de texto/material escolar: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adquisicion-libros-texto-material-escolar.html
- AEAT, inversión en entidades nuevas: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/inversion-acciones-participaciones-entidades-nuevas-creacion.html
- AEAT, gastos de guardería: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/gastos-guarderia-hijos-menores-3-anos.html
- AEAT, inversión en economía social: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/inversion-entidades-economia-social.html
- AEAT, clases de apoyo/refuerzo: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/gastos-clases-apoyo-refuerzo.html
- AEAT, residencia en determinados municipios: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/residencia-determinados-municipios.html
- AEAT, cumplimentación Modelo 100 2025, apartado Aragón: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/
- Gobierno de Aragón, listados de municipios, entidades singulares y asentamientos: https://www.aragon.es/administracion-tributaria-de-aragon/impuestos/irpf-en-aragon

La consulta directa de las páginas AEAT confirma cuantías y requisitos de varias deducciones de alta complejidad, en particular: 150/300 € para cuidado de dependientes; 5 %/7,5 % para vivienda en núcleo rural según régimen; 100 % del gasto de libros/material con límites individuales por descendiente; 20 % en inversiones en entidades nuevas limitado a 4.000 € y solo sobre la inversión que excede la base máxima estatal; y guardería al 15 % con límites de 250/125 € o 300/150 € según régimen. La validación de cuantías y fórmulas de las dieciocho deducciones activas se ha contrastado con el Manual AEAT 2025 y dispone de pruebas de regresión; la deducción 0877 sigue sin fórmula por depender de rendimientos de capital inmobiliario y atribución de cuota autonómica.

### Precisiones de reglas contrastadas en las páginas AEAT de 2025

- La deducción por donaciones ecológicas y de I+D es el 20 % de donaciones dinerarias puras y simples, limitada al 10 % de la cuota íntegra autonómica.
- La vivienda de víctima del terrorismo tiene base máxima anual de 9.040 €; no se debe confundir este máximo de base con el porcentaje del 3 %.
- La deducción por vivienda social del arrendador es el 30 % de la cuota autonómica atribuible al rendimiento inmobiliario neto reducido, no el 30 % del alquiler ni del rendimiento bruto.
- La dación en pago exige que la vivienda se adjudique al acreedor por la totalidad de la deuda hipotecaria y un arrendamiento con opción de compra de la misma vivienda.
- La inversión en entidades nuevas se calcula solo sobre la parte que exceda la base máxima de la deducción estatal; tiene límite de deducción de 4.000 € y requiere NIF de la entidad para el Anexo B.11.
- La deducción por clases de apoyo es del 25 % y exige descendientes con derecho al mínimo, minorar ayudas y pagos por medios bancarios admitidos.
- La guardería es el 15 % de gastos de custodia, con topes de 250/125 € en régimen general y 300/150 € en fiscalidad diferenciada, no un porcentaje fijo de incremento aplicable a todas las deducciones.

Fuentes adicionales:
- AEAT, vivienda de víctimas del terrorismo y captura del Modelo 100: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adquisicion-vivienda-habitual-victimas-terrorismo.html
- AEAT, donaciones ecológicas: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/10-cumplimentacion-irpf-deducciones-autonomicas/10_2-aragon/10_2_5-donaciones-finalidad-ecologica.html
- AEAT, vivienda social: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/arrendamiento-vivienda-social.html
- AEAT, dación en pago: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/arrendamiento-vivienda-habitual-vinculado-operaciones-pago.html
- AEAT, clases de apoyo: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/gastos-clases-apoyo-refuerzo.html
- AEAT, formación para autonomía y vida independiente: https://sede.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/IRPF/IRPF-2025-Deducciones-autonomicas/ManualRenta2025Parte2_es_es.pdf#page=86
- AEAT, inversión en entidades de economía social: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/inversion-entidades-economia-social.html
- AEAT, guardería: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/gastos-guarderia-hijos-menores-3-anos.html

### Incidencias de implementación detectadas y corregidas en la revisión actual

1. Dos validaciones Premium de Aragón consultaban el rendimiento neto antes de su declaración, lo que podía provocar un error de ejecución al introducir importes de vivienda rural o alquiler por dación en pago. Las validaciones se han reubicado después de calcular la base y los mínimos necesarios.
2. La deducción por libros/material escolar tenía límites individuales incorrectos: el código comparaba con 26.000 € y usaba la base liquidable. El Manual AEAT 2025 fija para tributación individual los topes de 50 € hasta 6.500 €, 37,50 € hasta 10.000 € y 25 € hasta 12.500 €; para familia numerosa, 75 € hasta 30.000 €. Se corrige el cálculo y el texto de la interfaz. El módulo continúa limitado a un descendiente con gasto.
3. Los umbrales de otras deducciones que usan la base imponible [0435] se mantienen asociados al rendimiento neto del trabajo del supuesto salarial simple; no se confunden con la base liquidable [0500]. La deducción por residencia Rango X usa base liquidable, como exige su norma.

Fuentes: AEAT, libros/material escolar Aragón 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/adquisicion-libros-texto-material-escolar.html ; AEAT, dación en pago: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/arrendamiento-vivienda-habitual-vinculado-operaciones-pago.html

### Decimosexta deducción implementada en Premium: gastos de guardería

Se incorpora la deducción del 15% de los gastos de custodia de un descendiente menor de tres años en un centro autorizado. El límite es 250 € por hijo, reducido a 125 € si cumple tres años durante 2025. Se limita la versión actual a un único descendiente, régimen general, declaración individual, salario como única renta, base imponible general + ahorro inferior a 35.000 €, ahorro no superior a 4.000 € (se considera cero al no admitirse rentas del ahorro), pago por medios bancarios y ausencia de prorrateo entre progenitores. Se valida que la edad del primer descendiente introducido sea 0–2 o 3 si marca que cumplió tres años en 2025. La casilla de resultado es 0881. La fiscalidad diferenciada (topes 300/150 €) y los supuestos de prorrateo entre progenitores quedan pendientes.

Fuente: AEAT, Manual práctico Renta 2025, gastos de guardería Aragón: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/gastos-guarderia-hijos-menores-3-anos.html

### Corrección de seguridad de ejecución — guardería

La validación del umbral de renta de la nueva deducción se ha colocado después de calcular el rendimiento neto, evitando consultar la variable antes de su inicialización. Se añade una prueba de regresión de orden de ejecución.

### Decimoséptima y decimoctava deducciones implementadas en Premium: clases de apoyo y formación para autonomía

Se incorporan dos deducciones del 25% del gasto neto de ayudas públicas:
- **Clases de apoyo/refuerzo (casilla 0885):** materias de Educación Infantil, Educación Básica Obligatoria o FP Básica en horario extraescolar; centro o profesor elegible, con alta en IAE cuando corresponda; descendiente con derecho al mínimo, factura y pago bancario. Límite individual por descendiente: 100/80/50 € según base imponible general + ahorro ≤6.500/10.000/12.500 €; familia numerosa: 300 € si la base no supera 30.000 €.
- **Formación para autonomía y vida independiente (casilla 0888):** descendiente menor de edad con discapacidad ≥65%, derecho al mínimo, gasto de formación elegible, factura y pago bancario. Se aplican los mismos límites individuales por renta y familia numerosa que en clases de apoyo.

Ambas capturas quedan restringidas a un descendiente (el primero introducido), declaración individual, régimen general y sin reparto con cónyuge. El motor pide confirmar los requisitos y no verifica de forma independiente la habilitación del centro/proveedor, el diagnóstico ni el derecho al mínimo. Las ayudas públicas se introducen separadamente y se descuentan del gasto antes de aplicar el 25%.

Fuentes AEAT:
- Clases de apoyo/refuerzo: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/gastos-clases-apoyo-refuerzo.html
- Formación para autonomía/vida independiente: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/gastos-formacion-autonomia-vida-independiente.html


### Revisión normativa: cuidado de personas dependientes

Se corrige el alcance del motor Premium para que la deducción 0869 no se limite indebidamente a un único ascendiente. La norma incluye también ascendientes y descendientes con discapacidad ≥65%, cualquiera que sea su edad. El cálculo sigue siendo una deducción única de 150 € por contribuyente (no 150 € por persona), condicionada a convivencia al menos medio año, rentas anuales no exentas ≤8.000 €, límite de base y derecho no prorrateado. La interfaz ahora describe correctamente los dos supuestos y el motor valida que exista al menos una persona que cumpla la definición. No se ha añadido el régimen de fiscalidad diferenciada ni el reparto entre varios contribuyentes.

Fuente AEAT: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/cuidado-personas-dependientes.html


### Corrección normativa: guardería (casilla 0881)

La deducción por gastos de guardería tiene un límite por cada hijo inscrito (250 € si está inscrito antes de cumplir 3 años; 125 € en el ejercicio en que cumple 3 años) y exige que la suma de las bases liquidables general y del ahorro sea inferior a 35.000 € en tributación individual, además de base imponible del ahorro ≤4.000 €. El motor Premium no admite tributación conjunta ni prorrateo, y su captura solo recoge el gasto de un descendiente: se ha añadido validación estricta `children===1` para impedir aplicar el límite de un hijo cuando se introducen varios, y se ha corregido el umbral para usar `taxable` (base liquidable general) en vez de `net` (base imponible general). La limitación a un único descendiente se muestra también en la interfaz.

Fuente AEAT, Manual Renta 2025, «Por gastos de guardería de hijos menores de 3 años»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/gastos-guarderia-hijos-menores-3-anos.html


### Precisión adicional: residencia en asentamiento de riesgo extremo

La deducción de 600 € (casilla 1850) no se limita a residir en un asentamiento de rango X: también exige que el Índice Sintético de Desarrollo Territorial (ISDT) del asentamiento sea inferior a 100 y mantener residencia habitual en el ejercicio y los cuatro siguientes. Se ha añadido expresamente esta condición a la confirmación de la interfaz. El motor no consulta automáticamente el padrón/listado oficial ni verifica el ISDT; la elegibilidad depende de la declaración expresa del contribuyente y debe acreditarse documentalmente.

Fuente AEAT, Manual Renta 2025, «Por residencia en determinados municipios»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-aragon/residencia-determinados-municipios.html


### Ajuste de confirmación en Calculadora Básica: ISDT

La casilla 1850 exige simultáneamente asentamiento de rango X e Índice Sintético de Desarrollo Territorial inferior a 100. Se ha actualizado la confirmación de la Calculadora Básica para incluir ambos requisitos, igual que en Premium. El motor no consulta automáticamente el padrón/listado de asentamientos ni verifica el índice; la confirmación corresponde al contribuyente.


### Control adicional de incompatibilidad entre inversiones

Las deducciones aragonesas por MAB (0872), entidades nuevas (0873) y economía social (0879) son incompatibles respecto de una misma inversión. Para evitar una doble deducción accidental, Básica y Premium bloquean ahora que se repita el mismo NIF de entidad en más de una de estas tres categorías. Es una restricción conservadora: esta versión no puede distinguir operaciones de inversión diferentes realizadas en una misma entidad; esos casos quedan fuera del cálculo automático y deben revisarse manualmente.
