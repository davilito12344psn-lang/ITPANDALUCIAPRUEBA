# Auditoría autonómica IRPF 2025 — Comunidad de Madrid

Estado: auditoría documental de las 23 deducciones autonómicas, escala, mínimos y casillas Modelo 100. No se ha implementado el motor completo de deducciones madrileñas. Básica y Premium incorporan la escala autonómica y el mínimo general propio de 5.956,65 €, pero no los incrementos familiares/discapacidad completos ni las 23 deducciones. La calculadora no equivale a Modelo 100 íntegro.

## 1. Fuentes oficiales

- AEAT, Manual práctico de Renta 2025, Comunidad de Madrid: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-madrid.html
- AEAT, escala autonómica 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico/comunidad-madrid.html
- AEAT, mínimos personales/familiares Madrid: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar/comunidad-madrid.html
- BOE, Decreto Legislativo 1/2010, de 21 de octubre, texto refundido de las disposiciones legales de Madrid en materia de tributos cedidos: https://www.boe.es/buscar/act.php?id=BOE-A-2010-19570
- BOE, Orden HAC/277/2026, Modelo 100 ejercicio 2025, Anexo B.7: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf

## 2. Parámetros autonómicos

### Escala autonómica

La escala de ambos motores coincide con AEAT y con el art. 1 del Decreto Legislativo 1/2010:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 13.362,22 € | 8,50 % |
| 19.004,63 € | 10,70 % |
| 35.425,68 € | 12,80 % |
| 57.320,40 € | 17,40 % |
| En adelante | 20,50 % |

### Mínimo personal y familiar autonómico

Madrid sí fija cuantías propias para 2025:

- Contribuyente: 5.956,65 €; incremento de 1.234,26 € si supera 65 años y adicional de 1.502,58 € si supera 75 años.
- Descendientes: 2.575,85 € primero; 2.897,83 € segundo; 4.400 € tercero; 4.950 € cuarto y siguientes; incremento de 3.005,16 € por descendiente menor de tres años.
- Ascendientes: 1.234,26 € por mayor de 65 años o persona con discapacidad, más 1.502,58 € por mayor de 75 años.
- Discapacidad: 3.219,81 € (33–64 %) o 9.659,44 € (≥65 %); incremento de asistencia de 3.219,81 € cuando proceda.

El motor incorpora el mínimo general 5.956,65 €, pero no todos los incrementos de edad, descendientes, ascendientes y discapacidad. No debe calcularse cuota autonómica definitiva para esos supuestos hasta implementar y validar los componentes restantes.

## 3. Inventario de las 23 deducciones autonómicas

1. **Nacimiento o adopción de hijos.** 721,70 € por hijo nacido/adoptado desde 1-1-2023; se aplica en el año del nacimiento/adopción y los dos siguientes. En partos/adopciones múltiples se incrementa en 721,70 € por cada hijo en el primer ejercicio. Para hechos anteriores a 2023 se mantiene 600 €. Requiere convivencia con el hijo; prorrateo entre progenitores en individuales. Doble límite: base del contribuyente ≤30.930 € individual / 37.322,20 € conjunta y unidad familiar ≤61.860 €.
2. **Adopción internacional.** 721,70 € por hijo adoptado internacionalmente. Si convive con ambos padres adoptivos, incremento del 50 %; prorrateo entre ambos en individuales. Compatible con nacimiento/adopción.
3. **Acogimiento familiar de menores.** 618,60 € primer menor; 773,25 € segundo; 927,90 € tercero y sucesivos. Acogimiento de urgencia, temporal, permanente o delegación de guarda preadoptiva, administrativo/judicial; el orden solo computa menores acogidos >183 días. Base general + ahorro ≤26.414,22 € individual / 37.322,20 € conjunta. Certificado de la consejería; prorrateo entre acogedores; no procede si la delegación preadoptiva da lugar a adopción en el mismo ejercicio.
4. **Acogimiento no remunerado de mayores de 65 años y/o discapacidad.** 1.546,50 € por persona mayor de 65 años o con discapacidad ≥33 %, conviviente >183 días sin contraprestación y sin ayudas/subvenciones de Madrid. Para mayores de 65, no parentesco hasta cuarto grado; la limitación no se aplica si la persona acogida tiene discapacidad ≥33 %. Base general + ahorro ≤26.414,22 € individual / 37.322,20 € conjunta. Certificación; prorrateo si varios contribuyentes tienen derecho.
5. **Cuidado de ascendientes.** 515,50 € por ascendiente mayor de 65 años o con discapacidad ≥33 % que genere derecho al mínimo por ascendientes. Prorrateo si varios contribuyentes pueden aplicar el mínimo.
6. **Arrendamiento de vivienda habitual.** 30 % de rentas, máximo 1.237,20 € individual o conjunta. Contribuyente menor de 40 años; base general + ahorro ≤26.414,22 € individual / 37.322,20 € conjunta; suma de bases de la unidad familiar ≤61.860 €. Rentas pagadas deben superar 20 % de la suma de bases general + ahorro. El contribuyente debe ser titular del contrato y tener resguardo de depósito de fianza en Agencia de Vivienda Social o denuncia por falta de entrega. Contrato debe cubrir necesidad permanente; un contrato de temporada puede valer si se extiende ≥1 año.
7. **Gastos derivados del arrendamiento de viviendas (arrendador).** 10 % de reparación/conservación, formalización de contratos, primas de seguro de daños/impagos y certificados de eficiencia energética; máximo 154,65 € anual, con independencia de número de inmuebles. No exige que esté arrendado en el ejercicio del gasto, pero debe acreditarse expectativa de alquiler; solo alquiler de vivienda LAU y fianza depositada.
8. **Arrendamiento de viviendas vacías.** 1.000 € por inmueble en el ejercicio de formalización del contrato. Propietario/usufructuario de vivienda vacía ≥1 año; contrato de vivienda LAU con duración efectiva ≥3 años (con reglas de prórroga/recontratación); arrendatario no cónyuge ni pariente hasta tercer grado; titular de máximo cinco inmuebles de vivienda (excluidos garajes/trasteros); fianza depositada; prorrateo por titularidad. Compatible con deducción por gastos de arrendamiento.
9. **Donativos a fundaciones y clubes deportivos.** 15 % de donaciones a fundaciones registradas en Madrid con fines culturales, asistenciales, educativos, sanitarios o análogos, y clubes deportivos elementales/básicos inscritos en el Registro de Asociaciones Deportivas. Base máxima 10 % de la base liquidable general + ahorro.
10. **Incremento de costes de financiación ajena para vivienda habitual por subida de tipos.** 25 % del exceso de intereses hipotecarios efectivamente satisfechos en cada mes sobre los que se habrían pagado aplicando a las condiciones del préstamo el Euríbor de diciembre de 2022 más el diferencial pactado. Cálculo mensual; máximo 300 €. Préstamo hipotecario para adquisición de vivienda habitual. Incompatible con deducción de intereses de préstamos para jóvenes menores de 30 años por los mismos intereses.
11. **Cambio de residencia a municipio en riesgo de despoblación.** 1.000 € en el año del traslado y el siguiente. Contribuyente menor de 35 años en el ejercicio del traslado; cambio a municipio madrileño con población <2.500 habitantes a 1 de enero del año anterior según INE, mediante adquisición onerosa de vivienda habitual o contrato de alquiler LAU con arrendador no familiar hasta tercer grado. Mantener residencia en municipio el año del traslado y los tres siguientes. Catálogo poblacional versionado por ejercicio.
12. **Adquisición de vivienda habitual en municipio en riesgo de despoblación.** 10 % del precio de adquisición (gastos/tributos inherentes, sin intereses); total prorrateado en décimas durante año de adquisición y nueve siguientes; máximo anual 1.546,50 €. Menor de 35 años en año de adquisición; compra/inversión desde 1-1-2024 en municipio con población <2.500 habitantes; mantener residencia y vivienda el año de adquisición y tres siguientes; base conjunta de unidad familiar ≤30.930 € por miembro. Compatible con traslado a municipio y préstamo joven; incompatible con vivienda por nacimiento/adopción para la misma inversión.
13. **Gastos educativos.** 15 % de gastos de escolaridad; 15 % de enseñanza de idiomas; 5 % de vestuario de uso exclusivo escolar. Escolaridad: segundo ciclo Infantil, Educación Básica Obligatoria y FP Básica (en centros privados no concertados, salvo gastos de primer ciclo infantil no cubiertos por precio público/privado autorizado). Idiomas en escuelas oficiales o como actividad extraescolar durante curso lectivo; no campamentos. Excluye libros, comedor, transporte. Límite por descendiente: 412,40 € por idiomas/vestuario; 927,90 € si hay escolaridad, o 1.031 € para primer ciclo Infantil. Base familiar general+ahorro ≤30.930 € por miembro; minorar becas/ayudas; descendiente con mínimo y convivencia; prorrateo entre padres.
14. **Cuidado de hijos menores de 3 años, mayores dependientes y personas con discapacidad.** 25 % de cuotas de Seguridad Social por empleado del hogar, máximo 463,95 €; 40 % y máximo 618,60 € si familia numerosa. Se aplica por meses en que concurra: hijo <3 con mínimo por descendientes; conviviente >65 con dependencia; conviviente con discapacidad ≥33 %; o discapacidad/dependencia propia del contribuyente. Empleador dado de alta como titular del hogar, empleado con al menos 40 h/mes; base familiar ≤30.930 € por miembro. Para hijo <3, empleador y otro progenitor realizan actividad y alta ≥183 días; para mayores/discapacidad, actividad ≥183 días o prestaciones/pensiones, con excepciones para discapacidad propia.
15. **Intereses de préstamos para adquisición de vivienda por jóvenes menores de 30 años.** 25 % de intereses hipotecarios pagados, máximo 1.031 €. Contribuyente menor de 30 años; solo intereses satisfechos hasta el mes anterior a cumplir 30. Si solo uno de los copropietarios cumple edad, solo él deduce su parte. Compatible con adquisición de vivienda en municipio de riesgo; incompatible con deducción por incremento de coste de financiación.
16. **Intereses de préstamos para estudios de Grado, Máster y Doctorado.** Importe íntegro de los intereses satisfechos por préstamos bancarios para estudios oficiales universitarios de Grado/Máster/Doctorado y títulos propios de Máster de entidad que también imparta títulos oficiales. El obligado al pago puede ser el contribuyente, cónyuge o descendiente con mínimo/anualidades por alimentos; el destino de fondos debe constar en contrato y acreditarse.
17. **Adquisición de vivienda habitual por nacimiento o adopción de hijos.** 10 % del precio real de adquisición y gastos/tributos inherentes (no gastos de préstamo), deducción total prorrateada en décimas durante año de compra y nueve siguientes; máximo anual 1.546,50 €. Adquisición como consecuencia del nacimiento/adopción; vivienda habitual; base familiar ≤30.930 € por miembro. No se confunde con deducción general por compra ni con la de municipio en riesgo.
18. **Obtención de condición de familia numerosa.** 50 % de cuota íntegra autonómica si categoría general, límite 6.186 € individual / 12.372 € conjunta; 100 % si categoría especial, límite 12.372 € individual / 24.744 € conjunta. Título vigente a devengo; base general + ahorro del conjunto familiar ≤30.930 € por miembro. Se aplica en el ejercicio de obtención de la condición y conforme a los límites del artículo.
19. **Familias con dos o más descendientes e ingresos reducidos.** 10 % de cuota íntegra autonómica una vez minorada por las demás deducciones estatales/autonómicas que se aplican sobre esa cuota (excepto la deducción por inversión de nuevos contribuyentes extranjeros, que va al final). Dos o más descendientes con mínimo por descendientes; suma de bases general + ahorro ≤24.744 €, agregando bases de contribuyentes con derecho por los mismos hijos y las de los descendientes.
20. **Inversión en nuevas entidades o de reciente creación.** 40 % de inversión en SA/SL, máximo 9.279 €; 50 % en SAL/SLL/cooperativas, máximo 12.372 €; 50 % en sociedades creadas/participadas por universidades/centros de investigación, máximo 12.372 €. Límites independientes por cada tipo de inversión. En general, participación familiar ≤40 %, mantenimiento mínimo tres años, entidad con domicilio social/fiscal en Madrid, actividad económica, al menos un empleado a jornada completa y facturación ≤1 millón; no funciones ejecutivas ni relación laboral. Requisitos especiales no aplican a sociedades universitarias/centros de investigación. Anexo B.11, casilla 1136.
21. **Fomento del autoempleo de jóvenes menores de 35 años.** 1.031 € por alta por primera vez en Censo de Empresarios, Profesionales y Retenedores. Menor de 35 a devengo; actividad principalmente en Madrid; permanencia en censo al menos un año. Se aplica en ejercicio del alta; en conjunta no se multiplica por número de miembros que cumplan.
22. **Inversiones en entidades cotizadas en el Mercado Alternativo Bursátil.** 20 % de cantidades invertidas en ampliación de capital u oferta pública de valores del segmento de empresas en expansión; máximo 10.310 €. Mantener acciones dos años; participación ≤10 % durante los dos años siguientes; sociedad con domicilio social y fiscal en Madrid y no patrimonial. Incompatible, para la misma inversión, con inversión en entidades nuevas y nuevos contribuyentes extranjeros. Anexo B.11, casilla 1142.
23. **Inversiones de nuevos contribuyentes procedentes del extranjero.** 20 % del valor de adquisición (gastos/tributos inherentes, excluidos intereses) de valores de deuda y participaciones en fondos propios de entidades, negociados o no. Persona física no residente en España durante los cinco años anteriores que traslade residencia a Madrid y adquiera condición de contribuyente desde 1-1-2024; mantener residencia fiscal en Madrid durante el período de mantenimiento. Inversión en año de traslado o siguiente; ciertos valores españoles pueden adquirirse el año anterior. Mantener inversión seis años; no ejercer funciones ejecutivas/de dirección ni relación laboral en entidad. Deducción aplicable en año de inversión y cinco siguientes por insuficiencia de cuota; incompatible con las deducciones por nuevas entidades y MAB para la misma inversión; se aplica después del resto de deducciones. Anexo B.7, casilla 2030, arrastres 2022/2023 y 2031/2032.

## 4. Casillas oficiales Modelo 100 2025 (Anexos B.6–B.7)

| Deducción | Casilla |
|---|---:|
| Nacimiento/adopción | 1039 |
| Adopción internacional | 1040 |
| Acogimiento familiar de menores | 1041 |
| Acogimiento no remunerado mayores/discapacidad | 1042 |
| Alquiler vivienda habitual | 1043 (Anexo B.11, 1130) |
| Gastos educativos | 1044 |
| Familias con dos o más descendientes ingresos reducidos | 1045 |
| Inversión en nuevas entidades | 1046 (Anexo B.11, 1136) |
| Autoempleo jóvenes | 1047 |
| Inversión MAB | 1048 (Anexo B.11, 1142) |
| Donativos fundaciones/clubes deportivos | 1049 |
| Cuidado hijos menores/dependientes/discapacidad | 1050; código cuenta cotización 2016 |
| Cuidado de ascendientes | 1115 |
| Gastos derivados del arrendamiento de viviendas | 1116 |
| Intereses préstamo vivienda jóvenes <30 | 1117 |
| Intereses préstamos estudios | 1118 |
| Vivienda por nacimiento/adopción | 1119; precio/cantidades 2017; año de adquisición 2018 |
| Obtención de condición de familia numerosa | 1120; fecha efectos título 2019 |
| Incremento de costes de financiación vivienda | 2020 |
| Arrendamiento de viviendas vacías | 2021 (Anexo B.13) |
| Cambio de residencia a municipio en riesgo | 2026 |
| Adquisición de vivienda en municipio en riesgo | 2027; precio 2028; año 2029 |
| Nuevos contribuyentes procedentes del extranjero | 2030; generado 2025: 2031; pendientes 2024/2025: 2022/2032 |
| Otras deducciones | 1051 |
| Total autonómico | 0564 = suma [1039] a [1051] + [1115] a [1120] + [2020] + [2021] + [2026] + [2027] + [2030] |

## 5. Datos y dependencias críticas

- Bases general/ahorro individuales y agregadas de unidad familiar; miembros, descendientes, edad, discapacidad, convivencia y mínimos.
- Edad del contribuyente y de los hijos, año de nacimiento/adopción, adopción internacional, acogimiento y certificado.
- Contrato de alquiler, titularidad, importe de renta, esfuerzo de renta >20 %, depósito de fianza, composición familiar.
- Propiedad/usufructo de viviendas vacías, año de vacancia, contratos, parentesco, número de inmuebles.
- Préstamos hipotecarios, condiciones, diferencial, Euríbor diciembre 2022, intereses pagados mes a mes; préstamos universitarios y destino contractual.
- Municipios con población <2.500 según INE a fecha de corte; residencia, compra/alquiler y permanencia.
- Gastos educativos por categoría, becas, centro, idioma, vestuario y facturas.
- Empleados del hogar: horas/mes, meses, alta, cotizaciones, titularidad del hogar, dependencia/discapacidad y prestaciones.
- Inversiones societarias: tipo societario, capital/voto, familiares vinculados, empleo, facturación, domicilio, actividad, permanencia y funciones.
- Nuevos contribuyentes extranjeros: residencia previa 5 años, fecha de traslado, activos, precio, gastos, mantenimiento 6 años y pérdidas de residencia.

## 6. Estado de implementación

- Escala autonómica 2025: incorporada en Básica y Premium; coincide con AEAT.
- Mínimo personal general 5.956,65 €: incorporado; los incrementos familiares/discapacidad no están completos.
- Deducciones autonómicas: 0 de 23 implementadas en Básica y Premium.
- Las deducciones madrileñas de nuevos residentes, familias numerosas y dos descendientes exigen cálculos de cuota y agregación familiar; no pueden implementarse como simple porcentaje sobre salario.
- Suite de regresión común: la última ejecución de GitHub Actions completó 72/72 pruebas correctas y 0 fallos en Node 22.

No se ha desplegado ningún cambio en producción ni se ha actualizado la función activa de Supabase. Todo el trabajo queda en la rama aislada.


## 7. Contraste oficial de escala y mínimos

El índice AEAT confirma 23 deducciones autonómicas. La escala de 2025 codificada en ambos motores coincide con los cinco tramos oficiales: 8,5 % hasta 13.362,22 €, 10,7 % hasta 19.004,63 €, 12,8 % hasta 35.425,68 €, 17,4 % hasta 57.320,40 € y 20,5 % en adelante. El mínimo personal general propio de Madrid es 5.956,65 €; existen incrementos autonómicos propios por edad y mínimos familiares/discapacidad que el motor no incorpora completos.

Las deducciones por cambio de residencia, adquisición en municipios de riesgo, financiación de vivienda, familias con dos o más descendientes y nuevos contribuyentes procedentes del extranjero requieren datos de hogar, residencia, fechas, composición familiar, cuota íntegra y arrastres. La deducción por nuevos contribuyentes extranjeros se aplica después del resto y mantiene saldos pendientes, por lo que no se debe sumar sin respetar el orden legal.

Fuentes:
- Índice AEAT de 23 deducciones: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-madrid.html
- Escala oficial Madrid 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico/comunidad-madrid.html
- Mínimos autonómicos Madrid 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar/comunidad-madrid.html
- Modelo 100 2025, Anexos B.6–B.7, casillas 1039–2032: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf
