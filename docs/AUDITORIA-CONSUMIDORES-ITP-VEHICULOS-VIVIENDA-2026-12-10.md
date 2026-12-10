# INFORME DE AUDITORÍA — ITP VEHÍCULOS Y VIVIENDA
**ID:** AUD-ITP-CONSUMIDORES-2026-12-10-01  
**Fecha:** 10-12-2026  
**Alcance:** revisión estática de consumidores, contratos UI → Edge Functions y trazabilidad del catálogo.  
**Rama revisada:** `main`  
**Rama documental de destino:** `docs/inventario-versiones-motores-2026-12`  
**Estado:** auditoría estática completada; pruebas dinámicas NOT RUN.

## 1. Resumen ejecutivo

Se ha localizado y seguido el flujo completo de consulta de precios medios BOE para vehículos:

1. `calculadora-premium.js` carga `vehicles-catalog.json` para facilitar marca/modelo.
2. La UI consulta `premium-itp-vehicle-lookup` con marca, modelo y filtros técnicos opcionales.
3. El endpoint devuelve resultados identificados, con datos técnicos, valor inicial y metadatos de paginación (`total`, `limited`).
4. La persona usuaria debe seleccionar expresamente una versión; no se asigna automáticamente la primera.
5. La UI conserva el identificador de la fila y lo envía a `premium-itp-calculate`.
6. El motor vuelve a consultar la fila en servidor y contrasta combustible/tecnología y datos técnicos antes de admitir el valor.

La separación entre catálogo de marcas/modelos, catálogo BOE y cálculo fiscal está correctamente diferenciada en el diseño inspeccionado. No se ha ejecutado ninguna llamada de cálculo a producción ni se ha consultado la base de datos real.

## 2. Archivos y huellas revisadas

| Archivo | SHA del blob en main |
|---|---|
| `calculadora-premium.js` | `001fc194704fbce748a9e4dc0a430669e4a4aaba` |
| `supabase/functions/premium-itp-vehicle-lookup/index.ts` | `ea5e3faa649e23eaf8dfd44cb6e89c112f3987a5` |
| `supabase/functions/premium-itp-calculate/index.ts` | `cf0e8b97f9d6460f78e95ac30051e69d14744549` |
| `vehicles-catalog.json` | `0a46e19c793a3e5169873b08c85bac323087aa6b` |
| `supabase/migrations/20261210000000_create_vehicle_price_tables_2026.sql` | `d7d5a5725567ef59afff100c3b279020d9700483` |
| `itp-vehiculos-gratis.js` | `2718b7df5d8bb20d4c5633df79d30ea78867214f` |
| `calculadora-itp-viviendas-server.js` | `0dcf7e029291c411ed1e466b3f1bb525f313380f` |
| `supabase/functions/premium-itp-housing-calculate/index.ts` | `7f5b6431a76089eaf25b51eb7308651d1cb89755` |
| `tramitacion-itp.html` | `78c64dc5fe02a3779665f9a4fb53e4221d926ad2` |

Las huellas identifican los archivos de la rama examinada; no certifican que coincidan con lo desplegado en Supabase o con los recursos publicados en Pages.

## 3. Hallazgos — ITP vehículos

### V-01 — Flujo de selección y revalidación BOE
**Clasificación:** control positivo / sin incidencia observada.

- La búsqueda requiere marca y modelo.
- La sesión se obtiene mediante Supabase Auth y se envía Bearer token; la petición usa POST, `credentials: omit` y `cache: no-store`.
- El endpoint valida origen, método, tamaño del cuerpo, autenticación, perfil Premium y MFA AAL2 para administradores.
- La búsqueda limita la respuesta a 50 filas y expone `total` y `limited`.
- La interfaz presenta todas las coincidencias devueltas y exige seleccionar una versión de forma expresa.
- El cálculo recibe `vehicleTableId`; el motor comprueba que sea entero positivo, vuelve a leer la fila con service role, verifica referencia/anexo BOE y contrasta datos técnicos.

**Conclusión:** no se ha observado confianza ciega en un importe o fila enviado por el navegador. Mantener esta doble verificación.

### V-02 — Filtros técnicos inválidos se convierten silenciosamente en cero en la búsqueda
**Prioridad:** P3 — usabilidad y precisión de búsqueda.

En `calculadora-premium.js`, la función `num(id)` devuelve `Math.max(0, Number(value) || 0)`. En el botón de búsqueda se usa para cilindrada, kW y CVF. Por tanto, una entrada negativa o no numérica puede convertirse en cero; el endpoint interpreta cero como ausencia de filtro.

**Impacto:** la búsqueda puede devolver más versiones de las esperadas sin explicar que un filtro introducido se ha descartado. La selección manual y la revalidación del motor reducen el riesgo de cálculo con versión incorrecta, pero no eliminan la confusión.

**Recomendación documental:** antes de consultar, validar cada campo técnico no vacío con `checkValidity()` y mostrar error en lugar de normalizar silenciosamente. No se ha modificado el código.

### V-03 — Catálogo de precios BOE: carga de datos no reproducible desde el repositorio
**Prioridad:** P2 — trazabilidad y continuidad operativa; requiere comprobación de entorno.

La migración versionada crea `vehicle_price_tables_2026`, configura RLS y privilegios para service_role e índices, pero no contiene inserciones ni carga inicial de filas. En el árbol inspeccionado no se ha localizado un fichero de semilla/importación versionado para esta tabla. `vehicles-catalog.json` contiene marcas/modelos, no los importes BOE del Anexo I.

**Impacto potencial:** una instalación que aplique únicamente las migraciones versionadas puede tener la tabla vacía y devolver cero coincidencias. No se afirma que la tabla de Supabase actualmente desplegada esté vacía: no se consultaron datos reales ni se inspeccionó el proceso externo de carga.

**Acción recomendada:** documentar y versionar el procedimiento de importación, fuente, fecha, hash del fichero oficial, número de registros, validaciones de duplicados y control de actualización. Antes de cualquier cambio, comprobar la carga real en un entorno autorizado y no productivo.

### V-04 — Manejo de resultados de búsqueda
**Clasificación:** control positivo con pruebas pendientes.

- Cero resultados: la UI muestra mensaje para revisar marca/modelo/filtros.
- Más de 50: la UI advierte que solo se muestran las primeras 50 y pide reducir resultados con datos técnicos.
- Varias coincidencias: no hay selección automática.
- Error HTTP: se muestra el mensaje del servidor.
- La selección se invalida al cambiar marca/modelo/clase o los datos técnicos observados.

**Pruebas pendientes:** exactamente 50, 51 o más coincidencias; cero resultados; fallo de red; token caducado; sesión no Premium; filtros opcionales vacíos; selección seguida de modificación de ficha; identificador inexistente/manipulado; fila cuyo combustible o potencia no coincide.

### V-05 — Renderizado del resultado fiscal mediante HTML
**Prioridad:** P3 — endurecimiento preventivo, no vulnerabilidad confirmada.

El consumidor construye parte del resultado con `innerHTML` e interpola valores recibidos del servidor, entre ellos jurisdicción, mensaje, fundamento y URL. En el flujo inspeccionado los estados y textos parecen proceder del motor y sus reglas, pero no se ha completado una prueba de contaminación de todos los campos de salida.

**Recomendación:** preferir `textContent` y creación explícita de nodos para texto; validar URL contra HTTPS y dominios oficiales permitidos antes de crear enlaces. No se clasifica como XSS explotable confirmado con la evidencia actual.

## 4. Contrato de búsqueda de vehículos

**Entrada UI → lookup**
- `brand`: texto de marca mostrado/introducido.
- `model`: texto de modelo mostrado/introducido.
- `engineCc`, `engineKw`, `cvf`: números opcionales; cero/null equivale a filtro omitido.

**Respuesta lookup consumida**
- `results[]`: `id`, `brand`, `modelType`, periodo comercial, cilindrada, cilindros, tecnología, potencia kW/CV, CVF, `value2026`, referencia de fuente.
- `total`: número de coincidencias de la consulta.
- `limited`: indica que el límite de 50 ha truncado los resultados.
- `status`: `ok`.

**Entrada de selección al cálculo**
- `vehicleTableId`: ID numérico de la fila seleccionada.
- `tableInitial`: valor inicial BOE.
- Datos técnicos y de combustible del vehículo, junto con fecha de compra/matriculación y resto de parámetros del supuesto.

**Control servidor:** el motor no debe confiar en `tableInitial` por sí solo cuando hay `vehicleTableId`; vuelve a verificar la fila y usa su valor oficial. La fecha de primera matriculación es necesaria cuando se usa valor inicial BOE para aplicar depreciación.

## 5. ITP vivienda — revisión separada

La UI Premium de vivienda llama a `premium-itp-housing-calculate` con un objeto extenso que incluye base, valores declarados/precio/mercado/referencia, uso, perfil, región, municipio, provincia, fecha de devengo y bloques específicos por comunidad autónoma. La fecha del formulario `house-premium-date` sí se incluye como propiedad `date` en el payload; la Edge Function también lee `x.date`.

No se debe mezclar este contrato con el ITP de vehículos: son funciones, esquemas, reglas y conjuntos de pruebas distintos.

**Riesgo de mantenimiento:** el payload de vivienda es muy amplio y la mayoría de campos son específicos de jurisdicción. Un cambio de ID HTML o de nombre de propiedad puede dejar un supuesto sin transmitir sin que el resto del formulario falle. Se recomienda una matriz automatizada UI → Edge por comunidad y supuesto.

**Alcance no certificado:** esta revisión confirma presencia y correspondencia nominal de la fecha y de los bloques inspeccionados; no certifica que cada regla fiscal autonómica sea correcta ni que cada campo tenga validación semántica equivalente en cliente y servidor. La auditoría fiscal normativa debe realizarse por separado, con BOE y normativa autonómica vigente.

## 6. Matriz de regresión propuesta

Todos los casos están **NOT RUN**.

| ID | Área | Caso | Resultado esperado |
|---|---|---|---|
| V-T01 | Lookup | Marca/modelo con una versión | Resultado único correcto; no selección automática |
| V-T02 | Lookup | Marca/modelo con múltiples versiones | Lista completa hasta 50 y selección explícita |
| V-T03 | Lookup | Más de 50 coincidencias | `limited=true` y aviso visible |
| V-T04 | Lookup | Cero coincidencias | Mensaje claro; no se conserva selección anterior |
| V-T05 | Lookup | Cilindrada/kW/CVF vacíos | Se omiten filtros y se explica su carácter opcional |
| V-T06 | Lookup | Filtro negativo/no numérico | Validación de UI; no convertir silenciosamente a cero |
| V-T07 | Auth | Sin sesión / token caducado | 401 controlado; no mostrar datos del catálogo |
| V-T08 | Auth | Usuario no Premium | 403 controlado |
| V-T09 | Selección | Modificar datos tras elegir versión | Se invalida la selección BOE previa |
| V-T10 | Cálculo | ID de fila inexistente o manipulado | Revisión requerida; nunca confiar en importe cliente |
| V-T11 | Cálculo | Combustible/potencia no coincidente | Revisión requerida con campos discrepantes |
| V-T12 | Cálculo | Valor inicial BOE sin matriculación | Revisión requerida; no depreciar con fecha inventada |
| V-T13 | Cálculo | Valor final directo + valor inicial BOE | Prioridad documentada y sin doble depreciación |
| V-T14 | Datos | Tabla creada sin seed | Detección operativa de catálogo vacío y aviso |
| H-T01 | Vivienda | Fecha válida, inválida y futura | Validación coherente en cliente y Edge |
| H-T02 | Vivienda | Cambiar comunidad y perfil | Campos específicos y payload alineados |
| H-T03 | Vivienda | Campos opcionales vacíos | Defaults explícitos, sin convertir ausencia en derecho fiscal |
| H-T04 | Vivienda | Perfil especial sin acreditación | No aplicar beneficio que exige prueba |
| H-T05 | Vivienda | Error/unsupported/review_required | UI no presenta cuota calculada como definitiva |

## 7. Decisiones y límites

- No se ha modificado código, migraciones, datos, RLS, permisos, secretos ni funciones desplegadas.
- No se ha ejecutado SQL ni se ha consultado la tabla real de precios.
- No se han ejecutado pruebas dinámicas en producción ni staging.
- No se ha realizado despliegue, merge ni cambio de rama principal.
- Las prioridades son de auditoría técnica; no equivalen a certificación fiscal.
- Antes de corregir V-02 o V-05 se debe revisar el flujo completo, preservar compatibilidad y añadir pruebas de regresión.
- Antes de cerrar V-03 debe existir evidencia de la carga real de catálogo en entorno controlado.

## 8. Próxima secuencia de auditoría

1. Obtener evidencia no productiva del proceso de carga y recuento de filas del catálogo BOE.
2. Revisar el resto de la salida de `premium-itp-calculate` y la representación de estados `calculated`, `exempt` y `review_required`.
3. Construir matriz exhaustiva de campos del formulario de vivienda contra lecturas/validaciones de la Edge Function.
4. Preparar datos de prueba sintéticos y ejecutar la batería solo en staging cuando exista autorización y entorno identificado.
5. Emitir informe de cierre con resultados PASS/FAIL/BLOCKED y evidencias.

---
**Fin del informe.**
