# Auditoría autonómica IRPF 2025 — Comunitat Valenciana

Estado: auditoría documental de las 41 partidas autonómicas que aparecen en el Manual AEAT y el Anexo B.9 del Modelo 100 2025. El listado incluye deducciones ordinarias, regímenes transitorios y medidas excepcionales (COVID-19 y DANA). No se ha implementado el motor completo de deducciones valencianas. Básica y Premium incorporan la escala autonómica 2025 y el mínimo general de 6.105 €, pero no las deducciones ni los datos familiares, de vivienda, inversiones, salud y ayudas necesarios. La calculadora no equivale a Modelo 100 íntegro.

## 1. Fuentes oficiales

- AEAT, Manual práctico de Renta 2025, Comunitat Valenciana: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunitat-valenciana.html
- AEAT, escala autonómica 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico.html
- AEAT, mínimos autonómicos valencianos: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar.html
- Ley 13/1997, de 23 de diciembre, tramo autonómico IRPF y tributos cedidos, texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-1998-8202
- Ley 5/2025, de 30 de mayo, de medidas fiscales, gestión administrativa y financiera y organización de la Generalitat: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-12145
- BOE, Orden HAC/277/2026, Modelo 100 2025, Anexo B.9/B.10: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf

## 2. Parámetros autonómicos

### Escala autonómica

La escala de ambos motores coincide con AEAT y con el art. 2 de la Ley 13/1997:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 12.000 € | 9,00 % |
| 22.000 € | 12,00 % |
| 32.000 € | 15,00 % |
| 42.000 € | 17,50 % |
| 52.000 € | 20,00 % |
| 62.000 € | 22,50 % |
| 72.000 € | 25,00 % |
| 100.000 € | 26,50 % |
| 150.000 € | 27,50 % |
| 200.000 € | 28,50 % |
| En adelante | 29,50 % |

### Mínimo personal y familiar

La Comunitat Valenciana fija mínimos autonómicos propios:
- Contribuyente general: 6.105 €; incrementos de edad conforme al cuadro autonómico.
- Descendientes: 2.700 € primero; 3.300 € segundo; 5.500 € tercero; 6.600 € cuarto y siguientes; incremento de 3.300 € por menor de tres años.
- Ascendientes: 1.265 € por mayor de 65 años o persona con discapacidad, más 1.540 € por mayor de 75 años.
- Discapacidad: 3.300 € (33–64 %) y 9.900 € (≥65 %), con incremento de asistencia cuando proceda.

El motor incorpora 6.105 € como mínimo personal general, pero no todos los incrementos de edad, descendientes, ascendientes y discapacidad. Debe bloquearse cualquier supuesto que dependa de esos componentes hasta implementarlos.

## 3. Inventario de las 41 partidas autonómicas

1. **Nacimiento, adopción, delegación de guarda con fines de adopción o acogimiento familiar.** Cuantías escalonadas por número de hijos y base liquidable general + ahorro; importes reforzados en nacimientos múltiples y determinados supuestos de discapacidad. En 2025 debe distinguirse el nacimiento/adopción anterior y posterior a las reformas de 2025, con límites de renta individuales/conjuntos y prorrateo por progenitores. La cuantía ordinaria general parte de 600 € por primer hijo, 750 € segundo y 900 € tercero y sucesivos; la cuantía puede reducirse cuando se superan los umbrales de base.
2. **Nacimiento o adopción múltiples.** Deducción fija por parto/adopción múltiple, con cuantía propia y compatibilidad condicionada con nacimiento/adopción ordinario. Prorrateo entre progenitores con derecho y requisitos de convivencia.
3. **Nacimiento/adopción/acogimiento/delegación de guarda de personas con discapacidad.** Cuantía adicional por descendiente con discapacidad ≥33 % o ≥65 %, según grado y orden del hijo; prorrateo y compatibilidades con las deducciones por nacimiento y parto múltiple.
4. **Familia numerosa o monoparental.** Deducción fija según categoría general/especial o condición monoparental; título vigente a devengo y composición familiar. Los límites de base imponible y el reparto se verifican según el tipo de familia y número de hijos.
5. **Custodia no ocasional de menores de tres años en guarderías/centros de primer ciclo.** Deducción porcentual sobre gastos no subvencionados de custodia, con límite por hijo; descendiente con derecho al mínimo, convivencia, centro autorizado, factura y prorrateo entre progenitores.
6. **Conciliación del trabajo con la vida familiar.** Deducción por gastos elegibles de custodia/atención de descendientes y determinadas personas dependientes, con requisitos de actividad laboral, alta en Seguridad Social, convivencia, edad y bases de renta. El formulario separa descendientes y ascendientes mayores de 65 años y pide código de cuenta de cotización.
7. **Contribuyentes con discapacidad ≥33 % y edad ≥65 años.** Deducción fija para contribuyentes que cumplan simultáneamente edad y discapacidad; se extiende a situaciones de curatela con facultades de representación plenas/incapacidad judicial en los términos del Manual.
8. **Ascendientes mayores de 75 años o mayores de 65 con discapacidad.** Deducción por cada ascendiente que genere mínimo por ascendientes; requisitos de convivencia, renta del ascendiente y prorrateo entre descendientes con derecho.
9. **Contratación indefinida de empleados de hogar para cuidado de personas.** Deducción por cuotas satisfechas a Seguridad Social por empleado de hogar contratado indefinidamente para cuidar descendientes, ascendientes o personas con discapacidad/dependencia; cuantías y topes según categoría de cuidado y familia numerosa. Requiere alta, NIF, código de cuenta de cotización, horas/mes y condición del empleador.
10. **Primera adquisición de vivienda habitual por contribuyentes ≤35 años.** Porcentaje de inversión en vivienda habitual nueva/adquirida por primera vez, con límites de base y requisitos de edad, residencia, patrimonio y vivienda habitual.
11. **Adquisición de vivienda habitual por personas con discapacidad.** Deducción porcentual de inversión/obras de accesibilidad para contribuyente con discapacidad reconocida; vivienda habitual, porcentaje según grado y base máxima.
12. **Cantidades destinadas a adquisición/rehabilitación de vivienda habitual procedentes de ayudas públicas.** Deducción vinculada al importe de ayuda/subvención pública que se integra en la base imponible, con requisitos de vivienda habitual y acreditación de la ayuda.
13. **Arrendamiento o cesión de uso de vivienda habitual.** Porcentaje de rentas, con límites superiores para jóvenes, familia numerosa, monoparental o discapacidad. Requiere vivienda habitual, titularidad del contrato, fianza, pago justificable, límites de base y prorrateo. Anexo B.11, casilla 1130.
14. **Arrendamiento de vivienda por actividades en municipio distinto.** Deducción por alquiler debido a realización de actividad laboral/empresarial en municipio diferente del de residencia habitual, con distancia, duración y límites de renta específicos. NIF arrendador y NIF extranjero en casillas separadas.
15. **Arrendamiento de vivienda cuya renta no supere el precio de referencia de alquileres privados.** Deducción adicional para arrendadores que arrienden vivienda habitual por renta dentro del precio de referencia autonómico, con requisitos de contrato, fianza, renta y mantenimiento.
16. **Donaciones con finalidad ecológica.** Deducción porcentual por donaciones dinerarias a entidades públicas/ambientales elegibles; certificado, destino y límites de cuota.
17. **Donaciones de bienes integrantes del Patrimonio Cultural Valenciano.** Deducción por valor de bienes culturales donados a entidades públicas/beneficiarios autorizados, con valoración, certificado e irrevocabilidad.
18. **Donaciones para conservación, reparación y restauración del Patrimonio Cultural Valenciano.** Deducción porcentual de cantidades donadas a entidades que financien conservación/restauración de bienes protegidos; certificado y destino.
19. **Cantidades destinadas por titulares a conservación, reparación y restauración del Patrimonio Cultural Valenciano.** Deducción por inversión directa de propietarios/titulares en bienes culturales protegidos, con autorización, facturas, certificación y límite de cuota/base.
20. **Donaciones para fomento de la lengua valenciana.** Deducción porcentual de donaciones a entidades elegibles de promoción de la lengua valenciana; certificado, registro y destino.
21. **Contribuyentes con dos o más descendientes.** Porcentaje de cuota autonómica restante tras otras deducciones, condicionado a composición familiar y límites de base liquidable; debe calcularse sobre cuota, no como porcentaje de gasto.
22. **Adquisición de material escolar.** 110 € por hijo o menor acogido escolarizado en centro público/concertado de Primaria, ESO o Educación Especial. Para 2025, los límites de base liquidable general + ahorro son 27.000 € individual / 44.000 € conjunta para deducción íntegra; entre 27.000–30.000 € individual y 44.000–47.000 € conjunta se aplica una reducción proporcional lineal. La reforma de Ley 5/2025 obliga a distinguir fallecidos antes del 1-6-2025 y resto de contribuyentes. Prorrateo entre declarantes con derecho.
23. **Obras de conservación o mejora en vivienda habitual (régimen transitorio 1-1-2014 a 31-12-2015).** Deducción transitoria por obras satisfechas en ese período, con porcentaje, base y límite legal; exige NIF de quien ejecuta la obra y justificantes.
24. **Obras de conservación o mejora en vivienda habitual realizadas en el período (régimen actual aplicable).** Deducción por gastos elegibles de conservación/mejora, con límites de base/renta y condiciones de vivienda habitual, pago bancario y NIF del ejecutor.
25. **Donaciones, cesiones de uso o comodatos para fines de interés cultural, científico o deportivo no profesional.** Deducción por aportaciones a entidades/proyectos elegibles, con certificados, valoración de cesiones, límites de base/cuota e incompatibilidades.
26. **Cantidades destinadas a abonos culturales.** Deducción porcentual del importe de abonos culturales adquiridos, con límite anual y requisitos de entidad cultural/proveedor.
27. **Instalaciones de autoconsumo o generación eléctrica/térmica renovable hasta 2022.** Deducción transitoria por inversiones realizadas hasta 31-12-2022, con límites y saldos pendientes; no se debe confundir con el régimen ampliado de inversiones desde 2023.
28. **Ayudas públicas por ERTE/reducción de jornada por COVID-19 (Decreto-ley 3/2020).** Deducción igual al resultado de aplicar el tipo medio de gravamen general autonómico a las ayudas públicas que se integren en la base imponible. Es una medida histórica: solo puede utilizarse si el contribuyente percibió las ayudas específicas y las integró en su renta; no es una deducción abierta a ayudas nuevas de 2025.
29. **Donaciones dinerarias para investigación, innovación y desarrollo científico/tecnológico de tratamientos COVID-19.** 20 % sobre primeros 150 € y 25 % sobre el exceso, para donaciones a entidades públicas/universidades/centros elegibles y proyectos COVID definidos en la DA 17.ª Ley 13/1997. Medida histórica, ligada a donaciones realizadas durante la crisis COVID.
30. **Donaciones para financiar gastos de la crisis sanitaria COVID-19.** 20 % sobre primeros 150 € y 25 % sobre el exceso, para donaciones monetarias o en especie realizadas conforme al Decreto-ley 4/2020. Medida histórica, no aplicable a donaciones genéricas de 2025.
31. **Adquisición de vehículos nuevos de categorías incluidas en Orden 5/2020.** Deducción por adquisición de vehículos nuevos que cumplan las categorías/condiciones de la orden autonómica; límites de precio, titularidad, fecha, uso y renta; no confundir con la deducción estatal de vehículo eléctrico ni con el régimen autonómico de inversiones 2025.
32. **Residencia habitual en municipio en riesgo de despoblamiento.** 330 €; incremento 132 € si genera mínimo por un descendiente, 198 € por dos, 264 € por tres o más. Municipio beneficiario del Fondo de Cooperación Municipal contra despoblamiento en 2025 o 2024. Los incrementos se prorratean entre contribuyentes que comparten mínimo; incompatible por descendiente con las deducciones de nacimiento/adopción/acogimiento.
33. **Incremento de costes de financiación ajena en inversión de vivienda habitual.** Deducción temporal para compensar subida de intereses de préstamos hipotecarios, calculada sobre incremento del coste respecto de referencia legal; límite y condiciones de vivienda habitual, préstamo y fechas de contratación/pago. Vigencia temporal, no se extiende fuera de los ejercicios previstos por la ley.
34. **Tratamientos de fertilidad en clínicas/centros autorizados.** 100 € para mujeres de 40–45 años inclusive que reciban el tratamiento y satisfagan los gastos en clínica/centro autorizado. Base liquidable general + ahorro ≤30.000 € individual / 47.000 € conjunta.
35. **Determinados gastos de salud.** Hasta 100 € por tratamiento/cuidado de enfermedades crónicas de alta complejidad, raras, daño cerebral adquirido o alzhéimer; hasta 150 € para familias numerosas/monoparentales. Además, 30 % de gastos de salud bucodental no estética, máximo 150 €; 30 % de atención de salud mental, máximo 150 €; 30 % de gastos ópticos, máximo 100 €; y porcentajes específicos de atención deportiva/saludable. Requiere factura, pago admitido y límites de base liquidable; prorrateo familiar.
36. **Gastos asociados a práctica del deporte y actividades saludables.** 30 % de cantidades satisfechas; 50 % si contribuyente >65 años o discapacidad ≥33 %; 100 % si >75 años o discapacidad ≥65 %. Se aplica a servicios deportivos/saludables elegibles y facturados; límites de base y gastos del art. 4.Uno de Ley 13/1997.
37. **Inversión en adquisición de acciones/participaciones de entidades nuevas o de reciente creación.** Deducción porcentual sobre inversión, con porcentaje y límites reforzados para empresas emergentes, innovación y entidades participadas por universidades/centros de investigación. En 2025, la Ley 5/2025 modificó porcentajes y límites: el régimen general y los incrementos especiales deben calcularse por separado; límite general de 6.600 € y límites especiales independientes de 15.000 € o 9.900 € para contribuyentes fallecidos antes de 30-12-2025, según supuesto. Requisitos de capital, sede/actividad valenciana, mantenimiento, escritura y vinculación; Anexo B.11, casilla 1136.
38. **Instalaciones de autoconsumo/generación eléctrica o térmica renovable desde 2023.** Deducción sobre inversión elegible en instalaciones de autoconsumo; porcentaje y base máxima conforme a Ley 13/1997, certificado técnico/registro, pagos bancarios, minoración de subvenciones y arrastre de saldos. Anexo B.12, casilla 2001; casilla autonómica 1962.
39. **Cantidades destinadas a paliar daños materiales en vivienda habitual derivados de la DANA de octubre de 2024.** Deducción excepcional para gastos/inversiones de reparación y recuperación de vivienda habitual dañada en municipios afectados, con límites, requisitos de residencia, titularidad, certificación del daño, facturas, ayudas recibidas y arrastres. Se consigna en casilla 1702; saldos generados 2024/2025 en casillas 1185/1703.
40. **Aportaciones a fondos propios de entidades que desarrollen actividades económicas afectadas por DANA.** Deducción por aportaciones/inversiones en fondos propios de entidades con actividad económica y requisitos territoriales/daños derivados de DANA, con límites, permanencia, titularidad y justificación. Anexo B.14, casilla 2148; casilla autonómica 1704; arrastres 2012/1705.
41. **Otras deducciones.** Casilla residual 1121 para conceptos que la normativa/Modelo 100 no desglose en una casilla individual; no debe usarse como cajón de sastre sin identificar fundamento legal y conservar el dato de origen.

## 4. Incompatibilidades y controles transversales

- Nacimiento/adopción, parto múltiple, discapacidad de hijo y residencia en municipio en riesgo: comprobar incompatibilidades por el mismo descendiente.
- Alquiler de vivienda: modalidad general, alquiler por trabajo en otro municipio y alquiler a precio de referencia son deducciones distintas con requisitos diferentes; no duplicar un mismo gasto.
- Donaciones: ecológicas, patrimonio cultural, restauración, lengua valenciana y fines culturales/científicos/deportivos tienen beneficiarios, certificados y límites propios.
- Obras de vivienda 2014–2015, obras del período, ayudas públicas y régimen transitorio deben separarse por fecha y no solaparse con las deducciones estatales.
- Renovables hasta 2022 y desde 2023 son dos regímenes separados con casillas/arrastres diferentes.
- COVID: solo ayudas/donaciones específicas de los Decretos-leyes 3/2020 y 4/2020.
- DANA: separar reparación de vivienda habitual y aportaciones a fondos propios empresariales; mantener saldos pendientes 2024/2025.
- Inversión en entidades nuevas: 2025 reforma los porcentajes y límites; no reutilizar automáticamente parámetros de Renta 2024.

## 5. Casillas oficiales Modelo 100 2025 (Anexos B.9–B.10)

| Deducción | Casilla |
|---|---:|
| Nacimiento/adopción/guarda/acogimiento | 1083 |
| Nacimiento/adopción múltiples | 1084 |
| Nacimiento/adopción/acogimiento de personas con discapacidad | 1085 |
| Familia numerosa/monoparental | 1086 |
| Custodia no ocasional menores de 3 años | 1087 |
| Conciliación vida laboral/familiar | 1088 |
| Discapacidad ≥33 % y edad ≥65 | 1089 |
| Ascendientes >75 o >65 con discapacidad | 1090 |
| Contratación indefinida empleado hogar | 0801; NIF empleado 0804 |
| Primera vivienda habitual jóvenes ≤35 | 1092 |
| Vivienda habitual por discapacidad | 1093 |
| Vivienda habitual con ayudas públicas | 1094 |
| Arrendamiento/cesión de uso vivienda habitual | 1095 (Anexo B.11, 1130) |
| Arrendamiento por actividad en municipio distinto | 1097; NIF arrendador 1096; NIF extranjero 1098 |
| Arrendamiento a precio de referencia | 1111 |
| Donaciones ecológicas | 1099 |
| Donaciones bienes Patrimonio Cultural Valenciano | 1100 |
| Donaciones conservación/restauración patrimonio | 1101 |
| Inversión directa titulares en patrimonio | 1102 |
| Donaciones fomento lengua valenciana | 1103 |
| Dos o más descendientes | 1104 |
| Material escolar | 1106 |
| Obras vivienda realizadas 2014–2015 | 1108; NIF ejecutor 1107 |
| Obras vivienda realizadas en el período | 1110; NIF ejecutor 1109 |
| Donaciones/cesiones culturales, científicas, deportivas no profesionales | 1112 |
| Abonos culturales | 1113 |
| Renovables hasta 2022 | 1114 (Anexo B.12) |
| Ayudas ERTE/reducción jornada COVID | 1169 |
| Donaciones I+D+i COVID | 1172 |
| Donaciones gastos crisis COVID | 1173 |
| Vehículos nuevos Orden 5/2020 | 1180 |
| Residencia en municipio riesgo despoblamiento | 1181 |
| Incremento coste financiación vivienda | 0805 |
| Tratamientos fertilidad | 0806 |
| Determinados gastos de salud | 1959 |
| Deporte/actividades saludables | 1960 (Anexo B.14, 2122) |
| Inversión en entidades nuevas | 1183 (Anexo B.11, 1136); arrastres 1961/1209/0807/1964 |
| Renovables desde 2023 | 1962 (Anexo B.12, 2001); arrastres 1958/1186/1963/2013/1965/0848 |
| Daños DANA vivienda habitual | 1702; arrastres 1185/1703 |
| Aportaciones a fondos propios de entidades por DANA | 1704 (Anexo B.14, 2148); arrastres 2012/1705 |
| Otras deducciones | 1121 |
| Total autonómico | 0564 = suma de [0801], [0805], [0806], [1083] a [1090], [1092] a [1095], [1097], [1099] a [1104], [1106], [1108], [1110] a [1114], [1169], [1172], [1173], [1180], [1181], [1183], [1121], [1702], [1704], [1959], [1960] y [1962] |

## 6. Datos y dependencias críticas

- Composición familiar, edades, nacimientos/adopciones, discapacidad, custodia, familia numerosa/monoparental y mínimos.
- Contratos de alquiler, municipio de trabajo, fianza, precio de referencia, titularidad, fechas y pago.
- Obras y ayudas de vivienda, certificados, titularidad, DANA, importe subvencionado y arrastres.
- Donaciones: entidad beneficiaria, registro, certificado, finalidad, fecha, valoración de cesiones y límites de cuota.
- Vehículos y renovables: categoría técnica, precio, factura, matrícula, instalación, autoconsumo, subvenciones y registro.
- Tratamientos de fertilidad, salud, deporte y gastos de cuidado: edad, diagnóstico, factura, pagos y límites.
- Inversiones en entidades: escritura, porcentaje, sede, actividad, condición de empresa emergente, empleo y mantenimiento.
- Deducciones por riesgo de despoblamiento: lista oficial anual de municipios beneficiarios del Fondo de Cooperación Municipal.

## 7. Estado de implementación

- Escala autonómica 2025: incorporada en Básica y Premium; coincide con AEAT y con el cuadro oficial de la Generalitat.
- Mínimo personal general 6.105 €: incorporado; los incrementos autonómicos familiares/discapacidad no están completos.
- Deducciones autonómicas: 0 de 41 implementadas en Básica y Premium.
- Las medidas COVID son históricas y las de DANA/inversión en entidades incluyen arrastres plurianuales; el motor debe distinguir generación, aplicación y saldo pendiente.
- Suite de regresión común: la última ejecución de GitHub Actions completó 69/69 pruebas correctas y 0 fallos en Node 22.

No se ha desplegado ningún cambio en producción ni se ha actualizado la función activa de Supabase. Todo el trabajo queda en la rama aislada.


## 8. Verificación de la escala autonómica 2025

La escala oficial AEAT 2025 se ha contrastado línea a línea con la tabla codificada en Básica y Premium. Los tipos marginales superiores son 22,5 % hasta 62.000 €, 25 % hasta 72.000 €, 26,5 % hasta 100.000 €, 27,5 % hasta 150.000 €, 28,5 % hasta 200.000 € y 29,5 % en adelante. La tabla antigua de ejercicios anteriores (22 %, 22,5 %, 23,5 %, etc.) no debe utilizarse en Renta 2025. Las cuotas acumuladas oficiales se reproducen: 72.000 € → 12.280 €; 100.000 € → 19.700 €; 150.000 € → 33.450 €; 200.000 € → 47.700 €; 250.000 € → 62.450 €.

Fuente oficial: AEAT, escala autonómica Comunitat Valenciana 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico/comunitat-valenciana.html
