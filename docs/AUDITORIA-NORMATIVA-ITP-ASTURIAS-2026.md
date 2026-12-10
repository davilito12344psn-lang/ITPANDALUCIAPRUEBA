# AUDITORÍA NORMATIVA Y FUNCIONAL — ITP VIVIENDA ASTURIAS 2026
**ID:** AUD-ITP-AST-2026-12-10-01  
**Fecha:** 10-12-2026  
**Código revisado:** rama `main`  
**Tipo:** revisión estática y contraste con fuentes oficiales.  
**Pruebas dinámicas:** NOT RUN.  
**Cambios de aplicación:** ninguno.

## 1. Alcance y fuentes oficiales

Archivos revisados:
- `supabase/functions/premium-itp-housing-calculate/index.ts`
- `calculadora-itp-viviendas-server.js`
- `calculadora-itp-viviendas.html`

Fuentes:
- Decreto Legislativo 2/2014, de 22 de octubre, texto refundido asturiano, especialmente arts. 26, 27 y 32 bis: https://www.boe.es/buscar/act.php?id=BOE-A-2015-945
- Ley del Principado de Asturias 5/2025, de 31 de diciembre, de Presupuestos Generales para 2026, que modifica el art. 32 bis con efectos 1-1-2026: https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2888
- Servicios Tributarios del Principado, beneficios fiscales TPO: https://sede.tributasenasturias.es/sites/epstpa/default/es_ES/tributos/transmisiones-patrimoniales/Beneficios-fiscales/Principado-de-Asturias
- Servicios Tributarios del Principado, guía de TPO y tipos: https://sede.tributasenasturias.es/sites/epstpa/default/es_ES/tributos/transmisiones-patrimoniales/guia-del-impuesto/modalidad-transmisiones-patrimoniales-onerosas
- Ministerio de Hacienda, Tributación Autonómica 2026, capítulo IV: https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-iv-tributacion-autonomica-2026.pdf
- Decreto 83/2025, de 23 de junio, zonificación demográfica y regulación del Indicador Sintético de Estado Demográfico del Principado, citado por el art. 32 bis.

## 2. Contraste de reglas 2026

| Materia | Norma vigente | Código | Resultado |
|---|---|---|---|
| Tipo general inmuebles, art. 26 | 8 % hasta 300.000 €; 9 % entre 300.000,01 y 500.000 €; 10 % por encima. Se elige el tipo atendiendo al valor íntegro del inmueble, aunque se compre una cuota | Usa `propertyValue` total para elegir tipo y aplica ese tipo a `base` | Coincide |
| Vivienda habitual por jóvenes hasta 35 años | 4 % hasta 150.000 €; 6 % por encima, art. 32 bis | Edad `age>0 && age<36`, perfil joven, uso habitual | Coincide con «hasta 35 años» |
| Familia numerosa | 4 % / 6 % en los mismos umbrales, con vivienda habitual | Exige perfil family y título oficial | Coincide en condiciones visibles |
| Familia monoparental | 4 % / 6 %, vivienda habitual | Exige perfil singleParent y título | Coincide en condiciones visibles |
| Mujer víctima de violencia de género | 4 % / 6 %, vivienda habitual | Exige perfil violence y acreditación | Coincide en condiciones visibles |
| Zona rural en concejo en riesgo de despoblamiento o crisis demográfica | 4 % / 6 %, vivienda habitual; clasificación conforme al Decreto 83/2025 | El motor rechaza la aplicación automática mientras el catálogo no esté validado | Bloqueo conservador, no defecto de cálculo |
| Ocupación y permanencia, art. 32 bis | Ocupación efectiva y permanente en seis meses (salvo justa causa); residencia continuada al menos tres años, con excepciones legales | Requiere confirmación `asturiasOccupation` y `asturiasAllBuyers` | Salvaguarda de entrada; debe verificarse contenido literal de controles |
| Anejos, art. 32 bis.3 | Hasta un trastero y dos plazas de garaje adquiridos conjuntamente | La rama Asturias no refleja un límite explícito de anejos en su mensaje o cálculo | Pendiente de comprobación UI/contrato |
| Vivienda de protección pública, art. 27 | 3 % en segundas o ulteriores transmisiones si conserva protección y precio máximo, es habitual, y el adquirente no queda titular de más de una vivienda; ocupación en seis meses y permanencia tres años | La rama Asturias no contempla el perfil `vpo` ni un tipo especial del 3 % | Hallazgo H-AST-01 |
| Grandes tenedores y edificios turísticos, art. 31 bis | Tipo incrementado del 20 % en supuestos legalmente delimitados | La Edge deriva ambos flags a revisión manual antes del cálculo | Control conservador positivo |
| Viviendas para alquiler de empresa, antiguo art. 31 | Régimen derogado desde 1-1-2026 por Ley 5/2025 | No se automatiza ese antiguo tipo del 3 % | Correcto no reintroducirlo |

## 3. Hallazgo confirmado

### H-AST-01 — El perfil VPO no activa el tipo reducido asturiano del 3 %
**Prioridad:** P2 — fiscal/funcional.  
**Estado:** confirmado por inspección estática del flujo UI → Edge.

**Evidencia técnica:**
1. El HTML común ofrece el perfil `value="vpo"` («Vivienda de protección pública (VPO)»).
2. El cliente envía `profile` al endpoint Premium.
3. La Edge acepta `vpo` en la validación global de perfiles.
4. Sin embargo, la rama `case "asturias"` solo calcula la tarifa general 8/9/10 y los beneficios del art. 32 bis para jóvenes, familia numerosa, monoparental, violencia de género y rural.
5. No existe en esa rama una condición `profile==="vpo"` que aplique el 3 % del artículo 27 ni se solicitan/validan las condiciones especiales de ese artículo.

**Impacto:** una segunda o ulterior transmisión de vivienda protegida que reúna todos los requisitos del art. 27 puede recibir en el simulador una cuota estimada con tipo general del 8 %, 9 % o 10 %, en lugar del 3 %. El resultado puede sobreestimar significativamente la cuota. No es una afirmación de que toda vivienda VPO tenga derecho al 3 %: deben cumplirse todos los requisitos legales y documentales.

**Requisitos legales que faltan en el contrato de Asturias:**
- Segunda o ulterior transmisión.
- Calificación de vivienda protegida del Principado vigente en la fecha del devengo.
- Sujeción a precio máximo de venta.
- Que constituya o vaya a constituir vivienda habitual.
- Que, por la adquisición, el comprador no resulte propietario ni titular de derechos reales sobre más de una vivienda.
- Ocupación efectiva y permanente en seis meses, salvo justa causa, y residencia continuada durante al menos tres años, con las excepciones legales.

**Prueba determinista propuesta (NOT RUN):**
- Región Asturias; perfil VPO; uso habitual; segunda transmisión; vivienda protegida vigente y sometida a precio máximo; comprador no titular de derechos sobre más de una vivienda; resto de requisitos cumplidos.
- Resultado actual estático: la rama no reconoce el perfil VPO y mantiene tipo general.
- Resultado legal esperado: 3 % si se verifican todos los requisitos del art. 27.

**Recomendación, no ejecutada:** añadir un subflujo específico VPO para Asturias con campos verificables y estado de acreditación; aplicar el 3 % solo tras validar cada requisito. Si faltan datos, devolver `review_required` en vez de calcular el tipo general como si el perfil VPO no existiera. Conservar los contratos actuales y añadir pruebas de regresión.

## 4. Controles positivos y límites

### H-AST-02 — Clasificación rural pendiente, correctamente bloqueada
**Prioridad:** control positivo.  
El guard previo rechaza el supuesto cuando se selecciona perfil rural y se afirma que el concejo está incluido, explicando que la clasificación oficial derivada del Decreto 83/2025 aún no está integrada y validada. Esto evita aplicar un tipo del 4 %/6 % con una lista no verificada. La rama contiene la fórmula de tipo reducido, pero la salvaguarda impide alcanzarla en el supuesto rural afirmativo. No es un fallo de cálculo confirmado; es funcionalidad pendiente y deliberadamente bloqueada.

### H-AST-03 — Tipos 4 % / 6 % actualizados para 2026
**Prioridad:** control positivo.  
La Ley 5/2025 modifica el art. 32 bis con efectos 1-1-2026, extiende expresamente el supuesto rural a zonas de concejos en riesgo de despoblamiento o en crisis demográfica según Decreto 83/2025 y conserva los tipos 4 % hasta 150.000 € y 6 % por encima. La rama refleja ambos umbrales y la ampliación de colectivos, a reserva de las pruebas.

### H-AST-04 — Supuestos de gran tenedor y edificio turístico derivados a revisión
**Prioridad:** control positivo.  
La Edge no produce una cuota automática cuando se activan `asturiasLargeHolder` o `asturiasTouristBuilding`; deriva a revisión específica por el tipo del 20 % y sus requisitos. Decisión prudente.

## 5. Matriz de pruebas propuestas

Todas **NOT RUN**.

| ID | Caso | Resultado esperado |
|---|---|---|
| AST-01 | Inmueble de 300.000 € | 8 % |
| AST-02 | Inmueble de 300.000,01 € | 9 % sobre toda la base, según valor íntegro |
| AST-03 | Inmueble de 500.000 € | 9 % |
| AST-04 | Inmueble de 500.000,01 € | 10 % sobre toda la base |
| AST-05 | Compra del 50 % de inmueble de 400.000 € | Tipo general seleccionado por valor íntegro de 400.000 € |
| AST-06 | Joven con 35 años cumplidos | Elegible por edad, si cumple los demás requisitos |
| AST-07 | Joven con 36 años | No elegible por edad |
| AST-08 | Valor inmueble 150.000 € y colectivo elegible | 4 % |
| AST-09 | Valor inmueble 150.000,01 € y colectivo elegible | 6 % |
| AST-10 | Familia numerosa con título | 4 %/6 % si habitual y ocupación/permanencia |
| AST-11 | Familia monoparental con título | 4 %/6 % si habitual y ocupación/permanencia |
| AST-12 | Mujer víctima de violencia de género con acreditación | 4 %/6 % si habitual y ocupación/permanencia |
| AST-13 | Perfil rural y concejo en listado oficial vigente | No calcular hasta integrar y validar catálogo |
| AST-14 | Vivienda VPO con precio máximo y resto de requisitos art. 27 | 3 % |
| AST-15 | VPO sin precio máximo de venta | No aplicar automáticamente el 3 % |
| AST-16 | VPO que perdió calificación | No aplicar 3 % |
| AST-17 | VPO adquirida como segunda vivienda adicional | No aplicar 3 % |
| AST-18 | VPO que no se ocupa en seis meses sin justa causa | No mantener beneficio sin regularización |
| AST-19 | Adquisición con un trastero y dos garajes | Verificar extensión del tipo reducido a anejos |
| AST-20 | Gran tenedor / edificio turístico | Derivación manual; nunca tarifa ordinaria silenciosa |

## 6. Archivos y SHA revisados

| Archivo | SHA |
|---|---|
| `supabase/functions/premium-itp-housing-calculate/index.ts` | `7f5b6431a76089eaf25b51eb7308651d1cb89755` |
| `calculadora-itp-viviendas-server.js` | `0dcf7e029291c411ed1e466b3f1bb525f313380f` |
| `calculadora-itp-viviendas.html` | `397964b421e8d6fb20b882a73f85da763471de34` |

## 7. Decisión y límites

- No se ha modificado código, base de datos, migraciones, RLS, permisos, secretos ni funciones desplegadas.
- No se han ejecutado pruebas dinámicas ni consultas a producción o staging.
- El tipo general del art. 26 y los umbrales 4 %/6 % del art. 32 bis coinciden estáticamente con la norma 2026.
- H-AST-01 debe corregirse o convertirse en un bloqueo explícito de revisión para evitar una estimación general engañosa a quien marque VPO.
- La lista rural permanece pendiente de validación oficial.
- No se certifica el conjunto completo de requisitos documentales ni los controles de ocupación/permanencia a partir de una inspección estática.

---
**Fin del informe.**
