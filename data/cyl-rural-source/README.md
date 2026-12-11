# Fuente territorial oficial — Castilla y León

No se incluyen aquí los ficheros binarios/CSV descargados para evitar duplicar el paquete oficial de 9,59 MB. Para generar el catálogo candidato:

1. Descarga el producto **Nomenclátor Geográfico de Municipios y Entidades de Población 2026** del CNIG/IGN:
   https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=9000004
2. Acepta y conserva la atribución de licencia **NGMEP CC-BY 4.0 IGN**.
3. Extrae \`MUNICIPIOS.csv\` y \`PROVINCIAS.csv\` en esta carpeta. Para incluir entidades locales menores (EATIM), extrae también \`ENTIDADES.csv\` y \`EATIMS.csv\`; el generador los cruzará con los códigos INE y dejará en revisión cualquier asociación incompleta.
4. Desde la raíz del repositorio ejecuta:
   \`node scripts/build-cyl-rural-catalog-candidate.mjs data/cyl-rural-source data/cyl-rural-catalog.candidate.json\`

## Corte de población

El documento técnico del NGMEP 2026 indica que las poblaciones incluidas son las publicadas por el INE a 1 de enero de 2025. El Real Decreto 1117/2025 les da efectos desde 31-12-2025. Para devengos hasta 30-12-2026 se conserva ese corte.

El Real Decreto 1089/2026 declara las cifras a 1-1-2026 con efectos desde 31-12-2026. El generador actual NO construye todavía esa segunda versión; no debe extrapolarse la población de 2025 a devengos desde 31-12-2026.

## Limitaciones deliberadas

- El resultado es una lista de **candidatos**, no un catálogo jurídicamente validado.
- La distancia se calcula mediante Haversine entre coordenadas oficiales de centroides de núcleos poblacionales. El sentido jurídico de «a menos de 30 km» (distancia geodésica, viaria u otro criterio) debe validarse antes de habilitar el tipo.
- El generador incorpora municipios y, si están disponibles los dos CSV auxiliares, candidatos EATIM mediante cruce con entidades INE. La asociación de cada EATIM debe revisarse; los registros incompletos permanecen sin validar.
- Todos los registros se generan con \`verified: false\`; no se consumen por el motor de cálculo.
