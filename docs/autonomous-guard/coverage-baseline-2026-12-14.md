# AUTONOMOUS GUARD — línea base de cobertura de fuentes

**Corte:** 14-12-2026. **Origen:** consulta de solo lectura de `public.legal_normative_sources` en Supabase. Este documento inventaría filas registradas; no certifica vigencia normativa ni corrección de cálculos.

## Reglas
- Una fila registrada no equivale a texto consolidado ni validación jurídica.
- «Parcial» indica cobertura incompleta; «ausente en inventario» no significa que no exista normativa.
- Las fuentes estatales de conexión no sustituyen las autonómicas o forales.
- Un hash o cambio de página no acredita por sí solo una reforma legal.

## Resultado global
Se observaron **46 registros**: 31 BOE, 13 HACIENDA, 1 AEAT y 1 MIGRACIONES; 42 habilitados y 4 deshabilitados. Hay fuentes no tributarias, que no deben computarse como cobertura fiscal.

## ITP/TPO-AJD — régimen común

| Territorio | Evidencia registrada | Estado estricto |
|---|---|---|
| Andalucía | Ley 5/2021 de tributos cedidos, fuente general | Parcial; falta matriz específica completa |
| Aragón | Decreto Legislativo 1/2005, fuente titulada ITP vehículos | Parcial |
| Asturias | Decreto Legislativo 2/2014, ITP vehículos | Parcial |
| Illes Balears | Decreto Legislativo 1/2014, ITP vehículos | Parcial |
| Canarias | Decreto Legislativo 1/2009, ITP vehículos | Parcial |
| Cantabria | Decreto Legislativo 62/2008, ITP vehículos | Parcial |
| Castilla-La Mancha | Ley 8/2013, ITP vehículos | Parcial |
| Castilla y León | Decreto Legislativo 1/2013, ITP vehículos | Parcial |
| Cataluña | Decreto Legislativo 1/2024 y varias fuentes ATC/DOGC de vivienda y vehículos | Parcial; cobertura más desarrollada del inventario |
| Comunitat Valenciana | Ley 13/1997, ITP vehículos | Parcial |
| Extremadura | Decreto Legislativo 1/2018, ITP vehículos | Parcial |
| Galicia | Decreto Legislativo 1/2011, ITP vehículos | Parcial |
| La Rioja | Ley 10/2017, ITP vehículos | Parcial |
| Madrid | Sin fuente territorial explícita localizada | Ausente en inventario |
| Murcia | Decreto Legislativo 1/2010, ITP vehículos | Parcial |
| Ceuta | Sin fuente territorial explícita localizada | Ausente en inventario |
| Melilla | Sin fuente territorial explícita localizada | Ausente en inventario |

**Marco estatal:** están registradas la norma estatal ITPAJD (RDL 1/1993) y la Ley 22/2009 de puntos de conexión. No sustituyen la normativa territorial.

## Régimen foral — separado

| Territorio | Evidencia registrada | Estado |
|---|---|---|
| Álava | Página oficial de Hacienda titulada ITP vehículos / Norma Foral 11/2003 | Parcial |
| Bizkaia | PDF oficial de Norma Foral 1/2011 | Parcial; el hash binario no confirma cambio normativo |
| Gipuzkoa | Norma Foral 18/1987 y reforma Norma Foral 1/2025 | Parcial |
| Navarra | Decreto Foral Legislativo 129/1999, ITP vehículos | Parcial |

No mezclar estos territorios con el régimen común ni trasladar reglas entre diputaciones.

## Otros impuestos y obligaciones

| Materia | Evidencia observada | Estado |
|---|---|---|
| IRPF | Referencia general en la fuente andaluza; sin matriz estatal/autonómica completa | Parcial / insuficiente |
| Sucesiones y Donaciones | Referencia general andaluza; sin matriz territorial completa | Parcial / insuficiente |
| IVA | Sin matriz específica de fuentes y modelos | Ausente en inventario |
| Sociedades | Sin matriz específica de fuentes y modelos | Ausente en inventario |
| Pagos fraccionados 130/131/202 | Sin catálogo completo por modelo y régimen | Ausente en inventario |
| Modelos 100, 111, 115, 180, 190, 200, 202, 303, 347, 390, 720, 036 y otros | Sin matriz de instrucciones, órdenes, diseños de registro y formularios por ejercicio | Ausente en inventario |

La fila genérica de novedades AEAT y el sumario diario BOE sirven para descubrir novedades; no acreditan cobertura sustantiva de cada impuesto o modelo.

## Secuencia de ampliación
1. ITP vivienda y AJD: completar fuentes oficiales por territorio, empezando por Madrid, Ceuta y Melilla; después completar el resto del régimen común. Mantener Navarra y País Vasco separados.
2. ISD e IRPF: matriz estatal y autonómica, separando normas, textos consolidados, criterios y modelos.
3. IVA y Sociedades: legislación estatal consolidada, reglamentos, órdenes de modelos y criterios AEAT.
4. Pagos fraccionados e informativos: fuente reguladora, instrucciones, diseño de registro y formulario oficial por ejercicio.
5. Metadatos estructurados: impuesto, código territorial, nivel jurisdiccional, instrumento, publicación, vigencia, transición, derogación, formulario, última consulta y estado de validación.
6. Pruebas contra duplicados, conflictos territoriales y propuestas sin evidencia jurídica inequívoca.

## Bloqueo jurídico
No proponer cambios de cálculo si falta fuente oficial identificable, territorio inequívoco, texto aplicable al hecho imponible, fecha de vigencia aplicable o prueba del efecto concreto sobre la regla. Si falta evidencia, mantener incidencia pendiente; ni el hash ni la aprobación humana convierten una fuente incompleta en evidencia suficiente.

## Límites
El documento refleja únicamente las filas del catálogo consultadas en la fecha indicada. No certifica vigencia, exhaustividad legal ni disponibilidad real de cada sede. Cada norma debe contrastarse con el texto oficial y sus modificaciones y disposiciones transitorias; el nombre de una fila o un HTTP 200 no bastan.
