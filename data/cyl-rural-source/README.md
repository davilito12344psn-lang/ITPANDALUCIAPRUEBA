# Fuentes territoriales — Castilla y León

**Fuente jurídica primaria:** la Junta publica una relación anual de municipios y entidades locales menores excluidos de los beneficios fiscales rurales, con vigencia desde el 01/01/2026:

https://tributos.jcyl.es/web/es/beneficios-fiscales/vigente-desde-01012026.html

El documento oficial se titula «Relación de municipios o entidades locales menores de Castilla y León excluidos». La relación recoge los que superan 10.000 habitantes o, cuando superan 3.000, están a menos de 30 km de la capital provincial. Para el catálogo legal, la lista de exclusiones de la Junta prevalece sobre cualquier cálculo geográfico propio: no deducir elegibilidad mediante Haversine.

Para interpretar el umbral territorial: si la localidad está a 30 km o más de la capital provincial, el límite general es de 10.000 habitantes; si está a menos de 30 km, el límite baja a 3.000 habitantes. Además, el valor de la vivienda a efectos del impuesto debe ser inferior a 150.000 euros. En los tipos rurales del 0,01 % de TPO y AJD, todos los adquirentes deben ser menores de 36 años y, por el artículo 28.2.c, la vivienda debe ser primera vivienda de cada adquirente. La Orden HAC/197/2015 establece la actualización anual de estas listas para beneficios fiscales en tributos cedidos. La Junta describe esta función y su alcance en su publicación oficial de 2024:

https://tributos.jcyl.es/web/jcyl/Tributos/es/Plantilla100Detalle/1284190141313/Noticia/1285360694267/_

**Fuente técnica de contraste:** no se incluyen aquí los ficheros binarios/CSV del paquete CNIG/IGN de 9,59 MB. Para contrastar población, códigos municipales y entidades locales menores:

1. Descarga el producto **Nomenclátor Geográfico de Municipios y Entidades de Población 2026** del CNIG/IGN:
   https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=9000004
2. Conserva la atribución de licencia **NGMEP CC-BY 4.0 IGN**.
3. Extrae `MUNICIPIOS.csv` y `PROVINCIAS.csv` en esta carpeta. Para contrastar entidades locales menores (EATIM), extrae también `ENTIDADES.csv` y `EATIMS.csv`; el generador los cruza por códigos INE y deja en revisión cualquier asociación incompleta.
4. Desde la raíz del repositorio ejecuta:
   `node scripts/build-cyl-rural-catalog-candidate.mjs data/cyl-rural-source data/cyl-rural-catalog.candidate.json`

El resultado CNIG es **solo candidato de contraste**. Nunca sustituye la relación anual oficial de exclusiones de la Junta ni se consume automáticamente por el motor.

## Corte de población

El documento técnico del NGMEP 2026 indica que las poblaciones incluidas son las publicadas por el INE a 1 de enero de 2025. El Real Decreto 1117/2025 les da efectos desde 31-12-2025. Para devengos hasta 30-12-2026 se conserva ese corte.

El Real Decreto 1089/2026 declara las cifras a 1-1-2026 con efectos desde 31-12-2026. El generador actual NO construye todavía esa segunda versión; no debe extrapolarse la población de 2025 a devengos desde 31-12-2026.

## Contrato de catálogo requerido por el motor

El motor solo acepta una localidad rural cuando el registro resuelto por servidor incluye todos estos datos: `eligible: true` (resultado de aplicar la lista oficial de exclusiones), `locationId`, `locationType` (`municipality` o `eatim`), `catalogVersion` (`jcyl-2026-v1`), `validFrom`, `validTo`, `catalogSha256` de 64 caracteres hexadecimales y `sourceUrl` igual a la página oficial 2026. Para la versión 2026, la vigencia configurada es 01/01/2026–30/12/2026. Los registros sin cualquiera de estos campos, caducados o procedentes del generador candidato son rechazados.

La decisión de elegibilidad no se recalcula con distancias Haversine ni centroides en tiempo de cálculo: debe proceder de la relación oficial anual de exclusiones ya verificada. El generador candidato nunca produce `verified: true` ni `eligible: true`.

## Limitaciones deliberadas

- El resultado del generador es una lista de **candidatos**, no un catálogo jurídicamente validado.
- La relación anual de exclusiones de la Junta es la referencia jurídica primaria. Antes de activar el 0,01 %, debe descargarse y archivarse la versión oficial vigente para la fecha de devengo y convertirse a un catálogo con trazabilidad de fuente, fecha y versión.
- El método Haversine entre centroides del NGMEP es únicamente una comprobación técnica. No determina elegibilidad legal ni sustituye la lista oficial.
- El generador incorpora municipios y, si están disponibles los dos CSV auxiliares, candidatos EATIM mediante cruce con entidades INE. La asociación de cada EATIM debe revisarse; los registros incompletos permanecen sin validar.
- Todos los registros generados se marcan con `verified: false`; no se consumen por el motor de cálculo.
