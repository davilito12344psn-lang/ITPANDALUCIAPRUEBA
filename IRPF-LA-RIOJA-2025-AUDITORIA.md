# Auditoría autonómica IRPF 2025 — La Rioja

Estado: auditoría documental de las 27 deducciones autonómicas, escala, mínimos y casillas del Modelo 100. No se ha implementado el motor completo de deducciones riojanas. Básica y Premium incorporan la escala autonómica y el mínimo general de 5.550 €, pero no las deducciones ni los datos familiares, rurales, vivienda, salud e inversión necesarios. La calculadora no equivale a Modelo 100 íntegro.

## 1. Fuentes oficiales

- AEAT, Manual práctico de Renta 2025, La Rioja: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-la-rioja.html
- AEAT, escala autonómica y mínimos 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/
- Ley 10/2017, de 27 de octubre, por la que se consolidan disposiciones de La Rioja en materia de impuestos propios y tributos cedidos: https://www.boe.es/buscar/act.php?id=BOE-A-2017-12951
- BOE, Orden HAC/277/2026, Modelo 100 ejercicio 2025, Anexo B.7: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf

## 2. Parámetros autonómicos

### Escala autonómica

La escala de ambos motores coincide con AEAT y con la Ley 10/2017:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 12.450 € | 8,00 % |
| 20.200 € | 10,60 % |
| 35.200 € | 13,60 % |
| 40.000 € | 17,80 % |
| 50.000 € | 18,30 % |
| 60.000 € | 19,00 % |
| 120.000 € | 24,50 % |
| En adelante | 27,00 % |

### Mínimo personal y familiar

La cuantía general del mínimo del contribuyente es 5.550 €, coincidente con el Estado. La Rioja ejerce competencias normativas en mínimos familiares:
- El mínimo por descendientes/ascendientes con discapacidad se incrementa en un 10 % respecto de la cuantía estatal.
- Se prevé un incremento adicional de 3.000 € para el mínimo personal/familiar por discapacidad cuando concurren los requisitos de asistencia de terceras personas, movilidad reducida o necesidad de ayuda, según el componente familiar afectado.
- Edad, número de descendientes, ascendientes y grado de discapacidad requieren calcular los mínimos autonómicos completos; no basta con el valor general 5.550 €.

El motor incorpora 5.550 € como mínimo personal general, pero no todos los incrementos autonómicos de descendientes/ascendientes/discapacidad. Debe bloquearse cualquier supuesto que dependa de esos importes hasta su implementación.

## 3. Inventario de las 27 deducciones autonómicas

1. **Nacimiento y adopción.** 600 € primer hijo, 750 € segundo, 900 € tercero y sucesivos; incremento de 60 € por hijo en nacimientos/adopciones múltiples. El hijo debe nacer/adoptarse en el ejercicio y convivir con el contribuyente al devengo. Orden de hijos computa todos los hijos del contribuyente, convivan o no. Prorrateo entre progenitores en individuales; en conjunta se suma lo que correspondería a cada uno.
2. **Adquisición, construcción o rehabilitación de vivienda habitual en pequeños municipios.** 5 % de cantidades satisfechas; máximo 452 € por declaración. Vivienda habitual en pequeños municipios incluidos en lista AEAT; adquisición/rehabilitación/inicio construcción desde 1-1-2017; residencia habitual en La Rioja; base máxima anual 9.040 €, minorada por la base estatal transitoria si procede. Requiere aumento patrimonial comprobado al menos por la inversión; incompatible con deducción por subida de intereses hipotecarios.
3. **Gastos de escuelas infantiles/centros infantiles/personal contratado para cuidado de hijos de 0–3 años en pequeños municipios.** 30 % de preinscripción, matrícula, asistencia y alimentación no subvencionadas; máximo 600 € por menor. Contribuyente fija o traslada residencia a pequeño municipio y reside allí a devengo; mantiene residencia al menos tres años (salvo fallecimiento/cambio obligado); convive con menor y tiene mínimo por descendientes; progenitores realizan actividad laboral/empresarial durante el período de cuidado; centro matriculado al menos media jornada o cuidador laboral dado de alta en Seguridad Social. Base liquidable general sometida a tributación ≤18.030 € individual / 30.050 € conjunta y base liquidable del ahorro ≤1.800 €. Prorrateo entre progenitores con derecho. NIF centro/empleado y código municipal.
4. **Acogimiento familiar de urgencia, temporal, permanente o guarda con fines de adopción.** 300 € por menor con convivencia ≥183 días; 150 € si convivencia >90 y <183 días. Si varios acogimientos inferiores a 90 días, se suman los períodos; los superiores a 90 se computan individualmente. Formalización judicial/administrativa; no procede si adopción en el mismo ejercicio. Prorrateo 50 % en individuales si ambos contribuyentes tienen derecho.
5. **Por cada hijo de 0–3 años en pequeños municipios con residencia mantenida tres años.** 100 € mensuales por hijo. Residencia habitual o traslado durante el ejercicio a municipio incluido en la lista, mantenida tres años consecutivos desde el mes inicial; hijo con mínimo por descendientes; al último día de cada mes deben concurrir residencia y edad/derecho. Prorrateo entre progenitores en individuales; incumplimiento obliga a regularizar salvo fallecimiento o cambio obligado.
6. **Por cada hijo de 0–3 años en escuelas infantiles/centros de cualquier municipio.** 20 % de gastos no subvencionados de preinscripción, matrícula, asistencia y alimentación; máximo 600 € anual por hijo. Residencia habitual en La Rioja; convivencia a devengo y mínimo por descendientes; matriculado en centro de cualquier municipio de La Rioja; si cumple tres años, solo gastos hasta mes anterior; base liquidable general sometida a tributación ≤18.030/30.050 € individual/conjunta y base liquidable del ahorro ≤1.800 €. Prorrateo entre progenitores; NIF del centro.
7. **Adquisición de vehículos eléctricos nuevos.** 15 % de cantidades satisfechas por vehículo nuevo no afecto a actividad; precio máximo 50.000 €. Categorías admitidas: furgoneta/camión ligero N1 (GLP/GNC/GNL/bifuel, BEV o REEV), ciclomotores L1e, triciclos L2e y bicicletas de pedaleo asistido con batería de litio y UNE-EN 15194. Límite 300 € por declaración para vehículos salvo bicicleta; 225 € para bicicleta. Solo adquirente que figure en factura; una adquisición por persona y ejercicio, año de matriculación. La deducción se declara en «Otras deducciones» 1082.
8. **Fijación de población ocupada en medio rural.** 1.000 € por contribuyente que resida en La Rioja e inicie actividad agraria por cuenta propia desde 1-1-2025. No autónomos colaboradores ni socios de sociedades mercantiles; no haber cesado actividad agraria por cuenta propia en los dos años anteriores. Se aplica en el año de alta y dos ejercicios siguientes si mantiene residencia y actividad durante 12/24/36 meses. Exceso por falta de cuota se arrastra tres ejercicios; se aplica en último lugar y primero los saldos más antiguos. Casilla 2057; generado 2058; pendiente 2059.
9. **Acceso a Internet para jóvenes emancipados.** 30 % de gastos anuales facturados/pagados por alta de Internet para vivienda habitual; 40 % si unidad familiar monoparental o residencia en pequeño municipio. Menor de 36 años al final del ejercicio; contrato de alta firmado en el ejercicio y mantenido hasta devengo (mínimo seis meses); vivienda en propiedad o alquiler; no vinculado a actividad económica; no basta cambio de titularidad/tarifa; prorrateo entre convivientes con derecho. Base liquidable general ≤18.030/30.050 € individual/conjunta y base liquidable del ahorro ≤1.800 €. Una vez por vivienda y contribuyente. Código pequeño municipio 1204; deducción 1079.
10. **Suministro de luz y gas de uso doméstico para jóvenes emancipados.** 15 % de gastos anuales; 20 % si residencia en pequeño municipio; 25 % si unidad familiar monoparental. Menor de 36 años; contrato nuevo de suministro para vivienda habitual suscrito en el ejercicio, con antelación mínima de seis meses y mantenido a devengo; no vinculado a actividad económica; titular del contrato; prorrateo entre convivientes con derecho. Base liquidable general ≤18.030/30.050 € y ahorro ≤1.800 €. Código municipio 1205; importe 1080.
11. **Inversión en vivienda habitual por jóvenes menores de 36 años.** 15 % de cantidades por adquisición, construcción, ampliación o rehabilitación; vivienda en La Rioja, menor de 36 años, habitual, adquirida/rehabilitada después de 1-1-2013; base liquidable general sometida a tributación ≤18.030/30.050 € y base del ahorro ≤1.800 €. Base máxima anual 9.000 €. Incluye gastos e impuestos, amortización e intereses de financiación; patrimonio al cierre debe aumentar al menos por inversión. Incompatible con rehabilitación transitoria y deducción de intereses hipotecarios.
12. **Arrendamiento de vivienda habitual por menores de 36 años.** 10 % de rentas no subvencionadas, máximo 300 € por contrato; 20 % y máximo 400 € si vivienda en pequeño municipio. Menor de 36 años; vivienda habitual en La Rioja; contrato titular y modelo ITP presentado; base liquidable general ≤18.030/30.050 € y ahorro ≤1.800 €; no derecho a deducción por inversión en vivienda; prorrateo entre cotitulares. Código municipio 1164; importe 1165; Anexo B.11 casilla 1130.
13. **Adquisición de bicicletas de pedaleo no asistido.** 15 % del precio; máximo 50 € por vehículo y dos vehículos por unidad familiar. Factura a nombre de contribuyente; si varios titulares, prorrateo de gasto/límite; en gananciales se prorratea al 50 % aunque factura figure a nombre de uno.
14. **Obras de rehabilitación de vivienda habitual (régimen transitorio).** 5 % de cantidades satisfechas por contribuyentes menores de 36 años; 7 % si base liquidable general ≤18.030/30.050 € y base del ahorro ≤1.800 €; 2 % para el resto. Solo contribuyentes que pagaron obras antes de 1-1-2013 y terminaron antes de 1-1-2017, habiendo aplicado la deducción estatal/autonómica en períodos previos (salvo límites de inversión anterior/reinversión). Base máxima conjunta con adecuación por discapacidad: 9.040 €. Patrimonio debe aumentar por inversión. Incompatible con deducción joven posterior a 2013.
15. **Adquisición o construcción de vivienda habitual para jóvenes (régimen transitorio).** 3 % de cantidades; 5 % si base liquidable general ≤18.030/30.050 € y base ahorro ≤1.800 €. Menor de 36 años; vivienda en La Rioja y habitual; adquisición/construcción antes de 1-1-2013 (o cantidades de construcción anteriores, con finalización en plazo) y derecho al régimen transitorio estatal. Base máxima anual 9.040 €, minorada por bases estatales previas; patrimonio debe aumentar por inversión. Incompatible con deducción joven actual; quien compró antes de 2013 sigue con este régimen.
16. **Adquisición/rehabilitación de segunda vivienda en medio rural (régimen transitorio).** 8 % de inversión; máximo 450,76 € anual. Solo segunda vivienda en municipio de la lista, distinto del municipio de vivienda habitual; adquisición antes de 1-1-2013 o cantidades de rehabilitación satisfechas antes y obras terminadas antes de 1-1-2017; residencia habitual en La Rioja y requisitos del régimen estatal a 31-12-2012. Base anual conjunta con inversión en vivienda 9.040 € menos base estatal transitoria. Código municipio 1064; deducción 1065.
17. **Obras de adecuación de vivienda habitual por discapacidad (régimen transitorio).** 15 % de cantidades por obras/instalaciones para accesibilidad y comunicación sensorial; vivienda habitual en La Rioja; persona con discapacidad legalmente acreditada; gastos satisfechos antes de 1-1-2013 y obras concluidas antes de 1-1-2017; derecho al régimen transitorio estatal. Base máxima conjunta con rehabilitación habitual 9.040 €; informe técnico de órgano competente que acredite necesidad.
18. **Donaciones irrevocables, puras y simples de mecenazgo.** 15 % de donaciones dinerarias/materiales a actividades culturales, investigación, innovación, deporte y fines de interés general en La Rioja; límite conjunto de esta deducción y patrimonio histórico 500 € por declaración y límite global 30 % de cuota íntegra autonómica. Incompatible con donaciones a empresas culturales y donación de bienes culturales por autores/herederos. Certificado y comunicación anual a Hacienda.
19. **Donaciones para investigación/conservación/restauración de bienes de interés cultural del Patrimonio Histórico de La Rioja.** 15 % de donaciones dinerarias/materiales a bienes situados en La Rioja titularidad pública o BIC inscritos en Inventario. Límite conjunto con mecenazgo general 500 €; límite conjunto de todas las donaciones de mecenazgo 30 % de cuota íntegra autonómica. Incompatible con empresas culturales y donaciones de autores.
20. **Donaciones a empresas culturales.** 20 % de donaciones a empresas culturales con fondos propios <300.000 € y domicilio fiscal en La Rioja, destinadas a cine/audiovisual, artes escénicas, música, danza, teatro/circo, artes plásticas, fotografía/diseño, libro/lectura/ediciones, patrimonio cultural y folclore riojano. Máximo 500 € por contribuyente; suma de deducciones de mecenazgo ≤30 % de cuota íntegra autonómica. Incompatible con mecenazgo general, donaciones de patrimonio histórico y donación de bienes culturales por autores.
21. **Donación de bienes culturales por autores/creadores y herederos.** 20 % del valor tasado de bienes culturales de calidad garantizada donados, o sobre los que se constituya usufructo/depósito temporal gratuito a favor de instituciones culturales riojanas. Máximo 500 € por contribuyente; límite global de mecenazgo 30 % de cuota íntegra autonómica. Aceptación por Consejería de Cultura y valoración conforme a Ley 49/2002.
22. **Cantidades destinadas a investigación/conservación/restauración de patrimonio histórico de La Rioja.** 15 % de cantidades invertidas por titular en propiedad/usufructo de bienes inscritos en Registro General del Patrimonio Cultural, Histórico y Artístico de La Rioja; máximo 500 € anual. No se aplica a inversiones empresariales. Cuota líquida autonómica no puede quedar negativa junto con deducciones de mecenazgo.
23. **Ejercicio físico y práctica deportiva.** 30 % de gastos de gimnasios/instalaciones, entidades inscritas en Registro del Deporte de La Rioja, clases de deporte/educación física y licencias federativas riojanas; 100 % para mayores de 65 años y personas con discapacidad ≥33 %. Máximo 300 € anual. Servicios prestados en La Rioja; factura completa ordinaria, no simplificada; prorrateo si varios contribuyentes tienen derecho. Anexo B.14.
24. **Destinada a enfermos de ELA.** 50 % de gastos del contribuyente, cónyuge y personas con derecho a mínimos familiares relacionados con diagnóstico/tratamiento de ELA; máximo 2.000 € anual. Solo servicios de profesionales sanitarios, tratamientos prescritos y paliación de síntomas; factura completa; prorrateo entre contribuyentes con derecho.
25. **Cuotas a organizaciones profesionales agrarias.** 100 % de cuotas de inscripción, periódicas o extraordinarias satisfechas a organizaciones profesionales agrarias constituidas al amparo de la Ley 19/1977; máximo 100 € anual por contribuyente. Certificación de la organización sobre cuotas satisfechas.
26. **Enfermedad celíaca diagnosticada.** 250 € por cada persona del núcleo familiar con diagnóstico definitivo. Núcleo: contribuyente, cónyuge y personas que generen mínimos por ascendientes/descendientes. Certificado médico con diagnóstico definitivo, identificación del facultativo, colegiado/especialidad, fecha; prorrateo entre contribuyentes con derecho.
27. **Paliar la subida de intereses de préstamos hipotecarios de vivienda habitual.** 15 % de intereses satisfechos en 2023, 2024 y 2025 por préstamo/crédito destinado a adquisición, rehabilitación o adecuación por discapacidad de vivienda habitual en La Rioja; base máxima anual 5.000 € por vivienda, minorada por instrumentos de cobertura. Incompatible con adquisición/construcción/rehabilitación de vivienda en pequeños municipios y con inversión joven; también incompatible con deducción estatal de vivienda. Vigencia limitada a 2023–2025.

## 4. Catálogo de pequeños municipios y control de permanencia

Las deducciones 2, 3, 5, 9, 10, 12 y 16 dependen del catálogo oficial de pequeños municipios incluido en el Manual AEAT 2025. Debe incorporarse el código municipal exacto y versionarse por ejercicio; no se puede inferir por comarca o tamaño genérico. Las deducciones 5 y 8 de actividad rural incluyen permanencia de tres años y regularización con intereses si se incumple, salvo excepciones de fuerza mayor/fallecimiento.

## 5. Casillas oficiales Modelo 100 2025 (Anexo B.7)

| Deducción | Casilla |
|---|---:|
| Nacimiento/adopción | 1061 |
| Rehabilitación vivienda habitual (transitoria) | 1062 |
| Adquisición/construcción vivienda habitual jóvenes (transitoria) | 1063 |
| Segunda vivienda rural | 1064 municipio / 1065 importe |
| Adecuación vivienda por discapacidad (transitoria) | 1066 |
| Vivienda habitual en pequeños municipios | 1067 municipio / 1068 importe |
| Gastos de cuidado 0–3 en pequeños municipios | 1069; NIF centro/empleado 1070; municipio 1071 |
| Acogimiento familiar | 1072 |
| Hijo 0–3 en pequeño municipio y residencia mantenida 3 años | 1162 municipio / 1163 importe |
| Hijo 0–3 en centros infantiles de cualquier municipio | 1075; NIF centro 1076 |
| Vehículo eléctrico nuevo | 0255 |
| Fijación de población ocupada rural | 2057; generado 2058; pendiente 2059 |
| Internet jóvenes emancipados | 1204 municipio / 1079 importe |
| Luz y gas jóvenes emancipados | 1205 municipio / 1080 importe |
| Inversión vivienda habitual jóvenes <36 | 1081 |
| Alquiler vivienda habitual jóvenes <36 | 1164 municipio / 1165 importe (Anexo B.11, 1130) |
| Bicicletas no asistidas | 1166 |
| Donaciones mecenazgo | 0250 |
| Donaciones patrimonio histórico BIC | 0251 |
| Donaciones empresas culturales | 0252 |
| Donación de bienes culturales por autores/herederos | 0253 |
| Inversión directa en patrimonio histórico | 0254 |
| Deporte | 1168 (Anexo B.14, 212) |
| Subida de intereses hipotecarios | 1167 |
| ELA | 1785 |
| Cuotas organizaciones profesionales agrarias | 2056 |
| Celiaquía | 2247 n.º colegiado / 2248 importe |
| Otras deducciones | 1082 |
| Total autonómico | 0564 = suma [0250] a [0255] + [1061] a [1063] + [1065] + [1066] + [1068] + [1069] + [1072] + [1075] + [1079] a [1082] + [1163] + [1165] a [1166] + [1168] + [1167] + [1785] + [2056] + [2057] + [2248] |

## 6. Estado de implementación

- Escala autonómica 2025: incorporada en Básica y Premium y coincide con AEAT.
- Mínimo general 5.550 €: correcto para el supuesto básico; deben añadirse los incrementos autonómicos de discapacidad/ayuda.
- Deducciones autonómicas: 0 de 27 implementadas en Básica y Premium.
- Las deducciones rurales requieren catálogo municipal, residencia, permanencia, fechas, edad, base liquidable general y ahorro, y prueba de gasto.
- Las deducciones de vivienda transitorias solo cubren inversiones/gastos previos a 2013 o rehabilitaciones finalizadas antes de 2017; no deben activarse para nuevas inversiones 2025.
- Suite de regresión común: la última ejecución de GitHub Actions completó 70/70 pruebas correctas y 0 fallos en Node 22.

No se ha desplegado ningún cambio en producción ni se ha actualizado la función activa de Supabase. Todo el trabajo queda en la rama aislada.


## 7. Contraste oficial de escala y mínimos

El inventario se ha contrastado con el Manual AEAT 2025 y comprende 27 deducciones autonómicas. La escala de ambos motores coincide con los ocho tramos oficiales: 8 % hasta 12.450 €, 10,6 % hasta 20.200 €, 13,6 % hasta 35.200 €, 17,8 % hasta 40.000 €, 18,3 % hasta 50.000 €, 19 % hasta 60.000 €, 24,5 % hasta 120.000 € y 27 % en adelante. El mínimo general de 5.550 € coincide con el estatal, pero La Rioja modifica ciertos mínimos familiares por discapacidad y asistencia; esos incrementos deben aplicarse antes de dar por definitiva la cuota autonómica.

Las deducciones riojanas combinan regímenes transitorios anteriores a 2013, medidas de pequeños municipios con permanencia de tres años, ayudas a menores de 0–3 años, inversión rural, vehículos/bicicletas, mecenazgo, ELA, celiaquía y subida de intereses hipotecarios 2023–2025. El catálogo de municipios pequeños debe versionarse con código municipal; las bases liquidables general y del ahorro sometidas a tributación [0500]/[0510] son decisivas en varias deducciones.

Fuentes:
- Índice AEAT de deducciones La Rioja: https://www3.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-rioja.html
- Escala oficial La Rioja 2025: https://www3.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico/comunidad-autonoma-rioja.html
- Manual AEAT Renta 2025, La Rioja, páginas 482–502: https://www3.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/IRPF/IRPF-2025-Deducciones-autonomicas/ManualRenta2025Parte2_es_es.pdf
- Modelo 100 2025, Anexo B.7, casillas 0250–2248 y anexos B.11–B.14: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf
