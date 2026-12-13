# ITP vivienda — Castilla y León
## Expediente técnico y protocolo de implementación

**Fecha de inicio:** 11-12-2026  
**Rama activa:** `feature/cyl-vivienda-current-main` (PR borrador #180)  
**Repositorio:** `davilito12344psn-lang/ITPANDALUCIAPRUEBA`  
**Ámbito:** exclusivamente Castilla y León. No modificar reglas, catálogos, formularios ni resultados de otras comunidades autónomas.

## 1. Reglas de trabajo

1. Trabajar en esta rama; no escribir en `main` ni desplegar mientras no se complete la revisión.
2. Mantener el motor autonómico modular: configuración, validación territorial, cálculo, desglose y textos legales propios de Castilla y León.
3. No habilitar beneficios por mera declaración del usuario cuando dependan de un catálogo oficial. La elegibilidad territorial debe resolverse en servidor con catálogo versionado.
4. Separar TPO (vivienda usada) de AJD (escritura sujeta a AJD); no sumar IVA ni AJD hipotecario al resultado TPO.
5. Cada adquirente es sujeto pasivo por su adquisición. No extrapolar a Castilla y León reglas de prorrateo de otras CCAA: verificar el artículo 28 y el criterio administrativo aplicable antes de automatizar casos mixtos.
6. Registrar fecha de devengo y versionar reglas por fecha. Una norma o proyecto posterior no se aplica retroactivamente ni se considera vigente hasta comprobar publicación y entrada en vigor.
7. Si una situación no queda resuelta por norma o criterio oficial suficiente, bloquear el beneficio automático y mostrar revisión documental, no una estimación fiscal inventada.

## 2. Fuentes normativas de partida (devengos 2026)

- Decreto Legislativo 1/2013, de 12 de septiembre, texto refundido de tributos propios y cedidos, especialmente artículos 23 a 28: https://www.boe.es/buscar/act.php?id=BOCL-h-2013-90254
- Ley 2/2022, de 1 de diciembre, de rebajas tributarias: https://www.boe.es/eli/es/cl/l/2022/12/01/2
- Ley 4/2024, de 9 de mayo, de medidas tributarias, financieras y administrativas: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-14546
- Ministerio de Hacienda, *Tributación autonómica. Medidas 2026*, capítulo IV, actualizado a 29-04-2026, apartado Castilla y León, págs. 438-443: https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-iv-tributacion-autonomica-2026.pdf
- AEAT, Campaña Renta 2025: plazo de presentación del 08-04-2026 al 30-06-2026: https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/abril/8/inicio-campana-renta-patrimonio-2025.html
- Real Decreto 1117/2025, cifras oficiales de población a 1-1-2025, con efectos desde 31-12-2025: https://www.boe.es/eli/es/rd/2025/12/03/1117
- Real Decreto 1089/2026, cifras oficiales de población a 1-1-2026, con efectos desde 31-12-2026: https://www.boe.es/eli/es/rd/2026/12/02/1089
- INE, Cifras oficiales de población de los municipios españoles: https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177011&idp=1254734710990
- IGN/CNIG, Nomenclátor Geográfico de Municipios y Entidades de Población (edición 2026; CSV/MDB con denominaciones, coordenadas y población): https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=9000004
- Memoria técnica NGMEP 2026: estructura de tablas, fuentes, coordenadas y corte poblacional 01-01-2025: https://centrodedescargas.cnig.es/CentroDescargas/documentos/Memoria_NGMEP.pdf
- Portal de las Cortes de Castilla y León: comprobar expediente y texto definitivo de cualquier proyecto de ley de medidas 2026 antes de actualizar el motor: https://www.ccyl.es/

**Alerta legislativa a 11-12-2026:** el proyecto PL/000003-11 aparece en el BOCCL nº 68/12, publicado el 09-12-2026, como *Informe de la Ponencia*; el propio documento indica que las enmiendas no aceptadas se trasladan a la Comisión para debate y votación. Por tanto, sigue siendo texto parlamentario y no norma vigente acreditada. El texto propuesto incluye TPO del 3,75 % para colectivos tasados, 0,01 % rural con independencia de edad y AJD 0,01 % rural; no se incorporan a las tarifas de 2026. Para devengos 2027, esperar ley definitiva, publicación en BOCYL y entrada en vigor. Fuentes: https://www.ccyl.es/Publicaciones/TextoEntradaBOCCL?Fichero=%5C%5CSIRDOCfiles%5Csirdoc%24%5CXML%5CEBOCCL%5C12L%5CBOCCL1200068%5CBOCCL-12-002291.xml y https://www.boe.es/buscar/act.php?id=BOCL-h-2013-90254.

## 3. Matriz fiscal inicial (base de trabajo; sujeta a cotejo final por fecha)

### TPO — vivienda usada
- Tipo general: 8 % hasta 250.000 € de base imponible y 10 % sobre el exceso (art. 24.1.a y 25.1).
- Tipo reducido del 4 % para vivienda habitual cuando concurra alguno de estos supuestos (art. 25.3), siempre que la operación esté sujeta y no exenta. En VPO, el formulario exige una confirmación específica de que la transmisión está sujeta y no exenta de TPO; si no se acredita, el motor bloquea el beneficio y deriva a revisión:
  - adquirente titular de familia numerosa;
  - adquirente o miembro de su unidad familiar con discapacidad legal igual o superior al 65 %;
  - todos los adquirentes menores de 36 años en la fecha de devengo;
  - vivienda protegida/VPO no exenta.
- Tipo superreducido del 0,01 % (art. 25.4): todos los adquirentes menores de 36 años; vivienda habitual situada en municipio o entidad local menor con población no superior a 10.000 habitantes, o no superior a 3.000 si está a menos de 30 km de la capital provincial; valor a efectos del impuesto inferior a 150.000 €.
- Para adquisiciones en medio rural cuyo valor sea igual o superior a 150.000 €, el 0,01 % no procede; el tipo reducido del 4 % puede seguir aplicándose cuando el adquirente cumpla los requisitos personales del artículo 25.3. El 4 % también está disponible en medio urbano para los colectivos que cumplan dichos requisitos.
- El límite de renta de ese tipo también sigue la regla común del art. 28.2.a: 31.500 € en general, elevado a 37.800 € más 6.000 € por cada miembro adicional cuando el adquirente sea titular de familia numerosa. No fijar el rural en 31.500 € si concurre esa ampliación.
- Tipo del 4 % para determinadas transmisiones de inmuebles destinados a sede social/centro de trabajo (art. 25.5) y 2 % en municipios/entidades locales menores que cumplan los umbrales del art. 25.6, con requisitos de domicilio fiscal/social, actividad, mantenimiento e incremento de plantilla. No deben confundirse con beneficios de vivienda habitual; inicialmente derivar a revisión o módulo empresarial separado.
- Tipo del 4 % para transmisiones comprendidas en los artículos 9, 10 y 11 de la Ley 19/1995 de Modernización de Explotaciones Agrarias, con mantenimiento de cinco años salvo fallecimiento (art. 25.7). Derivar a revisión agraria específica, no presentarlo como tipo de vivienda habitual.
- La escala general es por tramos de base imponible: cuota = 8 % de los primeros 250.000 € + 10 % del exceso, no aplicar 10 % a toda la base cuando se supera el umbral.

### Reglas comunes para los tipos reducidos (art. 28)
- La exigencia de primera vivienda se aplica cuando algún adquirente tiene menos de 36 años o se trata de vivienda protegida; no se extiende automáticamente a los supuestos de familia numerosa o discapacidad si ningún adquirente es menor de 36 años. Como el tipo rural del 0,01 % exige que todos los adquirentes sean menores de 36 años, también queda sujeto a la regla de primera vivienda del artículo 28.2.c para cada adquirente.
- Primera vivienda (art. 10.g): no haber dispuesto ni haber dispuesto anteriormente de un derecho de plena propiedad igual o superior al 50 % sobre otra vivienda.
- Ejercicio IRPF (art. 28.1.c): para devengos de 2026 hasta el 30 de junio se usa el ejercicio 2024; desde el 1 de julio de 2026, el ejercicio 2025, por ser el último cuyo plazo reglamentario ya había concluido.
- Suma de bases imponibles totales menos mínimo personal y familiar del IRPF de todos los adquirentes o miembros de la unidad familiar que vayan a ocupar la vivienda: máximo 31.500 €; para titular de familia numerosa, 37.800 € más 6.000 € por cada miembro por encima del mínimo exigido para obtener la condición.
- Familia numerosa o discapacidad con titularidad previa de vivienda: venta de la vivienda anterior en el plazo máximo de un año desde la adquisición de la nueva, conforme al texto vigente aplicable.
- Si el adquirente tiene menos de 36 años o se trata de vivienda protegida, la vivienda adquirida debe ser la primera vivienda de cada adquirente.
- Los límites de IRPF se refieren al último periodo cuyo plazo reglamentario de declaración hubiera concluido en la fecha de devengo.
- Verificar definición legal de vivienda habitual, primera vivienda, familia numerosa, discapacidad, unidad familiar y mínimos antes de construir validadores; no inferirlos desde etiquetas del formulario.
- Si se incumple un requisito posterior al devengo, existe regularización mediante complementaria e intereses conforme a la norma aplicable; mostrar aviso de mantenimiento y no prometer el beneficio como definitivo.

### AJD
- Tipo general: 1,5 % (art. 24.2).
- Tipo reducido del 0,5 % para escritura de adquisición de vivienda habitual en los supuestos de familia numerosa, discapacidad igual o superior al 65 % del adquirente o miembro de unidad familiar, vivienda protegida no exenta y todos los adquirentes menores de 36 años (art. 26.2). En VPO no se presume la exención: se exige confirmación específica de no exención o acreditación oficial de la exención; ambas opciones son incompatibles.
- Tipo del 0,01 % para vivienda habitual cuando todos los adquirentes sean menores de 36 años y la vivienda cumpla los mismos criterios territoriales y de valor del art. 25.4 (art. 26.3).
- Tipo incrementado del 2 % cuando se renuncia a la exención de IVA en la transmisión inmobiliaria (art. 26.1). Separar esta operación de la compraventa ordinaria de vivienda usada.
- Aplicar las reglas comunes del art. 28 y revisar si el supuesto está sujeto a AJD y no exento antes de calcular.

## 4. Catálogo territorial y zonas rurales

Crear catálogo versionado con:
- las nueve provincias: Ávila, Burgos, León, Palencia, Salamanca, Segovia, Soria, Valladolid y Zamora;
- municipios y entidades locales menores, con identificador estable y denominación oficial;
- población oficial relevante para el año de devengo;
- vigencia temporal, fuente, fecha de extracción, fecha de población de referencia y trazabilidad.

**Fuente jurídica primaria:** la Junta publica una relación anual de municipios y entidades locales menores excluidos de los beneficios fiscales rurales: https://tributos.jcyl.es/web/es/beneficios-fiscales/vigente-desde-01012026.html. La Orden HAC/197/2015 establece su actualización para beneficios en tributos cedidos. Para cada devengo se utilizará la versión oficial vigente; el conjunto elegible se obtiene por complemento de esa lista de exclusiones, no recalculando distancias con centroides. La versión 2026 se publica como vigente desde 01/01/2026.

**Contrato de activación del motor:** el registro oficial debe incluir `eligible: true` derivado del complemento de la lista de exclusiones, `locationId`, `locationType` (`municipality` o `eatim`), `catalogVersion` (`jcyl-2026-v1`), `validFrom`, `validTo`, `catalogSha256` (64 caracteres hexadecimales) y `sourceUrl` coincidente con la página oficial. La vigencia configurada para la versión 2026 es 01/01/2026–30/12/2026. Si falta un campo, la versión ha caducado o la fuente no coincide, el motor rechaza la elegibilidad. **Fuente técnica secundaria:** el NGMEP/INE sirve para contrastar códigos, denominaciones, población y asociaciones EATIM. La distancia geodésica del generador es solo una comprobación orientativa, nunca una decisión jurídica ni una fuente para activar el 0,01 %.

No inferir elegibilidad rural por comarca, código postal, provincia, núcleo agregado o proximidad aproximada. No asumir que una entidad local menor hereda automáticamente población o condición del municipio matriz: debe aparecer o quedar vinculada de forma inequívoca en la relación oficial. En caso de ambigüedad, revisión manual.

## 5. Modelo de datos y formulario

Campos a evaluar e implementar, solo cuando tengan efecto normativo:
- fecha de devengo;
- municipio y, si procede, entidad local menor del inmueble;
- naturaleza de la operación: TPO vivienda usada / AJD sujeto / supuesto especial;
- valor de referencia catastral, existencia o ausencia de valor de referencia, valor declarado y precio/contraprestación;
- descripción de finca, vivienda, garajes, trasteros y otros anejos, adquisición conjunta o separada y desglose de valores;
- destino habitual y compromisos de ocupación/mantenimiento;
- número de adquirentes, identidad lógica por adquirente, porcentaje adquirido y porcentaje de pleno dominio/derecho transmitido;
- edad de cada adquirente en devengo; primera vivienda por adquirente;
- título de familia numerosa y composición relevante;
- discapacidad, grado y relación/unidad familiar;
- bases IRPF y mínimos personales/familiares necesarios para el límite conjunto;
- titularidad previa de vivienda y, cuando proceda, venta en plazo;
- VPO y documentación de calificación/exención.

No basta un único campo agregado de “porcentaje elegible” si la ley exige requisitos individuales. El formulario deberá permitir evaluar cada sujeto pasivo y explicar qué parte de cuota puede acogerse al beneficio, solo después de confirmar el criterio jurídico.

## 6. Base imponible, compras parciales y anejos

- Implementar primero el marco estatal de base imponible: valor de referencia catastral cuando proceda, o mayor entre valor declarado/precio/contraprestación y valor de mercado en ausencia de valor de referencia, conforme a la normativa estatal vigente y las circunstancias concretas.
- Para adquisición parcial, calcular y documentar la base de la participación transmitida, sin aplicar automáticamente a Castilla y León reglas de escala o prorrateo de otra comunidad.
- Separar la base del inmueble completo, el porcentaje transmitido, la participación adquirida y la cuota individual de cada sujeto pasivo.
- Garajes, trasteros y anejos: comprobar si son fincas independientes, si se transmiten conjuntamente, si tienen valores de referencia propios y si se integran en los límites/definiciones legales. No agruparlos ni aplicarles automáticamente el tipo de la vivienda sin fundamento normativo.
- Crear casos de prueba para compra de 100 %, 50 %, porcentajes desiguales, varios compradores con edades/requisitos distintos, garaje y trastero anexos, y anexos con valores de referencia separados.
- Los casos no resueltos por norma/criterio vinculante quedarán bloqueados para cálculo automático.

## 7. Arquitectura de integración

- Configuración propia `castilla-leon`, aislada de las demás comunidades.
- Funciones puras para base, escala, tipo y bonificación; sin mutaciones globales ni cambios de valores compartidos.
- Resolver catálogo territorial en servidor y devolver motivo, fuente y versión de catálogo.
- El cliente solo presenta preguntas y resultados; no decide por sí mismo la elegibilidad rural ni el porcentaje fiscal.
- Mantener la compatibilidad con el formulario general, pero mostrar campos específicos de Castilla y León solo al seleccionar esa comunidad.
- Mantener la modalidad AJD separada de TPO y de la fiscalidad de préstamos hipotecarios.
- Registrar versión de reglas y fecha de devengo en el resultado.

## 8. Plan de pruebas y criterios de aceptación

1. Pruebas normativas de frontera: 250.000 €, 250.000,01 €, 150.000 €, 10.000/10.001 habitantes, 3.000/3.001 habitantes, 30 km y edad 35/36.
2. Casos tipo general y tipo 4 % por cada supuesto personal/objetivo, con validación de vivienda habitual.
3. Tipo 0,01 % rural con todos los adquirentes menores de 36 años y todos los requisitos simultáneos; pruebas negativas por cada requisito.
4. Límites de renta: 31.500 €, 37.800 € y suma familiar adicional; comprobar ejercicio fiscal aplicable.
5. Primera vivienda y venta de vivienda previa; VPO exenta/no exenta.
6. Varios adquirentes: todos cumplen, solo uno cumple, porcentajes 50/50 y 70/30; no fijar una regla de prorrateo sin respaldo jurídico.
7. Compras parciales, usufructo/nuda propiedad si se incluye, garajes, trasteros y referencias catastrales separadas.
8. AJD: 1,5 %, 0,5 %, 0,01 % y 2 % por renuncia a exención IVA, con pruebas de exclusión.
9. Pruebas de fecha: devengos antes/después de cualquier reforma aprobada y publicada.
10. Regresión de todas las comunidades restantes: mismos inputs y outputs anteriores; verificar que no cambia ningún tipo ni regla ajena a Castilla y León.
11. Seguridad: entradas manipuladas, población/municipio falso, porcentajes negativos o >100, valores no numéricos, fechas imposibles, payload de cliente alterado y llamada directa al endpoint.
12. CI, análisis estático, pruebas de servidor y revisión de diff antes de merge.

## 9. Estado inicial verificable

- [x] Rama activa basada en el `main` actual: `feature/cyl-vivienda-current-main`; PR borrador `#180`.
- [x] Repositorio y calculadora general inspeccionados; la calculadora actual ya contiene el selector de Castilla y León, pero el código compartido y su motor aún deben auditarse antes de atribuirle reglas o cobertura efectiva.
- [x] Fuentes oficiales de partida localizadas.
- [ ] Cotejo de reformas posteriores al 29-04-2026 y determinación de texto vigente a la fecha de devengo.
- [ ] Catálogo oficial completo de municipios/entidades locales menores y datos de población/distancia.
- [ ] Dictamen de casuística de primera vivienda, cotitulares, compras parciales y anejos.
- [x] Motor aislado integrado en Edge Function y validación server-side en la rama de trabajo (no desplegado).
- [x] Campos específicos de formulario para adquirentes, participación, anejos, VPO y venta previa; falta la prueba visual/funcional manual.
- [x] Pruebas unitarias y comprobación estática/compilación.
- [ ] Pruebas de integración Supabase, regresión de otras CCAA y pruebas manuales de seguridad.
- [ ] Revisión de PR, merge y despliegue verificado.

## 10. Implementación técnica en la rama de trabajo (sin despliegue)

- `supabase/functions/_shared/cyl-housing-rules.mjs`: módulo puro de reglas TPO/AJD 2026, con condiciones de primera vivienda ajustadas al artículo 28 y cierre seguro del beneficio rural sin catálogo oficial.
- `tests/cyl-housing-rules.test.mjs`: 64 pruebas Node de escala, tipos reducidos, VPO, familia numerosa, discapacidad, cotitulares, fecha, renta y validación territorial.
- `scripts/build-cyl-rural-catalog-candidate.mjs`: generador de catálogo candidato a partir de `MUNICIPIOS.csv`, `PROVINCIAS.csv`, `ENTIDADES.csv` y `EATIMS.csv` del NGMEP 2026; agrega población EATIM mediante `CODINE`, calcula distancia geodésica entre centroides, marca todos los registros como no verificados y no los conecta al motor.
- `tests/cyl-rural-catalog-builder.test.mjs`: 7 pruebas Node del generador, umbrales de población/distancia, EATIM con población agregada, mapeos incompletos y rechazo de capitales ausentes.
- `tests/cyl-housing-edge.test.ts`: 38 pruebas Deno contra la función `calc` real de la Edge Function, para TPO, AJD, participación parcial, bloqueo rural, cotitulares, anejos, renuncia a IVA, renta no acreditada y validaciones de entrada.
- `tests/cyl-housing-browser-smoke.mjs`: 62 aserciones Playwright para visibilidad condicional de campos, selector AJD, requisitos VPO/familia, venta previa, cambio de ejercicio IRPF, payload real del formulario e aislamiento de otras comunidades.
- `data/cyl-rural-source/README.md`: instrucciones de descarga, atribución IGN y vigencia temporal de población.
- `supabase/functions/premium-itp-housing-calculate/index.ts`: importa y utiliza el módulo compartido situado dentro del bundle de Supabase como motor único de Castilla y León; valida participación adquirida, edades, anexos, fecha de venta previa, TPO, AJD, VPO y renuncia a la exención del IVA.
- `calculadora-itp-viviendas.html` y `calculadora-itp-viviendas-server.js`: nuevos campos específicos para edades, porcentaje adquirido, tratamiento de anejos, VPO, venta previa y ejercicio IRPF ajustado a la fecha de devengo; el bloque y el selector AJD solo aparecen al elegir Castilla y León.
- La versión desplegada de Supabase no se ha modificado. Estos cambios siguen en la rama y requieren pruebas y revisión antes de cualquier despliegue.

## 11. Estado real tras esta fase

- [x] Rama activa: `feature/cyl-vivienda-current-main`; PR borrador `#180`.
- [x] Expediente normativo y técnico con separación expresa entre norma vigente y propuesta legislativa no aprobada.
- [x] Motor puro de reglas 2026 para TPO y AJD.
- [x] Integración del motor en la Edge Function `premium-itp-housing-calculate` dentro de la rama.
- [x] Formulario conectado: adquirentes/cotitulares, edades individuales, primera vivienda individual, renta y ejercicio IRPF, familia numerosa, discapacidad, VPO, vivienda anterior, compra parcial, anejos y selector TPO/AJD.
- [x] Validación fail-closed del beneficio rural: no se concede por declaración del usuario ni por un nombre de municipio sin catálogo oficial verificado.
- [x] Generador de candidatos territoriales que admite tablas oficiales de municipios/provincias y tablas auxiliares EATIM/entidades.
- [x] Última CI completa confirmada antes de ampliar el catálogo versionado y los controles VPO TPO: 58 pruebas Node del motor, 7 del generador territorial, 36 pruebas Deno contra la Edge Function y 58 aserciones Playwright; las validaciones de Aragón, Asturias, Cataluña y Baleares también pasaron.\n- [ ] Suite ampliada del último commit: 64 pruebas Node del motor, 7 del generador, 38 pruebas Deno y 62 aserciones Playwright; pendiente de ejecución en GitHub Actions junto con CodeQL y regresión regional.
- [x] Smoke test visual con cambio entre Castilla y León, Aragón y Andalucía; se comprueba que los controles específicos de Castilla y León no se filtran a las demás CCAA.
- [ ] Catálogo oficial completo de municipios y entidades locales menores incorporado, contrastado y versionado. El generador está preparado; falta procesar los ficheros oficiales completos, la población aplicable a cada fecha de devengo y validar jurídicamente el método de distancia a capital provincial.
- [ ] Pruebas de integración contra un proyecto Supabase de desarrollo real y revisión de seguridad.
- [x] Regresión automatizada de las demás CCAA en los workflows disponibles; las pruebas manuales y la integración contra un proyecto Supabase de desarrollo siguen pendientes.
- [ ] Revisión del pull request borrador `#180`; no fusionar hasta cerrar catálogo, revisión jurídica y pruebas manuales.
- [ ] Despliegue de la Edge Function y publicación web, seguidos de comprobación real en producción.
- [ ] Pruebas manuales finales, reservadas para el cierre.

**Estado de esta fase:** motor, Edge Function y formulario están conectados en la rama `feature/cyl-vivienda-current-main`; PR borrador `#180`. La suite CYL y la regresión automatizada regional indicada han pasado en la última ejecución completa. El catálogo rural sigue deliberadamente desactivado; no se aplica el 0,01 % hasta disponer de una relación oficial verificable y validar y archivar el documento oficial y resolver las correspondencias de municipios y EATIM. La propuesta legislativa publicada en diciembre de 2026 no se trata como derecho vigente. El PR `#180` permanece en borrador. No se ha desplegado nada en Supabase ni publicado en la web.
