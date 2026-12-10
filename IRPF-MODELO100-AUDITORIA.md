# Auditoría IRPF / Modelo 100 — ejercicio 2025

Fecha de auditoría inicial: 10/12/2026  
Rama de trabajo: `feature/irpf-modelo100-ccaa-audit`  
Referencia fiscal principal: Manual práctico de Renta 2025, AEAT, partes 1 y 2; Modelo D-100 oficial y normativa estatal/autonómica aplicable.

## 1. Alcance real encontrado antes de corregir

### Calculadora básica
- Estimación simplificada de rendimientos dinerarios del trabajo.
- No es una confección del Modelo 100.
- Solo contempla contribuyente individual de 18 a 64 años, sin otras rentas, descendientes, ascendientes, discapacidad ni retribuciones en especie.
- Antes de esta auditoría solo estaba parametrizada para Andalucía. En esta rama se ha ampliado a las 15 comunidades autónomas de régimen común para el cálculo limitado de cuota general.

### Simulador Premium
- Asistente de seis apartados con cálculo en Edge Function.
- El motor realmente implementado solo calcula un supuesto de rendimientos dinerarios del trabajo del ejercicio 2025, individual, 18–64 años, sin descendientes, ascendientes, discapacidad, retribuciones en especie, otras rentas, reducciones ni deducciones.
- Los campos de otras rentas, aportaciones y donativos no significan que esos conceptos se calculen: el motor los rechaza cuando tienen importe distinto de cero.
- El ejercicio 2026 se bloquea expresamente por no disponer todavía de un módulo anual verificado.
- La vista de Modelo 100 es una recreación interactiva, no el formulario oficial completo.

## 2. Incidencias detectadas y correcciones en esta rama

1. **Escala autonómica de la Comunitat Valenciana:** se revisó una posible desalineación de tramos. La comprobación de las cuotas acumuladas oficiales confirmó que la tabla original ya era correcta: 12.280 € a 72.000 €, 19.700 € a 100.000 €, 33.450 € a 150.000 € y 47.700 € a 200.000 €. Se conserva la secuencia oficial de tipos marginales.
2. **Mínimo personal autonómico:** el motor Premium solo tenía valores cargados para seis comunidades y bloqueaba las otras nueve aun cuando en varias de ellas se aplica el mínimo estatal general. Se ha completado la tabla de los 15 territorios de régimen común para el supuesto básico de edad 18–64 y sin circunstancias familiares/discapacidad.
3. **Ascendientes:** la interfaz no preguntaba por ascendientes, aunque el motor afirmaba que no los había. Se ha añadido el campo y se envía al servidor; cualquier valor distinto de cero mantiene el cálculo bloqueado hasta implementar el mínimo correspondiente.
4. **Cotizaciones superiores al salario:** el servidor no rechazaba expresamente ese dato imposible para este supuesto y podía devolver una liquidación engañosa. Ahora bloquea el cálculo.
5. **Validación de edades y número de familiares:** se exige que sean números enteros.
6. **Precisión monetaria:** se ha incorporado redondeo monetario a céntimos en la reducción por rendimientos del trabajo, bases intermedias, cuotas estatal/autonómica y saldo, tanto en Básica como en Premium.

Estas correcciones están en la rama de trabajo y **no se han desplegado en producción**.

## 3.1. Comprobaciones técnicas de la primera corrección

- Se han comprobado las 17 escalas territoriales (15 comunidades autónomas de régimen común más Ceuta y Melilla) en el código de la calculadora Básica y en la Edge Function Premium.
- Las dos tablas contienen exactamente los mismos 17 territorios y sus límites son estrictamente crecientes, con tramo final abierto.
- Se ha comprobado que el mapa de mínimos generales contiene 17 territorios y coincide entre Básica y Premium. Esta consistencia interna no sustituye la verificación oficial de cada escala y mínimo; por ahora se han contrastado de forma completa Andalucía y las especialidades de Ceuta/Melilla, y se han realizado comprobaciones puntuales de Aragón y Comunitat Valenciana; la escala y el mínimo general de Aragón también se han contrastado con el Manual AEAT 2025; la auditoría exhaustiva de las demás comunidades sigue pendiente.
- La escala valenciana coincide con la tabla oficial AEAT 2025 y reproduce las cuotas acumuladas oficiales en los umbrales de 72.000 €, 100.000 €, 150.000 € y 200.000 €.
- Se ha contrastado además el ejemplo oficial de Aragón: para una base liquidable general de 23.900 € y mínimo de 5.550 €, el cálculo reproduce 2.140,50 € de cuota estatal general y 2.094,64 € de cuota autonómica general.
- Se han comprobado la presencia del campo de ascendientes en la interfaz Premium, su envío al servidor y los bloqueos de validación.
- Estas son pruebas de consistencia de datos y validación; todavía no equivalen a una batería completa de casos fiscales contra Renta WEB.

## 3.2. Inventario inicial de deducciones de Andalucía (orden de auditoría)

El Manual AEAT 2025 relaciona 17 deducciones autonómicas andaluzas que deben revisarse individualmente: vivienda habitual protegida/personas jóvenes; alquiler de vivienda habitual; nacimiento, adopción o acogimiento; adopción internacional; familia monoparental; familia numerosa; gastos educativos; discapacidad del contribuyente; cónyuge o pareja con discapacidad; asistencia a personas con discapacidad; ayuda doméstica; inversión en acciones/participaciones de nuevas sociedades; defensa jurídica laboral; donativos ecológicos; ejercicio físico y deporte; gastos veterinarios; familias con enfermedad celíaca diagnosticada.

La guía web actual agrupa varias de estas materias y no calcula automáticamente sus requisitos ni importes. Se ha creado una auditoría normativa detallada de las 17 deducciones de Andalucía 2025 en `IRPF-ANDALUCIA-2025-AUDITORIA.md`. La documentación identifica cuantías, límites, requisitos, incompatibilidades y dependencias de datos. Andalucía: las diecisiete deducciones están implementadas en Premium bajo supuestos y confirmaciones restringidos; se han añadido los datos de discapacidad/asistencia de ascendientes y descendientes y la captura de cuota fija/CCC para completar la deducción de asistencia. La suite CI de 54 pruebas se ejecuta en GitHub Actions; la última ejecución completó 54/54 correctas y 0 fallos en Node 22, incluida la prueba específica de escala/mínimo de Castilla y León. La validación completa contra Renta WEB sigue pendiente. La revisión normativa ha corregido también la elegibilidad y el tope de alquiler para personas con discapacidad. Aragón: escala y mínimo contrastados; catorce de sus diecinueve deducciones están implementadas en Premium (cuidado de dependientes 0869; vivienda protegida por víctimas del terrorismo 0871; donaciones ecológicas/I+D 0870; inversión MAB 0872; inversión en entidades nuevas 0873; vivienda en núcleo rural 0874; alquiler por dación en pago 0876; mayores de 70 años 0878; inversión en economía social 0879; residencia en asentamiento de riesgo extremo 1850; primer/segundo hijo en municipio pequeño 0880; tercer hijo o sucesivos 0866; hijo nacido/adoptado con discapacidad 0867; adopción internacional 0868); las otras cinco siguen pendientes. La Básica incluye nueve deducciones aragonesas; Premium añade cuidado de dependientes, primer/segundo hijo en municipio pequeño, tercer hijo o sucesivos, hijo nacido/adoptado con discapacidad y adopción internacional, que requieren datos familiares y no están en Básica. La Premium permite incluir ascendientes para mínimos estatales y autonómicos y aplica 150 € por cuidado de dependientes bajo confirmación estricta; el Modelo 100 requiere completar los datos auxiliares del apartado 10.2.4 (número de dependientes y contribuyentes con derecho). Las pruebas de integración de la Edge Function desplegada siguen pendientes. La función activa de Supabase no se ha actualizado con esta lógica para preservar el aislamiento de producción.

## 3. Territorios y límites

Auditorías específicas: `IRPF-ANDALUCIA-2025-AUDITORIA.md` (17 deducciones con fórmula/captura Premium bajo alcance limitado) y `IRPF-ARAGON-2025-AUDITORIA.md` (19 deducciones inventariadas; 10 implementadas en Premium y 9 en Básica).

- Se incluyen 15 comunidades autónomas de régimen común: Andalucía, Aragón, Asturias, Illes Balears, Canarias, Cantabria, Castilla-La Mancha, Castilla y León, Cataluña, Extremadura, Galicia, Comunidad de Madrid, Región de Murcia, La Rioja y Comunitat Valenciana.
- País Vasco y Navarra tienen regímenes forales propios y no deben calcularse con las escalas comunes.
- Ceuta y Melilla se incorporan como territorios diferenciados, no como comunidades autónomas: se utiliza la escala especial del artículo 65 LIRPF / disposición adicional 32.ª para el ejercicio 2025, con tipos marginales del 9,5%, 12%, 15%, 18,5% y 22,5% desde los umbrales oficiales de 12.450 €, 20.200 €, 35.200 € y 60.000 €. El mínimo general usado en el supuesto limitado es 5.550 €.
- Corrección normativa importante: la deducción del 60% por rentas obtenidas en Ceuta/Melilla no se aplica a rendimientos del trabajo de contribuyentes no residentes en esas ciudades. La AEAT excluye expresamente esos rendimientos para no residentes. En el supuesto salarial limitado, la deducción solo se ofrece cuando el territorio de residencia habitual seleccionado es Ceuta o Melilla y todos los trabajos se han realizado efectivamente allí. Se elimina el supuesto anterior de residencia en Andalucía con salario obtenido en Ceuta, que no era legalmente deducible.
- No se ha implementado la extensión de la deducción a rentas obtenidas fuera de Ceuta/Melilla para residentes durante al menos tres años, ni la comprobación de que un tercio del patrimonio neto se encuentre en la ciudad. Tampoco se calculan otros tipos de renta. La casilla de confirmación solo aparece cuando se selecciona Ceuta o Melilla como residencia habitual; si existen rendimientos mixtos, esta versión no calcula el prorrateo.
- La escala y la deducción están implementadas en los archivos de la rama; la Edge Function de producción de Supabase no se ha desplegado ni modificado en vivo.

## 4. Prueba específica de Ceuta y Melilla

- Se incorporaron Ceuta y Melilla en los selectores de Básica y Premium, con sus escalas específicas de 2025.
- Se incorporó el mínimo general de 5.550 € para el supuesto de contribuyente de 18 a 64 años sin descendientes ni ascendientes. Premium añade para Andalucía 2025 los mínimos por discapacidad propia: estatal 3.000/9.000 € y andaluz 3.130/9.390 €, con incremento por asistencia/movilidad conforme al grado.
- Se incorporó el campo de confirmación de rentas del trabajo efectivamente realizadas en la ciudad, visible únicamente cuando la residencia habitual seleccionada es Ceuta o Melilla; el servidor rechaza la marca si se envía desde otro territorio.
- Se transmitió el indicador al motor Premium y se muestra la deducción en el resultado.
- Prueba funcional local de la Calculadora Básica: supuesto de 30.000 € de salario, 2.000 € de Seguridad Social, 2.000 € de otros gastos y trabajo realizado en Ceuta: cuota íntegra conjunta 4.911,00 €, deducción 2.946,60 € y diferencia previa a otras deducciones 1.964,40 € antes de retenciones. Se repitió la prueba con Melilla y se verificó la ruta de cálculo.
- Pruebas estáticas de integración: selectores, casillas, envío del indicador, tabla territorial, cálculo de deducción y renderizado de resultados. La batería también comprueba igualdad de las 17 escalas y los mínimos personales base entre Básica y Premium (sin circunstancias familiares ni discapacidad), límites crecientes y tramo final infinito. Parseo sintáctico de los dos archivos JavaScript del navegador superado. Se añadió una batería persistente de regresión en `tests/irpf-modelo100.test.cjs` y un flujo CI dedicado (`.github/workflows/irpf-modelo100-tests.yml`); la última ejecución de GitHub Actions en Node 22 completó 54 pruebas, 54 correctas y 0 fallos; incluye pruebas específicas de escala y mínimos autonómicos de Asturias, Illes Balears, Canarias, Cantabria, Castilla-La Mancha y Castilla y León. Incluye supuestos de Andalucía, Ceuta, Melilla, deducciones, mínimos familiares, Aragón y el ejemplo AEAT de la DA 61. También se validaron el reparto de la factura de defensa jurídica, los topes de las diecisiete deducciones andaluzas y los mínimos por descendientes en Andalucía, el límite de cuota autonómica, la visibilidad/reset del formulario Premium y el parseo sintáctico de los dos JavaScript del navegador. Se incorporó además la deducción estatal de 2025 por obtención de rendimientos del trabajo (DA 61 LIRPF, casilla 0414) en Básica y Premium; la Básica reproduce el ejemplo AEAT de 16.500 € de rendimientos íntegros y 1.200 € de Seguridad Social, con deducción limitada a la cuota íntegra total de 187,19 €.
- Pendiente: ejecutar pruebas de integración de la Edge Function en un entorno desplegado de pruebas; la función activa en Supabase sigue en versión 7 y no se ha actualizado para no alterar producción. El cliente Premium de esta rama comprueba los campos de versión nuevos y bloquea el resultado si detecta un motor desactualizado.

## 5. Pendiente para poder hablar de un Modelo 100 completo

La calculadora todavía no integra, entre otros bloques:
- Rendimientos del capital inmobiliario con detalle de ingresos, gastos, amortizaciones, reducciones y arrendamientos.
- Capital mobiliario y base imponible del ahorro.
- Actividades económicas en estimación directa normal/simplificada y objetiva, con sus reglas específicas.
- Imputaciones de rentas inmobiliarias y demás regímenes especiales.
- Ganancias y pérdidas patrimoniales, exenciones, reinversiones, integración y compensación.
- Reducciones de la base general y del ahorro, incluidos límites de aportaciones y tributación conjunta.
- Mínimos personales y familiares completos: edad, descendientes, ascendientes, discapacidad, anualidades por alimentos y prorrateos.
- Cuotas estatal y autonómica de la base general y del ahorro, especialidades y deducciones generales.
- Deducciones autonómicas de cada una de las 15 comunidades, con requisitos, bases, límites, incompatibilidades, convivencia, residencia y justificación.
- Retenciones, ingresos a cuenta, pagos fraccionados, deducciones de cuota líquida, cuota diferencial y resultado final.
- Mapeo completo y validado de casillas del Modelo D-100.

## 6. Orden de auditoría autonómica

Se seguirá el orden del Manual AEAT 2025:
1. Andalucía
2. Aragón
3. Principado de Asturias
4. Illes Balears
5. Canarias
6. Cantabria
7. Castilla-La Mancha
8. Castilla y León
9. Cataluña
10. Extremadura
11. Galicia
12. Comunidad de Madrid
13. Región de Murcia
14. La Rioja
15. Comunitat Valenciana
16. Ceuta
17. Melilla
18. País Vasco (régimen foral)
19. Navarra (régimen foral)

Cada deducción deberá documentarse con: norma y artículo vigente, ejercicio de aplicación, contribuyente beneficiario, base, porcentaje/importe, límites, umbrales de renta, reglas de tributación conjunta, compatibilidades/incompatibilidades, documentación y casillas del Modelo 100. No se activará una fórmula hasta verificar todos esos extremos.

## 7. Fuentes oficiales de referencia

- AEAT, Manual práctico de Renta 2025, Parte 1: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-practico-renta-2025.html
- AEAT, Manual práctico de Renta 2025, Parte 2 — deducciones autonómicas: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/guia-deducciones-autonomicas.html
- AEAT, escalas autonómicas 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico.html
- AEAT, cuadro de mínimos personales y familiares estatal/autonómicos 2025: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar/cuadro-minimos-personales-familiares-estatal-autonomicos.html
- AEAT, Modelo 100 y cumplimentación 2025: https://sede.agenciatributaria.gob.es/Sede/Ayuda/25Presentacion/100.html

## 8. Estado

Auditoría inicial y correcciones de seguridad aritmética/parametrización autonómica básica: realizadas en rama aislada.  
Andalucía: escala y mínimo contrastados; 17 de 17 deducciones con fórmula/captura Premium bajo alcance limitado, incluida la asistencia a personas con discapacidad a cargo. La ejecución integral de pruebas y validación Renta WEB siguen pendientes. Se ha corregido el límite de alquiler para contribuyentes con discapacidad (1.500 €) y su elegibilidad. Aragón: escala y mínimo contrastados; ejemplo AEAT reproducido; inventario de 19 deducciones documentado y 14 implementadas en Premium (0866, 0867, 0868, 0869, 0870, 0871, 0872, 0873, 0874, 0876, 0878, 0879, 0880 y 1850), 5 pendientes. Básica aplica nueve de ellas; las cinco deducciones familiares con captura específica solo están en Premium. Asturias: escala autonómica 2025 y mínimo personal de 6.105 € contrastados con AEAT y BOE; inventario de 27 deducciones documentado, 0 implementadas. Illes Balears: escala y mínimo general de 5.550 € contrastados; 24 deducciones y casillas oficiales documentadas, 0 implementadas. Canarias: escala 2025 y mínimo general de 5.606 € contrastados; 28 deducciones y casillas oficiales documentadas, 0 implementadas. Cantabria: escala y mínimo estatal general de 5.550 € contrastados; 21 deducciones documentadas, 0 implementadas. Castilla-La Mancha: escala y mínimo estatal general de 5.550 € contrastados; 27 deducciones documentadas, 0 implementadas. Castilla y León: escala y mínimo estatal general de 5.550 € contrastados; 17 deducciones documentadas, 0 implementadas. Las cinco comunidades requieren fases propias de desarrollo y pruebas. Illes Balears: escala y mínimo general de 5.550 € contrastados con AEAT; 24 deducciones y casillas oficiales documentadas, 0 implementadas. Canarias: escala autonómica 2025 y mínimo general de 5.606 € contrastados; 28 deducciones y casillas oficiales documentadas, 0 implementadas. Cantabria: escala y mínimo estatal general de 5.550 € contrastados; inventario de 21 deducciones y casillas oficiales documentado en `IRPF-CANTABRIA-2025-AUDITORIA.md`; 0 de 21 implementadas. La auditoría de las restantes comunidades y la validación completa de Renta WEB siguen pendientes. Las pruebas integradas de la Edge Function siguen pendientes. La auditoría integral del Modelo 100 sigue pendiente; no debe anunciarse como completada ni utilizarse como declaración completa hasta terminar las fases y pruebas oficiales.

## Mapeo Modelo 100 2025: Ceuta y Melilla

- La deducción por rentas obtenidas en Ceuta o Melilla se consigna como importe total en la casilla **0727** del anexo A.2.
- El reparto se traslada a cuota líquida: parte estatal **0560** y parte autonómica **0561** (50% cada una en el modelo 2025).
- En el simulador salarial restringido, el 60% solo se calcula para residentes habituales en Ceuta o Melilla cuando todos los rendimientos del trabajo proceden de trabajos efectivamente realizados en esas ciudades. No se aplica a rendimientos del trabajo de no residentes; la regla y la exclusión se han contrastado con el Manual AEAT 2025.
- No se modelan rentas mixtas ni el prorrateo de base liquidable general obtenida en la ciudad; por ello, el indicador solo admite la situación de salario íntegramente obtenido allí.

Fuente primaria del formulario: Orden HAC/277/2026, anexo A.2, casilla 0727 y casillas 0560/0561: https://www.boe.es/eli/es/o/2026/03/25/hac277

## Deducción estatal nueva de 2025 por obtención de rendimientos del trabajo

Se ha incorporado a Básica y Premium la deducción de la disposición adicional 61.ª LIRPF, vigente desde 1-1-2025:
- Rendimientos íntegros del trabajo por servicios laborales inferiores a 18.276 €.
- Rentas no exentas distintas de esos rendimientos del trabajo no superiores a 6.500 €.
- Importe bruto: 340 € si el rendimiento íntegro no supera 16.576 €; entre 16.576 € y 18.276 €, 340 € menos el 20% del exceso sobre 16.576 €.
- Límite: parte de la suma de cuotas íntegras estatal y autonómica proporcional a los rendimientos netos del trabajo que integran las bases liquidables. En este simulador de salario como única renta, el límite se aproxima a la cuota líquida restante atribuible a ese salario, después de las deducciones anteriores.
- Casilla del Modelo 100: **0414**. Se devuelve como dato individual y se resta de la cuota antes de retenciones.
- En el alcance actual no existen otras rentas no exentas, porque el motor bloquea cualquier renta distinta del salario; por tanto, el umbral de 6.500 € queda satisfecho en los casos aceptados.

Fuente oficial: Manual práctico de Renta 2025, capítulo 18, «Deducción por obtención de rendimientos del trabajo»: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c18-cuota-liquida-resultante-autoliquidacion/deducciones-cuota-liquida-total/deduccion-obtencion-rendimientos-trabajo.html
