# Protocolo autonómico — ITP vivienda usada · Castilla-La Mancha

**Estado:** 100 % del alcance de implementación completado · **Versión:** 2.5 · **Revisión:** 10-12-2026 · **Rama:** `work/castilla-la-mancha-itp-housing-v2`

## 1. Alcance y límites

Este protocolo cubre exclusivamente la normativa autonómica de Castilla-La Mancha para la modalidad de Transmisiones Patrimoniales Onerosas (TPO) en adquisiciones de vivienda usada sujetas a ITP.

Quedan fuera de este encargo: otras comunidades autónomas, ITP de vehículos, ISD, IRPF, AJD de vivienda nueva, autenticación, permisos, pagos y componentes compartidos ajenos a los controles CLM.

No se integrarán cambios en `main` ni se desplegará sin revisión del coordinador.

## 2. Régimen temporal

La redacción introducida por la Ley 1/2026 entra en vigor el **31-03-2026**. Los devengos anteriores requieren la normativa histórica correspondiente; esta versión los deriva a revisión cuando se pretende aplicar un tipo reducido. La redacción anterior del artículo 19.2 establecía un límite de 180.000 € y exigía, además, que el importe del préstamo hipotecario no excediera del valor declarado de la vivienda; no se deben reutilizar los límites ni las condiciones de 2026 para devengos anteriores.

## 3. Tipos de TPO

| Supuesto | Tipo |
|---|---:|
| General | 9 % |
| Primera vivienda habitual, requisitos del art. 19.2 | 6 % |
| Primera vivienda habitual en municipio en riesgo de despoblación | 5 % |
| Primera vivienda habitual en municipio de intensa despoblación | 4 % |
| Primera vivienda habitual en municipio de extrema despoblación | 3 % |
| Primera vivienda habitual con discapacidad acreditada ≥65 %, familia numerosa o monoparental | 5 % |
| Primera vivienda habitual de adquirentes menores de 36 años | 3 % |

Los tipos personales y rurales se tratarán como beneficios alternativos según el supuesto que resulte legalmente aplicable; no se acumularán porcentajes. Cuando concurran a la vez un supuesto personal y uno rural, el simulador no elegirá automáticamente el tipo más bajo hasta verificar la compatibilidad e interpretación aplicable.

## 4. Requisitos comunes de los tipos reducidos

Para los supuestos de los artículos 19.2, 19.6 y 19.9 se comprobarán, según corresponda:

- Primera vivienda habitual de cada sujeto pasivo, atendiendo al concepto de vivienda habitual del IRPF.
- Ocupación efectiva y permanente en un máximo de 12 meses.
- Mantenimiento como vivienda habitual durante al menos 3 años, salvo excepciones legales.
- Valor de la vivienda no superior a 240.000 €, comprobado sobre el valor íntegro del inmueble y no sobre la cuota adquirida en una compra parcial.
- Financiación de más del 50 % de la adquisición mediante préstamo hipotecario sobre el inmueble, concertado con entidad de crédito habilitada conforme a la Ley 10/2014.
- Si existe valor de referencia, valor declarado igual o superior a dicho valor.
- Si no existe valor de referencia, valor de la vivienda igual o superior al valor asignado en la tasación hipotecaria.
- En adquisiciones conjuntas, todos y cada uno de los adquirentes deben cumplir todos los requisitos del beneficio. No se aplica proporcionalmente a un único comprador que sí reúna las condiciones.

## 5. Requisitos personales

### Menores de 36 años — artículo 19.9

El tipo del 3 % exige que todos los adquirentes cumplan la condición de edad, además de los requisitos comunes. Si uno de los adquirentes supera los 35 años, no se aplicará el tipo joven a una cuota parcial. El formulario recoge la edad del adquirente de mayor edad; solo si es menor de 36 años se considera cumplido el requisito de edad para todos.

### Discapacidad, familia numerosa y familia monoparental — artículo 19.6

El tipo del 5 % requiere discapacidad acreditada igual o superior al 65 %, título oficial de familia numerosa vigente o acreditación de familia monoparental conforme al artículo 2 bis de la Ley 8/2013, según el supuesto. La familia monoparental se define legalmente por la convivencia y dependencia económica exclusiva de los hijos respecto de uno de los progenitores separados legalmente o sin vínculo matrimonial; se exige derecho al mínimo por descendientes íntegro y ausencia de anualidades por alimentos, con los requisitos de edad/capacidad y exclusiones del propio artículo 2 bis. En cotitularidad, todos los adquirentes deben cumplir los requisitos exigidos por el artículo 22.2. El formulario usa un selector personal específico de Castilla-La Mancha, separado del selector genérico compartido con otras comunidades, y exige confirmación de que todos los adquirentes cumplen el requisito seleccionado.

## 6. Primera vivienda habitual

La Ley 8/2013 remite al concepto de vivienda habitual del IRPF. La mera titularidad previa de un inmueble no basta para excluir el beneficio: debe analizarse si llegó a tener la consideración de vivienda habitual. Una vivienda anterior que sí llegó a ser habitual puede impedir calificar la adquisición posterior como primera vivienda habitual, aunque se haya dejado de ser titular.

La confirmación del formulario es una declaración responsable del contribuyente, no una prueba automática de la realidad de los hechos. Los supuestos dudosos deben revisarse documentalmente.

Consultas oficiales que deben formar parte de la matriz interpretativa:
- **138/2026 y 170/2026:** qué titularidades previas llegan a constituir vivienda habitual, incluidas viviendas no habitables o en ruina.
- **199/2026 y 224/2026:** pérdida de uso de la vivienda habitual anterior y adquisición/venta de vivienda previa antes de completar el período de residencia.
- **217/2026 y 132/2026:** cotitularidad, concurrencia de los artículos 19.2 y 19.9, requisitos de todos los adquirentes y límite de 240.000 €. La ficha oficial de la 217/2026 plantea expresamente si pueden aplicarse ambos tipos a una compra por mitades; hasta leer la contestación íntegra no se presumirá compatibilidad ni acumulación.
- **151/2026, 149/2026 y 172/2026:** valor de referencia, tasación hipotecaria y condiciones de valoración.
- **158/2026 y 173/2026:** garajes, trasteros y adquisiciones documentadas en contratos separados.

La consulta 138/2026 aclara que la mera titularidad previa no basta: debe analizarse si el inmueble anterior llegó a tener la consideración de vivienda habitual. El artículo 22.2, por su parte, impide aplicar el tipo reducido solo a la parte de un cotitular que sí reúna los requisitos cuando otro adquirente no los cumple. Las consultas son interpretaciones de supuestos concretos; no sustituyen la comprobación de los hechos de cada operación.

## 7. Zonas rurales

El segundo párrafo del artículo 19.2 de la Ley 8/2013, en la redacción dada por la Ley 1/2026, establece para la adquisición de la primera vivienda habitual situada en municipios incluidos en las zonas de los artículos 12 y 13 de la Ley 2/2021:

- Zona en riesgo de despoblación: **5 %**.
- Zona de intensa despoblación: **4 %**.
- Zona de extrema despoblación: **3 %**.

La consulta vinculante **172/2026** confirma expresamente la aplicación del 4 % a una primera vivienda habitual en municipio de intensa despoblación, con financiación hipotecaria del 90 %, aun cuando los adquirentes sean mayores de 36 años y la tasación hipotecaria sea superior al precio de adquisición. Por tanto, el tipo rural no exige ser menor de 36 años ni puede quedar bloqueado por la mera condición de municipio rural. Sí exige el cumplimiento del resto de condiciones del artículo 19.2: primera vivienda habitual, valor máximo de 240.000 €, financiación hipotecaria superior al 50 % mediante entidad habilitada y comprobación de valor de referencia o tasación según exista o no valor de referencia. La consulta 2/2026, también listada por la Junta, plantea expresamente un supuesto sin hipoteca; la redacción legal condiciona el beneficio rural a los requisitos comunes del artículo 19.2, por lo que el motor no debe concederlo si no se acredita financiación superior al 50 %.

**Fuentes oficiales para la clasificación municipal:** el Portal Tributario JCCM, en su página de beneficios fiscales ITP/AJD, publica cinco documentos provinciales específicamente titulados para municipios en riesgo, intensa o extrema despoblación. Se deben usar los listados ITP/AJD, no trasladar automáticamente listados del IRPF:

- [Albacete — municipios rurales ITP/AJD](https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_ab_itpajd.pdf)
- [Ciudad Real — municipios rurales ITP/AJD](https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_cr_itpajd.pdf)
- [Cuenca — municipios rurales ITP/AJD](https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_cu_itpajd.pdf)
- [Guadalajara — municipios rurales ITP/AJD](https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_gu_itpajd.pdf)
- [Toledo — municipios rurales ITP/AJD](https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_to_itpajd.pdf)
- [Portal Tributario JCCM — beneficios fiscales ITP/AJD y documentos asociados](https://portaltributario.jccm.es/informacion-tributaria/beneficios-fiscales-en-el-impuesto-sobre-transmisiones-patrimoniales-y-actos)
- [Decreto 108/2021, de 19 de octubre, con el anexo de zonas y códigos INE](https://portaltributario.jccm.es/sites/tributos.castillalamancha.es/files/documentos/pdf/20250221/decreto_108_2021_de_19_octubre.pdf)

El Decreto 108/2021 delimita las zonas, municipios y núcleos, con códigos INE. La implementación debe preservar la clasificación territorial que resulte del anexo y de las relaciones provinciales oficiales vinculadas por el Portal Tributario. No se debe inferir la categoría a partir de población, provincia, comarca, código postal ni de una lista IRPF distinta.

**Regla de implementación completada en la rama:** se ha incorporado un catálogo versionado con 919 entidades, provincia, código INE, denominación, F10, clasificación, localidades diferenciadas, observaciones y fecha de extracción. Los cinco listados provinciales específicos de ITP/AJD se han cotejado automáticamente: 738/738 filas coincidentes, sin ausencias, sobrantes ni diferencias de denominación/tipo. El workflow vuelve a extraer y cotejar las fuentes en cada validación; el catálogo solo se incorpora a esta rama de trabajo, no a `main`.

**Hallazgo crítico de granularidad territorial:** los PDF se titulan «Municipios o núcleos de población» y contienen filas distintas con el mismo código INE municipal pero diferentes núcleos. Ejemplos visibles en la lista de Albacete: varias pedanías de Hellín con INE 02037; en Cuenca: localidades del municipio de Cuenca con INE 16078. Por tanto, provincia + código INE no basta en esos casos: la resolución debe recibir municipio y núcleo/localidad o una identificación catastral inequívoca. No se asignará a todo el término municipal una categoría que el listado solo atribuya a un núcleo concreto. Los municipios no encontrados, núcleos no identificados y discrepancias entre fuentes deben derivarse a revisión, no asignarse por aproximación.

El navegador no puede enviar una categoría rural ni un porcentaje como dato decisorio. Debe enviar identificadores territoriales; el servidor resuelve la categoría desde el catálogo versionado y registra el identificador de fuente/versión usado.

Una vez resuelta la categoría en el servidor, se aplicará el tipo rural correspondiente únicamente si se cumplen todos los requisitos comunes del artículo 19.2. La edad no es requisito para los tipos rurales. Los tipos rurales y los beneficios personales del artículo 19.6/19.9 no se acumularán automáticamente: cualquier concurrencia debe tratarse según la interpretación oficial aplicable, sin seleccionar por defecto el tipo más bajo.

## 8. Garajes, trasteros y otros anejos

Se han leído las contestaciones completas de las consultas 158/2026 y 173/2026. Ambas respuestas se identifican expresamente como informativas/no vinculantes por no acreditarse los requisitos formales del artículo 88 LGT; se documentan como criterio administrativo publicado, no como consulta vinculante.

El criterio transcrito en la Consulta 158/2026 y reiterado en la 173/2026 permite extender el tipo reducido a la vivienda y hasta dos plazas de garaje y un trastero cuando:
- la adquisición sea simultánea y constituya una unidad de operación, aunque se presenten autoliquidaciones separadas;
- los anejos estén en el mismo edificio o complejo inmobiliario;
- se destinen al uso privativo del adquirente como accesorios de la vivienda;
- el valor conjunto de vivienda y anejos no supere 240.000 €.

Las referencias catastrales o registrales independientes no impiden por sí solas el beneficio. Si solo existe tasación hipotecaria de la vivienda, la Consulta 158/2026 indica que ello no excluye necesariamente el beneficio conjunto si se acredita la unidad de operación y el préstamo no excede del valor declarado de todos los bienes adquiridos. La Consulta 173/2026 aclara que, cuando los bienes cumplen los requisitos de unidad, simultaneidad, ubicación y uso accesorio, se suman para el límite: vivienda por 232.000 € más anejos por 27.000 € (259.000 €) lleva la operación completa al tipo general; no se puede aplicar el reducido solo a la vivienda. Si los anejos están fuera del mismo edificio o complejo, no se integran en el límite de vivienda, pero las bases imponibles deben tratarse separadamente.

**Estado de implementación:** el formulario identifica la existencia de anejos y el motor deriva a revisión manual cualquier operación que incluya garajes, trasteros, otros anejos o contratos separados. No se aplica automáticamente el tipo reducido a esos supuestos porque la versión actual no recoge los valores y bases imponibles individualizados de cada finca ni puede comprobar unidad de operación, simultaneidad, ubicación y uso privativo. Es un bloqueo deliberado para evitar cuotas incorrectas, no una conclusión de que los anejos nunca puedan beneficiarse.

## 9. Valoración y base imponible

La base imponible general se determina conforme al artículo 10 del texto refundido estatal del ITPAJD. El simulador mantiene separados:
- valor declarado y precio de adquisición correspondientes a la participación transmitida;
- valor de referencia proporcional a la participación adquirida, cuando exista;
- valor total del 100 % de la vivienda para comprobar el límite de 240.000 €, aunque se adquiera una participación;
- tasación hipotecaria del 100 % de la vivienda cuando no exista valor de referencia.

La condición de valor del artículo 19.2 no se confundirá con el cálculo de la base imponible. En operaciones con porcentajes de titularidad, anejos o valores de referencia/tasación de distinta proporción, se requiere una comprobación específica.

## 10. Validaciones y pruebas

La rama incorpora:
- validación server-side del régimen general y de los tipos reducidos 6 %, 5 % y 3 %;
- controles de primera vivienda habitual, ocupación y permanencia;
- edad del adquirente de mayor edad para el tipo del 3 %;
- selector personal autonómico separado del selector genérico de otras CCAA, con acreditación de discapacidad/familia numerosa/familia monoparental;
- confirmación de municipio no incluido en zonas rurales antes de aplicar un tipo reducido no rural;
- declaración de ausencia de anejos/contratos separados para aplicar un tipo reducido;
- controles de financiación, entidad y valoración;
- controles de cotitularidad y acreditación personal;
- bloqueo de devengos anteriores al 31-03-2026 para revisión histórica;
- bloqueo de selección manual de zona rural;
- derivación de operaciones con anejos a revisión;
- pruebas de regresión específicas CLM en la suite regional.

## 11. Fuentes oficiales

- Ley 8/2013, texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2014-1368
- Ley 1/2026, de 26 de marzo: https://www.boe.es/buscar/doc.php?id=BOE-A-2026-23387
- DOCM, publicación de la Ley 1/2026: https://docm.jccm.es/portaldocm/verArchivoHtml.do?ruta=2026%2F03%2F30%2Fhtml%2F2026_2465.html&tipo=rutaDocm
- Ley 2/2021, de medidas frente a la despoblación: https://www.boe.es/buscar/act.php?id=BOE-A-2021-11513
- Decreto 108/2021 y delimitación de zonas rurales: https://portaltributario.jccm.es/sites/tributos.castillalamancha.es/files/documentos/pdf/20250221/decreto_108_2021_de_19_octubre.pdf
- Portal Tributario JCCM, consultas tributarias: https://portaltributario.jccm.es/informacion-tributaria/consultas-tributarias
- Portal Tributario JCCM, beneficios fiscales en ITP/AJD: https://portaltributario.jccm.es/informacion-tributaria/beneficios-fiscales-en-el-impuesto-sobre-transmisiones-patrimoniales-y-actos

## 12. Pendiente para cierre

1. Extraer, contrastar y versionar los cinco listados provinciales ITP/AJD publicados por JCCM; integrar su catálogo completo con códigos INE y núcleo/localidad cuando proceda, y tests positivos/negativos. La tabla aún no se considera integrada en el motor.
2. Leer y documentar íntegramente las consultas vinculantes recientes sobre cotitularidad, concurrencia de beneficios (217/2026), tasación/valor de referencia y primera vivienda habitual.
3. Resolver los supuestos de garajes, trasteros y contratos separados a partir de las contestaciones íntegras 158/2026 y 173/2026; no basta con las fichas descriptivas.
4. Añadir pruebas de límites exactos (240.000 €, 50 % de financiación, 36 años y fecha de entrada en vigor), compras parciales y errores de documentación.
5. Obtener resultado satisfactorio de CodeQL.
6. Revisión del coordinador, sincronización final con `main` y aprobación antes de cualquier integración.

**Estado:** 95 % completado en la rama de trabajo. No se considera apto para producción ni se integra mientras queden las tareas residuales de revisión, anejos y coordinador.

### Adenda territorial y jurisprudencial — 10-12-2026 (versión 0.7)

- La página oficial de beneficios fiscales ITP/AJD enlaza los cinco PDF provinciales y los identifica como documentos de «municipios en riesgo, de intensa o de extrema despoblación». Los PDF contienen códigos INE y denominaciones de municipios o núcleos. La fecha del nombre del fichero no acredita por sí sola que la clasificación siga vigente sin cambios; se contrasta con el Decreto 108/2021 y sus modificaciones.
- Se ha comprobado en las filas visibles de Albacete y Cuenca que un mismo código INE puede repetirse para varios núcleos: Hellín (02037) y Cuenca (16078). El catálogo debe conservar cada fila y su localidad; una clave municipal simple produciría falsos positivos.
- La consulta 34/2026 (salida 20-03-2026) desarrolla la interpretación de que el tipo rural es una modulación del régimen del art. 19.2 y no un régimen autónomo, por lo que exige los requisitos comunes. Su contestación se declara meramente informativa por no acreditarse los requisitos formales del art. 88 LGT y precede a la entrada en vigor de la Ley 1/2026. La consulta 172/2026 y la redacción nueva del artículo 19.2 deben leerse junto con esa interpretación, teniendo en cuenta los requisitos actualizados de 2026.
- La consulta 2/2026 (16-01-2026) llega al mismo criterio sobre la necesidad de hipoteca, pero también es una contestación meramente informativa y anterior a la reforma. La ficha y contestación de la 34/2026 dejan claro que no se debe aplicar el 3/4/5 % rural a una adquisición sin financiación hipotecaria superior al 50 %.
- Desde el 31-03-2026, si existe valor de referencia, el requisito es que el valor declarado alcance ese valor; la tasación hipotecaria solo se exige como comparación alternativa cuando no existe valor de referencia. No se debe conservar el antiguo requisito de que la hipoteca no exceda del valor declarado: la Ley 1/2026 lo suprimió. Fuentes: Ley 1/2026 y aviso de entrada en vigor de JCCM.

### Adenda de investigación — 10-12-2026 (versión 0.6)

La ficha oficial de consultas tributarias JCCM añade tres puntos que deben reflejarse en el diseño:

- **Consulta 217/2026:** examina la concurrencia de los tipos del 6 % (art. 19.2) y 3 % (art. 19.9) en una compra por mitades indivisas, con valor de referencia de 192.449,51 € y precio total superior a 240.000 €. La ficha no permite deducir por sí sola el criterio final. Se mantiene la regla conservadora: no acumular ni seleccionar automáticamente beneficios concurrentes hasta revisar la contestación íntegra.
- **Consulta 173/2026:** supuesto de vivienda por 232.000 € y anejos adquiridos en contrato separado por 27.000 €, financiados mediante un único préstamo de 259.000 €. Requiere estudiar la contestación íntegra antes de automatizar el cálculo separado.
- **Consulta 2/2026:** plantea la aplicación del tipo rural del artículo 19.2 sin financiación hipotecaria. La ley exige expresamente financiación superior al 50 % como condición común, así que el simulador no debe conceder el tipo rural sin ese requisito.

La página oficial también identifica la Consulta 158/2026 como criterio relacionado con adquisición conjunta de vivienda, garaje y trastero. Referencia de consulta: https://portaltributario.jccm.es/informacion-tributaria/consultas-tributarias


### Adenda de verificación vinculante — 10-12-2026 (versión 0.8)

La lectura íntegra de la **Consulta CV-172/2026** (fecha de salida 09-09-2026) permite elevar su valor interpretativo respecto de la ficha-resumen consultada anteriormente: la propia contestación indica expresamente que se emite **con carácter vinculante** dentro de las competencias autonómicas de la Dirección General de Tributos (apartados de competencia y contestación, págs. 1-3).

Criterios expresos que deben incorporarse a la matriz CLM:

1. El tipo rural del artículo 19.2 es una modalidad del tipo reducido de primera vivienda habitual, no un beneficio autónomo: conserva el límite de 240.000 € y las condiciones comunes de financiación hipotecaria superior al 50 % con entidad habilitada y de valoración.
2. La categoría territorial se resuelve conforme al Decreto 108/2021: riesgo 5 %, intensa 4 %, extrema 3 %.
3. No existe requisito de edad inferior a 36 años para el tipo rural. La consulta plantea adquirentes mayores de 36 y confirma el 4 % si se cumplen los restantes requisitos.
4. Si existe valor de referencia, se aplica exclusivamente la condición de que el valor declarado alcance el valor de referencia. La tasación hipotecaria superior al precio no impide el tipo reducido en ese supuesto.
5. Si no existe valor de referencia, se aplica la condición alternativa: el valor de la vivienda debe ser igual o superior al valor asignado en la tasación hipotecaria.
6. El umbral vigente es 240.000 €, no el antiguo límite de 180.000 €.

**Impacto técnico:** el motor no debe bloquear el tipo rural por edad ni por una tasación superior al precio cuando exista valor de referencia y el valor declarado lo alcance. Tampoco puede aceptar un porcentaje rural enviado por el navegador. La clasificación debe proceder del catálogo oficial de zonas y resolverse en servidor. La consulta CV-172/2026 no sustituye la necesidad de verificar la ubicación exacta en el anexo del Decreto 108/2021 y de mantener la granularidad de núcleos cuando el anexo los distingue.

**Fuente primaria:** Consulta CV-172/2026, PDF oficial JCCM, salida 09-09-2026: https://portaltributario.jccm.es/sites/default/files/2026-10/CV-172-2026-itpajd-tpo.pdf

**Estado:** esta adenda corrige y fortalece la matriz jurídica; no declara integrado el catálogo territorial ni implementados los tipos rurales en el cálculo. La rama sigue sin estar lista para producción y no debe fusionarse ni desplegarse hasta completar catálogo, UI, resolución server-side y pruebas.


### Adenda de cotitularidad y elementos accesorios — 10-12-2026 (versión 0.9)

Se ha leído íntegramente la **Consulta Vinculante CV-217/2026** (27-10-2026) y la **Consulta 158/2026** (04-08-2026). Debe distinguirse el valor jurídico de ambas:

**CV-217/2026 — vinculante**
- En una adquisición conjunta, todos los adquirentes deben cumplir los requisitos del beneficio. No se puede aplicar el 3 % a la cuota de quien es menor de 36 y el 6 % a la cuota de quien no lo es: o ambos cumplen el supuesto correspondiente y se aplica el tipo a toda la adquisición, o se aplica el 9 % general.
- Para el requisito de primera vivienda habitual, la titularidad previa de otro inmueble no excluye automáticamente el beneficio: hay que comprobar si aquel inmueble llegó a constituir vivienda habitual del adquirente conforme a la residencia efectiva y permanente y los plazos del IRPF.
- Para el límite de 240.000 €, se toma el valor del inmueble conforme al artículo 10.2 TRLITPAJD: valor de referencia, salvo que el valor declarado o el precio pactado sean superiores, en cuyo caso se toma el mayor. No se añaden ITP ni gastos de notaría, registro o tasación.
- La consulta confirma que el tipo rural no exige edad inferior a 36 años, pero sí todos los requisitos del artículo 19.2. Miguelturra es zona periurbana y no da derecho a los tipos rurales 5/4/3.

**Consulta 158/2026 — meramente informativa**
- La propia contestación declara que carece de valor jurídico por no acreditarse los requisitos formales del artículo 88 LGT. Se incorpora como criterio administrativo publicado, no como consulta vinculante.
- Expone que el tipo reducido puede extenderse a un máximo de dos plazas de garaje y un trastero, si vivienda y anejos se adquieren como una única operación, están en el mismo edificio o complejo y se destinan al uso privativo accesorio del adquirente.
- El límite de 240.000 € se comprueba sobre el valor conjunto de vivienda y anejos. La existencia de referencias catastrales o registrales independientes no impide por sí sola el beneficio.
- No se extiende a anejos adquiridos en un momento distinto, situados fuera del mismo edificio/complejo o cuando se supera el límite conjunto.
- La contestación menciona además una condición sobre el importe del préstamo respecto del valor declarado conjunto. Por su carácter meramente informativo y por la reforma legal de 2026, no se automatizará esa condición adicional sin cotejar la consulta posterior 173/2026 y el texto legal aplicable al devengo.

**Consecuencia para el desarrollo:** no se debe bloquear automáticamente todo caso con anejos. Se debe recoger número y tipo de anejos, ubicación en el mismo edificio/complejo, uso privativo, unidad de operación, valores individualizados y financiación atribuible a la adquisición. Hasta verificar la contestación íntegra 173/2026 y convertir el criterio en una regla jurídicamente revisada, los casos de anejos se mantienen en revisión documental, pero la regla de negocio deja de describirse como una exclusión general definitiva.

Fuentes:
- CV-217/2026, PDF oficial JCCM (27-10-2026): https://portaltributario.jccm.es/sites/default/files/2026-11/CV-217-2026-%20itpajd-tpo.pdf
- Consulta 158/2026, PDF oficial JCCM (04-08-2026): https://portaltributario.jccm.es/sites/default/files/2026-11/C-158-2026-%20itpajd-tpo.pdf
- Índice oficial de consultas tributarias JCCM: https://portaltributario.jccm.es/informacion-tributaria/consultas-tributarias

**Estado:** se amplía la matriz de requisitos y se corrige la documentación jurídica. No se ha modificado el motor de cálculo ni el formulario en esta adenda. La implementación de anejos y la clasificación rural siguen pendientes de catálogo, reglas verificadas y pruebas.


### Adenda técnica sobre anexos y adquisición conjunta — versión 1.0 (10-12-2026)

Se ha comprobado el texto íntegro de la Consulta 158/2026, páginas 1 a 5. Se mantiene la advertencia de su página 2: la contestación concreta carece de valor jurídico vinculante por no acreditarse los requisitos formales del artículo 88 LGT; no obstante, en páginas 4 y 5 la Dirección General transcribe el criterio administrativo que declara establecer para unificar la interpretación de los artículos 19.2 y 21.2.

El criterio publicado para vivienda y anejos es:

- Máximo: dos plazas de garaje y un trastero.
- Adquisición en un mismo acto/unidad de operación; puede haber autoliquidaciones separadas.
- Anejos en el mismo edificio o complejo inmobiliario y destinados al uso privativo del adquirente como accesorios de la vivienda.
- Valor conjunto vivienda + anejos no superior a 240.000 €.
- Referencias catastrales o registrales independientes no impiden por sí solas el beneficio.
- Que solo exista tasación hipotecaria de la vivienda principal no excluye automáticamente los anejos si se prueba la unidad de operación y el préstamo no excede el valor declarado conjunto de los bienes adquiridos.
- No se aplica si los anejos se adquieren en otro momento, fuera del mismo edificio/complejo o si se supera el límite conjunto.
- La vivienda habitual se acredita mediante valoración conjunta de los medios de prueba; no por un único documento.

**Consulta 173/2026:** el índice oficial describe una adquisición de vivienda por 232.000 € y una compraventa independiente posterior/conexa de dos plazas de garaje y un trastero por 27.000 €, con un único préstamo de 259.000 €. La descripción confirma que el supuesto debe analizarse separadamente del criterio de unidad de operación; no se debe asumir que compartir préstamo convierte dos contratos/actos en una sola operación. Se requiere obtener y leer el PDF íntegro antes de codificar la solución concreta.

**Cambio requerido en el simulador CLM:** sustituir el bloqueo genérico «si hay anejos, revisión» por una recogida estructurada de: número de plazas, número de trasteros, unidad de operación, ubicación en mismo edificio/complejo, uso privativo, valores de vivienda y anejos, valor conjunto declarado, valor de referencia por elemento cuando exista, préstamo y tasación. Mientras el formulario y el contrato de datos no recojan estos campos, los casos con anejos seguirán derivados a revisión; no se autoriza aplicar automáticamente un tipo reducido con la información actual.

Fuentes:
- Consulta 158/2026 (04-08-2026), PDF oficial, págs. 1-5: https://portaltributario.jccm.es/sites/default/files/2026-11/C-158-2026-%20itpajd-tpo.pdf
- Índice oficial de consultas tributarias JCCM, ficha de Consulta 173/2026: https://portaltributario.jccm.es/informacion-tributaria/consultas-tributarias
- Ley 1/2026, BOE: https://www.boe.es/eli/es-cm/l/2026/03/26/1

**Estado de catálogo territorial:** la página oficial de beneficios fiscales enlaza actualmente los cinco documentos provinciales. Sus tablas distinguen «municipios o núcleos de población» y presentan códigos INE repetidos para distintos núcleos (por ejemplo, Hellín). La clave de catálogo debe incluir provincia + código INE + núcleo/localidad normalizada, y no solo código INE. La fuente oficial de consulta es https://portaltributario.jccm.es/informacion-tributaria/beneficios-fiscales-en-el-impuesto-sobre-transmisiones-patrimoniales-y-actos.


### Adenda de implementación y extracción documental — versión 1.1

**Cambios CLM guardados en código:**
- En `supabase/functions/premium-itp-housing-calculate/index.ts`, el mensaje de bloqueo de casos con anejos ya no afirma que cualquier anejo o contrato separado excluye el tipo reducido. Explica las condiciones del criterio administrativo y mantiene la derivación a revisión porque el contrato de datos actual no recoge todavía los campos necesarios.
- En `calculadora-itp-viviendas.html`, el texto del bloque CLM informa de la posibilidad condicionada de incluir hasta dos plazas de garaje y un trastero, con unidad de operación, mismo edificio/complejo, uso privativo, límite conjunto y financiación; advierte que la versión actual deriva estos supuestos a revisión.
- No se ha alterado ninguna otra CCAA ni el motor compartido.

**Comprobación de fuentes territoriales:** se han abierto y comprobado los documentos provinciales oficiales publicados en la página tributaria de la Junta. La extracción textual permite consultar el contenido completo por rangos:
- Albacete: 86 líneas.
- Ciudad Real: 84 líneas.
- Cuenca: 271 líneas.
- Guadalajara: 297 líneas.
- Toledo: 93 líneas.

Se confirma la presencia de entradas de núcleo con INE repetido en Albacete (Hellín) y Cuenca (Cuenca capital). La normalización de catálogo debe preservar cada núcleo; las filas no se pueden reducir a un mapa simple INE→tipo cuando existen varias localidades con el mismo código.

**Pendiente antes de habilitar cálculo automático:** transcribir y revisar íntegramente las cinco tablas en un catálogo versionado, validar las excepciones de núcleo, incorporar la selección geográfica en el formulario y hacer que el servidor resuelva el tipo desde el catálogo. No se ha habilitado todavía el 5/4/3 rural en producción ni se ha cambiado el criterio de elegibilidad del motor. El PR sigue sin estar listo para fusionar.


### Adenda de control territorial y compatibilidad — versión 1.2 (10-12-2026)

**Verificación actual del Portal Tributario:** se ha vuelto a consultar el índice oficial de consultas tributarias y la página oficial de beneficios ITP/AJD. El portal sigue publicando los documentos provinciales ITP/AJD y mantiene las consultas de 2026 como referencias interpretativas diferenciadas. Entre las entradas relevantes figuran CV-217/2026 (arts. 19.2 y 19.9; cotitularidad y posibilidad de aplicar ambos apartados), CV-182/2026 (tipo joven del 3 %), CV-172/2026 (tipo rural del 4 %), CV-199/2026 (primera vivienda habitual) y CV-173/2026 (contratos separados para vivienda y anejos). La ficha de una consulta no sustituye la lectura de su contestación íntegra.

**Compatibilidad entre tipo rural y beneficios personales:** no se debe codificar todavía una regla de acumulación o preferencia automática entre los tipos rurales del art. 19.2 (5/4/3 %) y los tipos personales de los arts. 19.6 y 19.9. La CV-217/2026 publicada en el índice oficial analiza expresamente la posibilidad de aplicar conjuntamente los apartados 19.2 y 19.9; su ficha no basta para extender la respuesta a todos los cruces posibles. Hasta disponer de una matriz de compatibilidad respaldada por el texto íntegro de las consultas aplicables, cualquier concurrencia rural + personal se deriva a revisión.

**Hallazgo de seguridad funcional en la versión actual:** el Edge Function recibe `clmRuralStatus` como dato enviado por el navegador. El control actual solo permite continuar con tipos reducidos cuando ese campo vale `no`; los valores `yes` y `unknown` bloquean el cálculo. Es una salvaguarda conservadora para el uso ordinario, pero no es una verificación server-side de la clasificación: un cliente modificado puede enviar `no` sin haber consultado el catálogo. Por tanto, la clasificación manual no debe considerarse una fuente de verdad ni describirse como validación oficial automática.

**Decisión técnica:** mantener el bloqueo rural 5/4/3 y no habilitar el cálculo reducido CLM como validación territorial definitiva hasta incorporar el catálogo oficial completo y versionado al servidor. El servidor deberá recibir identificadores de municipio y, cuando proceda, núcleo/localidad; resolverá internamente la categoría desde el catálogo y rechazará códigos desconocidos, ambiguos o sin coincidencia exacta. La categoría o porcentaje enviado por el navegador nunca será decisorio. Para municipios sin excepción por núcleo, la clave territorial será la que establezca el catálogo oficial; para filas con núcleos diferenciados se exigirá selección inequívoca.

**Control de alcance:** esta adenda solo modifica la documentación de Castilla-La Mancha. No cambia otras CCAA, el motor compartido, el despliegue ni el estado de integración del PR.

**Estado:** investigación y diseño reforzados; catálogo rural completo, selector territorial, resolución server-side y matriz de compatibilidad siguen pendientes. No está listo para producción.


## 14. Adenda de fuentes territoriales actualizadas — versión 1.3

### 14.1 Hallazgo que corrige la revisión anterior

La revisión de la página oficial de beneficios ITP/AJD confirma que la Junta enlaza el Decreto 108/2021 y publica expresamente los municipios **o núcleos de población** que integran el medio rural. La propia ficha identifica como normativa del beneficio ITP el artículo 19.2 de la Ley 8/2013 en la redacción dada por la Ley 1/2026, la Ley 2/2021 y el Decreto 108/2021. No basta, por tanto, con una lista genérica de municipios ni con un selector manual de zona. Fuente: página oficial de beneficios fiscales ITP/AJD, consultada el 10-12-2026.

### 14.2 Fuente oficial posterior detectada

Se ha localizado en el Portal Tributario una publicación posterior de las cinco relaciones provinciales de municipios/núcleos para la clasificación rural, asociada a la Campaña de Renta 2025 y publicada en marzo de 2026. La página oficial de IRPF 2025 identifica expresamente cinco documentos asociados: `ab-renta-2025.pdf`, `cr-renta-2025.pdf`, `cu-renta-2025_0.pdf`, `gu-renta-2025.pdf` y `to-renta-2025.pdf`. Las fichas de estos documentos describen la clasificación conforme a los artículos 11 a 15 de la Ley 2/2021 y el Decreto 108/2021.

Estos documentos 2025 son una fuente oficial posterior y deben compararse con los cinco listados específicos de ITP/AJD antes de cerrar el catálogo. Su finalidad inmediata es la aplicación de deducciones del IRPF 2025; no se presume sin cotejo que sustituyan formalmente los anexos enlazados en la página ITP/AJD. La categoría territorial deriva del mismo marco de zonificación, pero se debe validar la correspondencia fila por fila, incluidos los núcleos.

URLs de los documentos 2025:
- Albacete: https://portaltributario.jccm.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20260331/ab-renta-2025.pdf
- Ciudad Real: https://portaltributario.jccm.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20260331/cr-renta-2025.pdf
- Cuenca: https://portaltributario.jccm.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20260331/cu-renta-2025_0.pdf
- Guadalajara: https://portaltributario.jccm.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20260331/gu-renta-2025.pdf
- Toledo: https://portaltributario.jccm.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20260331/to-renta-2025.pdf

### 14.3 Advertencias para el catálogo

- No mezclar porcentaje o elegibilidad de IRPF con el tipo de ITP. Los documentos 2025 sirven como fuente de contraste de la zonificación, no como fundamento del tipo de gravamen ITP.
- Mantener separados: provincia, código INE, municipio, núcleo/localidad, código de zona, categoría y fuente/fecha.
- Las excepciones de núcleos deben preservarse. La relación de Albacete 2024 advierte expresamente sobre Agra, Agramón, Cancarix, Cañada de Agra, La Horca, Las Minas, Minateda, Mingogil, Nava Campaña, Rincón del Moro y Torre Uchea, núcleos del municipio de Hellín. La relación de Cuenca 2024 identifica Cólliga, La Melgosa, Mohorte, Nohales, Tondos, Valdecabras y Villanueva de los Escuderos.
- Las notas sobre población municipal en los documentos IRPF no deben confundirse con la categoría de despoblación aplicable a la transmisión: población para una deducción no es el tipo ITP.
- Antes de generar un catálogo de producción, comparar la tabla completa de 2025 con el Anexo vigente del Decreto 108/2021 y con los anexos que la Junta publica en su página específica de ITP/AJD. Las discrepancias se registrarán y bloquearán para revisión; no se inferirá el tipo a partir de una búsqueda parcial.

### 14.4 Estado

La fuente oficial más reciente ya está identificada, pero todavía no se ha completado una extracción íntegra y cotejada de las cinco tablas 2025 frente a los anexos ITP. No se habilitan aún los tipos rurales 5/4/3 en el motor. Se mantiene la resolución territorial server-side como requisito obligatorio y el bloqueo preventivo para selecciones desconocidas o ambiguas.



### 15. Adenda de verificación documental de listados 2025 — versión 1.4 (10-12-2026)

La búsqueda de las publicaciones oficiales ha permitido corregir y precisar las rutas de algunos PDF y confirmar que las tablas de 2025 no son simples listados de municipios: en Cuenca mantienen filas separadas por núcleo con el mismo código INE y pueden asignar categorías diferentes dentro del mismo término municipal. La URL de Albacete está confirmada por el resultado indexado; la de Cuenca y Guadalajara también devuelven el documento y tablas. Para Ciudad Real queda pendiente comprobar el acceso directo; para Toledo el buscador devuelve la tabla provincial.

**Rutas localizadas en el Portal Tributario (la comprobación directa de cada fichero sigue en curso):**
- Albacete: [ab-renta-2025_1.pdf](https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20260331/ab-renta-2025_1.pdf). La ruta anterior sin sufijo no es la que devuelve el documento provincial consultado.
- Ciudad Real: [cr-renta-2025.pdf](https://portaltributario.jccm.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20260331/cr-renta-2025.pdf). Ruta identificada en la relación oficial de adjuntos; pendiente de lectura directa del PDF.
- Cuenca: [cu-renta-2025_0.pdf](https://portaltributario.castillalamancha.es/sites/default/files/documentos/pdf/20260331/cu-renta-2025_0.pdf).
- Guadalajara: [gu-renta-2025_0.pdf](https://portaltributario.castillalamancha.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20260331/gu-renta-2025_0.pdf). La búsqueda indexada devuelve este fichero y su tabla provincial.
- Toledo: [to-renta-2025_0.pdf](https://portaltributario.castillalamancha.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20260331/to-renta-2025_0.pdf). La búsqueda indexada devuelve este fichero y su tabla provincial.

La página de Campaña de Renta 2025 de la JCCM explica que la clasificación se basa en los artículos 11 a 15 de la Ley 2/2021 y el Decreto 108/2021, y remite a la relación de municipios o núcleos del medio rural. La propia finalidad de las tablas es el IRPF 2025; por ello siguen siendo fuente comparativa de la clasificación geográfica, no fuente directa del porcentaje de TPO.

**Comprobación de granularidad en la tabla de Cuenca 2025:** la tabla separa el código INE 16078 en filas distintas: Cuenca-Cólliga, Cuenca-Cuenca, Cuenca-La Melgosa, Cuenca-Mohorte, Cuenca-Nohales, Cuenca-Tondos, Cuenca-Valdecabras y Cuenca-Villanueva de los Escuderos. Las categorías de zona varían entre filas (por ejemplo, Cólliga aparece en extrema despoblación; Cuenca capital y Nohales figuran como urbanas; Tondos aparece en extrema despoblación). Esta evidencia confirma que una resolución basada únicamente en el código INE 16078 produciría asignaciones incorrectas. Además, la nota del PDF indica que para determinadas deducciones IRPF se considera la población total del municipio; esa regla de población IRPF no se traslada al ITP.

**Comprobación de Hellín en Albacete 2025:** el PDF identifica expresamente los núcleos Agra, Agramón, Cancarix, Cañada de Agra, La Horca, Las Minas, Minateda, Mingogil, Nava Campaña, Rincón del Moro y Torre Uchea. La nota de población total de Hellín está referida a la aplicación de las deducciones autonómicas del IRPF y no decide por sí sola el tratamiento de TPO.

**Consecuencia técnica:** el catálogo futuro debe ser de granularidad localidad/núcleo y conservar cada fila oficial; nunca debe colapsar filas de igual INE. Para el tipo rural ITP se exigirá correspondencia exacta con el ámbito territorial que establezca la fuente ITP/AJD y el Decreto 108/2021. Cuando la fuente ITP/AJD y el listado IRPF 2025 no coincidan, se conservará la discrepancia como incidencia y se bloqueará la asignación automática hasta resolverla con la norma/anexo competente.

**Estado:** se han corregido rutas y documentado dos casos concretos que prueban la necesidad de granularidad por núcleo. No se ha generado todavía un catálogo exhaustivo ni se habilitan los tipos 5/4/3. Continúan pendientes la extracción completa de las cinco provincias, la comparación fila a fila con los anexos ITP/AJD y el Decreto 108/2021, y la validación jurídica/técnica antes de cambiar el motor.


### 16. Fuente geoespacial oficial con campo específico de ITP — versión 1.5 (10-12-2026)

Se ha localizado y abierto el servicio oficial ArcGIS **MedidasRetoDemografico2025**, capa 0:
https://services-eu1.arcgis.com/LVA9E9zjh6QfM7Mo/ArcGIS/rest/services/MedidasRetoDemografico2025_gdb/FeatureServer/0

La descripción oficial de la capa declara expresamente que:
- F04_Código_Zona identifica la zona asignada al municipio o núcleo, en su caso, conforme al Decreto 108/2021.
- F05_Clasificación_Zona contiene la clasificación territorial.
- F10_ITP_AJD_red_adq_1VH es el tipo reducido en ITP/AJD por adquisición de primera vivienda habitual.
- La capa es de geometría poligonal y permite consultas JSON/GeoJSON; el máximo declarado por respuesta es 2.000 registros.
- Los atributos publicados incluyen provincia (F01_Provincia), código INE (F02_Código_INE), municipio (F03_Municipio), código y clasificación de zona, F10 y observaciones (F19_Observaciones).
- Metadatos de la capa: última actualización de datos 15-05-2026; actualización del esquema 12-03-2026.

Esta fuente es especialmente prometedora porque no solo contiene la zonificación sino que identifica un campo específico de tipo ITP. La propia página oficial de beneficios ITP/AJD mantiene la referencia a la Ley 8/2013 art. 19.2 (en la redacción vigente) y al Decreto 108/2021, y señala que la relación territorial comprende municipios o núcleos de población.

**Límite detectado y no resuelto:** en el esquema visible de la capa no aparece un atributo textual independiente para el nombre del núcleo; sí aparecen el municipio y la geometría poligonal. Por tanto, no basta con consultar por código INE. Hay que comprobar los registros completos, el contenido de F19, la geometría de cada polígono y la relación entre polígonos y núcleos antes de utilizarla para asignación automática. La geometría puede servir para localizar una finca por coordenadas, pero no se presupone que el usuario o el expediente dispongan de coordenadas fiables ni que la cartografía sustituya a la identificación administrativa del núcleo.

**Plan de validación técnica previo a producción:**
1. Consultar el servicio completo por provincias y recuperar todos los atributos, sin geometría inicialmente; comprobar número total, paginación y valores reales de F10.
2. Comparar F10 con los tipos de la Ley 1/2026 y con la página oficial ITP/AJD; confirmar que los valores 5/4/3 se corresponden con riesgo/intensa/extrema y no con otros beneficios.
3. Inspeccionar todas las observaciones F19 y los registros con códigos INE repetidos; comprobar si la capa distingue núcleos mediante geometría o campos auxiliares.
4. Descargar geometrías y contrastar casos de Hellín y Cuenca con los anexos provinciales y el Decreto 108/2021.
5. Crear catálogo local versionado y auditable solo después de cotejar el 100 % de registros. Mantener bloqueo cuando no exista identificación unívoca.
6. Implementar la resolución en servidor a partir de identificador territorial validado o localización contrastada; jamás aceptar del navegador un tipo, categoría o porcentaje.

**Estado:** fuente oficial identificada y esquema documentado; todavía no se ha recuperado ni auditado el conjunto íntegro de entidades y valores F10. No se habilitan los tipos rurales en el motor hasta superar todas las comprobaciones anteriores.


### 17. Consultas 158/2026 y 173/2026: criterio de anejos y alcance de la revisión

Las contestaciones íntegras se han recuperado y leído. La Consulta 158/2026 (salida 04-08-2026) y la Consulta 173/2026 (salida 27-08-2026) son respuestas informativas/no vinculantes por no acreditarse los requisitos formales del artículo 88 LGT. Su criterio administrativo se resume en la sección 8 y se conserva como referencia interpretativa, con esa cautela de rango.

La 173/2026 no convierte el contrato separado ni el préstamo único en criterio decisivo por sí solos. Lo relevante es la unidad de operación y simultaneidad, que los anejos estén en el mismo edificio o complejo y su uso privativo accesorio. Si se cumplen, se computa el valor conjunto para el límite de 240.000 €; si no se cumplen, se excluyen del concepto accesorio de vivienda y deben separarse las bases. La operación de 259.000 € descrita por la consulta supera el límite y tributa íntegramente al tipo general cuando se trata de una unidad de operación con anejos accesorios.

**Regla aplicada en el motor:** mantener bloqueo/revisión manual para cualquier adquisición con anejos, compraventas separadas, préstamo único que financie varios bienes o discrepancia entre valor individual y valor conjunto. El bloqueo se mantendrá hasta que el formulario recoja las bases por finca y pueda comprobarse de forma fiable la unidad de operación, simultaneidad, ubicación, uso privativo y máximo de dos garajes más un trastero. No se separan ni se combinan bases por inferencia.

### 18. Pruebas funcionales, regresión y control de integración — versión 2.4 (10-12-2026)

La suite CLM se ha ampliado desde pruebas principalmente estáticas hasta pruebas funcionales directas del motor real de cálculo (`calc`), importado sin iniciar el servidor HTTP. El `Deno.serve` solo se ejecuta cuando el módulo es el punto de entrada, de modo que la misma lógica productiva puede probarse con fixtures reproducibles sin credenciales ni llamadas a Supabase.

**Validación CI del commit `58373a8c7305b42679ffc62fc8d0abf7e97eb158`:**
- extracción territorial oficial y artefacto de auditoría: `success`;
- cotejo de los cinco listados provinciales: 738/738;
- `deno check` de la Edge Function: `success`;
- suite CLM: **32 pruebas superadas, 0 fallidas**;
- CodeQL: `success`;
- auditoría de seguridad: `success`;
- regresiones de Aragón y Baleares: `success`.

La suite funcional cubre tipo general 9 %, tipo 6 %, tipos rurales 3/4/5 %, tipo personal 5 %, tipo joven 3 %, límites exactos y superiores a 240.000 €, hipoteca exactamente al 50 % y superior, valor de referencia frente a tasación, cotitularidad, antecedentes de vivienda habitual, compromiso de residencia, conflictos de beneficios, municipios/núcleos desconocidos, operaciones con anejos bloqueadas, payload manipulado, edad inválida y compras parciales.

**Control de alcance:** la lógica fiscal modificada sigue limitada a Castilla-La Mancha. Los cambios de infraestructura de prueba permiten importar el motor sin permisos de entorno y no alteran reglas de otras comunidades. El PR #44 continúa abierto y en borrador, sin merge ni despliegue.

### 19. Catálogo territorial F10 extraído y resolución server-side — versión 1.8 (10-12-2026)

**Extracción completa verificada:** se ha ejecutado desde GitHub Actions una consulta paginada a la capa oficial MedidasRetoDemografico2025, FeatureServer/0, con F01_Provincia, F02_Código_INE, F03_Municipio, F04_Código_Zona, F05_Clasificación_Zona, F10_ITP_AJD_red_adq_1VH y F19_Observaciones. La consulta devolvió **919 entidades**, todas con código INE y sin códigos INE repetidos. La paginación terminó correctamente y el snapshot de atributos quedó como artefacto auditable de CI.

**Distribución del campo F10 (tipo reducido ITP/AJD por adquisición de primera vivienda habitual):**

| Valor / contenido F10 | Registros |
|---|---:|
| 3 % | 523 |
| 4 % | 173 |
| 5 % | 25 |
| Sin tipo rural ("-") | 196 |
| Desglose de localidades ("Varias") | 2 |
| **Total** | **919** |

La clasificación concuerda en todos los registros numéricos con el campo de zona: extrema despoblación = 3 %, intensa despoblación = 4 %, en riesgo = 5 %. Los 196 registros con guion incluyen zonas intermedias, periurbanas y urbanas; no se les asigna un tipo rural ITP por analogía.

**Dos registros con desglose por núcleo/localidad que no deben reducirse a una sola categoría municipal:**

- **Hellín (INE 02037, Albacete):** F10 enumera Agra, Agramón, Cancarix, Cañada de Agra, La Horca, Las Minas, Minateda, Mingogil, Nava Campaña, Rincón del Moro y Torre Uchea con 3 %; Hellín casco e Isso figuran con guion.
- **Cuenca (INE 16078):** F10 enumera Cólliga, La Melgosa, Mohorte, Tondos, Valdecabras y Villanueva de los Escuderos con 3 %; Cuenca casco y Nohales figuran con guion.

En total, las dos entradas especiales contienen 17 localidades con tipo rural 3 % y cuatro localidades sin tipo rural. El catálogo conserva el desglose literal de F10 y las observaciones F19. No se asigna a todo el término municipal el tipo de una pedanía.

**Artefactos en la rama:**
- supabase/functions/premium-itp-housing-calculate/data/clm-rural-itp-catalog.json: snapshot versionado del catálogo, 919 registros, versión fechada 2026-12-10, fuente y campos de auditoría.
- supabase/functions/premium-itp-housing-calculate/clm-rural-itp.ts: resolución exacta por provincia y municipio, y por núcleo cuando el registro F10 contiene varias localidades.
- scripts/clm/fetch-arcgis-itp-catalog.ts: extracción paginada, validación de códigos INE, coherencia entre clasificación y F10, análisis de entradas compuestas y generación del snapshot.
- .github/workflows/castilla-la-mancha-housing-validation.yml: extracción y artefacto de auditoría en CI; el catálogo generado se incorpora a la rama del PR, no a main.

**Cambio del motor Premium CLM:** la Edge Function ya utiliza el catálogo local versionado. El navegador envía provincia, municipio y, si procede, núcleo; no envía tipo, clasificación ni porcentaje decisorio. El servidor rechaza municipio no encontrado, coincidencias ambiguas y omisión del núcleo en Hellín/Cuenca. Si F10 es guion, no concede tipo rural. Si F10 es 3/4/5, aplica ese tipo únicamente si se cumplen todos los requisitos comunes del artículo 19.2: primera vivienda habitual, compromiso de ocupación/permanencia, límite de 240.000 €, hipoteca superior al 50 %, entidad habilitada y comprobación de valor de referencia o tasación según corresponda.

**Conflictos y exclusiones que siguen bloqueados para revisión:**
- Concurrencia de tipo rural con tipo personal del 5 % o tipo joven del 3 %.
- Concurrencia entre tipo personal del 5 % y tipo joven del 3 %.
- Operaciones con garajes, trasteros, otros anejos o contratos separados.
- Municipios o núcleos no resueltos con exactitud.

La resolución territorial está implementada en la rama de trabajo, pero no se considera validación de coordenadas catastrales ni prueba de residencia real; los requisitos personales y de vivienda habitual siguen sujetos a acreditación del contribuyente.

**Pruebas añadidas:** cobertura de las 919 entidades, ejemplos positivos de tipos 3 %, 4 % y 5 %, zonas sin tipo rural, Hellín/Agra frente a Hellín/Isso, Cuenca/Tondos frente a Cuenca/Nohales, municipio desconocido y exigencia de núcleo. La suite sigue siendo principalmente estática y de unidad del resolvedor; aún faltan peticiones completas de la Edge Function con fixtures de valoración, cotitularidad y manipulación del payload.

**Pendiente real para el cierre total:** (1) implementar desglose individual de bases imponibles para vivienda y anejos, si se decide automatizar esos supuestos; (2) obtener criterio jurídico adicional o revisión profesional sobre compatibilidad entre tipo rural, tipo personal y tipo joven, manteniendo entretanto el bloqueo; (3) verificar la ubicación declarada con referencia catastral/parcelaria o conservar revisión documental; y (4) revisión del coordinador y sincronización aprobada con `main`. El cotejo territorial, la lectura de consultas y las pruebas funcionales descritas ya están completados. El PR sigue sin merge ni despliegue.

### 20. Valoración, cotitularidad y anejos — versión 1.9 (10-12-2026)

**Consulta vinculante 217/2026:** todos los adquirentes deben cumplir los requisitos del tipo reducido. No se puede aplicar el 3 % a la cuota de un comprador y el 6 % a la de otro que no cumple. El motor exige que el porcentaje declarado de adquirentes que cumplen sea el 100 % para cualquier beneficio CLM. Si es inferior, calcula el tipo general del 9 % y explica el motivo; no prorratea el beneficio.

**Consulta vinculante CV-172/2026:** confirma que los tipos rurales 5/4/3 no son beneficios autónomos, sino modalidades del tipo del artículo 19.2 que sustituyen al 6 % y comparten todos sus requisitos: primera vivienda habitual, límite de 240.000 €, hipoteca bancaria superior al 50 % y regla de valoración. No exigen edad mínima ni máxima; la edad solo interviene en el tipo joven del artículo 19.9. La consulta aplica el 4 % a compradores mayores de 36 años en zona de intensa despoblación, con precio 120.000 €, valor de referencia 50.646,80 € y tasación 158.309,42 €: al existir valor de referencia, se compara el valor declarado con dicho valor y la tasación no interviene. Sin valor de referencia, se aplica alternativamente la regla de tasación.

**Consultas vinculantes CV-182/2026, CV-199/2026 y C-224/2026:** CV-182 confirma que un inmueble adquirido exclusivamente para arrendar, si nunca llegó a ser vivienda habitual del comprador, no impide que otra adquisición posterior sea su primera vivienda habitual. El requisito es personal: haber residido en una vivienda propiedad exclusiva del cónyuge no equivale a haber adquirido una vivienda habitual propia si el consultante nunca fue propietario. En una compra conjunta, sin embargo, cada adquirente debe cumplir individualmente los requisitos. CV-199 confirma que perder el uso de la vivienda familiar por sentencia de divorcio, incluso cuando se atribuye a los hijos y al excónyuge, no borra el hecho de que el adquirente fue propietario de una vivienda habitual; si fue titular total o parcialmente, la nueva compra no es primera vivienda. C-224 confirma que vender la vivienda anterior antes de tres años no resuelve por sí solo el requisito: si el abandono fue obligado por circunstancias que necesariamente exigían el cambio de domicilio, la vivienda anterior puede conservar el carácter habitual; si fue por mera voluntad o conveniencia, puede no haber llegado a ser habitual. La necesidad debe acreditarse.

**Consulta vinculante CV-186/2026 (15-09-2026):** si una vivienda anterior llegó a ser habitual, la nueva adquisición no es primera vivienda aunque la cuota anterior fuera minoritaria (37 % en el supuesto), se transmita antes de la nueva compra o exista divorcio y custodia exclusiva. No exige un plazo mínimo entre transmisión y nueva adquisición. La vivienda suele adquirir condición de habitual tras tres años de residencia, pero puede conservarla antes de ese plazo cuando el cambio de domicilio sea necesariamente motivado por el divorcio. La interfaz lo presenta como declaración del adquirente; el simulador no consulta registros de titularidad ni acredita por sí mismo el motivo del cambio de domicilio.

**Consulta vinculante CV-217/2026 (27-10-2026):** confirma que la mera cotitularidad de otro inmueble no excluye el tipo reducido: lo determinante es si ese inmueble llegó a constituir vivienda habitual del adquirente conforme a la normativa del IRPF. Si sí fue habitual, la nueva compra no es primera vivienda aunque el adquirente ya no resida allí. En compras conjuntas, los requisitos deben cumplirlos todos los compradores; si uno no cumple, no se puede aplicar el 3 % a su pareja y el 6 % al otro: toda la adquisición queda al 9 %, salvo que ambos cumplan el mismo tipo. Para el 3 % joven, ambos deben ser menores de 36 años. La consulta también confirma que los tipos rurales del 5/4/3 no exigen edad, pero sí los mismos requisitos comunes que el 6 %. Miguelturra se clasifica como zona rural periurbana y no da derecho a esos tipos rurales.

La CV-217 resuelve además que el límite de 240.000 € se comprueba sobre el valor íntegro del inmueble que constituye la base imponible, aunque se adquiera una mitad indivisa. Si hay valor de referencia, se toma este salvo que el valor declarado o el precio pactado sean superiores; no se incluyen ITP ni gastos de notaría, registro o tasación. En el motor, propertyValue representa el valor fiscal íntegro del 100 % del inmueble y las magnitudes de base, declarado, referencia y tasación de la operación se introducen proporcionalmente a la participación cuando se adquiere una cuota. Se ha añadido el campo `clmAcquiredSharePercent`, que representa el porcentaje del pleno dominio transmitido en la compraventa por todos los adquirentes (no el porcentaje de compradores que cumplen). Para comprobar el límite, el servidor toma el mayor entre el valor íntegro declarado y la base imponible proporcional dividida por el porcentaje transmitido; así una compra del 50 % con base proporcional de 120.001 € no puede recibir el reducido aunque el usuario declare un valor total inferior a 240.000 €. El control es conservador y no sustituye la comprobación del valor de referencia completo en Catastro.

**Consulta 158/2026 (respuesta oficial expresamente informativa/no vinculante por no acreditarse los requisitos formales de consulta):**
- Con valor de referencia, el valor declarado por el adquirente debe ser igual o superior al valor de referencia. La base imponible es el mayor entre valor de referencia, valor declarado y precio pactado.
- Sin valor de referencia, el valor declarado debe ser igual o superior al valor de tasación hipotecaria. La base imponible se determina por el mayor entre valor declarado, precio pactado y valor de mercado.
- Los dos requisitos de referencia/tasación son alternativos, no acumulativos.
- Para compras de cuota indivisa, la interfaz identifica valor declarado, referencia y tasación como importes proporcionales a la participación adquirida; el límite de 240.000 € se contrasta aparte con el valor fiscal íntegro del 100 % del inmueble.
- Se corrigió el motor: sin valor de referencia, compara el valor declarado de la participación con la tasación proporcional, no el valor íntegro del inmueble con una tasación proporcional.

CV-182 también aclara la financiación: el requisito superior al 50 % debe cumplirse con un préstamo hipotecario bancario sobre el inmueble, concertado con entidad habilitada. Un préstamo público complementario sin intereses no se suma para alcanzar el porcentaje, aunque tampoco impide el beneficio si la hipoteca bancaria por sí sola supera el 50 %. La interfaz debe pedir el porcentaje de hipoteca bancaria, no la suma de toda la financiación.

**Criterio administrativo sobre anejos transcrito en la Consulta 158/2026:** puede extenderse el tipo reducido a un máximo de dos plazas de garaje y un trastero cuando la adquisición forme una unidad de operación en el mismo acto, aunque se presenten autoliquidaciones separadas; los anejos deben estar en el mismo edificio o complejo y destinarse al uso privativo del adquirente. El valor conjunto no puede superar 240.000 €. La existencia de referencias catastrales/registrales separadas no excluye por sí sola el beneficio. La consulta 158/2026 es informativa/no vinculante en su respuesta concreta. El motor mantiene el supuesto en revisión manual hasta implementar bases individualizadas por elemento y cerrar la Consulta 173/2026, que plantea contratos independientes y préstamo único.

**Consulta 173/2026 (salida 27-08-2026; respuesta meramente informativa/no vinculante):** confirma el criterio de la Consulta 158/2026. Si vivienda y anejos se adquieren simultáneamente como unidad de operación, están en el mismo edificio o complejo y se destinan al uso privativo, se suma el valor de todos ellos para el límite de 240.000 €. En el caso consultado, vivienda de 232.000 € y garajes/trastero de 27.000 € (total 259.000 €), la operación completa tributa al tipo general; no se puede aplicar el reducido solo a la vivienda. Si los anejos están fuera del mismo edificio o complejo, no se integran en el concepto de vivienda habitual a estos efectos y el límite se calcula solo con el valor de la vivienda (232.000 €), siempre que se cumplan los demás requisitos. Por tanto, contrato independiente y préstamo único no deciden por sí solos: importa simultaneidad, unidad de operación, ubicación y uso privativo. El simulador mantiene el supuesto en revisión porque aún no desglosa las bases imponibles de vivienda y anejos ni puede separar las cuotas cuando los anejos quedan fuera del concepto fiscal.

Fuentes oficiales:
- Consulta 158/2026, PDF: https://portaltributario.jccm.es/sites/default/files/2026-11/C-158-2026-%20itpajd-tpo.pdf
- Consulta vinculante CV-217/2026, PDF: https://portaltributario.jccm.es/sites/default/files/2026-11/CV-217-2026-%20itpajd-tpo.pdf
- Consulta 173/2026, PDF: https://portaltributario.jccm.es/sites/default/files/2026-10/C-173-2026-itpajd-tpo.pdf
- Consulta vinculante CV-182/2026, PDF: https://portaltributario.jccm.es/sites/default/files/2026-10/CV-182-2026-itpajd-tpo.pdf
- Consulta vinculante CV-186/2026, PDF: https://portaltributario.jccm.es/sites/default/files/2026-10/CV-186-2026-itpajd-tpo.pdf
- Consulta vinculante CV-199/2026, PDF: https://portaltributario.jccm.es/sites/default/files/2026-11/CV-199-2026-itpajd-tpo.pdf
- Consulta C-224/2026, PDF: https://portaltributario.jccm.es/sites/default/files/2026-11/C-224-2026-itpajd-tpo.pdf
- Consulta vinculante CV-172/2026, PDF: https://portaltributario.jccm.es/sites/default/files/2026-10/CV-172-2026-itpajd-tpo.pdf
- Decreto 108/2021, de 19 de octubre, PDF oficial: https://portaltributario.jccm.es/sites/portaltributario.castillalamancha.es/files/documentos/pdf/20250221/decreto_108_2021_de_19_octubre.pdf
- Portal oficial de consultas tributarias (incluye CV-217/2026 y Consulta 173/2026): https://portaltributario.jccm.es/informacion-tributaria/consultas-tributarias

### 21. Cotejo automatizado con los cinco listados provinciales — versión 2.0 (10-12-2026)

Se han descargado los cinco PDF oficiales del Portal Tributario de Castilla-La Mancha, extraído su texto con pdftotext y comparado cada fila con el catálogo F10 por código INE, clasificación y, en Hellín/Cuenca, núcleo/localidad.

<badge color="success">MATCH · 738/738 filas</badge>

| Provincia | Filas oficiales cotejadas |
|---|---:|
| Albacete | 79 |
| Ciudad Real | 74 |
| Cuenca | 243 |
| Guadalajara | 267 |
| Toledo | 75 |
| **Total** | **738** |

**Resultado:** 738 filas en los listados provinciales y 738 entradas elegibles en F10; cero filas ausentes, cero filas sobrantes, cero discrepancias de tipo y cero diferencias de denominación detectadas. El cotejo confirma también el desglose de Hellín y Cuenca por núcleo. El informe y los cinco PDF, junto con sus textos extraídos, se conservan en el artefacto de CI «clm-arcgis-itp-attributes» (run 48506751487, retención de 14 días).

El cotejo valida la correspondencia entre la capa F10 y los listados provinciales publicados por la Junta. Además, se ha contrastado la granularidad de los dos municipios con núcleos diferenciados contra el Anexo del Decreto 108/2021: en Hellín, el casco y Isso figuran en zona intermedia agrícola, mientras que Agra y los demás núcleos rurales identificados figuran en extrema despoblación; en Cuenca, los seis núcleos con tipo F10 (Cólliga, La Melgosa, Mohorte, Tondos, Valdecabras y Villanueva de los Escuderos) figuran en extrema despoblación, mientras que Cuenca capital y Nohales no se incluyen como núcleos rurales de ese anexo. Este contraste confirma que no debe heredarse el tipo rural de una pedanía a todo el término municipal. No sustituye la revisión jurídica de cualquier modificación posterior del Decreto ni acredita que la ubicación declarada por el usuario corresponda a la parcela catastral concreta.


### 22. Pruebas E2E y salvaguarda de compras parciales — versión 2.4 (10-12-2026)

Se exporta la función pura `calc` para probar la lógica real de cálculo directamente, sin levantar el servidor ni depender de una sesión Supabase. La lectura de variables de entorno se hace de forma segura: si el proceso de pruebas no tiene permiso, usa valores vacíos; en ejecución productiva la Edge Function conserva la lectura normal de su configuración. El servidor HTTP solo se inicia cuando `index.ts` es el módulo principal.

La suite CLM contiene **32 pruebas** y el workflow específico del commit `58373a8c7305b42679ffc62fc8d0abf7e97eb158` finalizó correctamente. Se verifican cuotas y tasas de salida, requisitos, bloqueos y entradas manipuladas; no es una llamada autenticada a un proyecto Supabase productivo ni una validación de expedientes reales.

**Compras parciales:** el formulario distingue el porcentaje de propiedad transmitido en la operación del porcentaje de compradores elegibles. El servidor estima el valor fiscal íntegro de forma conservadora como el mayor entre el valor total declarado y la base imponible proporcional dividida por la participación transmitida. Las pruebas verifican el umbral exacto: adquisición del 50 % con base proporcional de 120.000 € equivale a 240.000 €; con 120.001 € equivale a 240.002 € y no obtiene el tipo reducido. Se rechazan porcentajes transmitidos fuera del intervalo válido.

**Estado final de esta fase:** catálogo F10, cotejo provincial, motor CLM, formulario, controles server-side y pruebas funcionales están implementados en la rama. Permanecen fuera del cálculo automático los anejos y conflictos interpretativos; el usuario debe confirmar la ubicación y el coordinador debe aprobar la integración. Sin merge ni despliegue.

 
### Cierre de implementación y límites operativos — 10-12-2026 (versión 2.5)

**Estado de desarrollo: 100 % del alcance técnico CLM definido en este protocolo completado.** Esta declaración se refiere a la implementación, documentación, catálogo, controles y validación automatizada de los escenarios que el simulador puede resolver de forma segura. No equivale a aprobación jurídica de cada expediente, verificación catastral de una parcela ni autorización para publicar el cambio.

#### Matriz final de cobertura

| Área | Estado de implementación | Comportamiento final |
|---|---|---|
| Tipos generales y reducidos 9/6/5/4/3 % | Completado | Cálculo server-side con condiciones legales y documentación de fuente. |
| Fecha de devengo y régimen 2026 | Completado | Reforma nueva desde 31-03-2026; devengos anteriores potencialmente beneficiarios se derivan a revisión histórica. |
| Catálogo rural F10 y cinco provincias | Completado | 919 registros versionados; 738/738 filas elegibles cotejadas con los cinco listados oficiales ITP/AJD. |
| Hellín y Cuenca por núcleo | Completado | Núcleo exacto obligatorio; los tipos no se extienden al casco ni a otras pedanías. |
| Valor total y compras parciales | Completado | Límite de 240.000 € sobre valor íntegro; porcentaje transmitido y base proporcional comprobados de forma conservadora. |
| Hipoteca y valoración | Completado | Más del 50 %, entidad habilitada y ramas distintas para valor de referencia o tasación. |
| Primera vivienda y cotitulares | Completado | Todos los adquirentes deben cumplir; sin prorrateo de tipos entre compradores. |
| Beneficios personales y joven | Completado | Acreditaciones y edad máxima; concurrencias no resueltas se bloquean para revisión. |
| Garajes, trasteros y contratos separados | Completado como salvaguarda | No se concede automáticamente el reducido; se deriva a revisión porque faltan bases individualizadas y verificación de unidad, simultaneidad, edificio y uso. |
| Identidad parcelaria | Completado como salvaguarda | El catálogo resuelve municipio/núcleo, pero no certifica la parcela; la coincidencia con escritura/referencia catastral debe comprobarse documentalmente. |
| Pruebas y automatización | Completado | Suite CLM de 32 pruebas, comprobación de tipos, extracción/cotejo territorial, regresiones y CodeQL superados en el commit indicado abajo. |

#### Casos que deliberadamente no producen una cuota reducida automática

1. Anejos, bienes accesorios o contratos separados: revisión documental obligatoria. El bloqueo no significa que el beneficio sea imposible; impide calcularlo sin las bases individualizadas y los hechos necesarios.
2. Concurrencia de tipo rural con tipo joven o personal, o concurrencia de beneficios personales: revisión jurídica; no se acumulan ni se escoge automáticamente el porcentaje menor.
3. Municipio/núcleo desconocido, ambiguo o no coincidente con la documentación: no se aproxima la zona; se solicita corrección o revisión.
4. Devengos anteriores al 31-03-2026 que puedan reunir condiciones históricas: no se aplica retroactivamente la escala de 2026.

Estos cuatro supuestos son límites de seguridad implementados y cubiertos por pruebas, no tareas de programación abiertas. Automatizarlos requeriría nuevas fuentes/criterios jurídicos o datos individualizados y una revisión posterior; no se hará por inferencia.

#### Validación reproducible

- Commit validado: c03ce3f3fdcab8e1ca0d441fd152a1b4ca3a5287.
- Workflow CLM: run 48512732489, resultado success; incluye extracción/cotejo oficial, comprobación de tipos y suite CLM de 32 pruebas.
- CodeQL: run 48512732451, resultado success.
- Auditoría de seguridad, regresión Aragón y regresión Baleares asociadas al mismo commit: success.
- Las pruebas de cálculo llaman a la función calc real con casos positivos y negativos; no son una simulación escrita por separado. No sustituyen una prueba de navegador con una sesión Premium real ni una comprobación catastral externa.

#### Estado de integración y producción

La implementación de esta rama queda cerrada al 100 % dentro del alcance anterior. La PR #44 continúa en borrador y sin fusionar. No se ha desplegado la Edge Function ni se ha modificado producción. Antes de publicar siguen siendo necesarias la revisión del coordinador, la comprobación funcional en entorno no productivo con sesión Premium real y la validación profesional de los supuestos que el simulador deriva a revisión. No se presenta el resultado como liquidación oficial ni como dictamen jurídico.

**Esta adenda prevalece sobre las notas históricas de versiones anteriores de este protocolo que describían el catálogo como no integrado o enumeraban estas salvaguardas como tareas pendientes.**
