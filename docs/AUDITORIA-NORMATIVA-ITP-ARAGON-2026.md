# AUDITORÍA NORMATIVA Y FUNCIONAL — ITP VIVIENDA ARAGÓN 2026
**ID:** AUD-ITP-ARA-2026-12-10-01  
**Fecha:** 10-12-2026  
**Rama de código revisada:** `main`  
**Tipo:** revisión estática y contraste con fuentes oficiales de Aragón y BOE.  
**Pruebas dinámicas:** NOT RUN.  
**Cambios de aplicación:** ninguno.

## 1. Alcance y fuentes

Archivos revisados:
- `supabase/functions/premium-itp-housing-calculate/index.ts`
- `calculadora-itp-viviendas-server.js`

Fuentes oficiales:
- Gobierno de Aragón, «Normativa tributaria en Aragón», actualización 13-11-2026: https://www.aragon.es/administracion-tributaria-de-aragon/impuestos/normativa
- Gobierno de Aragón, «Transmisiones patrimoniales onerosas»: https://www.aragon.es/-/transmisiones-patrimoniales-onerosas
- Gobierno de Aragón, FAQ ITP/AJD, actualización 15-07-2026: https://www.aragon.es/administracion-tributaria-de-aragon/preguntas-frecuentes/transmisiones-patrimoniales-y-actos-juridicos-documentados
- Gobierno de Aragón, compraventa de inmuebles: https://www.aragon.es/administracion-tributaria-de-aragon/gestiones-habituales/compraventa-de-inmuebles
- BOE, Decreto Legislativo 1/2005, texto consolidado cuya última actualización indicada es 07-07-2025: https://www.boe.es/buscar/act.php?id=BOA-d-2005-90006&p=20250707&tn=0
- Gobierno de Aragón, consultas tributarias 2026, actualización 21-10-2026. Incluye consultas 11/2026 (familias numerosas), 12/2026 y 14/2026 (familias numerosas y fiscalidad rural): https://www.aragon.es/-/consultas-tributarias-sobre-el-impuesto-sobre-transmisiones-patrimoniales-y-actos-jur%C3%ADdicos-documentados-en-arag%C3%B3n

**Cautela temporal:** la consolidación del BOE consultada declara expresamente su última actualización a 07-07-2025. El portal tributario autonómico está actualizado a noviembre de 2026 y enumera normas y consultas posteriores. Antes de certificar una operación concreta debe comprobarse la publicación oficial de cada modificación posterior, no asumir que la consolidación BOE incluye por sí sola todas las novedades de 2026.

## 2. Contraste de reglas principales

| Materia | Regla oficial | Código revisado | Resultado |
|---|---|---|---|
| Tipo general inmobiliario | Escala progresiva: 8 %, 8,5 %, 9 %, 9,5 % y 10 % por tramos de valor | Aplica la escala sobre el valor íntegro y obtiene tipo medio para la base adquirida | Coincide con art. 121-1 y criterio oficial |
| Adquisición de cuota indivisa | El tipo medio se determina atendiendo al valor total del inmueble y se aplica proporcionalmente a la base liquidable | Usa `propertyValue` total y `base` de la participación | Coincide en estructura |
| Menores de 35, discapacidad ≥65 %, violencia de género | Bonificación 12,5 % de cuota, vivienda habitual, valor del inmueble ≤100.000 €; bonificaciones compatibles | Aplica bonificaciones de 12,5 % por participación elegible, con tope de valor total | Coincidencia estática; faltan pruebas de combinaciones |
| Adquisición pro indiviso, art. 121-4.4 | Si no todos los propietarios cumplen, la bonificación se aplica proporcionalmente a su participación | Recibe porcentajes separados por edad, discapacidad y violencia de género | Estructura compatible; pendiente validar asignación y suma de participaciones |
| Familia numerosa, art. 121-5 | Bonificación del 50 %; vivienda habitual; requisitos de venta anterior y superficie, salvo primera vivienda habitual; límite de renta de 35.000 € más 6.000 € por hijo adicional | Implementa límite de renta, primera vivienda o venta, fechas y aumento de superficie >10 % | Coincidencia estática en los requisitos examinados |
| Incompatibilidad familia numerosa | La bonificación del art. 121-5 es incompatible con otras bonificaciones autonómicas TPO | El motor evita aplicar las bonificaciones personales si se aplicó la familiar | Coincide en el orden de prioridad visible |
| Fiscalidad diferenciada rural | Puede elevar la bonificación familiar al 60 % y reducir tipo de inicio de actividad al 0,75 %, sujeto a requisitos de asentamiento/residencia | El motor deriva a revisión manual y no calcula automáticamente | Control conservador positivo |
| Inicio de actividad | Tipo 1 % (0,75 % en régimen rural diferenciado), con afectación, valor catastral, localización, empleo y mantenimiento | Deriva a revisión documental | Control conservador positivo |
| Inmueble exento de IVA sin renuncia | Tipo 3 % si concurren requisitos de art. 121-3 | Deriva a revisión documental | Control conservador positivo |

## 3. Hallazgos

### H-ARA-01 — Bonificación familiar en adquisiciones parciales: criterio administrativo pendiente de cierre
**Prioridad:** P2 — fiscal/funcional.  
**Estado:** riesgo identificado; no se declara defecto confirmado.

El motor establece:
- `familyPartialBlocked = base + 0.01 < propertyValue || aragonFamilyShare < 100`
- Si se detecta adquisición parcial o participación familiar inferior al 100 %, no aplica automáticamente la bonificación familiar del 50 %.
- Añade una nota que remite a la consulta tributaria 11/2026.

La cautela evita conceder automáticamente un beneficio cuyo alcance puede depender de quién es el sujeto pasivo, qué participación adquiere y quién reúne la condición de familia numerosa. La consulta 11/2026 aparece en el índice oficial del Gobierno de Aragón, pero el texto íntegro de su PDF no quedó disponible en esta extracción. Por tanto, no es correcto calificar la decisión del motor como error ni certificarla como interpretación definitiva.

**Acción de auditoría pendiente:** leer íntegramente la consulta 11/2026 y documentar su criterio sobre adquisición de cuota indivisa, sujeto pasivo y porcentaje de bonificación. Mantener el bloqueo manual hasta entonces.

### H-ARA-02 — Validación de porcentajes elegibles por categoría sin reconciliación de titulares
**Prioridad:** P2 preventivo.  
**Estado:** riesgo de entrada; no hay cálculo erróneo confirmado.

La Edge valida que cada uno de los porcentajes `aragonFamilyShare`, `aragonUnder35Share`, `aragonDisabilityShare` y `aragonVawgShare` esté individualmente entre 0 y 100. Sin embargo, esos campos representan categorías que pueden coincidir en una misma persona (las bonificaciones personales son compatibles entre sí) o corresponder a titulares distintos.

La validación independiente es razonable para permitir compatibilidad, pero el contrato no identifica expresamente a cada titular ni permite demostrar que los porcentajes introducidos corresponden a participaciones reales y no duplicadas. No se puede sumar ciegamente las cuatro cifras, porque una misma persona puede cumplir más de una categoría; tampoco puede certificarse su coherencia sin un desglose por titular.

**Recomendación:** sustituir progresivamente los porcentajes agregados por una estructura de titulares con porcentaje de adquisición y atributos acreditados por titular. Mantener compatibilidad con el contrato anterior hasta migración probada. No cambiar ahora.

### H-ARA-03 — Supuesto de unión de vivienda contigua enviado a revisión manual
**Prioridad:** control positivo.  
**Estado:** correctamente bloqueado.

El artículo 121-5 contempla una excepción cuando la vivienda adquirida es contigua a la anterior y se une físicamente para formar una sola vivienda de mayor superficie. La Edge rechaza el cálculo automático cuando se marca `aragonAdjacentUnion` y deriva a revisión. Es una salvaguarda adecuada: no basta con declarar contigüidad, hay que acreditar unión física, plazos y superficies.

### H-ARA-04 — Fiscalidad diferenciada rural no automatizada
**Prioridad:** control positivo con tarea de ampliación pendiente.  
**Estado:** correctamente bloqueado preventivamente.

La Edge no concede automáticamente el 60 % familiar rural ni el 0,75 % de inicio de actividad. Advierte sobre asentamientos elegibles, índice sintético de desarrollo territorial, exclusiones y residencia. La decisión es prudente mientras no se integre y valide el catálogo territorial oficial vigente y el criterio de la consulta 14/2026.

## 4. Controles positivos adicionales

1. La escala progresiva del art. 121-1 se determina con el valor íntegro del inmueble, incluso si se adquiere una participación; la cuota se prorratea sobre la base de esa participación.
2. La bonificación del art. 121-4 exige vivienda habitual, discapacidad reconocida de al menos 65 % y límite de valor; la violencia de género exige la acreditación legal prevista.
3. El motor requiere prueba documental para la discapacidad y valida los porcentajes introducidos dentro del rango 0–100.
4. Para familia numerosa, el motor valida fecha real de venta, ventana temporal de dos años antes/cuatro después y aumento de superficie útil superior al 10 % cuando no se declara primera vivienda habitual.
5. La bonificación familiar no se acumula con otras bonificaciones TPO autonómicas.
6. Los supuestos complejos de anejos, unión de viviendas, fiscalidad rural, dación en pago, tipo 3 % y tipo 1 % se derivan a revisión en lugar de producir una cuota automática sin evidencia suficiente.

## 5. Matriz de pruebas propuestas

Todas **NOT RUN**.

| ID | Caso | Resultado esperado |
|---|---|---|
| ARA-01 | Inmueble de 400.000 € | Escala general 8 % |
| ARA-02 | Inmueble de 450.000 € | Escala marginal correcta en segundo tramo |
| ARA-03 | Inmueble de 500.000 € | Escala marginal correcta en tercer tramo |
| ARA-04 | Inmueble de 800.000 € | Aplicación del tramo 10 % al exceso |
| ARA-05 | Adquisición del 50 % de inmueble de 500.000 € | Tipo medio por valor total y base de la cuota adquirida |
| ARA-06 | Menor de 35 años, valor total ≤100.000 €, 100 % elegible | Bonificación 12,5 % |
| ARA-07 | Copropietarios, uno elegible al 50 % | Bonificación personal proporcional a su participación |
| ARA-08 | Mismo titular reúne edad y discapacidad | Compatibilidad sin superar cuota ni duplicar participación |
| ARA-09 | Tres titulares con categorías solapadas | Trazabilidad de participaciones por persona |
| ARA-10 | Valor total >100.000 € y participación adquirida <100.000 € | No aplicar automáticamente sin criterio oficial |
| ARA-11 | Familia numerosa y primera vivienda habitual | Comprobar bonificación 50 % y requisitos de renta |
| ARA-12 | Familia numerosa, venta anterior dentro de ventana legal | Comprobar fecha y aumento >10 % de superficie |
| ARA-13 | Venta anterior fuera de ventana | No aplicar bonificación |
| ARA-14 | Familia numerosa y adquisición pro indiviso | Seguir criterio íntegro de consulta 11/2026 |
| ARA-15 | Unión física de vivienda contigua | Derivación manual |
| ARA-16 | Asentamiento rural elegible | No automatizar hasta validar catálogo y consulta 14/2026 |
| ARA-17 | Inicio de actividad, art. 121-11 | Derivación manual y verificación de todos los requisitos |
| ARA-18 | Transmisión exenta IVA sin renuncia, art. 121-3 | Derivación manual |

## 6. Archivos y SHA revisados

| Archivo | SHA |
|---|---|
| `supabase/functions/premium-itp-housing-calculate/index.ts` | `7f5b6431a76089eaf25b51eb7308651d1cb89755` |
| `calculadora-itp-viviendas-server.js` | `0dcf7e029291c411ed1e466b3f1bb525f313380f` |

## 7. Decisión y límites

- No se ha modificado código, base de datos, migraciones, RLS, permisos, secretos ni funciones desplegadas.
- No se han ejecutado pruebas dinámicas ni consultas a producción.
- La escala general y los beneficios personales/familiares principales muestran correspondencia estática con el texto consultado.
- No se certifica el tratamiento de adquisición pro indiviso en la bonificación de familia numerosa hasta revisar el texto íntegro de la consulta 11/2026.
- No se certifica la fiscalidad diferenciada rural sin verificar el catálogo territorial y la consulta 14/2026.
- Próxima fase: revisar Asturias con el mismo método y mantener un registro de hallazgos por comunidad.

---
**Fin del informe.**
