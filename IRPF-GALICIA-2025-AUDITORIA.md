# Auditoría autonómica IRPF 2025 — Galicia

Estado: auditoría documental de las 25 deducciones autonómicas, escala, mínimos y casillas del Modelo 100. No se ha implementado el motor completo de deducciones gallegas. Básica y Premium incorporan la escala autonómica y el mínimo general de 5.789 €, pero no los mínimos familiares/discapacidad completos ni las 25 deducciones. La calculadora no equivale a Modelo 100 íntegro.

## 1. Fuentes oficiales

- AEAT, Manual práctico de Renta 2025, Galicia: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-galicia.html
- AEAT, escala autonómica 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico.html
- AEAT, mínimos autonómicos Galicia: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar.html
- BOE, Decreto Legislativo 1/2011, de 28 de julio, texto refundido de tributos cedidos de Galicia: https://www.boe.es/buscar/act.php?id=BOE-A-2011-18161
- BOE, Orden HAC/277/2026, Modelo 100 2025, Anexo B.6: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf

## 2. Parámetros autonómicos

### Escala autonómica

La escala de ambos motores coincide con AEAT y con el art. 4 del texto refundido:

| Base liquidable hasta | Tipo marginal |
|---:|---:|
| 12.985,35 € | 9,00 % |
| 21.068,60 € | 11,65 % |
| 35.200 € | 14,90 % |
| 60.000 € | 18,40 % |
| En adelante | 22,50 % |

### Mínimo personal y familiar autonómico

Galicia sí fija mínimos propios para 2025:

- Contribuyente: 5.789 €; incremento de 1.199 € si supera 65 años y adicional de 1.460 € si supera 75 años.
- Descendientes: 2.503 € primero; 2.816 € segundo; 4.172 € tercero; 4.694 € cuarto y siguientes; incremento de 2.920 € por cada descendiente menor de tres años.
- Ascendientes: 1.199 € por ascendiente mayor de 65 años o con discapacidad, más 1.460 € si supera 75 años.
- Discapacidad: 3.129 € por grado 33–64 % y 9.387 € por grado ≥65 %; incremento de asistencia de 3.129 € cuando proceda.

El motor incorpora 5.789 € como mínimo personal general, pero no todos los incrementos de edad, descendientes, ascendientes y discapacidad. No debe calcular cuota autonómica definitiva cuando se necesiten esos componentes hasta implementarlos y probarlos.

## 3. Inventario de las 25 deducciones autonómicas

1. **Nacimiento o adopción de hijos.** En el año de nacimiento/adopción: base imponible general + ahorro menos mínimo personal/familiar ≤22.000 €: 360 € primer hijo, 1.200 € segundo, 2.400 € tercero y siguientes. Si supera 22.000 €: 300 € por hijo; 360 € por hijo en parto múltiple. Se incrementa un 20 % en municipios de menos de 5.000 habitantes y municipios fusionados/incorporados. Se aplica también en los dos ejercicios siguientes si el hijo convive al devengo: hasta 22.000 €, mismas cuantías; entre 22.000,01 y 31.000 €, 300 € por hijo; más de 31.000 €, 0 €. Se duplica si el nacido/adoptado tiene discapacidad ≥33 %. Prorrateo entre progenitores; se mantienen en 2025 derechos de hijos nacidos en 2023/2024.
2. **Familias con dos hijos.** 250 € si ambos hijos generan mínimo por descendientes; 500 € si el contribuyente o alguno de los hijos tiene discapacidad ≥65 %. Prorrateo entre contribuyentes con derecho. Incompatible con deducción por familia numerosa.
3. **Familia numerosa.** 250 € si familia de hasta dos hijos; 400 € si categoría especial de hasta dos hijos; incremento de 250 € por cada hijo adicional. Se duplica si el contribuyente o descendiente con derecho tiene discapacidad ≥65 %. Título vigente al devengo; prorrateo entre contribuyentes. Incompatible con deducción por familias con dos hijos.
4. **Cuidado de hijos menores.** 30 % de gastos por empleado de hogar o escuela infantil 0–3 por motivos laborales; máximo 400 €, o 600 € con dos o más hijos de tres o menos años. Ambos padres deben ejercer actividad y estar dados de alta; empleado del hogar en Sistema Especial; base imponible general + ahorro menos mínimo personal/familiar ≤22.000 € individual / 31.000 € conjunta. Prorrateo entre contribuyentes.
5. **Contribuyentes ≥65 años con discapacidad y necesidad de ayuda de terceros.** 10 % de cantidades pagadas a terceros por persona de ≥65 años con discapacidad ≥65 % que necesite asistencia; máximo 600 €. Se equiparan incapacidad judicial/curatela representativa y dependencia severa/gran dependencia reconocida. Base general + ahorro menos mínimo ≤22.000/31.000 € individual/conjunta; excluye usuarios de residencias públicas o concertadas.
6. **Alquiler de vivienda habitual.** 10 % de rentas, máximo 300 € por contrato/año; 20 % y máximo 600 € si hay dos o más hijos menores. Se duplican porcentajes/límites si arrendatario tiene discapacidad ≥33 %. Contribuyente ≤35 años a devengo; contrato posterior a 1-1-2003; fianza depositada en IGVS o denuncia si el arrendador no entrega justificante; base general + ahorro ≤22.000 € tanto individual como conjunta. Prorrateo entre titulares; gananciales 50 % aunque contrato esté a nombre de uno.
7. **Nuevas tecnologías en hogares gallegos.** 30 % de cuota de alta y mensualidades de acceso a Internet de alta velocidad, máximo 100 €. Solo en ejercicio de contratación, uso exclusivo del hogar y no afecto a actividad profesional/empresarial. En gananciales, límite 50 € por cónyuge si ambos tienen derecho y el contrato está a nombre de uno; si cada uno es titular de línea, cada uno puede aplicar el límite completo.
8. **Acogimiento de menores.** 300 € por menor en acogimiento familiar simple/temporal, permanente, provisional o preadoptivo/delegación de guarda, administrativo o judicial, formalizado por Xunta. No procede si la adopción se produce en el mismo ejercicio; en ese caso se aplica nacimiento/adopción. Prorrateo entre cónyuges/parejas de hecho que declaren individualmente.
9. **Inversión en nuevas entidades.** 30 % de inversión en capital de SA/SL/sociedades laborales/cooperativas, máximo 6.000 €. Participación familiar entre 1 % y 40 % durante tres años; domicilio social/fiscal y actividad económica en Galicia; al menos una persona a jornada completa residente en Galicia durante tres años; ampliación de capital de entidad de hasta tres años y aumento de plantilla media con residencia gallega; escritura pública; mantenimiento de participación tres años.
10. **Inversión en nuevas entidades y su financiación.** 30 % de adquisición de capital, préstamos y garantías personales otorgados en el ejercicio de constitución/ampliación; límite conjunto 20.000 €. Para préstamo/garantía no se exige participación, pero si existe no puede superar 40 %; préstamo/garantía >1 % del patrimonio neto; plazo mínimo tres años. Entidad gallega con actividad económica, empleo y condiciones de plantilla; escritura pública; incompatibilidad con las deducciones de inversión en MAB, agrarias y proyectos especiales por la misma inversión.
11. **Inversión en acciones de empresas que cotizan en segmento de expansión del MAB.** 15 % de cantidades invertidas en ampliación de capital; máximo 4.000 €. El importe calculado se prorratea por partes iguales en ejercicio de inversión y tres ejercicios siguientes. Participación ≤10 %, mantenimiento de acciones tres años, domicilio social/fiscal gallego y actividad real.
12. **Donaciones para investigación e innovación.** 25 % de donativos monetarios a centros de investigación adscritos a universidades gallegas, centros promovidos/participados por Galicia y entidades sin ánimo de lucro de investigación y difusión del conocimiento. Límite 10 % de cuota íntegra autonómica; justificación documental.
13. **Instalaciones renovables de climatización/agua caliente en vivienda habitual.** 5 % de cantidades por sistemas de energía renovable para autoconsumo; máximo 280 € por contribuyente. Instalación registrada por instalador habilitado en Oficina Virtual de Industria (OVI), vivienda habitual, pago bancario/no efectivo y código de instalación.
14. **Rehabilitación de inmuebles en centros históricos.** 15 % de cantidades invertidas por propietario en inmueble situado en centro histórico incluido en Orden 1-3-2018; máximo 9.000 €. Obras con licencia y reconstrucción/consolidación estructural cuyo coste exceda del 25 % del precio de adquisición o valor de mercado, descontado el suelo; certificado municipal de inclusión en centro histórico.
15. **Inversión en empresas agrarias.** 20 % de inversiones/aportaciones no dinerarias, préstamos, garantías y cuentas en participación a sociedades de fomento forestal, entidades agrarias/cooperativas de actividad agraria exclusiva o entidades de recuperación de tierras agrarias; límite conjunto 20.000 €. Escritura pública; mantenimiento de inversiones y garantías cinco años; financiación con vencimiento ≥5 años y amortización anual ≤20 %; no funciones ejecutivas ni relación laboral durante diez años (salvo sociedades laborales/cooperativas). Incompatible con otras deducciones de inversión por la misma operación.
16. **Subvenciones por daños de incendios forestales 2025 (PEIFOGA Situación 2).** Deducción equivalente a aplicar los tipos medios de gravamen al importe de la ayuda/subvención autonómica por daños de incendios forestales del verano/otoño de 2025 integrada en la base imponible general, conforme al Decreto 76/2025.
17. **Obras de eficiencia energética en edificios/viviendas.** 15 % de cantidades pagadas, base máxima 9.000 € por contribuyente; 100 % de honorarios del certificado energético y tasas, máximo único 150 € por certificado/inscripción, prorrateado por titularidad. Propietario/nudo propietario; obras deben subir al menos una letra en eficiencia energética; registro del certificado e informe técnico antes del plazo de declaración; pago por tarjeta/transferencia/cheque/ingreso, nunca efectivo. Incompatible por mismas cantidades con renovables y Aldeas Modelo.
18. **Ayudas a deportistas de alto nivel de Galicia.** Deducción igual a aplicar tipos medios de gravamen al importe de ayuda/subvención pública autonómica integrada en base general. Deportista de alto nivel reconocido por resolución autonómica; ayuda para actividad deportiva que no genere rendimientos de actividad económica.
19. **Adquisición/rehabilitación de viviendas en proyectos de Aldeas Modelo.** 15 % de cantidades satisfechas por adquisición desde 1-1-2021 o rehabilitación iniciada desde esa fecha en terrenos integrados en proyectos Aldeas Modelo. Vivienda destinada a residencia habitual o esporádica del contribuyente. Base máxima 9.000 € anual si construcción destinada a habitual; 4.500 € en otros casos. Rehabilitación con permisos y coste global >25 % del valor de adquisición/mercado descontado suelo. Incompatible con renovables y eficiencia energética por mismas cantidades.
20. **Inversión en entidades de proyectos de especial interés público/social/económico.** 20 % de inversiones en acciones/participaciones por constitución/ampliación de entidades cuyo objeto exclusivo sean proyectos declarados de especial interés por Ley 2/2024, incluidos proyectos de producción de energía renovable e infraestructuras asociadas. Base máxima 10.000 € por entidad, independiente del número de ejercicios; incompatible con otras deducciones autonómicas por la misma inversión. Anexo B.13.
21. **Adecuación de inmueble vacío para arrendamiento como vivienda.** 15 % de reparación/conservación, certificado energético, gestoría, impuestos de obra, altas de suministros, publicidad y formalización del contrato. Base máxima total 9.000 € por vivienda; base anual 3.000 €, exceso arrastrable dos ejercicios. Si se adecúan 2–3 viviendas simultáneamente, base máxima total anual 6.000 € y arrastre hasta cuatro ejercicios. Vivienda vacía ≥1 año antes de iniciar obras; obras concluidas en ≤2 años; alquiler en ≤6 meses; contrato efectivo ≥3 años. Facturas, pagos y prorrateo por titularidad. Anexo B.15; saldos pendientes 0981.
22. **Arrendamiento de viviendas vacías.** 500 € por vivienda, en primer ejercicio en que se formaliza contrato. Vivienda en Galicia vacía ≥1 año; contrato LAU efectivo ≥3 años; renta inicial ≤700 €/mes; arrendatario no cónyuge ni pariente hasta tercer grado; contribuyente propietario/usufructuario de máximo tres viviendas arrendables, excluida habitual. Prorrateo por titularidad. Anexo B.13; saldos pendientes 0982.
23. **Ayudas/subvenciones a personas con ELA o fenotipos.** Deducción equivalente a aplicar tipos medios de gravamen al importe de la ayuda/subvención pública para personas diagnosticadas de ELA que se integre en la base imponible general.
24. **Libros de texto y material escolar.** 15 % de libros y material escolar para Primaria, ESO y Educación Especial. Máximo 105 € por descendiente matriculado; gasto de material escolar máximo 300 € por período, y 150 € para material deportivo de Educación Física. Para ejercicio 2025 solo facturas emitidas 1-7-2025 a 31-12-2025; descendientes con mínimo por descendientes, matriculados en centros sostenidos con fondos públicos; renta per cápita familiar ≤30.000 €. Excluye ordenadores/tabletas/teléfonos, uniformes salvo ropa deportiva de EF, comedor/transporte y actividades extraescolares. Se descuenta cualquier ayuda/subvención pública.
25. **Ayudas a personas afectadas por talidomida (1950–1985).** Deducción equivalente a aplicar tipos medios de gravamen al importe de la ayuda pública por talidomida integrada en base imponible general; aplicable a ayudas percibidas e integradas desde 2023.

## 4. Casillas oficiales Modelo 100 2025 (Anexo B.6)

| N.º | Deducción | Casilla |
|---:|---|---:|
| 1 | Nacimiento/adopción | 1021 |
| 2 | Familias con dos hijos | 0822 |
| 3 | Familia numerosa | 1022 |
| 4 | Cuidado de hijos menores | 1023 |
| 5 | Discapacidad ≥65 años y ayuda de terceros | 1024 |
| 6 | Nuevas tecnologías en hogares gallegos | 1025 |
| 7 | Alquiler por contribuyentes ≤35 años | 1026 (Anexo B.11, 1130) |
| 8 | Acogimiento de menores | 1027 |
| 9 | Inversión en entidades nuevas | 1028 (Anexo B.11, 1136) |
| 10 | Inversión en entidades nuevas y financiación | 1029 (Anexo B.11, 1148) |
| 11 | Inversión en acciones MAB | 1030 (Anexo B.11, 1142) |
| 12 | Donaciones I+D+i | 1031 |
| 13 | Instalaciones renovables autoconsumo | 1032; código OVI 1033 |
| 14 | Rehabilitación en centros históricos | 1034 |
| 15 | Inversión empresas agrarias | 1035 (Anexo B.11, 1154) |
| 16 | Obras de eficiencia energética | 0825; certificados 0826 y 0827 |
| 17 | Ayudas a deportistas alto nivel | 0828 |
| 18 | Viviendas en proyectos Aldeas Modelo | 0230 |
| 19 | Inversión proyectos de especial interés | 1077 (Anexo B.13, 2083) |
| 20 | Adecuación inmueble vacío para alquiler | 1078 (Anexo B.15); generado 0829; pendiente 0981 |
| 21 | Arrendamiento de viviendas vacías | 1036 (Anexo B.13); generado 1037; pendiente 0982 |
| 22 | Ayudas por incendios forestales 2025 | 2238 |
| 23 | Ayudas a personas con ELA | 2239 |
| 24 | Libros de texto y material escolar | 2240 |
| 25 | Ayudas a personas afectadas por talidomida | 2241 |
| — | Otras deducciones | 1038 |
| — | Total autonómico | 0564 = suma [1021] a [1032] + [1034] + [1035] + [1038] + [0825] + [0828] + [0230] + [0822] + [1077] + [1078] + [1036] + [2238] a [2241] |

Las deducciones por adecuación de inmueble vacío y arrendamiento de viviendas vacías tienen saldos pendientes específicos; no se deben perder al pasar al ejercicio siguiente.

## 5. Dependencias de datos y riesgos

- Mínimos autonómicos familiares: Galicia no usa la tabla estatal para todos los componentes; deben aplicarse importes propios y su incremento por menores de tres años.
- Hijos y familia: orden de nacimiento, convivencia a devengo, discapacidad, título de familia numerosa, prorrateo, municipios pequeños y ayudas.
- Alquiler: edad, contrato posterior a 1-1-2003, fianza IGVS, renta, hijos menores, discapacidad y titularidad.
- Inversiones: escrituras, porcentaje familiar, capital/voto, domicilio/actividad, empleo y mantenimiento de 3/5/10 años; préstamos/garantías y compatibilidades.
- Renovables/eficiencia: código OVI, titularidad, autoconsumo, certificados, salto de letra, facturas, pago bancario y registro.
- Aldeas Modelo: localización georreferenciada del proyecto oficial, fecha de adquisición/inicio de obra y destino residencial.
- Viviendas vacías: vacancia previa, obras, fecha de finalización, plazo de puesta en alquiler, renta, parentesco, número de viviendas y arrastres.
- ELA/incendios/deportistas/talidomida: ayuda pública, importe integrado en base general y tipos medios de gravamen.

## 6. Estado de implementación

- Escala autonómica 2025: incorporada en Básica y Premium; coincide con AEAT.
- Mínimo personal general 5.789 €: incorporado en ambos motores; los incrementos de edad, descendientes, ascendientes y discapacidad siguen pendientes.
- Deducciones autonómicas: 0 de 25 implementadas en Básica y Premium.
- Suite de regresión común: la última ejecución de GitHub Actions completó 70/70 pruebas correctas y 0 fallos en Node 22.

No se ha desplegado ningún cambio en producción ni se ha actualizado la función activa de Supabase. Todo el trabajo queda en la rama aislada.


## 7. Contraste oficial de escala y novedades del ejercicio

El índice AEAT confirma 25 deducciones autonómicas. La escala de 2025 codificada en ambos motores coincide con la publicada por la AEAT: 9 % hasta 12.985,35 €, 11,65 % hasta 21.068,60 €, 14,9 % hasta 35.200 €, 18,4 % hasta 60.000 € y 22,5 % en adelante. El mínimo personal general de 5.789 € y los mínimos autonómicos por descendientes/ascendientes/discapacidad deben calcularse según las cuantías propias gallegas; el motor solo tiene el mínimo general base.

Hay deducciones nuevas o de especial aplicación en 2025 que no deben omitirse: subvenciones por incendios forestales PEIFOGA Situación 2 (Decreto 76/2025), ayuda a deportistas de alto nivel, inversiones en proyectos de especial interés público/social/económico, adecuación de viviendas vacías al alquiler, arrendamiento de viviendas vacías, ayuda ELA y ayuda a afectados por talidomida. Las ayudas públicas se calculan aplicando tipos medios de gravamen al importe integrado en la base imponible general; no son porcentajes fijos.

Fuentes directas:
- Índice AEAT de 25 deducciones: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-autonoma-galicia.html
- Escala Galicia 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico/comunidad-autonoma-galicia.html
- Modelo 100 2025, Anexo B.6, casillas 1021–2241 y anexos B.11/B.13/B.15: https://www.boe.es/buscar/pdf/2026/BOE-A-2026-7041-consolidado.pdf
