# Auditoría autonómica IRPF 2025 — Illes Balears

Estado: auditoría documental de las 24 deducciones autonómicas y parámetros de escala/mínimos. No se ha implementado todavía el motor de deducciones balear. La Básica y Premium incorporan la escala autonómica y el mínimo general aplicable al supuesto restringido de 18–64 años, sin circunstancias familiares ni discapacidad. No debe interpretarse como cobertura completa de la declaración.

## 1. Fuentes oficiales

- AEAT, Manual práctico de Renta 2025, Parte 2, Illes Balears: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears.html
- AEAT, escala autonómica 2025: https://www3.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico/comunidad-autonoma-illes-balears.html
- AEAT, mínimos autonómicos: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar/comunidad-autonoma-illes-balears.html
- BOE, Decreto Legislativo 1/2014, de 6 de junio, texto refundido de tributos cedidos de Illes Balears, texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2014-6925
- BOE, Orden HAC/277/2026, anexo B.2, Modelo 100 2025: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf

## 2. Parámetros autonómicos contrastados

### Escala autonómica

La tabla presente en Básica y Premium coincide con la publicada por la AEAT para el ejercicio 2025:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 10.000 € | 9,00 % |
| 18.000 € | 11,25 % |
| 30.000 € | 14,25 % |
| 48.000 € | 17,50 % |
| 70.000 € | 19,00 % |
| 90.000 € | 21,75 % |
| 120.000 € | 22,75 % |
| 175.000 € | 23,75 % |
| En adelante | 24,75 % |

La escala está en vigor desde 2024 y se mantiene en 2025. No se detectó desalineación de tramos entre los dos motores.

### Mínimo personal y familiar autonómico

Illes Balears aprobó importes autonómicos propios:

- Contribuyente general de 18–64 años: 5.550 € (coincide con el mínimo estatal).
- Contribuyente mayor de 65 años: 6.105 € como cuantía de mínimo personal general, más 1.265 € por edad; adicional de 1.540 € si supera 75 años.
- Descendientes: primer descendiente 2.400 €; segundo 2.970 €; tercero 4.400 €; cuarto y siguientes 4.950 €; incremento de 2.800 € por menor de tres años.
- Ascendientes: 1.265 € por mayor de 65 años o persona con discapacidad, más 1.540 € por mayor de 75 años.
- Discapacidad: 3.300 € (33–64 %) o 9.900 € (≥65 %), con incremento de asistencia de 3.300 € cuando proceda.

La implementación actual solo utiliza 5.550 € para el supuesto básico de edad 18–64 sin familiares ni discapacidad. No debe extrapolarse a mayores de 65 años, descendientes, ascendientes o discapacidad hasta incorporar y probar cada mínimo estatal/autonómico y sus reglas de reparto.

## 3. Inventario de las 24 deducciones autonómicas

1. **Inversiones de mejora de sostenibilidad en vivienda habitual.** 50 % de las inversiones elegibles: generación/uso de energías renovables, ahorro de agua y sistemas de reutilización. Vivienda situada en Balears y habitual del propietario o arrendatario. Se exige mejorar al menos un nivel la calificación energética y certificados registrados antes/después. Base máxima 10.000 € al año; base imponible general + ahorro ≤33.000 € individual / 52.800 € conjunta. Si deduce el propietario-arrendador, contrato ≥1 año, fianza depositada en IBAVI, declarar capital inmobiliario y no repercutir el coste al inquilino. Información adicional Anexo B.12.
2. **Arrendamiento de vivienda habitual en Balears.** 15 % con máximo 530 € para menores de 36 años o mayores de 65 que no ejerzan actividad laboral/profesional. 20 % con máximo 650 € para menores de 30, discapacidad ≥33 %, derecho al mínimo por discapacidad de ascendiente/descendiente, familias numerosas, monoparentales con dos o más hijos o autónomos en alta al menos 183 días. Contrato ≥1 año; vivienda ocupada efectivamente; durante al menos la mitad del ejercicio no disponer la unidad familiar de otra vivienda en pleno dominio/uso a menos de 70 km (con excepciones); no tener deducción por inversión en vivienda; límites de renta diferenciados: 33.000/52.800 €, 39.600/63.360 € o 42.900/68.640 € individual/conjunta según categoría familiar. Se traslada al Anexo B.11, casilla 1130.
3. **Subvenciones por zona afectada gravemente por emergencia de protección civil.** Deducción equivalente al tipo medio de gravamen aplicado al importe de la subvención/ayuda del Govern balear que se integre en la base imponible general, cuando derive de daños por emergencia declarada por el Consejo de Ministros como zona afectada gravemente. Requiere identificar la ayuda y su importe integrado.
4. **Libros de texto.** 100 % del gasto elegible por hijo que curse segundo ciclo de Infantil, Primaria, ESO, Bachillerato o FP específica. Máximo 220 € por hijo; 350 € si el contribuyente es menor de 30 años, tiene discapacidad ≥33 %, derecho al mínimo por discapacidad, familia numerosa/monoparental en los supuestos legales o autónomo en alta ≥183 días. Solo hijos con derecho al mínimo por descendientes; prorrateo de gasto y límite entre progenitores con derecho. Límites de base imponible general + ahorro: 33.000/52.800 €, 39.600/63.360 € o 42.900/68.640 € según modalidad/categoría familiar.
5. **Aprendizaje extraescolar de idiomas extranjeros.** 15 % del gasto de enseñanza de idiomas fuera del horario curricular durante el curso escolar; excluye estancias/estudios en el extranjero y campamentos de idiomas. Máximo global 110 € por hijo; solo descendientes con derecho al mínimo. Base general + ahorro ≤33.000 € individual / 52.800 € conjunta. Prorrateo entre progenitores con derecho y factura.
6. **Estudios superiores fuera de la isla de residencia.** 1.800 € por descendiente económicamente dependiente que estudie fuera de su isla: universidad, enseñanzas artísticas superiores, FP superior, artes plásticas/diseño superior, deportivas superiores u otros estudios de educación superior; curso completo o al menos 30 créditos. Descendiente con mínimo por descendientes y rentas ≤8.000 €. Base general + ahorro ≤33.000/52.800 € individual/conjunta. No puede superar 50 % de la cuota íntegra autonómica; prorrateo entre ascendientes con derecho.
7. **Arrendadores: primas de seguros de impago.** 75 % de primas de seguro que cubran impago de rentas de vivienda en Balears; máximo 440 € anuales. Contrato de vivienda ≥1 año, fianza depositada en IBAVI y rendimiento declarado como capital inmobiliario.
8. **Arrendadores: otros gastos.** 50 % de primas de seguro de daños, reparación/conservación, comunidad, gastos tributarios, formalización de contratos y certificados de eficiencia energética de viviendas arrendadas. Máximo 1.500 € anual, o 1.800 € si se arrienda al Govern balear/ente instrumental para subarrendar en programas de Alquiler Seguro. Solo primera aplicación en el ejercicio en que se cumplen todos los requisitos. Vivienda en Balears, contrato ≥1 año, fianza en IBAVI, rendimientos declarados, renta mensual ≤15 €/m² útil y vivienda no arrendada en los dos ejercicios previos, entre otros requisitos.
9. **Alquiler por traslado temporal de residencia laboral entre islas.** 15 % de renta satisfecha por vivienda ocupada efectivamente debido al traslado temporal de isla dentro de la misma relación laboral por cuenta ajena; máximo 440 €. Fianza depositada en IBAVI, identificación del arrendador y base general + ahorro ≤33.000 € individual / 52.800 € conjunta.
10. **Vivienda ocupada ilegalmente o con suspensión del lanzamiento.** 40 % de gastos de IBI, tasa de residuos, suministros, comunidad, conservación/mantenimiento y procedimientos judiciales de recuperación de posesión; máximo 500 € por declaración. Gastos prorrateados por el tiempo de ocupación/suspensión y, cuando proceda, obras para recuperar habitabilidad. Propietario de vivienda (no local comercial), con ocupación ilegal o suspensión por vulnerabilidad y requisitos estatales para saldo dudoso; base general + ahorro ≤33.000/52.800 €. No aplicable a fallecidos antes del 25-07-2025.
11. **Donaciones para investigación, desarrollo científico/tecnológico e innovación.** 25 % de donaciones dinerarias a entidades públicas/autonómicas elegibles, UIB o entidades sin ánimo de lucro registradas y con fines exclusivos/principales en Balears. Límite: 15 % de la cuota íntegra autonómica; certificado de la entidad.
12. **Mecenazgo cultural, científico, tecnológico y consumo cultural.** 15 % de donaciones, cesiones de uso, comodatos y convenios de colaboración con límite global de 660 €. 25 % y límite de 1.200 € en proyectos propios del Govern balear/organismos o entidades públicas instrumentales que cumplan la Ley 3/2015. Cesiones/comodatos inferiores a un año requieren doble prorrateo de base y límite; duración superior a un año, máximo tres ejercicios. Para el régimen 15 % hay límites de base imponible general + ahorro y certificado/valoración específica.
13. **Mecenazgo deportivo.** 15 % de donaciones, cesiones de uso, comodatos y convenios válidos bajo Ley 6/2015; límite global 660 €. Cesiones inferiores a un año se prorratean por días; superiores a un año, máximo tres ejercicios. Base general + ahorro ≤33.000 € individual / 52.800 € conjunta.
14. **Donaciones para fomento de la lengua catalana.** 15 % de donaciones dinerarias a Govern/entes instrumentales, UIB/centros de investigación/enseñanzas artísticas y entidades sin ánimo de lucro inscritas con finalidad elegible. Límite: 10 % de la cuota íntegra autonómica. Certificado y, para determinadas entidades, resolución de la consejería competente. Incompatible con mecenazgo cultural respecto de las mismas cantidades.
15. **Donaciones a entidades del tercer sector.** 25 % de donaciones dinerarias a entidades sin ánimo de lucro inscritas en el registro correspondiente y que cumplan la Ley 49/2002 o sean parcialmente exentas. Base máxima 165 € anuales; exige certificado.
16. **Discapacidad física, psíquica o sensorial del declarante o miembros de unidad familiar/descendientes.** 88 € por discapacidad física/sensorial de 33–64 %; 165 € por física/sensorial ≥65 %; 165 € por discapacidad psíquica ≥33 %. Base general + ahorro ≤33.000 € individual / 52.800 € conjunta. Puede corresponder por cónyuge y por miembros familiares según reglas del mínimo.
17. **Conciliación por gastos de descendientes/acogidos menores de seis años.** 40 % de estancias 0–3, custodia/comedor/actividades extraescolares de 3–6 o contratación laboral de cuidador; máximo 660 €. 50 % y máximo 900 € si concurre alguno de los requisitos personales/familiares (menor de 36, discapacidad, mínimo por discapacidad, familia numerosa/monoparental o autónomo ≥183 días). Requiere actividad laboral/económica, base general + ahorro ≤33.000/52.800 € o umbrales familiares incrementados, pago bancario y alta en Seguridad Social del empleado de hogar. Prorrateo de límite por progenitores y días de minoría de seis años. Incompatible con determinados gastos relativos a mayores/discapacidad.
18. **Nacimiento.** 800 € primer hijo, 1.000 € segundo, 1.200 € tercero, 1.400 € cuarto y siguientes. Requiere residencia fiscal balear en el año anterior, hijo con derecho al mínimo por descendientes y límites de base general + ahorro ≤52.800 € individual / 84.480 € conjunta; familia numerosa o monoparental con dos o más hijos: 63.360/101.376 €. Quien exceda esos límites puede aplicar el 50 % de la deducción. Prorrateo entre progenitores en declaraciones individuales; incompatible con ayudas públicas autonómicas por nacimiento. Se declara información adicional en Anexo B.13.
19. **Adopción.** 800/1.000/1.200/1.400 € por orden del hijo, computando hijos naturales/adoptivos convivientes con derecho al mínimo. Base general + ahorro ≤33.000/52.800 €; familias numerosas/monoparentales con dos o más hijos ≤39.600/63.360 €. Prorrateo entre adoptantes con derecho. Anexo B.13.
20. **Gastos de mayores de 65 años o personas con discapacidad.** 40 % de gastos de residencia/centro de día, custodia/comedor/actividades en centros de día o contratación laboral de cuidador para contribuyente >65 años, contribuyente con discapacidad ≥33 %, ascendiente/descendiente a cargo con discapacidad ≥33 % o ascendiente >65 con mínimo por ascendientes. Máximo 660 € por persona elegible. Base general + ahorro ≤33.000/52.800 €. Pago bancario; empleado dado de alta en Seguridad Social; reglas de prorrateo entre contribuyentes y descendientes.
21. **Gastos derivados de ELA.** 100 % de gastos efectivamente satisfechos por ELA del contribuyente o ascendientes/descendientes a cargo con mínimo correspondiente; excluye primas de seguro de salud y gastos no relacionados con ELA. Máximo conjunto 3.500 € por persona afectada; base general + ahorro ≤52.800 € individual / 84.480 € conjunta; facturas y reparto de límite entre contribuyentes.
22. **Inversión en nuevas entidades/reciente creación.** 30 % de inversiones en acciones/participaciones/aportaciones obligatorias o voluntarias en constitución/ampliación de SA, SL, SAL, SLL o cooperativa; límite 6.000 € por contribuyente y año. Se aplica en el año de inversión y los dos siguientes, con reglas de antigüedad y tope global 6.000 €. Para sociedades participadas por centros de investigación/universidades, 50 % y límite de 12.000 €; este límite no se suma al general, es conjunto. Participación familiar ≤40 %, sede social/fiscal en Balears y requisitos societarios, de empleo, mantenimiento y vinculación.
23. **Fomento de autoocupación.** 1.000 € por primera alta en el Censo de Empresarios, Profesionales y Retenedores. Actividad principalmente en Balears y mantenimiento en el censo al menos un año; aplicación en el ejercicio del alta, aunque la actividad se inicie después. No procede si fallece en el año de alta.
24. **Ocupación de plazas de difícil cobertura.** 40 % de gastos de adquisición/construcción/alquiler de vivienda en Balears o transporte aéreo/marítimo interinsular. En adquisición/construcción solo intereses de préstamo hipotecario y vivienda habitual. Requiere complemento público de difícil/muy difícil cobertura durante todo el año o más de la mitad, o destino efectivo de Policía Nacional/Guardia Civil en Balears durante ese tiempo. Límites por declaración: general 2.000 € (base ≤33.000/52.800) o 1.000 € (≤52.800/84.480); Policía/Guardia Civil Mallorca: 1.400/700 €; Formentera: 2.600/1.300 €.

## 4. Modelo 100 2025: casillas oficiales

La Orden HAC/277/2026, anexo B.2, recoge los siguientes códigos/casillas:

| N.º | Deducción | Casilla |
|---:|---|---:|
| 1 | Mejora sostenibilidad vivienda habitual | 0898 (información Anexo B.12) |
| 2 | Arrendamiento vivienda habitual | 0907 (Anexo B.11, casilla 1130) |
| 3 | Subvenciones por emergencia de protección civil | 0915 |
| 4 | Libros de texto | 0899 |
| 5 | Idiomas extraescolares | 0900 |
| 6 | Estudios superiores fuera de isla | 0908 |
| 7 | Arrendador: primas de seguros | 0909 |
| 8 | Arrendador: otros gastos | 1720 |
| 9 | Alquiler por traslado laboral temporal | 0910; NIF arrendador 0911; NIF extranjero 0912 |
| 10 | Vivienda ocupada/suspensión lanzamiento | 2237 |
| 11 | Donaciones I+D+i | 0901 |
| 12 | Mecenazgo cultural/científico | 0902 |
| 13 | Mecenazgo deportivo | 0904 |
| 14 | Donaciones lengua catalana | 0905 |
| 15 | Donaciones tercer sector | 0913 |
| 16 | Discapacidad del declarante/familia | 0906 |
| 17 | Conciliación menores de seis años | 0914 |
| 18 | Nacimiento | 1718; anticipo 1719; Anexo B.13, casilla 1990 |
| 19 | Adopción | 1721; Anexo B.13, casilla 1994 |
| 20 | Gastos mayores/discapacidad | 1698 |
| 21 | ELA | 0770 |
| 22 | Inversión en entidades nuevas | 0903; Anexo B.11, casilla 1136 |
| 23 | Autoocupación | 1716 |
| 24 | Plazas de difícil cobertura | 1763 |

**Control de total 0564:** el texto extraído del BOE parece mostrar una fórmula de suma que no enumera expresamente todas las casillas individuales del bloque balear. Antes de programar la suma automática se debe cotejar visualmente el anexo oficial y Renta WEB; no se debe inferir ni inventar un sumatorio. Las casillas individuales anteriores sí constan expresamente en el anexo oficial.

## 5. Datos que exige la implementación

- Modalidad individual/conjunta, unidad familiar, descendientes/ascendientes, mínimos, edades, discapacidad y custodia.
- Isla y municipio de residencia, desplazamientos interinsulares, fechas y duración de curso/contrato/alta/traslado.
- Titularidad de viviendas, contratos LAU, fianzas IBAVI, superficie útil, renta mensual por m², distancia a otras viviendas, referencias catastrales.
- Certificados energéticos previos y posteriores, titularidad y gastos de instalaciones/obras.
- Facturas de libros, idiomas, conciliación, cuidado, ELA, seguros, conservación, suministros, transporte y vivienda.
- Subvenciones recibidas, tipo medio de gravamen e importe integrado en base imponible.
- Identidad/registro/objeto social de entidades receptoras y certificados de donación; valoración de cesiones/comodatos y prorrateos temporales.
- Fechas de nacimiento/adopción, abonos anticipados, número de orden de hijos y ayudas incompatibles.
- NIF de arrendadores y entidades, datos de sociedades participadas, participación familiar, aportaciones y arrastres de inversiones.
- Complementos de difícil cobertura, destino policial/Guardia Civil, isla, meses de destino y gasto proporcional.

El motor actual es solo individual, salario dinerario como única renta, y no captura la mayor parte de estos datos. No debe activar estas deducciones hasta implementar validaciones y datos específicos.

## 6. Estado de implementación

- Escala autonómica 2025: incorporada en Básica y Premium; coincide con AEAT y con el cuadro oficial de financiación autonómica.
- Mínimo autonómico base 5.550 € para 18–64 años: incorporado y correcto para el supuesto limitado.
- Mínimos familiares y discapacidad autonómicos: no están implementados en su totalidad para Balears; no se admiten como resultado definitivo.
- Deducciones autonómicas: 0 de 24 implementadas en Básica y Premium.
- Suite de regresión común: la última ejecución de GitHub Actions completó 72/72 pruebas correctas y 0 fallos en Node 22.

No se ha desplegado ningún cambio en producción ni se ha actualizado la función activa de Supabase. Todo el trabajo queda en la rama aislada.


## 7. Contraste directo de páginas AEAT y precisiones

Se han comprobado las páginas específicas de las 24 deducciones del Manual Renta 2025 y el Anexo B.2 de la Orden HAC/277/2026. En particular:
- La deducción por mejora de sostenibilidad exige subir al menos un nivel la calificación energética, certificados registrados antes/después, inversión elegible en renovables/ahorro de agua, límite de base 10.000 € y base imponible total ≤33.000/52.800 €.
- El alquiler habitual distingue el tramo 15 %/530 € del 20 %/650 €, incluye a autónomos en alta al menos 183 días (con la excepción temporal de fallecidos antes del 25-07-2025) y tiene límites de renta reforzados según familia numerosa/monoparental.
- La deducción por estudios superiores fuera de la isla es 1.800 € por descendiente, limitada al 50 % de la cuota íntegra autonómica; exige estudios de educación superior fuera de la isla y curso completo o al menos 30 créditos.
- Los gastos de arrendadores se dividen en dos deducciones compatibles: seguros de impago (75 %, máximo 440 €) y otros gastos (50 %, máximo 1.500/1.800 €), con condiciones estrictas de contrato, fianza, renta por m², historial de no alquiler y rendimientos inmobiliarios declarados.
- La compensación por vivienda ocupada/suspensión del lanzamiento tiene límite de 500 € por declaración y base imponible general + ahorro ≤33.000/52.800 €; exige propiedad de vivienda, situación de ocupación/suspensión y gastos proporcionales al periodo.
- Conciliación de menores de seis años: 40 % hasta 660 €, o 50 % hasta 900 € si concurre alguno de los requisitos personales/familiares, con límites de renta, alta en Seguridad Social del empleado de hogar y prorrateo.
- La deducción por ELA alcanza 100 % de gastos directamente derivados de la enfermedad, con límite conjunto de 3.500 € por persona afectada, repartido entre todos los contribuyentes que puedan aplicar el mínimo.
- Las plazas de difícil cobertura aplican el 40 % de gastos elegibles y límites distintos según grupo profesional e isla; no basta con residir en Balears: se exige complemento específico o destino efectivo en Policía/Guardia Civil.

En el inventario se han mantenido separadas las dos deducciones de arrendadores, y se han registrado las casillas 0909 y 1720; no deben fusionarse en una fórmula única.

Páginas oficiales específicas:
- Sostenibilidad vivienda: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears/determinadas-inversiones-mejora-sostenibilidad-vivienda-habitual.html
- Alquiler habitual: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears/arrendamiento-vivienda-habitual.html
- Libros de texto: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears/gastos-adquisicion-libros-texto.html
- Idiomas extraescolares: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears/gastos-aprendizaje-extraescolar-idiomas-extranjeros.html
- Conciliación menores de seis años: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears/gastos-descendientes-acogidos-menores-seis-conciliacion.html
- ELA: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears/gastos-derivados-esclerosis-lateral-amiotrofica.html
- Autoocupación: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears/fomento-autoocupacion.html
- Plazas de difícil cobertura: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-illes-balears/ocupacion-plazas-declaradas-dificil-cobertura-balears.html
- BOE, Anexo B.2, casillas 0898–1763 y 0564: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf
