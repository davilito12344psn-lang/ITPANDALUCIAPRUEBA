# AUDITORÍA NORMATIVA Y FUNCIONAL — ITP VIVIENDA ILLES BALEARS 2026
**ID:** AUD-ITP-IB-2026-12-10-01  
**Fecha:** 10-12-2026  
**Rama revisada:** `main`  
**Tipo:** revisión estática UI → Edge Function y contraste normativo oficial.  
**Pruebas dinámicas:** NOT RUN.  
**Cambios de aplicación:** ninguno.

## 1. Alcance y fuentes

Archivos revisados:
- `supabase/functions/premium-itp-housing-calculate/index.ts`
- `calculadora-itp-viviendas-server.js`
- `calculadora-itp-viviendas.html`

SHA:
- Edge: `7f5b6431a76089eaf25b51eb7308651d1cb89755`
- Cliente servidor: `0dcf7e029291c411ed1e466b3f1bb525f313380f`
- HTML: `397964b421e8d6fb20b882a73f85da763471de34`

Fuentes oficiales:
- Decreto Legislativo 1/2014, texto refundido de tributos cedidos, BOE: https://www.boe.es/buscar/act.php?id=BOE-A-2014-6925
- Ley 4/2026, de 11 de junio, BOIB 13-06-2026 / BOE 17-07-2026: https://www.boe.es/eli/es-ib/l/2026/06/11/4
- ATIB, actualización de límites de valor con efectos 14-06-2026: https://www.atib.es/General/Novedad.aspx?idTexto=16988&idTipoTexto=1&lang=es
- ATIB, novedades tributarias Ley 4/2026: https://www.atib.es/General/Novedad.aspx?idTexto=16987&idTipoTexto=1&lang=es
- Orden 5/2026, de 16 de marzo, y Orden 13/2026, de 22 de junio, sobre límites de valor.
- Hacienda, Tributación Autonómica 2026: https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-iv-tributacion-autonomica-2026.pdf

## 2. Contraste de reglas principales

| Materia | Norma 2026 | Implementación | Resultado |
|---|---|---|---|
| Tarifa general TPO | 8 % hasta 400.000 €; 9 % hasta 600.000 €; 10 % hasta 1.000.000 €; 12 % hasta 2.000.000 €; 13 % exceso. Tipo medio sobre valor total y aplicado a base del sujeto pasivo | `balearicMeanRate(totalPropertyValue)` y `tax=base*meanRate` | Coincidencia estática |
| Tipo habitual general | 4 % sobre primeros 270.151,20 € y 8 % sobre exceso; valor total del inmueble sujeto a límites territoriales y adquisición ≥50 %, ausencia de otra vivienda ≥50 % | `balearicTax(.04)`, controles de habitualidad, participación y no titularidad | Coincidencia sustancial |
| Jóvenes menores de 36 | 2 % primeros 270.151,20 € y 8 % exceso; primera vivienda y requisitos comunes | Edad <36, primera vivienda y controles comunes | Coincidencia estática |
| Discapacidad a cargo | 2 % si tiene derecho al mínimo por discapacidad de ascendiente/descendiente, con requisitos comunes | Campo `balearicDependentDisability` | Coincidencia declarativa; acreditación no verificada |
| Familias numerosas y monoparentales | 2 % primeros 270.151,20 € y 8 % exceso; límite de valor actualizado según isla y fecha; categoría general monoparental sin incremento del 15 % | `balearicFamilyPropertyLimit` distingue fechas/islas y categoría especial | Coincidencia de fórmula, pendiente probar límites |
| Bonificación primera vivienda joven <30/discapacidad ≥33 | 100 % de cuota solo primeros 270.151,20 €; requisitos acumulativos de residencia previa, primera vivienda, titularidad, renta y préstamo hipotecario ≥60 % tasación | `balearicOk` verifica esos indicadores y deja el exceso al 8 % | Coincidencia estática; evidencia documental no comprobada |
| VPL | Bonificación 50 % cuota en transmisiones onerosas de vivienda de precio limitado; en vigor desde 14-06-2026 | `if(balearicVpl){tax*=.5}` sin condición de fecha | **H-IB-01 confirmado** |
| ParcBit | Tipo especial 0,5 % para inmuebles dentro del ámbito territorial oficial | Checkbox de ubicación y cálculo 0,5 %; no hay comprobación geográfica independiente | Riesgo preventivo H-IB-02 |
| Bonificación agraria | 99 % con requisitos acumulativos de titularidad profesional, afectación, rentas, mantenimiento 5 años y vivienda accesoria ≤130 m² | Validaciones de indicadores booleanos y superficie | Cobertura parcial; documentos no verificados |
| Operación exenta de IVA sin renuncia | Tipo 4 % con condiciones de art. 13 | Cálculo 4 % activado por checkbox de declaración de requisitos | Revisión documental necesaria |

## 3. Hallazgo confirmado

### H-IB-01 — La bonificación VPL del 50 % se aplica a devengos anteriores a su entrada en vigor
**Prioridad:** P2 — fiscal/funcional.  
**Estado:** confirmado por inspección estática.

**Norma:** el artículo 14 septies del Decreto Legislativo 1/2014, añadido por la disposición final 67.5 de la Ley 4/2026, establece una bonificación del 50 % de la cuota en transmisiones onerosas de inmuebles calificados como viviendas de precio limitado (VPL). La propia publicación oficial fija su entrada en vigor el **14 de junio de 2026**.

**Evidencia técnica:**
- El cliente envía `balearicVpl` como booleano.
- La Edge calcula primero el impuesto según tarifa o beneficio y, al final de la rama balear, ejecuta `if(balearicVpl){tax*=.5; ...}`.
- No hay condición `date >= "2026-06-14"` ni rechazo equivalente antes de aplicar la bonificación.
- El validador general admite fechas de devengo de todo 2026, por lo que también acepta supuestos anteriores al 14-06-2026.

**Impacto:** una transmisión con devengo entre el 01-01-2026 y el 13-06-2026 puede obtener indebidamente una reducción del 50 % si el usuario marca VPL. La bonificación no existía aún para esos devengos.

**Corrección recomendada, no ejecutada:**
- Aplicar el beneficio solo cuando `date >= "2026-06-14"`.
- Para devengos anteriores, ignorar el flag con un mensaje explícito o devolver `review_required`; no reducir la cuota.
- Añadir pruebas frontera para 13-06-2026 y 14-06-2026.
- Mantener la validación de que la vivienda tenga calificación VPL conforme al art. 2 de la Ley 3/2024; la casilla declarativa no sustituye la acreditación.

## 4. Riesgo preventivo

### H-IB-02 — El supuesto ParcBit calcula el 0,5 % sin validación geográfica del inmueble
**Prioridad:** P2 preventivo, no defecto fiscal definitivamente confirmado.

El HTML pregunta si el inmueble está dentro del ámbito territorial oficial del Parque Balear de Innovación Tecnológica (ParcBit) y advierte que debe comprobarse la ubicación exacta. La Edge, al recibir el booleano, calcula directamente `tax=base*.005`. En el flujo inspeccionado no se observa validación del municipio, parcela, dirección o referencia catastral contra una delimitación oficial.

**Impacto potencial:** una afirmación errónea del usuario puede activar el tipo especial del 0,5 % para un inmueble que no se encuentre dentro del ámbito legal.

**Recomendación:** mantenerlo como supuesto de revisión documental hasta disponer de una comprobación geográfica oficial o de una declaración explícita de revisión manual que impida presentar el resultado como cuota validada. No se afirma que exista un caso real mal calculado.

## 5. Límites y cambios de 2026 comprobados

La función `balearicPropertyLimit` contempla:
- Antes de 01-03-2026: límite base de 270.151,20 €.
- Desde 01-03-2026 hasta 13-06-2026: Mallorca 307.089 €, Menorca 270.151,20 €, Ibiza y Formentera 378.212 €.
- Desde 14-06-2026: Mallorca y Menorca 331.859,70 €; Ibiza y Formentera 378.211,68 €.

Estos últimos importes coinciden con la actualización oficial ATIB de 25-06-2026. La función familiar añade el 15 % cuando corresponde y distingue la familia monoparental de categoría general, que no recibe ese incremento. La fórmula debe conservar los céntimos exactos: en Ibiza y Formentera el máximo es 378.211,68 €, no 378.212 €.

## 6. Pruebas de regresión propuestas

Todas **NOT RUN**.

| ID | Caso | Resultado esperado |
|---|---|---|
| IB-01 | Tarifa general 400.000 € | 8 % medio |
| IB-02 | 400.000,01 € | Aplicar tarifa progresiva y tipo medio |
| IB-03 | 600.000 € | Tipo medio 8,33 % |
| IB-04 | 1.000.000 € | Tipo medio 9 % |
| IB-05 | Compra del 50 % de inmueble de 500.000 € | Tipo medio calculado sobre 500.000 € y aplicado a base del adquirente |
| IB-06 | Devengo 28-02-2026, Mallorca | Límite 270.151,20 € |
| IB-07 | Devengo 01-03-2026, Mallorca | Límite 307.089 € |
| IB-08 | Devengo 13-06-2026, Menorca | Límite 270.151,20 € |
| IB-09 | Devengo 14-06-2026, Mallorca | Límite 331.859,70 € |
| IB-10 | Devengo 14-06-2026, Ibiza | Límite 378.211,68 € |
| IB-11 | Joven con 29 años, primera vivienda y todos los requisitos | Bonificación 100 % en cuota hasta 270.151,20 € |
| IB-12 | Joven con 30 años | No aplicar bonificación por edad; comprobar otros perfiles |
| IB-13 | Discapacidad ≥33 %, residencia, renta, préstamo y demás requisitos | Bonificación 100 % hasta el límite legal |
| IB-14 | Préstamo inferior al 60 % de tasación | No aplicar bonificación 100 % |
| IB-15 | Familia numerosa con título y requisitos | Tipo 2 % primeros 270.151,20 € y 8 % exceso |
| IB-16 | Familia monoparental categoría general | Aplicar límite territorial sin incremento del 15 % |
| IB-17 | Familia monoparental categoría especial | Aplicar límite incrementado si se acredita categoría |
| IB-18 | VPL con devengo 13-06-2026 | **No aplicar bonificación 50 %** |
| IB-19 | VPL con devengo 14-06-2026 | Aplicar bonificación 50 % si calificación oficial válida |
| IB-20 | ParcBit fuera de delimitación | No aplicar 0,5 % |
| IB-21 | ParcBit dentro de delimitación oficial | 0,5 % tras verificación |
| IB-22 | Bonificación agraria con superficie 130 m² | Verificar elegibilidad y aplicar 99 % si concurren todos los requisitos |
| IB-23 | Bonificación agraria con superficie 130,01 m² | No aplicar 99 % |
| IB-24 | Operación exenta IVA sin renuncia, particular sin derecho a deducción | No aplicar 4 % especial |

## 7. Decisión y límites

- No se ha modificado código, base de datos, migraciones, RLS, permisos, secretos ni funciones desplegadas.
- No se han ejecutado pruebas dinámicas ni consultas a producción o staging.
- La tarifa general y los tipos reducidos principales presentan coincidencia estática con el marco normativo revisado.
- H-IB-01 es el defecto confirmado que requiere corrección controlada.
- H-IB-02 queda como riesgo preventivo pendiente de validación geográfica oficial.
- No se certifican documentos acreditativos ni exactitud de todos los datos declarados por el usuario.

---
**Fin del informe.**
