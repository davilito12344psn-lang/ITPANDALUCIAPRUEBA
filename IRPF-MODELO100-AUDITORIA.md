# Auditoría IRPF / Modelo 100 — ejercicio 2025

Fecha de auditoría inicial: 10/12/2026  
Rama de trabajo: `feature/irpf-modelo100-ccaa-audit`  
Versión de los motores IRPF Básico/Premium: 1.0.157
Versionado automático: el flujo de GitHub incrementa el parche semántico en cada push de esta rama, sincroniza Basic/Premium/Edge y los parámetros de caché, y ejecuta pruebas y type-check antes de confirmar el cambio. El cliente Premium y la Edge Function verifican la misma versión y bloquean cálculos si no coincide. No se realiza despliegue automático.
Referencia fiscal principal: Manual práctico de Renta 2025, AEAT, partes 1 y 2; Modelo D-100 oficial y normativa estatal/autonómica aplicable.

## 1. Alcance real encontrado antes de corregir

### Calculadora básica
- Estimación simplificada de rendimientos dinerarios del trabajo.
- No es una confección del Modelo 100.
- El cálculo general de cuota se limita a contribuyente individual de 18 a 64 años, sin otras rentas, ascendientes, discapacidad ni retribuciones en especie. La Básica incorpora además deducciones autonómicas limitadas en algunas comunidades, pero no calcula mínimos familiares completos.
- Antes de esta auditoría solo estaba parametrizada para Andalucía. En esta rama se ha ampliado a las 15 comunidades autónomas de régimen común para el cálculo limitado de cuota general.

### Simulador Premium
- Asistente de seis apartados con cálculo en Edge Function.
- El cálculo general de cuota sigue limitado a rendimientos dinerarios del trabajo del ejercicio 2025, individual, 18–64 años, sin ascendientes, discapacidad, retribuciones en especie ni otras rentas. Sobre esa base se han añadido módulos autonómicos específicos con captura restringida de descendientes/ascendientes y deducciones para Andalucía y Aragón, además de la deducción estatal de la DA 61. No equivale a mínimos familiares completos ni a un Modelo 100 integral.
- Los campos de otras rentas, aportaciones y donativos no significan que esos conceptos se calculen: el motor los rechaza cuando tienen importe distinto de cero. Las deducciones autonómicas habilitadas tienen formularios y supuestos propios y no autorizan introducir otras rentas no soportadas.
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
- El mapa de mínimos generales contiene 17 territorios y coincide entre Básica y Premium. Las 15 escalas y mínimos generales de régimen común, más las escalas especiales de Ceuta y Melilla, se han contrastado individualmente con las tablas oficiales del ejercicio 2025. La verificación de escalas/mínimos no equivale a una auditoría completa de todas las deducciones ni a validar una declaración integral.
- La escala valenciana coincide con la tabla oficial AEAT 2025 y reproduce las cuotas acumuladas oficiales en los umbrales de 72.000 €, 100.000 €, 150.000 € y 200.000 €.
- Se ha contrastado además el ejemplo oficial de Aragón: para una base liquidable general de 23.900 € y mínimo de 5.550 €, el cálculo reproduce 2.140,50 € de cuota estatal general y 2.094,64 € de cuota autonómica general.
- Se han comprobado la presencia del campo de ascendientes en la interfaz Premium, su envío al servidor y los bloqueos de validación.
- Estas son pruebas de consistencia de datos y validación; todavía no equivalen a una batería completa de casos fiscales contra Renta WEB.

## 3.2. Cobertura de deducciones autonómicas por territorio

El Manual AEAT 2025 relaciona 17 deducciones autonómicas andaluzas que deben revisarse individualmente: vivienda habitual protegida/personas jóvenes; alquiler de vivienda habitual; nacimiento, adopción o acogimiento; adopción internacional; familia monoparental; familia numerosa; gastos educativos; discapacidad del contribuyente; cónyuge o pareja con discapacidad; asistencia a personas con discapacidad; ayuda doméstica; inversión en acciones/participaciones de nuevas sociedades; defensa jurídica laboral; donativos ecológicos; ejercicio físico y deporte; gastos veterinarios; familias con enfermedad celíaca diagnosticada.

La guía web agrupa varias materias y no calcula automáticamente todos sus requisitos ni importes. Se han documentado los inventarios y parámetros de las quince comunidades de régimen común, Ceuta/Melilla y los regímenes forales. Andalucía: 17/17 deducciones con fórmula/captura Premium bajo alcance limitado; se han corregido límites de base imponible (no base liquidable), el incremento monoparental por ascendientes mayores de 75 años y la confirmación expresa de la deducción por asistencia. Aragón: 18/19 en Premium y 9/19 en Básica. Asturias 15/27 en Premium y 11/27 en Básica (incluye cuidado de descendientes hasta 25 años, casilla 1848; nacimiento/adopción de segundo y sucesivos hijos, casilla 0803; adopción internacional, casilla 0889; y partos múltiples/adopciones simultáneas, casilla 0890, solo Premium); Premium incorpora mínimos personales/familiares autonómicos y estatales para edad, descendientes, ascendientes y discapacidad en declaración individual; 12 deducciones pendientes en Premium.; Illes Balears 0/24; Canarias 0/27 (27 deducciones; una página de justificación de donativos es formal, no una deducción); Cantabria 0/21; Castilla-La Mancha 0/27; Castilla y León 0/17; Cataluña 0/13; Extremadura 0/19; Galicia 0/25; Madrid 0/23; Murcia 0/28; La Rioja 0/27; Comunitat Valenciana 0/41 partidas del índice AEAT (incluye secciones formales y casilla residual, no 41 deducciones autónomas). En los territorios no implementados se han contrastado escalas y mínimos generales o personales indicados en cada informe, pero no se han programado sus deducciones. Ceuta/Melilla: escala especial y supuesto salarial residente limitado implementados; rentas mixtas y extensión de tres años pendientes. Álava, Bizkaia, Gipuzkoa y Navarra: 0 motores forales; se mantienen fuera del Modelo 100 común. La suite CI completó 106/106 pruebas correctas y 0 fallos en Node 22 en la última ejecución verificada, incluida la cobertura de Asturias: celiaquía 2242, gastos vitales 1630, transporte 0813, emancipación 1849, vehículo eléctrico 0811/matrícula 0810, alquiler 0887/Anexo B.11, formación 1557, traslado laboral 0689, vivienda habitual 1556, vivienda protegida 0886 y certificación forestal 0894; también se comprobó el tipo de la Edge Function con Deno. También valida ISDT de residencia extrema en Aragón, guardería y las demás reglas territoriales y de interfaz. Las auditorías forales describen arquitectura y parámetros seleccionados, no un inventario exhaustivo de todas las deducciones de cada Hacienda. La validación integral contra Renta WEB/simuladores forales y el despliegue en producción siguen pendientes.

## 3. Territorios y límites

Auditorías específicas: `IRPF-ANDALUCIA-2025-AUDITORIA.md` (17 deducciones con fórmula/captura Premium bajo alcance limitado), `IRPF-ARAGON-2025-AUDITORIA.md` (19 inventariadas; 18 Premium y 9 Básica), `IRPF-ASTURIAS-2025-AUDITORIA.md` (27 inventariadas; 1 implementada en Básica/Premium).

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
- Pruebas estáticas de integración: selectores, casillas, envío del indicador, tabla territorial, cálculo de deducción y renderizado de resultados. La batería también comprueba igualdad de las 17 escalas y los mínimos personales base entre Básica y Premium (sin circunstancias familiares ni discapacidad), límites crecientes y tramo final infinito. Parseo sintáctico de los dos archivos JavaScript del navegador superado. Se añadió una batería persistente de regresión en `tests/irpf-modelo100.test.cjs` y un flujo CI dedicado (`.github/workflows/irpf-modelo100-tests.yml`); la última ejecución de GitHub Actions en Node 22 completó 85 pruebas, 85 correctas y 0 fallos; incluye pruebas específicas de escala y mínimo para todas las jurisdicciones de régimen común del selector y Ceuta/Melilla. Incluye supuestos de Andalucía, Ceuta, Melilla, deducciones, mínimos familiares, Aragón y el ejemplo AEAT de la DA 61. También se validaron el reparto de la factura de defensa jurídica, los topes de las diecisiete deducciones andaluzas y los mínimos por descendientes en Andalucía, el límite de cuota autonómica, la visibilidad/reset del formulario Premium y el parseo sintáctico de los dos JavaScript del navegador. Se incorporó además la deducción estatal de 2025 por obtención de rendimientos del trabajo (DA 61 LIRPF, casilla 0414) en Básica y Premium; la Básica reproduce el ejemplo AEAT de 16.500 € de rendimientos íntegros y 1.200 € de Seguridad Social, con deducción limitada a la cuota íntegra total de 187,19 €.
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
Andalucía: escala y mínimo contrastados; 17/17 deducciones con fórmula/captura Premium bajo alcance limitado. Aragón: escala y mínimo contrastados; ejemplo AEAT reproducido; 18/19 deducciones Premium y 9/19 Básica. Asturias: 11/27 (mínimos familiares Premium para declaración individual); Illes Balears: 0/24; Canarias: 0/27; Cantabria: 0/21; Castilla-La Mancha: 0/27; Castilla y León: 0/17; Cataluña: 0/13; Extremadura: 0/19; Galicia: 0/25; Madrid: 0/23; Murcia: 0/28; La Rioja: 0/27; Comunitat Valenciana: 0/41 partidas del índice (no todas son deducciones autónomas). Ceuta/Melilla: escala especial y supuesto salarial residente limitados implementados; rentas mixtas y extensión de tres años pendientes. Álava, Bizkaia, Gipuzkoa y Navarra: 0 motores forales; se mantienen fuera del Modelo 100 común. La validación integral contra Renta WEB/simuladores forales y el despliegue en producción siguen pendientes.
Informes territoriales: Andalucía, Aragón, Asturias, Illes Balears, Canarias, Cantabria, Castilla-La Mancha, Castilla y León, Cataluña, Extremadura, Galicia, Madrid, Murcia, La Rioja, Comunitat Valenciana, Ceuta/Melilla, País Vasco foral y Navarra foral están documentados en sus archivos `IRPF-*-2025-AUDITORIA.md` de esta rama.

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

## Integración de permisos del rango Profesional

Se ha detectado que el acceso a la zona Premium y la Edge Function de cálculo solo comprobaban el campo de membresía nivel=premium. El rango profesional es jerárquicamente superior y puede ser asignado mediante el campo perfiles.rango; si solo se cambia ese rango, la interfaz y el backend rechazaban al profesional. Se corrige el acceso para que perfiles.rango='profesional' herede las herramientas Premium, manteniendo el control MFA AAL2 obligatorio para administradores/propietarios y sin conceder privilegios administrativos al rango profesional. La corrección queda limitada a los dos puntos de acceso Premium; la gestión global de rangos no se modifica en este trabajo.

### Dependencia pendiente del rango Profesional

La Edge Function y el control Premium de esta rama se han preparado para aceptar perfiles con rango «profesional» como usuarios con acceso a herramientas Premium, manteniendo el requisito MFA AAL2 para administradores/propietarios. La comprobación de solo lectura del proyecto Supabase activo confirma que perfiles.rango es una columna de texto protegida por RLS (solo administradores pueden modificar perfiles), pero la Edge Function de gestión owner-manage-member actualmente solo admite «registrado», «cliente», «premium» y «administrador»; no permite asignar «profesional». Además, la función activa premium-access todavía comprueba nivel=premium y la Edge Function premium-irpf-calculate activa sigue en versión 7. Por tanto, la compatibilidad con profesional está preparada en esta rama, pero no puede utilizarse hasta ampliar el gestor global de rangos y desplegar, con autorización, ambas funciones Premium. No se ha modificado la gestión global de rangos ni se ha desplegado ningún cambio en Supabase.

## Visualización de casillas soportadas en Premium

La vista de resultados Premium ahora exige los importes de las deducciones de guardería, clases de apoyo y formación para autonomía de Aragón, los presenta individualmente y calcula el total autonómico aragonés. Además, muestra las casillas del Modelo 100 con importe positivo que el motor sí ha calculado (por ejemplo, 0414, 0727 y las casillas autonómicas habilitadas). El renderizado utiliza textContent y no inserta HTML procedente de la respuesta. Esta vista es un resumen parcial de casillas calculadas, no un formulario D-100 completo ni una validación de presentación.

## Hallazgo de seguridad en el backend activo (solo lectura)

La inspección de solo lectura del proyecto Supabase activo confirma que la Edge Function `premium-access` (versión 10) comprueba suspensión, propietario y MFA, pero la Edge Function `premium-irpf-calculate` activa (versión 7) solo verifica el perfil y la membresía. Por ello, un usuario con nivel Premium que esté suspendido podría intentar invocar directamente la función de cálculo aunque la interfaz le oculte el área Premium. También falta en la función activa la herencia del rango «profesional». La rama de auditoría incorpora la misma comprobación de propietario, suspensión y MFA en el backend de cálculo y permite el rango profesional, pero no se ha desplegado. Hasta que se autorice y realice el despliegue, la protección visual no sustituye al control de acceso del servidor.
