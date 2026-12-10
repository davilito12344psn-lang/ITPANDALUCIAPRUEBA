# PROTOCOLO CANTABRIA — ITPRF ANDALUCÍA
**Versión:** 1.0 · **Fecha de elaboración:** 10/12/2026  
**Ámbito:** incorporación de Cantabria al simulador Premium y a las calculadoras fiscales del proyecto.

## 1. Mandato y límites
- Replicar la arquitectura funcional, trazabilidad normativa, controles y criterios de calidad del desarrollo de Andalucía, sin copiar sus tipos, reducciones, formularios ni reglas territoriales.
- Mantener la coordinación centralizada en el coordinador ya existente. No crear coordinadores, responsables ni roles nuevos. El ejecutor de Cantabria documenta avances, bloqueos y decisiones para el coordinador; no modifica el alcance de otras comunidades.
- Priorizar investigación, codificación, pruebas automatizables y documentación. Las gestiones manuales, validaciones que exijan certificado/identidad y comprobaciones humanas se dejan para el último bloque, pero se anotan desde el principio.
- No declarar una comunidad terminada ni activar cálculos fiscales no verificados. No publicar ni desplegar cambios de producción sin la secuencia de validación y autorización que ya rija en el proyecto.
- Toda regla debe estar vinculada a norma, artículo, fecha de vigencia, supuesto y prueba. Si hay duda o conflicto entre fuentes, bloquear esa regla y elevarla al coordinador.

## 2. Alcance funcional
### 2.1 ITP de vivienda usada
- Determinar primero la competencia territorial: localización del inmueble, naturaleza urbana/rústica, tipo de transmisión y reglas estatales de conexión.
- Capturar fecha de devengo, valor de referencia catastral a fecha de devengo (cuando proceda), precio/contraprestación, cargas asumidas, porcentaje adquirido, pleno dominio/usufructo/nuda propiedad, vivienda habitual o no, y circunstancias personales que condicionen beneficios.
- Aplicar la base imponible y reglas de comprobación de valores de la normativa estatal vigente; no sustituir automáticamente valor de referencia por precio ni al contrario.
- Separar tipo general, tipos reducidos, requisitos acumulativos, límites, prorrateos por adquirente, mantenimiento posterior y regularización por incumplimiento.
- Mostrar el resultado desglosado: base, tipo por tramo o supuesto, cuota, beneficio aplicado, fundamento legal, documentación y avisos.
- Probar copropiedad, varios adquirentes con circunstancias distintas, usufructo, inmuebles mixtos, vivienda habitual, rehabilitación y supuestos sin derecho a reducción.

### 2.2 ITP de vehículos usados
- Determinar punto de conexión y normativa aplicable por residencia/domicilio fiscal y demás reglas estatales pertinentes; no asumir que toda operación se liquida en Cantabria.
- Capturar fecha de devengo, tipo de vehículo, marca, modelo, variante, fecha de primera matriculación, cilindrada/potencia cuando sea relevante, antigüedad, estado/uso, precio declarado y valor fiscal oficial aplicable.
- Investigar y documentar el método de valoración de vehículos usado por Cantabria y la normativa estatal de precios medios/porcentajes de depreciación vigente en la fecha de devengo.
- No reutilizar tablas, porcentajes ni mínimos de Andalucía. No elegir por defecto el mayor entre precio y valor administrativo sin confirmar la regla legal exacta del supuesto.
- Identificar modelo/autoliquidación, canal de presentación, plazos, justificantes y enlaces oficiales. Distinguir transmisión entre particulares de operaciones sujetas a IVA u otros supuestos excluidos.
- Resultado con cálculo explicable, fuente de valoración y advertencias cuando falten datos de versión o equipamiento.

### 2.3 Impuestos y módulos adicionales
- ISD: sucesiones y donaciones, grupos de parentesco, reducciones estatales y autonómicas, bonificaciones, patrimonio preexistente, acumulación de donaciones, vivienda habitual, empresa/negocio y plazos.
- AJD y demás modalidades de ITPAJD que el proyecto decida incorporar: actos sujetos, sujeto pasivo, base, cuota fija/variable, tipos y supuestos especiales.
- No ampliar a IRPF, Patrimonio u otros tributos autonómicos hasta que el coordinador confirme prioridad y alcance. Preparar un inventario normativo separado si se solicita.

## 3. Fuentes oficiales obligatorias
Orden de autoridad:
1. Boletín Oficial de Cantabria (BOC): publicación original y correcciones.
2. BOE: legislación estatal y autonómica publicada oficialmente, texto y modificaciones.
3. Agencia Cántabra de Administración Tributaria (ACAT): trámites, modelos, instrucciones, servicios de ayuda y criterios publicados.
4. Ministerio de Hacienda: informe anual de tributación autonómica y normativa autonómica comparada, como fuente de contraste, no sustitutiva del boletín.
5. Dirección General del Catastro: valor de referencia y normativa/servicios estatales aplicables.
6. AEAT y DGT: reglas estatales, modelos y valoración de vehículos cuando sean competencia de estos organismos.
7. Portal de normativa autonómica y sedes electrónicas oficiales, verificando siempre que el documento sea auténtico y esté vigente.

Fuentes de partida localizadas:
- Texto refundido autonómico: Decreto Legislativo 62/2008, de 19 de junio (BOE, referencia BOCT-c-2008-90028): https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028
- Ley de Cantabria 3/2024, de 23 de diciembre: https://www.boe.es/eli/es-cb/l/2024/12/23/3
- Ley de Cantabria 5/2026, de 28 de abril, de Medidas Fiscales y Administrativas para 2026 (BOE-A-2026-10431): https://boe.es/buscar/doc.php?id=BOE-A-2026-10431
- Informe del Ministerio de Hacienda, Tributación Autonómica 2026, capítulo Cantabria: https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-iv-tributacion-autonomica-2026.pdf

## 4. Hallazgos normativos iniciales — pendientes de consolidación
- El Decreto Legislativo 62/2008 es el texto refundido autonómico de referencia para tributos cedidos. Debe reconstruirse su texto vigente integrando todas las leyes posteriores, no utilizar una versión histórica aislada.
- La Ley 5/2026 modifica, entre otros, el artículo 9 del texto refundido. Para transmisiones de vivienda habitual, establece desde su entrada en vigor el esquema del 7 % hasta 300.000 euros y 9 % para el tramo que exceda de 300.000 euros. La implementación debe verificar fecha de vigencia, definición de valor total, devengo y aplicación a cada adquirente.
- La Ley 5/2026 modifica el requisito de edad de una de las vías de tipo reducido del artículo 9: menos de 40 años a la fecha de adquisición; en adquisiciones pro indiviso, el tipo reducido se aplica solo a sujetos que cumplan el requisito y en proporción a su participación.
- La Ley 5/2026 establece un tipo reducido del 5 % para adquisiciones de viviendas destinadas a inmediata rehabilitación, sujeto a requisitos formales y de mantenimiento de uso. Deben extraerse íntegramente todos los apartados y plazos antes de programar.
- El informe de Hacienda 2026 identifica una bonificación del 100 % en ISD mortis causa para grupos I y II; no codificarla sin verificar límites, condiciones, definición de grupos y artículo vigente directamente en el texto legal.
- Los anteriores son hallazgos de arranque, no una tabla fiscal completa ni autorización para activar el motor.

## 5. Matriz de investigación por impuesto
Para cada modalidad crear una ficha con:
- hecho imponible y supuestos no sujetos/exentos;
- punto de conexión y Administración competente;
- contribuyente y responsables;
- devengo y plazo de presentación;
- base imponible y reglas de valoración;
- tipo general, escala y tipos reducidos;
- reducciones, bonificaciones, límites y requisitos;
- reglas de copropiedad, usufructo, acumulación y prorrateo;
- modelo oficial, anexos y documentación;
- presentación telemática/presencial, pago y justificantes;
- artículos, norma, boletín, fecha de publicación y vigencia;
- ejemplos numéricos contrastados y casos límite;
- pruebas automatizadas vinculadas a cada regla.

## 6. Arquitectura e implementación
- Mantener aislamiento por comunidad autónoma: configuración Cantabria independiente, sin mutar constantes ni tablas de Andalucía.
- Separar motor estatal común de reglas autonómicas versionadas por fecha de devengo.
- No duplicar lógica general: reutilizar componentes compartidos mediante configuración explícita y tests de regresión.
- Versionar tablas y reglas con `valid_from`, `valid_to`, fuente normativa y referencia de artículo. Las reglas futuras no se aplican antes de su entrada en vigor.
- Guardar entradas y resultados con trazabilidad suficiente para reproducir el cálculo, respetando privacidad y minimización de datos.
- La interfaz debe explicar qué dato se pide, dónde obtenerlo y por qué afecta al cálculo. No pedir porcentajes fiscales al usuario si el sistema puede determinarlo de forma normativa.
- La salida será estimativa, no una autoliquidación oficial salvo que el proyecto haya implementado y validado expresamente ese flujo.

## 7. Pruebas y auditoría obligatorias
1. Pruebas unitarias por artículo y cada tipo/reducción.
2. Pruebas de límites: un céntimo por debajo, exactamente en el umbral y un céntimo por encima.
3. Fechas de devengo antes y después de cada modificación normativa.
4. Adquirentes múltiples con circunstancias distintas y porcentajes diferentes.
5. Valores de referencia, precios declarados, cargas, usufructo y nuda propiedad.
6. Casos no sujetos, exentos, incompatibilidades y pérdida posterior de beneficios.
7. Comparación independiente con ejemplos oficiales o liquidaciones reproducibles; documentar discrepancias.
8. Regresión de Andalucía y de las demás comunidades: comprobar que Cantabria no altera sus cálculos.
9. Seguridad: autorización Premium/Admin en servidor, RLS cuando corresponda, validación de entradas, no confiar en importes calculados por el navegador, secretos solo en servidor.
10. Ejecutar pruebas, lint/build y CodeQL disponible en el repositorio; registrar resultado, commit y errores pendientes. No afirmar que CodeQL o una batería se ejecutó si no hay evidencia del resultado.

## 8. Seguimiento normativo
- Vigilar BOC, BOE, ACAT y Hacienda; añadir AEAT/Catastro/DGT cuando afecten a una regla concreta.
- Mantener el mecanismo general de revisión periódica ya definido para el proyecto (seis revisiones diarias, cada cuatro horas, si sigue activo); no crear una automatización duplicada para Cantabria.
- Registrar cambio detectado, enlace, fecha, artículo afectado, fecha de efectos, calculadoras impactadas y pruebas necesarias.
- No cambiar automáticamente tipos ni fórmulas por una alerta. Requiere lectura de la publicación oficial, análisis de vigencia, pruebas y aprobación conforme al flujo central.

## 9. Entregables y orden de trabajo
**Fase A — Inventario y fuentes:** mapa de normas y modelos oficiales, texto consolidado y registro de lagunas.  
**Fase B — Especificación fiscal:** fichas completas de ITP vivienda, ITP vehículos, AJD e ISD si están en alcance.  
**Fase C — Motor:** configuración Cantabria, reglas temporales, trazabilidad y mensajes explicativos.  
**Fase D — Interfaz:** formularios, validaciones, ayuda y desglose de resultados.  
**Fase E — Pruebas:** escenarios, límites, regresión, seguridad y análisis estático/CodeQL.  
**Fase F — Revisión del coordinador:** informe de evidencias, incidencias abiertas y decisión de integración.  
**Fase G — Manual:** solo al final, ejecutar comprobaciones que requieran intervención humana, certificado, acceso a sede, validación colegiada o contraste externo no automatizable.

## 10. Criterios de finalización
Cantabria solo puede marcarse como completa cuando:
- todas las reglas activas están sustentadas por publicación oficial y vigencia;
- modelos, plazos, enlaces y trámites han sido contrastados;
- no hay tipos ni requisitos heredados accidentalmente de Andalucía;
- todos los escenarios críticos y pruebas de regresión pasan;
- el build y los controles de seguridad tienen resultado verificable;
- no quedan errores bloqueantes ni dudas normativas ocultas;
- el coordinador recibe el expediente de evidencias y acepta el cierre.

## 11. Registro de bloqueos iniciales
- **Pendiente:** localizar y verificar directamente en ACAT los modelos y procedimientos vigentes de ITPAJD para inmuebles y vehículos.
- **Pendiente:** reconstruir el texto consolidado del Decreto Legislativo 62/2008 con todas las modificaciones hasta 10/12/2026 y cotejarlo con BOC.
- **Pendiente:** extraer todos los requisitos, incompatibilidades y transitorios del artículo 9 tras Ley 5/2026.
- **Pendiente:** verificar normativa estatal y tabla vigente de valoración de vehículos para el ejercicio/fecha de devengo.
- **Pendiente:** decidir con el coordinador el alcance exacto de AJD e ISD y el orden de prioridad de módulos.
- **Pendiente:** inspeccionar la implementación real del repositorio antes de tocar código; este documento no acredita que el simulador esté ya implementado ni probado.


## 12. Ampliación de investigación oficial (10/12/2026)
### 12.1 Procedimiento ITPAJD ACAT — confirmado
El catálogo oficial de trámites de Cantabria identifica como órgano gestor a la Dirección de la Agencia Cántabra de Administración Tributaria (ACAT). Para ITPAJD indica:
- Plazo general del procedimiento publicado: **30 días hábiles** desde que se cause el acto o contrato.
- Vías: telemática y presencial.
- Aplicación telemática específica: https://ovhacienda.cantabria.es/oficinavirtual/modelo601Inicio.do
- Registro electrónico general: https://rec.cantabria.es/rec/bienvenida.htm?forwardGc=530
- Presentación presencial: Registro delegado de la ACAT.
- Requisito expresamente señalado: presentación de la **Carta de Pago (modelo 601) una vez realizado el ingreso**.
- El catálogo también enlaza la información específica de transmisiones patrimoniales de ACAT: https://agenciacantabratributaria.es/tributos/transmisiones-patrimoniales-y-actos-juridicos-documentados/transmisiones-patrimoniales

**Precaución de nomenclatura:** no confundir el documento/carta de pago modelo 601 con el modelo de autoliquidación ni dar por hecho que el modelo estatal 600 o 620 sea el modelo operativo de Cantabria. La ficha de trámite consultada no identifica por sí sola el formulario de autoliquidación de vehículos. Este extremo queda abierto hasta verificarlo en la aplicación ACAT y sus instrucciones vigentes.
Fuente oficial: Catálogo de trámites de Cantabria, trámite 530, ficha PDF consultada el 10/12/2026: https://aplicacionesweb.cantabria.es/sede/catalogo-de-tramites/tramite/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados/530/pdf/30b7deb742b22b0a5d35e15299d600d8b0e08d6fac760d8f6e95bf09a1bfef46

### 12.2 Artículo 9 del texto refundido — requisitos confirmados por BOE
La Ley de Cantabria 5/2026 modifica el artículo 9 del Decreto Legislativo 62/2008 y entra en vigor el **1 de mayo de 2026** (día siguiente a su publicación en el BOC extraordinario n.º 12, de 30/04/2026).
- Vivienda habitual: tarifa progresiva del **7 % hasta 300.000 € y 9 % sobre el tramo que exceda de 300.000 €**.
- Requisito de edad de una vía de tipo reducido: menos de 40 años en la fecha de adquisición. Si hay adquisición pro indiviso, se aplica solo a quienes cumplan la edad y en proporción a su participación.
- Rehabilitación inmediata: tipo del **5 %**, condicionado a todos los requisitos que siguen. No activar este beneficio con una simple declaración del usuario:
  1. La escritura debe recoger el compromiso de rehabilitación inmediata; en documento administrativo/judicial se presenta escrito firmado con la autoliquidación.
  2. Mantener el uso de vivienda durante al menos tres años desde la conclusión de las obras; quedan excluidas las viviendas de uso turístico reguladas por el Decreto 50/2025.
  3. Coste de rehabilitación mínimo del 25 % del precio de adquisición documentado. Si el adquirente es sujeto pasivo de IVA y puede deducirlo, el IVA de las facturas no computa.
  4. Finalización de obras en plazo inferior a 18 meses desde el devengo.
  5. Las obras deben encajar en las categorías legales de reconstrucción, adecuación estructural, ampliación, fachadas/patios, accesibilidad, habitabilidad o eficiencia energética descritas en el apartado 4.
  6. Se excluyen obras realizadas por el titular por sí mismo sin participación de profesionales de construcción.
  7. Dentro del mes siguiente a cumplirse los 18 meses desde el devengo, presentar licencia/declaración responsable y acreditación de pago, más relación firmada y detallada de facturas.
  8. Conservar facturas y documentación urbanística durante cuatro años desde que finalice el plazo de presentación documental.
  9. Facturas justificadas y pagos mediante tarjeta, transferencia, cheque nominativo o ingreso en cuenta; no se admiten pagos en efectivo.
  10. Incumplir la documentación en plazo o ejecutar obras no adecuadas implica pérdida del tipo reducido.
- Los tipos reducidos del artículo 9, salvo el apartado 5, solo se aplican hasta 300.000 € de valor del inmueble; el exceso tributa al tipo general. El apartado 5 es una excepción expresa y debe analizarse por separado, sin extender la excepción a otros beneficios.

Fuente primaria: Ley de Cantabria 5/2026, apartados diez a trece del artículo 2, especialmente artículo 9.2, 9.3.c), 9.4 y 9.7 del texto refundido: https://www.boe.es/buscar/doc.php?id=BOE-A-2026-10431 (texto BOE, líneas 606–666).

### 12.3 Decisiones técnicas derivadas
- Implementar tarifa progresiva como cálculo por tramos, no aplicar el 9 % a todo el valor de la vivienda.
- Separar elegibilidad individual por adquirente y prorrateo de base/cuota por participación.
- Modelar rehabilitación inmediata como expediente con hitos y fechas (devengo, vencimiento de 18 meses, presentación documental, mantenimiento de uso y conservación documental), no como checkbox aislado.
- Guardar evidencia normativa y fecha de efectos para cada cálculo.
- No codificar aún el tipo general residual, tipos de vehículos, reglas de modelo ni beneficios del artículo 9.5 hasta extraer y cotejar el texto consolidado completo.

### 12.4 Fuentes primarias incorporadas
- BOC, Decreto Legislativo 62/2008, publicación original: https://boc.cantabria.es/boces/verAnuncioAction.do?idAnuBlob=135519
- BOC, Ley de Cantabria 5/2026, BOC extraordinario n.º 12, 30/04/2026 (la publicación BOC se identifica en la referencia BOE): https://boc.cantabria.es/
- BOE, Ley de Cantabria 5/2026, texto íntegro: https://www.boe.es/eli/es-cb/l/2026/04/28/5
- ACAT, trámite 530, ficha oficial: enlace indicado en el apartado 12.1.

## 13. Estado tras la primera investigación
**Confirmado con fuente primaria:** vigencia de la Ley 5/2026 desde 01/05/2026; tarifa progresiva vivienda habitual 7 %/9 %; edad inferior a 40 años para la vía modificada; condiciones detalladas del tipo 5 % por rehabilitación inmediata; plazo de 30 días hábiles y uso del modelo 601 como carta de pago en el procedimiento general ACAT.

**No confirmado todavía:** tipo general residual vigente, contenido íntegro y condiciones de todos los apartados 3 y 5 del artículo 9, modelo y procedimiento concreto de vehículos, valoración oficial de vehículos, instrucciones técnicas de presentación por modalidad, texto consolidado vigente completo y todos los beneficios de ISD/AJD. No construir reglas de cálculo para estos puntos hasta completar el contraste.


## 14. Matriz fiscal ampliada — ITP vivienda, vehículos y AJD
### 14.1 ITP vivienda usada: reglas vigentes verificadas
La versión consolidada del BOE del Decreto Legislativo 62/2008, con última actualización publicada el 30/04/2026, contiene en su artículo 9 estas reglas:
- Tipo general: **9 %** para transmisiones de inmuebles y constitución/cesión de derechos reales sobre ellos, salvo derechos reales de garantía.
- Vivienda habitual: tarifa progresiva **7 % hasta 300.000 € y 9 % por el exceso**.
- Tipo reducido del **4 %** para vivienda habitual cuando concurra alguno de estos supuestos: familia numerosa/cónyuge o familia monoparental; discapacidad entre 33 % y menos de 65 %; adquirente menor de 40 años; vivienda de protección pública no exenta; o vivienda situada en municipio incluido en la delimitación oficial de riesgo de despoblamiento.
- Copropiedad y discapacidad 33–64 %: la regla del artículo 9.3.b) incluye condición de participación mínima basada en el usufructo vitalicio y regla del 50 % si el usufructo supera ese porcentaje. No simplificar a un prorrateo genérico.
- Copropiedad y edad inferior a 40 años: el 4 % solo corresponde a adquirentes que cumplan el requisito y en proporción a su participación.
- Tipo reducido del **5 %** por rehabilitación inmediata: aplicar todos los requisitos y controles temporales del apartado 12.2.
- Tipo del **4 %** para determinados inmuebles en operaciones exentas de IVA conforme al artículo 20.1.20.º y 22.º LIVA, con adquirente sujeto pasivo de IVA y derecho a deducción total/parcial o destino previsible que genere derecho a deducción, y sin renuncia a la exención. Es un supuesto profesional/empresarial específico, no una tarifa residencial general.
- Tipo reducido del **3 %** para vivienda habitual del adquirente con discapacidad igual o superior al 65 %, con reglas de copropiedad basadas en participación mínima equivalente al usufructo vitalicio y regla del 50 % cuando proceda.
- Los tipos reducidos del artículo 9, excepto el supuesto del apartado 5, se limitan a los primeros 300.000 € de valor del inmueble; el exceso tributa al tipo general. Aplicar esta regla conforme al apartado 7.
- Para los tipos reducidos, el artículo 9.9 exige solicitud expresa en el documento de transmisión/promesa/opción o rectificación/subsanación en un máximo de tres meses desde que finaliza el plazo de autoliquidación, con la salvedad específica del apartado 4.
- Bonificación del 99 % para determinadas operaciones entre entidades del sector público institucional íntegramente participadas por la Administración autonómica, si el sujeto pasivo es una de esas entidades.
- Deducción de la tasa de valoración previa de inmuebles en TPO solo si se cumplen todas las condiciones del artículo 9.11.

### 14.2 ITP vehículos usados: artículo 11 confirmado
La redacción vigente del artículo 11 del texto refundido (BOE consolidado a 30/04/2026) confirma:
- Tipo general de bienes muebles: **6 %**.
- Turismos y todoterrenos no históricos con más de 10 años: cuota mínima según cilindrada: hasta 999 cc, 45 €; 1.000–1.499 cc, 60 €; 1.500–1.999 cc, 90 €.
- Vehículos comerciales/industriales excepto camiones: cuotas mínimas según antigüedad y cilindrada: más de 12 años (50/60/100 € por bandas hasta 1.499, 1.500–1.999 y más de 1.999 cc); de 8 a 12 años (95/115/265 €); de 5 a 8 años (190/265/340 €).
- Ciclomotores y motocicletas durante el primer año desde matriculación: cuotas mínimas diferenciadas para gasolina por cilindrada y eléctricos por potencia kW, con tabla completa en el artículo 11.
- Resto de vehículos: tipo del 6 %.

**Corrección importante de interpretación:** el texto legal califica estas cuantías como **cuotas mínimas**. La regla de cálculo debe ser mayor entre el 6 % de la base liquidable y la cuota mínima aplicable, no cuota fija sustitutiva del 6 %. La configuración JSON actual del proyecto expresa esa idea, pero requiere pruebas de bandas y no se considera validada por el mero hecho de existir.

**Límites de cobertura:** la tabla no proporciona una cuota especial para camiones ni para cualquier clase no listada; los históricos están expresamente excluidos de la tabla de turismos/todoterrenos y deben pasar por el resto de la regla legal, no heredar mínimos.
Fuente: https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028&lang=es&p=20260430&tn=0

### 14.3 AJD: tipos identificados en el artículo 13
- Tipo general de documentos notariales inscribibles y evaluables no sujetos a ISD ni a TPO/OS: **1,5 %**.
- Escrituras que protocolicen adquisición de vivienda habitual: **1 %**.
- Préstamos con garantía hipotecaria: **2 %** (determinar sujeto pasivo conforme a normativa estatal vigente, no asumir que es el prestatario).
- Tipo reducido **0,1 %** para ciertos documentos notariales de adquisición de vivienda habitual si concurre familia numerosa/monoparental, discapacidad 33–64 % o vivienda en municipio de riesgo de despoblamiento, sujeto a requisitos específicos de copropiedad y solicitud.
- Viviendas de Protección Pública no exentas: **0,1 %** en los actos/contratos relacionados.
- Vivienda habitual con discapacidad igual o superior al 65 %: **0,05 %**, con regla de copropiedad cuando proceda.
- Renuncia expresa a exención IVA en escritura: **2 %**.
- Regímenes especiales de sociedades jóvenes, polígonos/parques empresariales y entidades de garantía: extraídos en el motor AJD, con validación documental y bloqueos conservadores.
- En préstamos con garantía hipotecaria, el sujeto pasivo es el prestamista, no el prestatario, conforme al artículo 29 del RDL 1/1993 tras el RDL 17/2018.
- La adquisición de vivienda habitual por sí sola puede dar 1 %; el 0,1 % requiere acreditar uno de los supuestos especiales. No aplicar ambos simultáneamente.
Fuente: https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028&lang=es&p=20260430&tn=0

## 15. Auditoría del código existente — primer hallazgo
Se ha inspeccionado el repositorio y existe ya:
- itp-vivienda-territorios.js, con Cantabria en el selector territorial y referencia al Decreto Legislativo 62/2008.
- itp-vehiculos-premium-rules-2026.json, con un bloque cantabria que contiene tipo general 6 % y reglas de cuotas mínimas para turismos/todoterrenos, comerciales/industriales y motocicletas/ciclomotores.
- itp-vehiculos-gratis.js, que en el estado actual calcula tipos y mínimos de manera genérica y no acredita que el flujo gratuito ya seleccione correctamente Cantabria.

**No se ha cambiado aún el motor de cálculo.** La inspección revela que el bloque de Cantabria del JSON es un punto de partida, no una validación. Deben verificarse los intervalos exactos (especialmente límites de cilindrada y años), la regla de base imponible estatal, vehículos históricos, camiones, motores eléctricos, y que la función consumidora realmente aplique las cuotas mínimas con el mayor entre cuota porcentual y mínimo. También se debe comprobar que el selector de vivienda no active una regla de Cantabria solo por elegir la comunidad, sin validar requisitos.

## 16. Fuentes primarias de esta ampliación
- Texto consolidado del Decreto Legislativo 62/2008, actualización 30/04/2026, artículos 9, 11 y 13: https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028&lang=es&p=20260430&tn=0
- Ley de Cantabria 5/2026, publicación original y reformas de artículo 9: https://www.boe.es/buscar/doc.php?id=BOE-A-2026-10431
- Catálogo oficial ACAT, procedimiento 530: https://aplicacionesweb.cantabria.es/sede/catalogo-de-tramites/tramite/impuesto-sobre-transmisiones-patrimoniales-y-actos-juridicos-documentados/530/pdf/30b7deb742b22b0a5d35e15299d600d8b0e08d6fac760d8f6e95bf09a1bfef46


## 17. Incidencia crítica corregida en el motor Premium de vivienda
Durante la revisión del código real de Cantabria en `supabase/functions/premium-itp-housing-calculate/index.ts` se detectó que el supuesto de discapacidad igual o superior al 65 % aplicaba por error `0,05 %` (`0.0005`) en vez del tipo legal del **3 %** (`0.03`) previsto en el artículo 9.6 del Decreto Legislativo 62/2008.

**Corrección aplicada:** el cálculo se ha cambiado al 3 % hasta 300.000 € y al 9 % sobre el exceso, manteniendo la condición de acreditación y las reglas de participación/copropiedad pendientes de auditoría exhaustiva.
- Commit de corrección: `4ab6f3811b8a62abb3258ca5257fa33659db2419`.
- Se añadió una prueba de regresión que exige el 3 % y prohíbe el literal erróneo del 0,05 %.
- Commit de prueba: `a5c9752f8bb916a2bba8aefc9e04da68605ce3de`.
- **Estado de ejecución:** prueba añadida al repositorio, pero no ejecutada localmente ni confirmada aún por una ejecución verde de GitHub Actions. No declarar validada hasta obtener esa evidencia.

**Pendiente asociado:** revisar la regla de copropiedad del artículo 9.6 (participación mínima equivalente al usufructo vitalicio y regla del 50 % si el usufructo representa más) y la interacción del límite de 300.000 € con el apartado 7. El cambio corrige el porcentaje, pero no certifica por sí solo todos los requisitos de elegibilidad.


## 18. Evidencia de pruebas y bloqueos (10/12/2026)
- La suite de reglas de vehículos Premium ejecutada por GitHub Actions en el commit `bba895a85cd814e0841ef69a4d0b56604fb53ebd` terminó **SUCCESS**. Incluye type-check del Edge Function y pruebas del ruleset regional; el test de Cantabria no debe quedar acoplado a esta suite y se trasladó a la suite de vivienda.
- La suite de vivienda ejecutada en el commit `fa47260fea19804bc220706aeb7729a31ba2a337` obtuvo **11 passed / 1 failed**. La nueva prueba de Cantabria sobre el 3 % por discapacidad ≥65 % pasó. La única prueba fallida es una regresión previa de Baleares: la interfaz no contiene la cadena esperada `simulaciones separadas por sujeto pasivo`. No se ha modificado la interfaz balear porque queda fuera del alcance de Cantabria; debe investigarse y corregirse en su propia tarea.
- La ejecución de CodeQL fue cancelada por la sucesión de commits durante esta intervención. No existe aún resultado CodeQL verde para el estado final.
- Se retiró el test de Cantabria de la suite de vehículos y quedó incorporado a `supabase/functions/premium-itp-housing-calculate/tests/regional-rules.test.ts`, que es la suite correspondiente.

**Bloqueo de cierre:** la corrección del porcentaje del 3 % está confirmada en código y su prueba específica pasó; sin embargo, el bloque de Cantabria aún no está listo para activar. La lógica actual de copropiedad para discapacidad ≥65 % y 33–64 % usa una condición agregada de todos los adquirentes, mientras el artículo 9.3.b y 9.6 exige reglas de participación mínima ligadas al usufructo vitalicio. Es necesario implementar y probar el cálculo individual de esas participaciones antes de considerar completado ITP vivienda Cantabria.


## 19. Regla de copropiedad por discapacidad — contraste literal con BOE y cambio de motor
Se ha cotejado el texto consolidado más reciente del BOE, con actualización publicada el 30/04/2026, artículo 9.3.b y 9.6:
- Para discapacidad igual o superior al 33 % e inferior al 65 %, el 4 % puede aplicarse a cada sujeto pasivo en proporción a su participación cuando al menos una persona adquirente cumple el grado y adquiere, como mínimo, la participación que represente el usufructo vitalicio calculado conforme al artículo 26 LISD; si ese usufructo supera el 50 %, basta con adquirir el 50 % para que el tipo reducido alcance a todos los sujetos pasivos.
- Para discapacidad igual o superior al 65 %, el tipo de TPO es **3 %** y la misma regla de copropiedad se recoge expresamente en el artículo 9.6. No confundir este tipo de TPO con el 0,05 % que figura en la modalidad AJD del artículo 13.6 en la misma norma: son modalidades tributarias distintas.
- Para menores de 40 años, el artículo 9.3.c establece una regla diferente: el 4 % solo se aplica a los adquirentes que cumplen la edad, en proporción a sus participaciones. No se debe extender automáticamente a ellos la regla especial de discapacidad.
- La normativa del artículo 9.3.a (familia numerosa/monoparental) y 9.3.e (municipio en riesgo de despoblamiento) tiene que analizarse por su literal propio; no se debe trasladarles por analogía la cláusula de copropiedad expresamente incluida en las letras b) y c).

**Implementación realizada:**
- Se incorporó el campo independiente `cantabriaDisabilityShareOk` a la interfaz Premium, al payload cliente y al servidor.
- El motor utiliza esta confirmación especial para el 4 % por discapacidad del 33–64 % y para el 3 % por discapacidad ≥65 %, en lugar de exigir que todos los adquirentes tengan discapacidad.
- Se mantiene separado el control general de adquirentes para familia/monoparental y municipio rural, y el prorrateo de participación para menores de 40 años.
- Se añadió prueba de regresión para la regla de copropiedad y se mantiene la prueba que impide regresar del 3 % de TPO al 0,05 %.

**Límite importante:** el nuevo campo es una declaración de comprobación, no una verificación automática de la edad del usufructuario ni de la distribución de participaciones. Antes de activar la regla al público debe sustituirse o reforzarse con datos estructurados de cada adquirente (porcentaje, edad/condición, titularidad del usufructo y grado de discapacidad) o con revisión documental. Si no se acredita el umbral, el servidor conserva el tipo ordinario.

Fuente primaria: BOE, texto consolidado del Decreto Legislativo 62/2008, última actualización 30/04/2026, artículo 9.3.b, 9.3.c y 9.6: https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028&p=20260430&tn=0#a9 (líneas 646–653 y 689–692 del texto consultado).


## 20. Corrección del umbral de 300.000 € y prorrateo en vivienda
La revisión del artículo 9.2 y 9.7 del texto consolidado confirma que el límite de 300.000 € se refiere al **valor total del inmueble**, no a la base imponible correspondiente a la cuota indivisa adquirida. Se ha corregido el motor Premium de vivienda para:
- exigir el valor fiscal total del 100 % del inmueble cuando la comunidad seleccionada sea Cantabria;
- determinar los tramos 7 %/9 % de vivienda habitual, 4 %/9 % por los supuestos reducidos y 3 %/9 % por discapacidad ≥65 % sobre el valor total del inmueble;
- prorratear después la cuota resultante a la base imponible de la participación del adquirente;
- ponderar además el beneficio del menor de 40 años por el porcentaje de adquirentes que cumplen la edad, conforme al artículo 9.3.c;
- mantener el tipo general del 9 % para inmuebles que no se destinan a vivienda habitual; la tarifa 7 %/9 % no se aplica a estos supuestos;
- aplicar el tipo del 5 % por rehabilitación inmediata con límite calculado sobre el valor total del inmueble y cuota prorrateada a la base del adquirente.

**Casos de control añadidos:** inmueble de 500.000 € y adquisición del 50 % (base 250.000 €): tarifa habitual general, cuota proporcional 19.500 €; tipo reducido del 4 %, cuota proporcional 15.000 €; tipo reducido del 3 %, cuota proporcional 13.500 €. Son pruebas matemáticas del tramo y prorrateo, no una autoliquidación individual ni validación de los demás requisitos.

La interfaz actualiza la ayuda del campo «Valor fiscal total del 100 % del inmueble» para indicar que es obligatorio en Cantabria. El servidor rechaza la simulación si falta este dato o no es válido.


## 21. ISD Cantabria — normativa oficial contrastada y alcance pendiente de desarrollo
El módulo actual `sucesiones-donaciones.js` y la Edge Function `premium-isd-calculate` están configurados para el régimen ordinario andaluz: usan la tarifa 7–26 %, coeficientes 1/1,5/1,9 y bonificación del 99 %. No reciben ni validan una comunidad autónoma. **No deben utilizarse para calcular ISD de Cantabria** hasta implementar una rama territorial independiente.

### 21.1 Reducciones mortis causa (artículo 5.A)
- Grupo I: 50.000 € más 5.000 € por cada año que al causahabiente le falte para cumplir 21 años.
- Grupo II: 50.000 €.
- Grupo III: 25.000 € para colaterales de segundo grado por consanguinidad; 8.000 € para el resto del grupo III.
- Grupo IV: sin reducción por parentesco.
- Seguros de vida: reducción del 100 % con límite de 50.000 € para beneficiarios de grupos I y II, independiente de la reducción por parentesco.
- Discapacidad: reducción adicional de 50.000 € para grado ≥33 % e inferior al 65 %; 200.000 € para grado ≥65 %.
- Empresa individual, negocio profesional o participaciones que cumplan la exención del Impuesto sobre el Patrimonio: reducción del 99 % del valor incluido en la base, inicialmente para grupos I y II y, si no hay adquirentes de esos grupos, hasta cuarto grado; el cónyuge supérstite tiene derecho en todo caso. Exige mantenimiento durante cinco años y no realizar actos de disposición que reduzcan sustancialmente el valor.
- Vivienda habitual del causante: reducción del 95 %, límite 125.000 € por sujeto pasivo, para grupos I, II y III, con mantenimiento cinco años. Para colaterales, además, edad superior a 65 años y convivencia mínima de dos años. Pueden incluirse trastero y hasta dos plazas de garaje si cumplen las condiciones legales.
- Bienes del Patrimonio Histórico Español o autonómico: reducción del 95 % para grupos I y II.
- Reversión de bienes aportados a patrimonios protegidos: reducción del 100 % en los supuestos legales.
- La normativa regula acumulación de transmisiones mortis causa repetidas en diez años y deducción del impuesto satisfecho anteriormente en los casos previstos.

### 21.2 Reducciones inter vivos (artículo 5.B)
- Empresa, negocio profesional o participaciones exentas en Patrimonio: reducción del 99 % en donaciones a familiares hasta cuarto grado y, si no existen familiares hasta cuarto grado, a extraños. El donante debe tener 65 años o más o incapacidad permanente absoluta/gran invalidez; el donatario debe mantener lo adquirido y el derecho a la exención en Patrimonio durante cinco años, salvo fallecimiento.
- Bienes del Patrimonio Histórico: reducción del 95 % en donaciones a cónyuge, descendientes o adoptados, con requisitos de mantenimiento.
- Aportaciones a patrimonio protegido: reducción del 100 % de la parte sujeta a ISD, con máximo de 100.000 € y cumplimiento de la Ley 41/2003.

### 21.3 Tarifa y coeficientes (artículos 6 y 7)
**Sucesiones y donaciones general:**
- Hasta 7.993,46 €: 7,65 %.
- 7.993,46–15.980,91 €: 8,50 %.
- 15.980,91–23.968,36 €: 9,35 %.
- 23.968,36–31.955,81 €: 10,20 %.
- 31.955,81–39.943,26 €: 11,05 %.
- 39.943,26–47.930,72 €: 11,90 %.
- 47.930,72–55.918,17 €: 12,75 %.
- 55.918,17–63.905,62 €: 13,60 %.
- 63.905,62–71.893,07 €: 14,45 %.
- 71.893,07–79.880,52 €: 15,30 %.
- 79.880,52–119.757,67 €: 16,15 %.
- 119.757,67–159.634,83 €: 18,70 %.
- 159.634,83–239.389,13 €: 21,25 %.
- 239.389,13–398.777,54 €: 25,50 %.
- 398.777,54–797.555,08 €: 29,75 %.
- Más de 797.555,08 €: 34 %.

**Tarifa especial para donaciones a grupos I y II:** 1 % hasta 50.000 €; 10 % entre 50.000 y 100.000 €; 20 % entre 100.000 y 400.000 €; 30 % sobre el exceso de 400.000 €.

**Coeficientes multiplicadores según patrimonio preexistente:**
- Hasta 403.000 €: I/II 1,0000; III 1,5882; IV 2,0000.
- 403.000,01–2.007.000 €: I/II 1,0500; III 1,6676; IV 2,1000.
- 2.007.000,01–4.020.000 €: I/II 1,1000; III 1,7471; IV 2,2000.
- Más de 4.020.000 €: I/II 1,2000; III 1,9059; IV 2,4000.
- Debe implementarse el ajuste de cuota por salto de tramo del artículo 7.2, y valorar patrimonio preexistente según reglas del Impuesto sobre el Patrimonio; en sucesiones se excluyen bienes gravados por donación previa del mismo causante y se incluye lo recibido por disolución de sociedad conyugal.

### 21.4 Bonificaciones autonómicas (artículo 8)
- Mortis causa: bonificación del 100 % de la cuota para grupos I y II.
- Mortis causa: bonificación del 50 % para colaterales de segundo grado por consanguinidad del grupo III.
- Inter vivos: bonificación del 100 % para donaciones entre grupos I y II.
- Equiparaciones de determinados grupos III/IV a grupo II cuando exista vínculo de tutela/curatela/guarda de hecho de persona con discapacidad, o convivencia mínima de dos años, según los requisitos del artículo 8.2.
- Deducción de tasa de valoración previa de inmuebles solo si se cumplen todos los requisitos del artículo 8.4: pago de tasa, identidad de sujeto pasivo, valor declarado no inferior al pericial, competencia y rendimiento de Cantabria, declaración dentro de vigencia de valoración y deuda igual o superior a la tasa.

### 21.5 Desarrollo obligatorio antes de activar
1. Añadir selector de comunidad y fecha de devengo al módulo ISD, sin cambiar el comportamiento de Andalucía.
2. Crear rama Cantabria con tarifa general, tarifa de donaciones grupos I/II, coeficientes por patrimonio preexistente y ajuste del salto de tramo.
3. Capturar edad para grupo I, patrimonio preexistente, parentesco específico de colateral segundo grado por consanguinidad, seguro de vida y discapacidad.
4. Modelar las reducciones de vivienda habitual, empresa familiar, patrimonio histórico, patrimonio protegido y acumulación como módulos separados, con documentación y permanencia.
5. Aplicar las bonificaciones del artículo 8 después de tarifa y coeficiente, sin confundir el 100 % de bonificación con una reducción de base.
6. Bloquear el cálculo automático si hay reducciones especiales no implementadas, no residentes, bienes en varias comunidades, usufructos/nuda propiedad, donaciones acumuladas o equiparaciones especiales no acreditadas.
7. Crear pruebas de todos los límites de tarifa, límites de patrimonio preexistente, grupos, edad, seguros, reducciones y bonificaciones; probar que la rama Cantabria no altera Andalucía.

**Estado:** normativa primaria contrastada; implementación Cantabria de ISD todavía pendiente. No presentar el módulo actual como válido para Cantabria.

Fuente primaria: BOE, Decreto Legislativo 62/2008, texto consolidado actualizado 30/04/2026, artículos 5 a 8: https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028&p=20260430&tn=0 (líneas 505–627).


## 22. Evidencia de validación técnica tras los cambios de vivienda (10/12/2026)
- Suite de regresión de vivienda ejecutada en GitHub Actions sobre el commit `ac4f143658f7c3b83539586c3f06a92a51918d26`: **15 passed / 0 failed**. Incluye la tarifa 7 %/9 % solo para vivienda habitual, umbral de 300.000 € sobre valor íntegro, prorrateo de cuota a participación, 3 % por discapacidad ≥65 % y umbral especial de copropiedad.
- Type-check de `supabase/functions/premium-itp-housing-calculate/index.ts`: **SUCCESS** en el flujo `Aragón housing validation` del mismo commit.
- Auditoría estática de seguridad y comprobación de rechazo de llamadas no autenticadas: **SUCCESS** en el flujo `Security audit` del mismo commit.
- Pruebas de vehículo Premium Cantabria: la batería `ITP Vehículos Premium` ya había finalizado **SUCCESS** en la revisión anterior; los cambios recientes de este bloque no alteran ese motor.
- CodeQL: ejecución asociada al commit más reciente en cola/pendiente; no hay resultado verde confirmado en el momento de esta anotación.
- Despliegue de GitHub Pages: pendiente de completar el workflow; la validación del motor servidor no equivale a comprobar visualmente el sitio publicado.

**Estado de ITP vivienda Cantabria:** motor actualizado y pruebas automatizadas específicas superadas; no se declara finalizado porque el control del umbral de usufructo es una confirmación introducida por el usuario y todavía requiere verificación documental/datos estructurados; además, faltan pruebas manuales de sede ACAT, contraste de todos los tipos y requisitos, y revisión integral del expediente.


## 23. Viviendas de Protección Pública — tipo reducido del 4 %
Se ha incorporado a la rama Premium de Cantabria la posibilidad de aplicar el 4 % del artículo 9.3.d a viviendas de Protección Pública cuya transmisión no esté exenta del ITPAJD. La interfaz exige una confirmación documental específica de calificación oficial y ausencia de exención; el servidor recibe y comprueba ese requisito antes de aplicar el tipo. Se añadió una prueba de regresión de presencia del control, envío al servidor y condición de elegibilidad.

El tipo del 4 % por riesgo de despoblamiento sigue bloqueado: el municipio debe cotejarse con la delimitación oficial vigente en la fecha de devengo y la lista aún no está integrada. La calculadora no debe aceptar una declaración libre del usuario como validación definitiva.


## 24. Aclaración definitiva de modelos ACAT y presentación de vehículos
La página oficial de ACAT «Transmisiones patrimoniales y actos jurídicos documentados» identifica expresamente:
- **Modelo 601 WEB** para las autoliquidaciones generales de ITPAJD y AJD, con su diligencia/carta de pago.
- **Modelo 621** para la autoliquidación por compraventa de medios de transporte usados, aprobado por Orden HAC/14/2007, de 24 de abril. Por tanto, para vehículos usados de competencia cántabra debe mostrarse el Modelo 621, no el modelo estatal 620 ni el 601 general.
- Plazo general de presentación ACAT: **30 días hábiles** desde el acto o contrato.
- Presentación y pago telemáticos a través de la Oficina Virtual de Hacienda de Cantabria, y vía presencial en ACAT/oficinas liquidadoras conforme a competencia territorial.
- La página oficial exige aportar el documento del hecho imponible, NIF/NIE y, si se aplica tipo reducido, documentación acreditativa. Para rehabilitación inmediata exige documentación específica en el mes siguiente a los 18 meses desde devengo, y conservar facturas cuatro años.

Fuentes oficiales:
- ACAT, página de Transmisiones Patrimoniales y AJD, apartados Presentación, documentación y normativa (incluye enlaces al Modelo 601 y a la Orden HAC/14/2007 del Modelo 621): https://agenciacantabratributaria.es/tributos/transmisiones-patrimoniales-y-actos-juridicos-documentados/transmisiones-patrimoniales
- Ministerio de Hacienda, Inspección General, Informe definitivo de Cantabria 26/25 (ejercicio 2024), apartado de gestión de autoliquidaciones de vehículos usados: confirma el Modelo 621 de la Oficina Virtual y el sistema de cuota mínima: https://www.hacienda.gob.es/ig/web/ccaa/2024/cantabria.pdf

## 25. Estado técnico consolidado — revisión final de esta tanda
- **ITP vivienda Premium Cantabria:** código fuente del repositorio actualizado para valor total del inmueble, prorrateo por cuota indivisa, vivienda habitual 7 %/9 %, tipo general 9 % fuera de vivienda habitual, tipo 4 % para VPP no exenta con confirmación documental, 3 % por discapacidad ≥65 %, 4 % por discapacidad 33–64 % con regla de copropiedad, y rehabilitación inmediata 5 % con sus requisitos. El tipo por riesgo de despoblamiento sigue bloqueado hasta integrar la lista oficial municipal.
- **ITP vivienda gratuito:** la tarifa 7 %/9 % se determina por valor total del inmueble; si no se adquiere el 100 %, la versión gratuita deriva al simulador Premium porque el campo de valor total no está expuesto en el formulario gratuito.
- **Pruebas de vivienda:** GitHub Actions ejecutó **17 passed / 0 failed** en `supabase/functions/premium-itp-housing-calculate/tests/regional-rules.test.ts`, commit `f0ae72c266159aa2b4a850b737a34b01c493fec0`. La suite posterior al ajuste de mensaje de la calculadora gratuita también terminó SUCCESS.
- **Type-check Premium vivienda:** SUCCESS en el workflow `Aragón housing validation` del commit `f0ae72c266159aa2b4a850b737a34b01c493fec0`.
- **Auditoría de seguridad:** SUCCESS en el workflow `Security audit` del mismo commit; también pasó el rechazo de llamadas no autenticadas.
- **ITP vehículos Premium:** en la punta de `main` consultada, el workflow `ITP Vehículos Premium` terminó SUCCESS, incluyendo type-check de Edge Functions y tests del ruleset. La configuración Cantabria conserva el 6 % y aplica el mayor entre cuota porcentual y cuota mínima, como exige la regla legal.
- **CodeQL y Pages:** los workflows del último commit consultado estaban pendientes/en cola; no se registra aquí un resultado verde de CodeQL ni un despliegue Pages completado para esa punta.
- **Producción Supabase:** la Edge Function `premium-itp-housing-calculate` sigue activa en la versión 197. La lectura del código desplegado muestra que no contiene aún los últimos cambios Cantabria del repositorio. No se ha desplegado una nueva versión de producción, porque el protocolo exige autorización y validación final antes de reemplazar una Edge Function activa. La versión de producción no debe darse por actualizada.
- **ISD y AJD:** investigación normativa incorporada; el motor ISD Cantabria y la calculadora AJD Cantabria siguen pendientes de implementación y pruebas. El módulo ISD existente es andaluz y no debe usarse para Cantabria.
- **Comprobaciones manuales pendientes para el final:** validación documental de usufructo/participaciones; contraste del listado de municipios de despoblamiento; prueba de la Oficina Virtual ACAT y del Modelo 621/601; revisión colegiada de supuestos especiales; aprobación del coordinador y autorización de despliegue Supabase.

**Conclusión:** el protocolo documental está elaborado y la parte automatizable de ITP vivienda/vehículos ha avanzado con pruebas verificadas. Cantabria todavía NO está terminada ni habilitada en producción; permanecen pendientes ISD, AJD, lista municipal rural, CodeQL/Pages y despliegue autorizado de la función Supabase.


## 26. Motor ISD Cantabria — núcleo aislado inicial (10/12/2026)

Se ha incorporado a la rama `work/cantabria-final-current`:
- `supabase/functions/premium-isd-calculate/cantabria-rules.ts`.
- `supabase/functions/premium-isd-calculate/tests/cantabria-rules.test.ts`.
- Workflow `.github/workflows/cantabria-isd-tests.yml`, activado para esta rama y para pull requests.

### Reglas ordinarias incluidas
- Tarifa general progresiva del 7,65 % al 34 %, con cuotas acumuladas por tramos del artículo 6.
- Donaciones de grupos I y II: tarifa especial del 1 %, 10 %, 20 % y 30 %, con cuotas acumuladas corregidas: 500 € a 50.000 €, 5.500 € a 100.000 €, 65.500 € a 400.000 € y 95.500 € a 500.000 €.
- Reducciones mortis causa: grupos I/II 50.000 €; grupo I añade 5.000 € por cada año menor de 21; grupo III 25.000 € para segundo grado por consanguinidad y 8.000 € para el resto.
- Seguro de vida: reducción ordinaria para grupos I/II, limitada a 50.000 €.
- Discapacidad: 50.000 € para grado 33–64 % y 200.000 € para grado igual o superior al 65 %.
- Coeficientes multiplicadores por grupo de parentesco y patrimonio preexistente, con corrección del salto entre tramos.
- Reducción del 99 % por empresa/negocio/participaciones mortis causa e inter vivos, condicionada a la exención en Patrimonio, beneficiario/donatario elegible y mantenimiento sin disposición sustancial durante cinco años.
- Vivienda habitual mortis causa: 95 %, máximo 125.000 € por sujeto pasivo; colaterales del grupo III deben ser mayores de 65 años y haber convivido dos años.
- Patrimonio histórico mortis causa: 95 % para grupos I/II; donación a cónyuge/descendientes/adoptados: 95 % con requisitos de edad/incapacidad del donante y mantenimiento.
- Reversión al aportante de bienes de patrimonio protegido por fallecimiento del titular: 100 %.
- Aportaciones inter vivos a patrimonios protegidos: 100 % de la parte sujeta a ISD por exceder el límite de rendimientos del trabajo, máximo 100.000 €, con formalidades de Ley 41/2003.
- Bonificación autonómica del 100 % mortis causa para grupos I/II; 50 % para grupo III de segundo grado por consanguinidad; 100 % inter vivos para grupos I/II.
- Deducción de la tasa de valoración previa del artículo 8.4, con los mismos controles de pago, no devolución, identidad del sujeto pasivo, valor declarado, competencia/rendimiento de Cantabria, vigencia de valoración y deuda mínima.

### Salvaguardas
- Exige confirmar que Cantabria es la comunidad competente conforme a las reglas de conexión del ISD y que existe fecha de devengo.
- Exige revisión expresa de acumulaciones, usufructos/nuda propiedad, no residencia, seguros de vida y discapacidad. Las reducciones especiales soportadas requieren acreditación expresa y se bloquean si no se confirma su elegibilidad/mantenimiento.
- Bloquea supuestos especiales no modelados, en vez de calcular una cuota potencialmente errónea.
- La adquisición sujeta a gravamen se trata separadamente del seguro de vida, que se añade una sola vez y puede generar su reducción específica.
- La fecha de devengo debe llegar en formato ISO `AAAA-MM-DD`.
- La deducción de tasa previa solo se aplica si se acreditan todos los requisitos del artículo 8.4 y la deuda neta antes de deducir es igual o superior a la tasa pagada.

### Validación y límites
Workflow `Cantabria ISD - pruebas de regresión`, PR run `48480357304`, commit `729f601976062f16c48178c66641b276f5c7a939`: **type-check correcto; 28 passed / 0 failed**. La suite cubre límites de tarifa general, cuotas de donaciones en todos sus tramos, reducciones por parentesco/edad/discapacidad/seguro de vida, coeficientes de patrimonio y bonificaciones.

**No incluye todavía** acumulaciones de donaciones/sucesiones, usufructos/nuda propiedad, no residentes y otros regímenes complejos. Las reducciones especiales incluidas requieren prueba documental y revisión legal de sus condiciones.

**Importante:** el motor es independiente y no está conectado al formulario ISD ni al Edge Function Premium. No se integra en producción ni se despliega en Supabase hasta completar las reducciones especiales, captura de datos, pruebas de integración y revisión del coordinador.

## 27. Motor AJD Cantabria — núcleo aislado y pruebas (10/12/2026)

Se ha añadido en la rama `work/cantabria-final-current`:
- `supabase/functions/premium-itp-calculate/cantabria-ajd-rules.ts`: núcleo regional independiente.
- `supabase/functions/premium-itp-calculate/tests/cantabria-ajd-rules.test.ts`: suite Deno.
- `.github/workflows/cantabria-ajd-tests.yml`: type-check y regresión aislados.

### Reglas modeladas
- Documentos notariales ordinarios evaluables, inscribibles y no sujetos a ISD/TPO/OS: 1,5 %.
- Escritura de adquisición de vivienda habitual: 1 % ordinario, sin aplicar el 1,5 % al exceso de 300.000 €.
- Vivienda habitual con circunstancias personales o municipales legalmente previstas: 0,1 %.
- Vivienda habitual con discapacidad igual o superior al 65 %: 0,05 %.
- Vivienda de Protección Pública no exenta: 0,1 %, como supuesto separado porque el artículo 13.5 no exige vivienda habitual.
- Renuncia expresa a la exención de IVA: 2 %.
- Préstamo con garantía hipotecaria: 2 %, con sujeto pasivo prestamista conforme al artículo 29 del RDL 1/1993, modificado por RDL 17/2018.
- Sociedad mercantil íntegramente participada por jóvenes menores de 36 años: 0,1 %, sujeto a domicilio fiscal en Cantabria, destino del inmueble, compromisos de mantenimiento durante cinco años y constancia de socios/edades/participaciones/finalidad en escritura.
- Inmueble productivo en polígono o parque empresarial: 0,5 % con incremento de empleo de al menos el 10 % (o aumento neto en empresa nueva); 0,1 % si se prevén más de 100 empleos directos en dos años y se presenta declaración jurada.
- Constitución/cancelación de derechos reales de garantía cuando el sujeto pasivo sea sociedad de garantía recíproca o entidad del sector público empresarial participada por Cantabria al menos en el 95 %: 0,3 %.
- Deducción de la tasa de valoración previa del artículo 13.12, con verificación de pago, no devolución, identidad del sujeto pasivo, valor declarado no inferior al peritado, competencia/rendimiento de Cantabria, presentación y pago dentro de vigencia y deuda igual o superior a la tasa.

### Salvaguardas implementadas
- Exige confirmar que el documento es primera copia notarial valuable e inscribible, no sujeta a ISD, TPO ni Operaciones Societarias, antes de calcular cuota variable.
- Exige base imponible AJD confirmada y, en beneficios inmobiliarios con límite, valor total del inmueble.
- No calcula automáticamente el exceso de base reducida si la base AJD y el valor total del inmueble no coinciden: lo bloquea para revisión jurídica.
- Exige acreditación de elegibilidad y solicitud expresa en documento notarial cuando corresponda; para jóvenes menores de 40 prorratea el tipo reducido solo sobre la participación elegible, y para el beneficio familiar exige confirmar la elegibilidad de todos los sujetos pasivos.
- Para polígonos/parques, el tipo del 0,1 % por más de 100 empleos también exige el requisito base de incremento de empleo del 10 % o aumento neto en empresa nueva, además de la declaración jurada.
- En préstamos hipotecarios impide atribuir la cuota al prestatario.
- En regímenes empresariales exige compromisos, documentación y parámetros de empleo; para el tipo del 0,1 % de polígonos exige declaración jurada de más de 100 empleos.
- La deducción de tasa previa solo se aplica cuando se acreditan todos los requisitos del apartado 12; si la deuda es inferior a la tasa o falta un justificante, el motor bloquea la deducción.

**Criterio conservador pendiente de revisión jurídica:** el motor aplica el límite de 300.000 € de los tipos reducidos a los supuestos inmobiliarios reducidos que modela. El alcance del límite en los regímenes empresariales especiales de los apartados 8 y 10 debe ser confirmado por el coordinador antes de activar resultados definitivos.

### Validación
Workflow `Cantabria AJD - pruebas de regresión`, push run `48479216132`, commit `872ae0f329241d633ee895a9de90ce90bbb5f803`: **type-check correcto; 28 passed / 0 failed**. La suite cubre tipos ordinarios, vivienda habitual, reducidos 0,1 % y 0,05 %, VPP, préstamo hipotecario/sujeto pasivo, renuncia a exención IVA, lista municipal, sociedades jóvenes, polígonos/parques, empleo y entidades de garantía.

**Alcance de esta evidencia:** valida exclusivamente el módulo AJD aislado. No acredita su integración con la interfaz ni con el Edge Function Premium, ni la validez integral de todas las operaciones AJD. No se ha desplegado en Supabase.

### Pendiente de desarrollo
1. Completar la captura de hechos imponibles, sujeción, exenciones, sujeto pasivo y base imponible estatal de cada escritura, evitando usar el precio de compraventa como base AJD por defecto.
2. Integrar el módulo en el flujo Premium con selección de comunidad y fecha de devengo; añadir pruebas de integración.
3. Revisar con el coordinador los requisitos y compromisos de cinco años/empleo y el alcance del límite de 300.000 € en regímenes empresariales.
4. Confirmar con ACAT la operativa y documentación vigente del modelo 601 y los procedimientos telemáticos/presenciales.

## 28. Delimitación oficial de municipios por despoblamiento (10/12/2026)

Se ha localizado la norma que faltaba para dejar de depender de una casilla declarativa del navegador: **Orden PRE/1/2025, de 2 de enero**, publicada en BOC núm. 2 de 03/01/2025, CVE-2025-29. La orden derogó expresamente la delimitación anterior PRE/134/2020, establece la aplicación a hechos imponibles desde el 01/01/2025 y prevé actualizar el anexo cada dos años.

El anexo distingue tres categorías:
- **26 municipios en riesgo de despoblamiento**.
- **13 municipios en riesgo grave de despoblamiento**.
- **2 municipios con tratamiento especial y diferenciado**: Tresviso y Valle de Villaverde.

Se ha incorporado la lista oficial, con códigos/nombres normalizados, en `supabase/functions/_shared/cantabria-depopulation.ts`. El helper reconoce tildes y variantes de artículos en los nombres y controla la fecha del devengo.

**Criterio conservador aplicado:** los 26 municipios de riesgo ordinario y los 13 de riesgo grave se consideran incluidos para el beneficio por riesgo de despoblamiento. Los dos municipios de tratamiento especial y diferenciado se mantienen separados y bloqueados para el beneficio automático, porque el artículo 9.3.e del DL 62/2008 y el artículo 13.4.d remiten a municipios afectados por riesgo de despoblamiento, mientras que la Orden PRE/1/2025 clasifica estos dos municipios en una categoría distinta. Esta interpretación debe confirmarla el coordinador/revisión jurídica antes de ampliar el beneficio a Tresviso o Valle de Villaverde.

### Integración y validación técnica
- ITP vivienda Premium: `premium-itp-housing-calculate/index.ts` ya no confía en `cantabriaRuralListed` enviado por el cliente; consulta el listado oficial en servidor mediante nombre del municipio y fecha de devengo.
- AJD aislado: el beneficio de municipio en riesgo consulta el mismo registro oficial.
- Listado: 6 pruebas superadas / 0 fallidas (incluye control de recuento 26 + 13 + 2).
- ISD: type-check correcto y 28 pruebas superadas / 0 fallidas.
- AJD: type-check correcto y 28 pruebas superadas / 0 fallidas.
- ITP vivienda Premium: type-check correcto y 45 pruebas superadas / 0 fallidas.
- Security audit PR: SUCCESS (run `48480357407`). CodeQL PR pendiente (run `48480357450`).

Evidencia GitHub Actions:
- `Cantabria - listado oficial de despoblamiento`, run `48478764955`.
- `Cantabria ISD - pruebas de regresión`, run `48478764938`.
- `Cantabria AJD - pruebas de regresión`, run `48478764910`.
- `Cantabria ITP vivienda Premium - validación`, run `48478764968`.
- `Security audit`, run `48480357407`.
- `CodeQL security analysis`, run `48480357450` (pending).

Fuentes oficiales:
- Orden PRE/1/2025, de 2 de enero, BOC núm. 2 de 03/01/2025, CVE-2025-29; transcripción de consulta: https://noticias.juridicas.com/base_datos/CCAA/942825-orden-pre-1-2025-de-2-ene-ca-cantabria-se-aprueba-la-delimitacion-de-municipios.html
- Confirmación oficial de vigencia: BOC de 13/03/2026, CVE-2026-1879, remite expresamente a la Orden PRE/1/2025: https://boc.cantabria.es/boces/verAnuncioAction.do?idAnuBlob=432296#page=1
- Cartografía oficial de Cantabria: servicio geográfico de población, capa «Municipios en Riesgo de Despoblamiento según la Orden PRE_1_2025»: https://geoservicios.cantabria.es/inspire/rest/services/Poblacion/MapServer

**Límites:** la validación del motor Premium en CI no acredita que el nuevo código esté desplegado en Supabase ni que la interfaz ya capture/valide todos los datos. No se ha desplegado. Debe revisarse también la actualización bienal del anexo antes de devengos futuros posteriores a cualquier nueva orden.


## 30. Validación conjunta de la rama de trabajo y estado de integración (10/12/2026)

La rama `work/cantabria-final-current` se ha validado en el pull request **#52**, sobre el commit `3b2a02fc2791d1aa9e70a63a23d4eeb0abb83e1d`:

| Comprobación | Resultado |
|---|---:|
| ISD Cantabria: type-check y regresión | **28 passed / 0 failed** |
| AJD Cantabria: type-check y regresión | **28 passed / 0 failed** |
| Registro oficial de municipios | **6 passed / 0 failed** |
| ITP vivienda Premium: type-check y regresión | **45 passed / 0 failed** |
| Auditoría de seguridad y política JWT | **SUCCESS** |
| CodeQL JavaScript/TypeScript | **SUCCESS** |
| ITP vehículos Premium | **SUCCESS** |
| Regresión general ITP vivienda / Aragón housing | **SUCCESS** |

Ejecuciones PR del commit indicado: ISD `48481098539`; AJD `48481110893`; municipios `48481087158`; vivienda Premium `48481046822`; auditoría/CodeQL y regresiones generales se vuelven a ejecutar al abrir la PR de esta rama.

La validación demuestra que los módulos aislados y las regresiones incluidas pasan en CI. **No demuestra integración funcional de ISD/AJD en las pantallas ni en el Edge Function Premium**, ni sustituye la revisión normativa del coordinador.

### Estado de integración
- PR #52: abierto, en borrador, mergeable según GitHub; no fusionado.
- La rama tenía 14 commits por delante y 2 por detrás de `main` en la última comparación consultada. El archivo compartido `calculadora-itp-viviendas.html` se sincronizó con el contenido vigente de `main`; como hay actividad concurrente, debe volver a comprobarse la diferencia justo antes de cualquier fusión. Antes de integrar debe actualizarse/revisarse contra la punta vigente de `main` para resolver cualquier cambio concurrente.
- No se ha desplegado ninguna Edge Function en Supabase ni se ha publicado una versión de producción con estas reglas.
- Se mantiene pendiente la revisión del coordinador y la aprobación expresa antes de fusionar o desplegar.


## 31. Revisión adicional de fechas de devengo ISD (10/12/2026)

Se endureció la validación del motor ISD para rechazar fechas ISO formalmente bien escritas pero inexistentes en el calendario (por ejemplo, 30 de febrero). La comprobación compara año, mes y día después de construir la fecha UTC; no acepta normalizaciones automáticas del calendario.

- Type-check ISD: correcto.
- Regresión Deno ISD: **29 passed / 0 failed** en ejecución push `48481098539`, commit `4351ab4e9dc4c7160aa53b530ed0cda3452e0cec`.
- La primera versión de esta validación falló porque la expresión regular se guardó con escape doble; se corrigió antes de continuar. No ocultar ese fallo: el resultado válido es el de la ejecución posterior indicada.
- El cambio se trasladó a `work/cantabria-final-current`; la PR de esa rama debe volver a ejecutar toda la matriz antes de considerarse validada.


## 32. Integración inicial de ISD Cantabria en Premium (10/12/2026)

Se ha conectado el motor regional aislado con la Edge Function autenticada `premium-isd-calculate` y con el panel Premium de `sucesiones-donaciones.html` / `sucesiones-donaciones.js`:

- Selector de jurisdicción entre Andalucía (flujo existente) y Cantabria (nuevo flujo regional).
- Captura diferenciada para Cantabria: adquisición individual neta previa a reducciones, patrimonio preexistente, edad del grupo I, seguro de vida, grado de discapacidad y parentesco de segundo grado por consanguinidad en grupo III.
- Confirmaciones obligatorias de competencia territorial y revisión de reducciones especiales, seguros y discapacidad. Si no se confirman, el servidor bloquea el cálculo.
- El servidor enruta `region=cantabria` a `calculateCantabriaIsd`; no aplica por error la tarifa ni las bonificaciones de Andalucía.
- Resultado Premium diferenciado: adquisición, reducciones, base liquidable, tarifa aplicable, cuota íntegra, coeficiente por patrimonio, bonificación, deducción por valoración previa y cuota estimada.
- El flujo andaluz existente se conserva como rama separada. No se habilitan otras comunidades en este selector.

### Validación del cambio
- Type-check de motor Cantabria y Edge Function autenticada: **SUCCESS**.
- Suite de motor ISD Cantabria: **29 passed / 0 failed**.
- Sintaxis JavaScript de la pantalla ISD: `node --check` **SUCCESS**.
- Ejecución: `48481977398`, commit `3e854df157d91c6d57a0094382da406bba799aa7`.

### Límites funcionales que siguen visibles
- La pantalla Cantabria habilita por ahora el supuesto ordinario; obliga a confirmar que no concurren reducciones especiales (empresa familiar, vivienda habitual, patrimonio histórico/protegido), acumulaciones, usufructos, no residencia ni casos complejos. Aunque el motor contiene parte de esas reducciones, aún falta construir la captura detallada y sus pruebas de extremo a extremo en pantalla.
- La deducción de tasa de valoración previa y los supuestos especiales no se capturan en la pantalla.
- No se ha desplegado la Edge Function ni publicado GitHub Pages; el cambio solo está en la rama/PR.
- La PR sigue en borrador y no fusionada. Se requiere revisión del coordinador, reconciliación con `main` y autorización antes de integrar/desplegar.


## 33. Edge Function autenticada para AJD Cantabria (10/12/2026)

Se ha creado `supabase/functions/premium-ajd-calculate/index.ts`, con verificación de sesión, nivel Premium/Admin, MFA obligatorio para administradores, límites de cuerpo, CORS restringido al sitio y respuestas sin caché. El endpoint solo admite `region=cantabria` y llama al motor `calculateCantabriaAjd`; no acepta jurisdicciones distintas.

La validación de la carga se ha separado en `premium-ajd-calculate/validation.ts` y dispone de pruebas propias para: cálculo general del 1,5 %, rechazo de otra comunidad, rechazo de importes negativos y rechazo de importes inmobiliarios con tipo incorrecto.

- Type-check del motor AJD y la Edge Function autenticada: **SUCCESS**.
- Regresión del motor AJD + parser del endpoint: **32 passed / 0 failed**.
- Ejecución: `48482383115`, commit `58db2c0687827cd5c083d89b61e30eeb2f02c7fc`.
- La primera ejecución de las pruebas nuevas falló por una ruta relativa incorrecta en el import del test; se corrigió y la ejecución posterior terminó correctamente. Se conserva constancia del fallo inicial.

### Pendiente AJD
- No hay todavía formulario/pantalla Premium que recoja todos los datos y llame a este endpoint.
- No se ha desplegado la función en Supabase.
- Falta revisar jurídicamente el límite de 300.000 € en algunos regímenes empresariales y el tratamiento especial municipal.

## 34. Corrección de la validación rural en ITP vivienda Premium (10/12/2026)

La revisión de integración detectó que el protocolo describía la consulta del listado oficial, pero el código aún conservaba una casilla de autodeclaración del navegador y un bloqueo antiguo que impedía aplicar el tipo rural. Se ha corregido exclusivamente el flujo de Cantabria:

- `premium-itp-housing-calculate/index.ts` importa `isCantabriaDepopulationMunicipality` desde `_shared/cantabria-depopulation.ts` y determina la elegibilidad con el municipio y la fecha de devengo recibidos.
- Se elimina la confianza en `cantabriaRuralListed` enviado por el cliente y se retira la casilla de autodeclaración de la pantalla.
- Se elimina el bloqueo heredado que rechazaba cualquier municipio rural antes de llegar al cálculo.
- La nota de resultado solo advierte de falta de elegibilidad cuando el municipio no está incluido o la fecha no está cubierta.
- El registro oficial rechaza fechas ISO inexistentes (por ejemplo, 31/02/2026), además de fechas anteriores a la vigencia de la Orden PRE/1/2025.
- Se mantienen separados los 26 municipios de riesgo, los 13 de riesgo grave y los 2 de tratamiento especial. Tresviso y Valle de Villaverde no activan el beneficio automático hasta revisión jurídica.

### Validación CI de la corrección
- `Cantabria ITP vivienda Premium - validación`: **SUCCESS**, type-check y suite de regresión; ejecución `48484212342` (commit `530248d244920e24589e825d838c0e8527eda192`).
- `Cantabria - listado oficial de despoblamiento`: **SUCCESS**, type-check y pruebas del registro, incluida la fecha de calendario inexistente; ejecución `48484218329` (commit `7a4ee925d97cbab471cdf3976fc1c570ea421302`).

La PR **#62** permanece abierta y en borrador. GitHub informa actualmente de estado de integración `dirty` por cambios concurrentes en `main`; no se ha hecho rebase, merge ni despliegue. La Edge Function de producción no se ha modificado.

## 35. Aplicación temporal de la reforma de Cantabria de 2026 (10/12/2026)

Se ha detectado y corregido una aplicación retroactiva incorrecta de los nuevos umbrales de la Ley de Cantabria 5/2026. El motor Premium ahora separa los regímenes por la fecha exacta de devengo:

- **Hasta el 30/04/2026:** vivienda habitual al 7 % si el valor comprobado total es inferior a 200.000 €; desde 200.000 € inclusive, 9 % sobre el valor total. El requisito de edad del artículo 9.3.c es tener menos de 36 años.
- **Desde el 01/05/2026:** 7 % hasta 300.000 € y 9 % sobre el exceso. El requisito de edad pasa a ser tener menos de 40 años.
- Los tipos reducidos cántabros del 4 %, 3 % y 5 % mantienen el límite de 300.000 € del valor total de la vivienda y el 9 % sobre el exceso, conforme al artículo 9.7.
- Se crea `premium-itp-housing-calculate/cantabria-rates.ts`, que valida la fecha real del calendario y devuelve los tipos medios aplicables al valor total, además del límite de edad correspondiente.
- El motor admite los perfiles de edad `under36` y `under40`, pero decide la elegibilidad con la edad límite vigente en la fecha de devengo. La interfaz explica el cambio temporal.
- Se conserva el cálculo proporcional a la base del adquirente y se utiliza el valor total de la vivienda para determinar los tramos.

### Pruebas y corrección de un fallo de prueba
- Primera ejecución de la nueva batería: 48 pasadas y 4 fallidas por un escape duplicado en la expresión regular de fecha del nuevo módulo. Se corrigió el escape; no se ocultó ni se dio por válido el primer resultado.
- Ejecución final `Cantabria ITP vivienda Premium - validación`: **SUCCESS**, type-check correcto y **53 passed / 0 failed**, run `48484632020`, commit `1e31c66edac250ac80b5fa5dada9f56615924e04`.
- Pruebas específicas cubren el 30/04/2026 y 01/05/2026, los límites exactos de 200.000 € y 300.000 €, edad 36/40, los tipos reducidos y el rechazo de fechas inexistentes.

Fuentes normativas de contraste:
- Texto consolidado anterior a la reforma: Decreto Legislativo 62/2008, art. 9.2 y 9.3.c, redacción publicada a 30/12/2024: https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028&p=20241230&tn=0
- Reforma: Ley de Cantabria 5/2026, de 28 de abril, texto oficial: https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-10431

La PR #62 continúa abierta, en borrador y sin integrar. La rama sigue 5 commits por detrás de `main` y GitHub marca `mergeable_state: dirty`; no se ha hecho rebase, merge ni despliegue. Producción permanece intacta.
