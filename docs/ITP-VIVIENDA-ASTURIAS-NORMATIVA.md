# ITP de vivienda usada — Principado de Asturias

## Alcance

Esta ficha documenta los criterios normativos que debe aplicar el simulador Premium de ITP de vivienda usada en Asturias. No sustituye la comprobación de la escritura, la calificación protegida ni los certificados administrativos.

## Fuentes oficiales consultadas

1. **Decreto Legislativo 2/2014, de 22 de octubre**, texto refundido asturiano en materia de tributos cedidos, versión consolidada con última actualización publicada el 31 de diciembre de 2025:  
   https://www.boe.es/buscar/act.php?id=BOE-A-2015-945&p=20251231&tn=1
2. **Ley del Principado de Asturias 3/2025, de 19 de noviembre**, que incorpora el artículo 31 bis (grandes tenedores y edificios enteros de viviendas de uso turístico):  
   https://www.boe.es/buscar/doc.php?id=BOE-A-2025-25707
3. **Ley 2/2024, de 30 de abril, de Impulso Demográfico**, y portal oficial de zonificación demográfica del Principado:  
   https://www.boe.es/buscar/act.php?id=BOE-A-2024-11191  
   https://www.asturias.es/temas/vivienda-territorio/reto-demografico/zonificacion
4. **Servicios Tributarios del Principado — beneficios fiscales autonómicos**, guía oficial de tipos y anexos:
   https://sede.tributasenasturias.es/sites/epstpa/default/es_ES/tributos/transmisiones-patrimoniales/Beneficios-fiscales/Principado-de-Asturias
5. **Consulta vinculante 6/2026**, artículo 27: confirma que la vivienda debe conservar la calificación protegida y estar sujeta a precio máximo de venta en la fecha del devengo:
   https://www.asturias.es/documents/4911212/4919217/extracto-consulta-6-2026.pdf/45e00e24-6ff8-9f68-4941-63736a4cfbc7#page=2
6. **Consultas vinculantes 7/2026 y 8/2026**, artículo 31 bis: el umbral general de gran tenedor computa el patrimonio residencial del adquirente en toda España; las cuotas en copropiedad se computan proporcionalmente. Para el umbral específico de zona tensionada solo se cuentan los inmuebles situados en esa zona:
   https://www.asturias.es/documents/4911212/4919217/Extracto%2BConsulta%2B7-2026.pdf/9c03209e-3377-797e-44dd-730c1d2b1f21#page=5
   https://www.asturias.es/documents/4911212/4919217/Extracto%2BConsulta%2B8-2026.pdf/db9f4d4a-2d0f-045e-d382-a77e4f7909bf#page=4
7. **Ley del Principado de Asturias 5/2025, de Presupuestos Generales para 2026**, artículos 39.18 a 39.20: modifica el artículo 32 bis para incluir concejos en riesgo o crisis demográfica conforme al Decreto 83/2025 y suprime el apartado 4; deroga el artículo 31. Entrada en vigor general: 1 de enero de 2026:
   https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2888
8. **Ley Orgánica 1/2004, artículo 23**, acreditación de la condición de víctima de violencia de género: sentencia, orden de protección u otra medida cautelar, informe del Ministerio Fiscal, servicios sociales/especializados/de acogida o título previsto en la normativa sectorial. En Asturias, la relación oficial incluye el Instituto Asturiano de la Mujer y los Centros Asesores de la Mujer:
   https://www.boe.es/buscar/act.php?id=BOE-A-2004-21760
   https://www.boe.es/boe/dias/2025/05/19/pdfs/BOE-A-2025-9910.pdf#page=6

## Reglas que deben reflejarse en el motor

### Artículo 26 — tipo general de inmuebles

La tarifa se selecciona atendiendo al **valor íntegro del inmueble o derecho**, aunque la transmisión no recaiga sobre la totalidad:

- Hasta 300.000 €: 8 %.
- Más de 300.000 € y hasta 500.000 €: 9 %.
- Más de 500.000 €: 10 %.

El tipo seleccionado se aplica sobre la base liquidable de la adquisición. En adquisiciones parciales, no debe seleccionarse el tramo usando únicamente el valor de la cuota adquirida.

### Artículo 27 — vivienda protegida

Tipo del 3 % en segundas o ulteriores transmisiones de vivienda calificada como protegida por el Principado, si conserva la calificación y está sujeta a precio máximo de venta, constituye o constituirá vivienda habitual y el adquirente no resulta propietario o titular de derechos reales sobre más de una vivienda. Deben cumplirse los plazos de ocupación efectiva (seis meses) y permanencia (tres años), con las excepciones legales.

### Artículo 31 bis — grandes tenedores y edificios de uso turístico

Tipo del 20 % en los supuestos definidos legalmente. Para grandes tenedores, deben comprobarse los umbrales generales (>10 viviendas residenciales o hasta 10 con superficie construida conjunta >1.500 m²) y los específicos de zona de mercado residencial tensionado (>5 viviendas o hasta 5 con superficie >750 m²). Garajes y trasteros se excluyen. La consulta vinculante 7/2026 aclara que el umbral general computa inmuebles residenciales de cualquier comunidad autónoma, mientras que el umbral de zona tensionada solo computa los ubicados en esa zona. La consulta vinculante 8/2026 aclara que las copropiedades se computan en proporción a la cuota de participación. La ley prevé excepciones para promotores sociales y adquisiciones destinadas a sede social o centro de trabajo.

Para edificios enteros destinados a uso turístico, deben verificarse la definición legal de edificio (al menos tres viviendas), el umbral de al menos el 25 % de viviendas destinadas a ese uso en el plazo de cuatro años y las adquisiciones parciales equiparadas realizadas por el mismo adquirente en los cuatro años anteriores.

**Estado del simulador:** estos supuestos quedan bloqueados para revisión manual mientras no exista un expediente de comprobación suficiente. No se debe aplicar silenciosamente el tipo general si el usuario declara un supuesto potencialmente sujeto al 20 %.

### Artículo 32 bis — tipos reducidos para vivienda habitual

Tipo del 4 % para valor del inmueble hasta 150.000 € y del 6 % para valor superior, en los supuestos tasados de:
- Adquisición de vivienda habitual por jóvenes de hasta 35 años.
- Familias numerosas.
- Familias monoparentales.
- Mujeres víctimas de violencia de género.
- Segundas o ulteriores transmisiones de viviendas situadas en zonas rurales en riesgo de despoblación.

La vivienda debe ocuparse de forma efectiva y permanente en seis meses y mantenerse como residencia permanente durante al menos tres años, salvo excepciones legales. Los artículos 27.2 y 32 bis.2 contemplan justa causa y supuestos en los que no se pierde el carácter habitual: fallecimiento u otras circunstancias que necesariamente impidan la ocupación; vivienda habitual por razón de cargo o empleo (el cómputo comienza al cesar); y obras previas justificadas (ocupación dentro de los tres meses siguientes a su finalización, con el límite de un año desde la adquisición). Cuando se declare una de estas circunstancias, la calculadora detiene el cálculo automático y exige revisión documental, en vez de denegar o conceder el tipo reducido sin comprobarla. El beneficio se extiende, con el límite legal, a un trastero y hasta dos plazas de garaje adquiridos conjuntamente. En compras con varios adquirentes, el simulador exige que todos cumplan el supuesto para aplicar el tipo automáticamente; si solo algunos reúnen los requisitos, deriva la distribución de la cuota a revisión individual.

**Control de transmisión:** para evitar aplicar indebidamente estos beneficios a primeras entregas, la interfaz solicita confirmación expresa de que la operación es una segunda o ulterior transmisión antes de permitir el tipo del artículo 27 y el beneficio rural del artículo 32 bis; los beneficios personales del artículo 32 bis para jóvenes, familias numerosas, familias monoparentales y mujeres víctimas de violencia de género no incorporan por sí mismos ese requisito; el servidor vuelve a validar esa condición y bloquea el cálculo automático si falta.

**Criterio rural vigente para devengos de 2026:** la Ley 5/2025 modificó el artículo 32 bis.1 para incluir segundas o ulteriores transmisiones de vivienda habitual situadas en zonas rurales de concejos clasificados en riesgo de despoblamiento o en crisis demográfica conforme al Decreto 83/2025. Suprimió el antiguo apartado 4, por lo que ya no se utiliza el umbral anterior de 20.000 habitantes y caída del 10 % desde 2000. La clasificación oficial del Principado identifica 23 concejos en riesgo y 30 en crisis (53 en total); la calculadora solicita el concejo y lo valida en el servidor contra esa relación oficial. No obstante, el artículo 25 de la Ley 2/2024 establece que la parroquia es la unidad esencial para tipificar las zonas rurales (periurbanas, intermedias y naturalizadas). Por ello, seleccionar un concejo de la lista no basta: la interfaz exige confirmar que la vivienda está en una zona rural de ese concejo. El simulador no dispone de una validación automática de la parcela/parroquia y deja constancia de esa comprobación documental.

**Concejos en riesgo de despoblamiento (23):** Allande, Aller, Amieva, Belmonte de Miranda, Boal, Caso, Colunga, Degaña, Grandas de Salime, Ibias, Illano, Pesoz, Ponga, Proaza, Riosa, San Martín de Oscos, Santa Eulalia de Oscos, Somiedo, Taramundi, Teverga, Tineo, Villanueva de Oscos y Villayón.

**Concejos en crisis demográfica (30):** Bimenes, Cabrales, Candamo, Cangas del Narcea, Castropol, Cudillero, Grado, Laviana, Lena, Valdés, Mieres, Morcín, Nava, Onís, Parres, Peñamellera Alta, Peñamellera Baja, Piloña, Pravia, Quirós, Las Regueras, Ribadedeva, Ribadesella, Salas, San Martín del Rey Aurelio, San Tirso de Abres, Sobrescobio, Soto del Barco, Tapia de Casariego y Yernes y Tameza.

La clasificación demográfica se revisa cada dos años; el conjunto incorporado queda identificado como relación oficial 2026 y deberá revisarse cuando el Principado publique una nueva zonificación.

**Anexos:** la guía oficial del Principado indica que el tipo del artículo 32 bis también se aplica a los anexos adquiridos conjuntamente, con el límite de un trastero y dos plazas de garaje por vivienda. La calculadora solicita confirmar este límite; si se supera o no se adquieren conjuntamente, bloquea el cálculo automático para separar las bases. La consulta 2/2024 sobre anexos se emitió antes de la modificación legal que incorporó expresamente el apartado 3, por lo que no se usa para negar la extensión actualmente recogida en la ley y en la guía oficial.

## Casos especiales fuera del cálculo automático ordinario

Los artículos 28, 29 y 30, así como los artículos 32 ter, 32 quáter, 32 quinquies, 32 sexies y 32 septies, contemplan supuestos específicos (transmisión global de empresas o negocios, determinadas transmisiones con exención de IVA, explotaciones o maquinaria agrarias, suelo rústico, terrenos para vivienda protegida y supuestos de empresa pública). El artículo 31 fue derogado por la Ley 5/2025 desde el 1 de enero de 2026; no se aplicará su antiguo régimen del 3 % para sociedades inmobiliarias. Deben identificarse y derivarse a revisión especializada si la operación coincide con ellos; no se deben tratar como una compraventa ordinaria de vivienda entre particulares.

## Criterio de implementación

- La normativa se evalúa según la fecha de devengo.
- Los límites se comparan sin redondear previamente el valor del inmueble.
- La base liquidable y el valor íntegro del inmueble son magnitudes distintas.
- En adquisiciones parciales, el valor íntegro del inmueble usado para seleccionar el tramo no puede ser inferior a la base imponible declarada para la participación adquirida; el control común del servidor bloquea incoherencias con una tolerancia técnica de un céntimo.
- No se conceden tipos reducidos por una mera declaración no acreditada.
- Ante falta de datos, contradicción o supuesto especial no automatizado, se detiene el cálculo de ese beneficio y se informa de la revisión necesaria.


## Alerta de seguimiento — proyecto de Presupuestos 2027 (no vigente)

En el texto articulado del **proyecto de Ley de Presupuestos del Principado de Asturias para 2027**, publicado por el Gobierno del Principado, aparecen modificaciones relevantes del ITP que deben vigilarse, pero **no se incorporan al cálculo de 2026 mientras no se aprueben, promulguen y publiquen en el BOPA**. El propio proyecto fija, con carácter general, la entrada en vigor para el 1 de enero de 2027.

Cambios proyectados que afectan al simulador:

- **Artículo 26:** mantiene en el proyecto la tarifa general 8/9/10 % por valor íntegro, pero añade tipos incrementados del 10 %, 12 % y 14 % cuando la adquisición convierta al adquirente en titular de dos, tres o cuatro o más viviendas, respectivamente; prevé excluir la vivienda habitual anterior si se transmite en dos años y se cumplen los requisitos.
- **Artículo 31 bis:** proyecta elevar al 25 % el tipo de edificios enteros destinados a uso turístico y al 30 % si están en zona de mercado residencial tensionado.
- **Artículo 32 octies nuevo:** proyecta un tipo del 0 % para los primeros 150.000 € en la adquisición de primera vivienda habitual, con condiciones, límite de valor total de 300.000 €, participación mínima del 50 % y prorrateo por adquirente elegible; para el exceso se remite al tipo general o reducido aplicable.
- **Artículo 34 ter nuevo:** proyecta un tratamiento equivalente en AJD para primera vivienda habitual.
- El proyecto también modifica aspectos del artículo 32 bis y añade una deducción del 100 % para determinados supuestos de suelo rústico.

**Criterio técnico:** mantener el motor actual para devengos de 2026. Antes de activar reglas de 2027, verificar la ley definitiva publicada en el BOPA/BOE, sus disposiciones finales y fecha efectiva, comparar el texto final con el proyecto y añadir pruebas de límites, vivienda previa, copropiedad, varios adquirentes y compatibilidad con los artículos 27 y 32 bis. No tratar el proyecto como norma vigente ni presentar estos beneficios como disponibles todavía.

Fuente oficial de seguimiento: Gobierno del Principado de Asturias, *Proyecto de Presupuestos Generales 2027, Tomo 1 — Texto articulado*, especialmente exposición de motivos y modificaciones del ITP, pp. 9 y 45–48: https://transparencia.asturias.es/documents/2213862/4442392/proyecto_2027_T1_texto_articulado.pdf/85de404c-22cb-e06b-22fe-f6aeb7f59baa#page=46


## Seguimiento reforzado del Proyecto de Presupuestos 2027 — revisión a 10/12/2026

El proyecto fue aprobado por el Consejo de Gobierno el 16 de noviembre de 2026 y remitido a la Junta General para su tramitación. A fecha de esta revisión sigue siendo un **proyecto**, no una ley publicada: las modificaciones tributarias no deben activarse en el motor de 2026. La exposición de motivos del propio proyecto fija, con carácter general, la entrada en vigor para el 1 de enero de 2027, salvo las modificaciones de IRPF que indica expresamente. Fuente oficial de registro y texto: https://www.jgpa.es/documents/11156/743230/0034561/38031de5-7a80-4616-9e1a-fc673dcc3920 y https://transparencia.asturias.es/documents/2213862/4442392/proyecto_2027_T1_texto_articulado.pdf/85de404c-22cb-e06b-22fe-f6aeb7f59baa

### Cambios de ITP propuestos que requieren una nueva versión para 2027

- **Artículo 26 — tenencia de viviendas:** conserva la escala general 8/9/10 %, pero propone tipos del 10 % si la adquisición convierte al comprador en titular de dos viviendas, 12 % si pasa a tres y 14 % si pasa a cuatro o más. Para el cómputo incluye titularidad total o parcial, derechos reales de uso o disfrute y bienes gananciales, con exclusiones por remisión al artículo 20.3. La vivienda habitual anterior puede excluirse si se transmite dentro de los dos años posteriores y se cumplen los requisitos de ocupación y permanencia.
- **Artículo 26 — límite de progresividad:** el proyecto incorpora una reducción de oficio cuando el incremento de base produzca una porción de cuota superior a ese incremento; la reducción debe comprender, como mínimo, ese exceso. Debe probarse con valores inmediatamente anteriores y posteriores a cada umbral antes de programar la regla.
- **Artículo 31 bis — edificios turísticos:** propone elevar el tipo del 20 % al 25 %, o al 30 % si el edificio se ubica en zona de mercado residencial tensionado. Mantiene el umbral del 25 % de viviendas destinadas a uso turístico dentro de cuatro años, la definición de edificio de al menos tres viviendas y la equiparación de adquisiciones parciales del mismo comprador dentro de cuatro años.
- **Artículo 32 bis — tipos reducidos:** mantiene 4 % hasta 150.000 € y 6 % por encima; el texto propuesto incorpora expresamente la reducción de oficio por exceso de cuota al aumentar la base. El supuesto rural continúa reservado a segundas o ulteriores transmisiones en zonas rurales de concejos clasificados por el Decreto 83/2025. Para anexos, el proyecto precisa que deben adquirirse conjuntamente y estar en el mismo edificio o complejo inmobiliario; el valor de los anexos se suma al de la vivienda, con el máximo de un trastero y dos garajes.
- **Artículo 32 octies — primera vivienda habitual:** propone 0 % para los primeros 150.000 € de base liquidable, si se adquiere el pleno dominio o una cuota indivisa mínima del 50 %, se trata de la primera vivienda habitual y el valor total de vivienda más anexos no supera 300.000 €. El exceso de 150.000 € tributaría al tipo del artículo 26 o, si se cumplen sus requisitos, al de los artículos 27 o 32 bis. En compras con varios adquirentes, el límite de 150.000 € se prorratea según la participación de cada comprador que reúna los requisitos. Se exigen ocupación y permanencia del artículo 32 bis y una complementaria en 30 días hábiles si se incumplen los requisitos.
- **AJD — artículo 34 ter:** el proyecto propone un beneficio paralelo del 0 % hasta 150.000 € para primera vivienda habitual, sujeto al límite de valor de 300.000 €, participación mínima del 50 %, anexos y requisitos de ocupación/permanencia. Es un impuesto distinto de TPO y no debe mezclarse con la cuota del simulador ITP.

### Pruebas que deberán añadirse cuando exista ley definitiva

1. Recalcular el número de viviendas de cada adquirente, copropiedades y bienes gananciales, con exclusiones legales y venta de la vivienda anterior dentro de dos años.
2. Probar los tipos 10/12/14 % y la regla de reducción de oficio del artículo 26 alrededor de cada umbral, evitando saltos de cuota contrarios al texto.
3. Probar 25/30 % turístico, zona tensionada, porcentaje turístico, mínimo de tres viviendas y adquisiciones parciales dentro del periodo.
4. Probar el 0 % de primera vivienda en 150.000 €, 300.000 € de valor máximo, participación mínima del 50 %, anexos, varios adquirentes y compatibilidad del exceso con los artículos 27/32 bis.
5. Separar TPO y AJD y verificar las disposiciones transitorias, fecha de devengo y entrada en vigor del texto finalmente aprobado.

**Regla de publicación:** no activar ninguno de estos cambios por la mera publicación del proyecto o por la aprobación parlamentaria sin comprobar el texto definitivo promulgado y publicado en el BOPA, la fecha efectiva de cada precepto y cualquier modificación introducida durante la tramitación. Hasta entonces, el motor se mantiene limitado a la normativa vigente para devengos de 2026.
