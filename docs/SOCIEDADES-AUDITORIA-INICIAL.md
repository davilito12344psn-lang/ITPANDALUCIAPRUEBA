# Auditoría inicial — Impuesto sobre Sociedades

- Fecha de revisión: 10/12/2026
- Repositorio: `davilito12344psn-lang/ITPANDALUCIAPRUEBA`
- Rama de referencia revisada: `main`
- Commit raíz observado: `58f08ccc1f8e00e6469b343c9b61be73a159ac21`
- Rama documental de auditoría: `audit/sociedades-prorrateo-periodos-20261210`
- Estado: revisión estática inicial; no equivale a certificación ni a prueba de producción.

## 1. Inventario localizado

| Área | Archivo / función | Papel |
|---|---|---|
| Modelo 200 | `sociedades.html` | Página informativa y calculadora gratuita |
| Modelo 200 | `sociedades-gratis.js` | Operación gratuita simplificada |
| Modelo 200 | `calculadora-sociedades.html` | Formulario Premium |
| Modelo 200 | `calculadora-sociedades-premium.js` | Cliente del motor Premium |
| Modelo 200 | `supabase/functions/premium-sociedades-calculate/index.ts` | Cálculo en servidor |
| Modelo 202 | `calculadora-202.html` | Interfaz 40.2/40.3 |
| Modelo 202 | `calculadora-202.js` | Cliente y cálculo gratuito 40.2 |
| Modelo 202 | `supabase/functions/premium-modelo202-calculate/index.ts` | Cálculo 40.3 en servidor |
| Configuración | `supabase/config.toml` | `verify_jwt = true` para ambos endpoints |

## 2. Hallazgos iniciales

### SOC-001 — Tipo de gravamen microempresa en períodos inferiores al año
- Severidad: ALTA.
- Estado: CONFIRMADA por lectura de código y contraste normativo.
- Componente: Modelo 200, `premium-sociedades-calculate/index.ts`.
- Evidencia: el motor calcula la escala microempresa como `min(base, 50.000) × 19 % + exceso × 21 %`, sin prorratear el tramo de 50.000 € cuando el período dura menos de 12 meses.
- Regla: para períodos iniciados en 2026, la disposición transitoria cuadragésima cuarta.2.a LIS establece 19 % hasta 50.000 €, con prorrateo de ese límite por días del período/365 cuando el período sea inferior al año. El formulario acepta duración en meses, no fechas/días.
- Impacto: cuota íntegra potencialmente incorrecta en ejercicios cortos.
- Corrección propuesta: recoger fecha de inicio/fin o días exactos del período; calcular el umbral prorrateado legalmente; añadir pruebas de 1 día, 6 meses, 365 días y base en torno al umbral.
- Fuente: BOE consolidado, DT 44.2.a: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20261121&tn=1

### SOC-002 — Reserva de capitalización no validada jurídicamente
- Severidad: MEDIA.
- Estado: LIMITACIÓN CONFIRMADA; riesgo de uso incorrecto si el usuario interpreta el campo como validado.
- Evidencia inicial: el servidor solo comprobaba que la reserva no superase la base previa positiva. No verificaba el incremento de fondos propios, exclusiones, mantenimiento, indisponibilidad, límites porcentuales, plantilla ni el resto de requisitos del artículo 25 LIS.
- Contexto: la interfaz indica que la reserva debe estar previamente revisada y el motor la trata como dato introducido, no como cálculo propio.
- Impacto: el resultado puede ser erróneo si se introduce una reserva que no cumple los requisitos o excede el límite legal.
- Acción: mantener claramente la limitación visible; incorporar validaciones del art. 25 y un asistente específico. En la rama de auditoría ya se propone un control de techo cuantitativo del 25 % de la base previa si INCN < 1 millón y del 20 % en los demás casos. Este control no acredita por sí solo el incremento de fondos propios ni el resto de requisitos materiales.
- Fuente: art. 25 LIS, BOE consolidado.

### SOC-003 — Compensación de BIN: excepciones no parametrizadas
- Severidad: MEDIA.
- Estado: LIMITACIÓN CONFIRMADA.
- Evidencia: el motor aplica límites generales 70 %, 50 % o 25 % según INCN y mínimo de 1.000.000 € prorrateado mediante meses enteros. El art. 26.2 LIS exige prorratear el mínimo cuando el período es inferior al año. No identifica expresamente supuestos de excepción del art. 26.3 y 26.4 LIS, ni reglas de grupos fiscales; rechaza importes superiores al límite estimado.
- Impacto: puede bloquear una compensación legalmente admisible (por ejemplo, en los tres primeros períodos con base positiva de determinadas entidades de nueva creación) o no resolver situaciones especiales.
- Acción: incorporar clasificación de supuestos y derivación a revisión; usar fechas y duración efectiva para el prorrateo del mínimo; probar límites y excepciones.
- Estado de corrección: el parche en rama sustituye el campo de meses por fechas de inicio/fin y aplica un factor de días/365 limitado a un año para el mínimo de BIN. Pendiente de pruebas y revisión normativa final.
- Nota: el límite general del 70 % se calcula sobre la base positiva previa a reserva de capitalización y BIN; la comprobación independiente debe confirmar el orden exacto y el mínimo de 1 millón.
- Fuente: art. 26 LIS, BOE consolidado.

### SOC-004 — INCN de grupo y reglas de vinculación no comprobadas
- Severidad: MEDIA.
- Estado: LIMITACIÓN CONFIRMADA.
- Evidencia: el motor recibe una cifra de negocios introducida manualmente y usa umbrales de 1, 10, 20 y 60 millones; no calcula INCN de grupo ni solicita estructura de grupo/entidades vinculadas. Los textos de interfaz sí advierten que deben revisarse reglas de grupo y vinculación.
- Impacto: clasificación errónea del tipo, régimen o límite si se introduce solo la cifra individual cuando la ley exige agregación.
- Acción: advertencia reforzada y, en una fase futura, un bloque de datos de grupo; si no se dispone de información suficiente, bloquear la conclusión automática.

### SOC-005 — Modelo 202: tipo de gravamen 40.3 introducido manualmente
- Severidad: MEDIA.
- Estado: LIMITACIÓN CONFIRMADA.
- Evidencia: la pantalla pide un tipo de gravamen único; el backend calcula 5/7 del tipo redondeado por defecto, o 19/20 redondeado por exceso para INCN ≥ 10 millones. No determina por sí solo el tipo aplicable ni la tasa efectiva de una escala progresiva.
- Contexto: la pantalla advierte que en microempresas el tipo efectivo debe calcularse aplicando los tramos vigentes.
- Impacto: riesgo de error de entrada en contribuyentes con escala progresiva o tipo especial.
- Acción: añadir calculadora de tipo efectivo por tramo/periodo, o exigir confirmación informada del tipo efectivo calculado fuera; pruebas de 6m, 10m y tipos con redondeo.
- Fuente: art. 40.3 y DA 14 LIS.

### SOC-006 — Modalidad 40.2 requiere que la base se introduzca ya minorada
- Severidad: BAJA.
- Estado: DISEÑO CONFIRMADO.
- Evidencia: el motor gratuito aplica 18 % directamente a `m202-base402`. La interfaz explica que esa base es la cuota del último período vencido minorada en deducciones, bonificaciones, retenciones e ingresos a cuenta.
- Impacto: error de usuario si interpreta el campo como cuota íntegra bruta.
- Acción: cambiar etiqueta a “Base neta de cálculo (cuota tras minoraciones legales)” y mostrar un desglose opcional. No es defecto matemático si se introduce el importe definido por la ayuda.

### SOC-007 — NIF de la entidad no se transmite al motor Modelo 200
- Severidad: BAJA.
- Estado: CONFIRMADA; impacto funcional limitado.
- Evidencia: el cliente lee y muestra el NIF localmente, pero no lo incluye en el objeto `payload`; el servidor acepta `entityNif`, pero el resultado no lo utiliza para calcular.
- Impacto: el NIF no queda asociado al resultado del servidor ni disponible para una futura trazabilidad del expediente. No afecta al cálculo fiscal actual.
- Acción: decidir si el NIF debe formar parte del resultado o si debe permanecer exclusivamente local por minimización de datos. No enviar datos personales sin necesidad.

### SOC-008 — Alcance del Modelo 200 está correctamente acotado, pero no es liquidación completa
- Severidad: BAJA.
- Estado: LIMITACIÓN DECLARADA.
- Evidencia: las páginas identifican exclusiones de regímenes especiales, grupos, tributación mínima, gastos financieros, operaciones vinculadas y límites complejos; remiten al Sociedades WEB de AEAT para el modelo íntegro.
- Acción: conservar estos avisos; revisar que sean visibles antes de ejecutar el cálculo y que no se anuncie como presentación oficial.

## 3. Controles positivos observados

- Los dos endpoints tienen `verify_jwt = true` en la configuración versionada.
- Ambos motores verifican el token mediante `auth.getUser`.
- Consultan el perfil en servidor y exigen nivel Premium; a administradores les exigen MFA AAL2.
- Los endpoints limitan el tamaño del cuerpo, validan valores numéricos, controlan método/origen y responden con `Cache-Control: no-store`.
- El Modelo 200 rechaza expresamente regímenes no cubiertos y exige confirmar que no se aplica tributación mínima.
- El Modelo 202 bloquea supuestos forales, períodos no coincidentes con año natural y regímenes especiales declarados.

Estos controles son hallazgos de lectura estática; no certifican el comportamiento desplegado ni sustituyen pruebas dinámicas.

## 4. Pruebas pendientes

1. Obtener SHA/versión desplegada de ambos Edge Functions y cotejarla con `main` (completado: Modelo 200 v12 y Modelo 202 v8 coinciden con `main`; la rama contiene una propuesta posterior aún no desplegada).
2. Ejecutar pruebas de cálculo en entorno seguro para 2025, 2026 y 2027, con tipos y transitorios correspondientes.
3. Verificar períodos cortos usando fechas exactas y prorrateos: 1 día, 90 días, 181 días, período completo y fechas inválidas.
4. Verificar BIN: INCN por debajo de 20m, entre 20m y 60m, y ≥60m; mínimo de 1m; entidades nuevas; extinción; adquisición de entidad con BIN; quitas/esperas; grupo fiscal.
5. Verificar reserva de capitalización, tributación mínima, deducciones y pagos a cuenta en supuestos controlados.
6. Verificar Modelo 202 40.2 y 40.3, elección válida de modalidad, umbrales 6m/10m, tipos progresivos, redondeo y mínimo de grandes empresas.
7. Ejecutar pruebas de autorización: usuario anónimo, usuario autenticado gratuito, Premium y administrador sin/con MFA.
8. Comprobar que errores del servidor se representan correctamente y que no se muestran datos sensibles.
9. Confirmar que los enlaces AEAT apuntan a instrucciones del ejercicio correcto.

## 5. Dictamen provisional

- Modelo 200: **APTO CON LIMITACIONES para simulación orientativa**, no apto para afirmar liquidación completa ni para períodos cortos de microempresa hasta corregir SOC-001.
- Modelo 202: **APTO CON LIMITACIONES para simulación orientativa**, sujeto a pruebas dinámicas y a la validación del tipo efectivo que introduzca el usuario.
- Seguridad: **CONTROLES POSITIVOS EN REVISIÓN ESTÁTICA; NO VERIFICADO EN PRODUCCIÓN**.
- Área completa: **NO CERTIFICADA** hasta cerrar las pruebas pendientes.

## 6. Cambios realizados

En la rama separada se han añadido los documentos de protocolo y auditoría y se ha preparado una propuesta de corrección para los prorrateos por días del Modelo 200, modificando únicamente los archivos versionados del cliente y Edge Function en dicha rama. No se ha modificado `main`, ni el código desplegado en Supabase, ni base de datos, permisos, RLS, Auth, secretos o despliegues.


## 7. Verificación de despliegue (solo lectura)

Proyecto Supabase `ITP ANDALUCIA` (`mlfdqdroqtzptfjbgbjt`): estado `ACTIVE_HEALTHY`, PostgreSQL 17.12.0.002.

| Edge Function | Estado | Versión desplegada | verify_jwt | Código desplegado = `main` |
|---|---:|---:|---:|---|
| `premium-sociedades-calculate` | ACTIVE | 12 | true | Sí |
| `premium-modelo202-calculate` | ACTIVE | 8 | true | Sí |

SHA-256 reportado por Supabase:
- Modelo 200: `afca313b0c7852043802290135957b44ef9ee90c956c611c552df555617b340d`.
- Modelo 202: `ae40d0ccf60906241d771a5b3039b06e71244966fb07540434b726feba60ac14`.

La comparación se realizó recuperando el contenido de cada función desplegada y el archivo correspondiente de la rama `main`; el contenido de `index.ts` coincide exactamente en ambos casos. Esto confirma paridad de código en el momento de la consulta, no que la lógica sea fiscalmente correcta ni que haya superado pruebas funcionales.

La configuración versionada `supabase/config.toml` también declara `verify_jwt = true` para ambos endpoints. La función vuelve a verificar el usuario con `auth.getUser`, consulta el perfil en servidor, exige Premium y exige MFA AAL2 a administradores. No se realizaron llamadas de cálculo con credenciales de usuarios ni se modificó el proyecto.

## 8. Próxima fase de trabajo

Prioridad 1: corregir SOC-001 en una propuesta aislada y con pruebas reproducibles, sin desplegar.  
Prioridad 2: precisar la duración del período y revisar prorrateos por días en microempresa y BIN.  
Prioridad 3: ampliar los casos de excepción y derivación para BIN, reserva de capitalización y tributación mínima.  
Prioridad 4: revisar los casos de prueba de Modelo 202 y la determinación del tipo efectivo.  
Prioridad 5: ejecutar pruebas de integración y regresión en entorno no productivo cuando esté disponible.


## 9. Hallazgo adicional

### SOC-009 — Prorrateo del mínimo de compensación de BIN por meses enteros
- Severidad: MEDIA.
- Estado: CONFIRMADA.
- Componente: Modelo 200, `premium-sociedades-calculate/index.ts`.
- Evidencia: `binMinimum=1.000.000 × (periodMonths/12)`, con `periodMonths` limitado a meses enteros.
- Norma: artículo 26.2 LIS: si el período impositivo dura menos de un año, el importe compensable mínimo se obtiene multiplicando 1.000.000 € por la proporción entre la duración del período y el año.
- Impacto: en períodos de duración no coincidente con meses completos, el mínimo puede desviarse de la duración efectiva.
- Corrección propuesta: introducir fecha inicial y final, validar período no superior a 12 meses y calcular el factor con duración exacta. La implementación de auditoría usa días/365 con límite de un año, pendiente de pruebas y revisión de casos de calendario.
- Fuente: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-010 — Enlace a instrucciones del Modelo 202 (falsa alarma descartada)
- Severidad: BAJA.
- Estado: DESCARTADA tras contraste con AEAT.
- Evidencia: aunque la ruta contiene `Instrucciones-para-2025.html`, la propia AEAT titula la documentación «Modelo 202. Instrucciones 2025 y siguientes» y declara que se aplica a períodos 2025 y posteriores. Por tanto, cubre los ejercicios 2026 y 2027 que ofrece el selector.
- Impacto: no se acredita desactualización del enlace.
- Acción: conservar el enlace actual; no se modifica.
- Fuente oficial: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones.html
## 10. Casos de prueba de regresión propuestos para el parche por días

| Caso | Fechas (inclusive) | Días | Tramo 19 % (2026) | Mínimo BIN |
|---|---|---:|---:|---:|
| Un día | 01/01/2026–01/01/2026 | 1 | 136,99 € | 2.739,73 € |
| Trimestre | 01/01/2026–31/03/2026 | 90 | 12.328,77 € | 246.575,34 € |
| Semestre | 01/01/2026–30/06/2026 | 181 | 24.794,52 € | 495.890,41 € |
| Año completo | 01/01/2026–31/12/2026 | 365 | 50.000,00 € | 1.000.000,00 € |

Estos importes son valores de prueba de las fórmulas, no liquidaciones fiscales. Deben comprobarse además fechas imposibles, fecha final anterior a inicial y período superior a 12 meses.


## 11. Verificación de la propuesta de prorrateo

Se han comprobado independientemente las fórmulas propuestas con cuatro escenarios (1, 90, 181 y 365 días). Los importes calculados coinciden con la operación de prorrateo documentada en el apartado 10. También se han probado las reglas de rechazo para fecha inexistente, fecha final anterior al inicio y período superior a 12 meses. La aritmética de aniversario se comprobó de forma aislada con el caso 29/02/2024–28/02/2025 y el límite 01/03/2025. El endpoint Premium final, sin embargo, rechaza ejercicios iniciados antes o después de 2026; por tanto, ese caso bisiesto es una prueba aislada del helper de calendario, no un caso aceptado por el endpoint.

**Límite de esta verificación:** son pruebas de fórmula/casos de aceptación; todavía no equivalen a compilación TypeScript, pruebas de integración de Supabase ni validación del formulario en navegador. No se ha desplegado el parche. La paridad confirmada anteriormente se refiere a la versión desplegada original, no a esta propuesta de auditoría.


## 12. Hallazgo adicional — Modelo 202

### SOC-011 — Umbral de obligatoriedad del artículo 40.3 tratado como inclusivo
- Severidad: MEDIA.
- Estado: CONFIRMADA.
- Componentes: `calculadora-202.js` y `premium-modelo202-calculate/index.ts`.
- Evidencia: el cliente y el servidor usan `INCN >= 6.000.000 €` para imponer la modalidad 40.3. El servidor solo exige acreditar la opción voluntaria cuando la cifra es inferior a 6 millones.
- Norma: artículo 40.3 LIS: la modalidad es obligatoria cuando el INCN haya **superado** 6 millones de euros en los 12 meses anteriores al inicio del período. La igualdad exacta no equivale a superar el umbral.
- Impacto: con INCN exactamente igual a 6.000.000 €, el simulador bloquea indebidamente el 40.2 y no exige acreditar la opción voluntaria para el 40.3.
- Corrección propuesta en rama: usar `> 6.000.000` para obligatoriedad y exigir opción acreditada para modalidad 40.3 cuando INCN sea igual o inferior a 6 millones.
- Casos de frontera: 5.999.999,99 €; 6.000.000,00 €; 6.000.000,01 €.
- Fuente: artículo 40.3 LIS, https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328



## 13. Hallazgo adicional — Reserva de capitalización

### SOC-012 — Falta de control del límite cuantitativo de la reserva de capitalización
- Severidad: MEDIA.
- Estado: CONFIRMADA en `main`; control cuantitativo propuesto en rama.
- Componente: `premium-sociedades-calculate/index.ts`.
- Evidencia: la versión de `main` solo rechaza una reserva superior a la base previa positiva; no aplica el límite porcentual del artículo 25.1 LIS.
- Norma: artículo 25.1 LIS: la reducción no puede superar el 20 % de la base imponible positiva previa a la reducción, integración del art. 11.12 y BIN; el límite es del 25 % cuando el INCN es inferior a 1 millón de euros durante los 12 meses anteriores al inicio del período.
- Impacto: una reserva introducida manualmente podría superar el techo legal y reducir indebidamente la base imponible simulada.
- Corrección propuesta en rama: rechazar importes superiores al 25 % si INCN < 1.000.000 €, y al 20 % en los demás casos. Se conserva la advertencia de que el usuario debe verificar el incremento de fondos propios, dotación y mantenimiento de la reserva, incrementos de plantilla y demás requisitos.
- Pruebas de frontera propuestas: base previa 100.000 € e INCN 500.000 € (límite 25.000 €); base previa 100.000 € e INCN 1.000.000 € (límite 20.000 €); importe un céntimo superior a cada límite debe rechazarse.
- Fuente: artículo 25 LIS, https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328


## 14. Hallazgo adicional — Calculadora gratuita Modelo 200

### SOC-013 — Escala de microempresa sin duración del período en la calculadora gratuita
- Severidad: MEDIA.
- Estado: CONFIRMADA en `main`; propuesta corregida en rama.
- Componentes: `sociedades.html` y `sociedades-gratis.js`.
- Evidencia: la versión de `main` calcula la escala microempresa con tramo fijo de 50.000 € y no recoge fechas del período impositivo.
- Norma: disposición transitoria cuadragésima cuarta.2.a LIS para períodos iniciados en 2026; el tramo del 19 % se prorratea por días/365 si el período dura menos de un año.
- Impacto: una entidad microempresa con período corto podría obtener una cuota íntegra orientativa incorrecta.
- Corrección propuesta en rama: añadir fecha inicial y final, limitar el inicio al ejercicio 2026 y prorratear el tramo de 50.000 € por días/365. La calculadora sigue excluyendo BIN, reservas, deducciones y regímenes especiales, como declara su aviso.
- Pruebas: mismo conjunto de duraciones de 1, 90, 181 y 365 días utilizado en SOC-001.


## 15. Integridad de caché del navegador

Al cambiar los scripts cliente, se han actualizado también sus parámetros de versión en las páginas HTML para evitar que el navegador siga ejecutando JavaScript anterior desde caché:
- `sociedades-gratis.js?v=20261210-2`
- `calculadora-sociedades-premium.js?v=server-20261210-1`
- `calculadora-202.js?v=20261210-1`

La invalidación de caché forma parte del cambio funcional: no basta con actualizar el archivo JavaScript si la página continúa solicitando la URL versionada anterior.


## 16. Hallazgo adicional — Año fiscal no restringido en el backend Premium

### SOC-014 — El backend Premium aceptaba fechas de ejercicios distintos de 2026
- Severidad: MEDIA.
- Estado: CONFIRMADA en la versión de `main`; control añadido en rama.
- Componente: `premium-sociedades-calculate/index.ts`.
- Evidencia: el simulador tiene tipos de gravamen fijos para períodos iniciados en 2026, pero el backend solo validaba que las fechas fueran válidas y que el período no superase 12 meses.
- Impacto: una petición directa al endpoint podía enviar un período iniciado en 2025 o 2027 y recibir un cálculo con tipos de 2026.
- Corrección propuesta en rama: rechazar cualquier fecha inicial cuyo año no sea 2026. La fecha final puede estar en 2027 si el período iniciado en 2026 no supera 12 meses.
- Pruebas: inicio 2025/2027 rechazado; inicio 2026 aceptado si el rango es válido.


## 17. Verificación final de lógica local (sin despliegue)

Se ejecutó una comprobación local con Node.js sobre las reglas de calendario y las fórmulas propuestas:
- Períodos 2026 de 1, 90, 181 y 365 días: duración, tramo microempresa y mínimo de BIN.
- Rechazo de inicios en 2025 y 2027, fecha inexistente, rango invertido y período que supera 12 meses.
- Aritmética de aniversario bisiesto probada por separado.
- Límites de reserva de 25.000 € y 20.000 € en los dos supuestos de INCN.
- Frontera del artículo 40.3 en 5.999.999,99 €, 6.000.000,00 € y 6.000.000,01 €.

Resultado: todos los casos locales anteriores pasaron. Esta ejecución no sustituye `deno check`, pruebas integradas de la Edge Function ni pruebas de interfaz en navegador.



## 18. Segunda fase de auditoría normativa — BIN, reserva y tributación mínima

### SOC-015 — Compensación de BIN: excepciones materiales no representadas en el motor
- Severidad: ALTA.
- Estado: CONFIRMADA como limitación funcional en la propuesta de rama.
- Componente: `supabase/functions/premium-sociedades-calculate/index.ts`.
- Evidencia: el motor aplica un porcentaje general del 70 %, 50 % o 25 % y un mínimo de 1.000.000 € prorrateado. Si el usuario introduce BIN por encima del límite estimado, la petición se rechaza; no hay campos que permitan determinar si concurre una excepción legal.
- Norma: art. 26.1 LIS: la limitación porcentual no se aplica a rentas derivadas de quitas y esperas en los términos legales; el límite no se aplica en el período de extinción salvo reestructuración acogida al régimen especial. Art. 26.3: el límite porcentual no se aplica a entidades de nueva creación del art. 29.1 durante los tres primeros períodos impositivos con base imponible positiva previa a la compensación. Art. 26.4 contiene restricciones antiadquisición de sociedades con BIN.
- Impacto: rechazo indebido de compensaciones válidas en los supuestos exceptuados; o aceptación de BIN cuya compensación está prohibida por la regla antiadquisición si se introducen importes sin revisión.
- Acción segura: no ampliar automáticamente el límite general. Incorporar un cuestionario jurídico y una ruta de cálculo separada, con evidencia documental y derivación profesional para extinción, quitas/esperas, entidad de nueva creación, adquisición de control, actividad económica, entidad patrimonial y baja censal. Para grupos fiscales, mantener bloqueo hasta implementar las reglas de consolidación.
- Pruebas necesarias: excepción por entidad nueva en cada uno de los tres primeros períodos con base positiva; período de extinción ordinaria y extinción por reestructuración; quitas/esperas de acreedor no vinculado y su exclusión del mínimo de 1 millón; escenarios positivos y negativos de cada requisito del art. 26.4; BIN individuales y de grupo.
- Fuente: art. 26 LIS y criterio informativo AEAT: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328 ; https://sede.agenciatributaria.gob.es/Sede/impuesto-sobre-sociedades/que-base-imponible-se-determina-sociedades/compensacion-bases-imponibles-negativas.html

### SOC-016 — Reserva de capitalización: validación del importe incompleta
- Severidad: ALTA.
- Estado: CONFIRMADA como limitación del motor de rama.
- Componente: `supabase/functions/premium-sociedades-calculate/index.ts`.
- Evidencia: la rama limita el importe introducido al 20 % o 25 % de la base previa, pero no calcula el incremento de fondos propios elegible ni el porcentaje de reducción que corresponde al incremento de plantilla. Tampoco gestiona reducciones pendientes de aplicar de los dos ejercicios siguientes.
- Norma: art. 25.1 LIS: la reducción ordinaria es el 20 % del incremento de fondos propios; puede ascender al 23 %, 26,5 % o 30 % si se alcanzan los incrementos de plantilla legalmente previstos y se mantiene el incremento durante tres años. La reducción tiene un techo del 20 % de la base positiva previa a la reducción, integración del art. 11.12 y BIN, o del 25 % si el INCN de los 12 meses previos es inferior a 1 millón. El apartado 2 excluye determinadas partidas del cálculo de fondos propios. El apartado 1 permite trasladar cantidades no aplicadas por insuficiencia de base a los dos períodos siguientes.
- Impacto: el control del techo de base no demuestra que la reducción introducida se haya generado legalmente; puede infravalorar o sobrevalorar el derecho y no contempla saldos pendientes.
- Acción segura: mantener el campo como dato sujeto a revisión y bloquear cualquier etiqueta de “reserva validada”. Diseñar un módulo que recoja fondos propios inicial/final ajustados, aportaciones y exclusiones, plantilla media comparativa, mantenimiento, dotación contable y saldos pendientes por ejercicio. Hasta entonces, no presentar el porcentaje del 20/25 % como validación completa.
- Pruebas: incremento elegible cero; incremento positivo; exclusiones del art. 25.2; plantilla 2–5 %, 5–10 % y superior al 10 %; incumplimiento del mantenimiento; reserva indisponible; saldo pendiente dentro y fuera de plazo; INCN justo inferior e igual a 1 millón.
- Fuente: art. 25 LIS, https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-017 — Tributación mínima del artículo 30 bis no calculada
- Severidad: ALTA.
- Estado: CONFIRMADA como limitación declarada y bloqueo de entrada.
- Componente: Modelo 200 Premium.
- Evidencia: el endpoint exige que el cliente envíe `minimumTax: "no"`; si no, rechaza el cálculo. No determina si el contribuyente está sujeto ni calcula la cuota líquida mínima.
- Norma: art. 30 bis LIS: se aplica, con carácter general, a INCN de al menos 20 millones en los 12 meses anteriores o a entidades en consolidación fiscal, con independencia de INCN. El porcentaje general es 15 %, con reglas específicas para entidades de nueva creación (10 %), entidades del art. 29.6 (18 %), INCN inferior a 1 millón y entidades de reducida dimensión; existen exclusiones y un orden legal de aplicación de bonificaciones y deducciones.
- Impacto: si el usuario confirma por error que no aplica, la simulación puede ofrecer una cuota inferior a la mínima legal.
- Acción segura: sustituir la confirmación simple por una comprobación estructurada de INCN, pertenencia a grupo fiscal, tipo de gravamen, régimen, bonificaciones, deducciones por doble imposición y demás ajustes de los apartados 1 y 2. Hasta completar el módulo, bloquear cuando los datos disponibles indiquen potencial aplicación y mantener la advertencia visible.
- Pruebas: INCN 19.999.999,99 € y 20.000.000 €; grupo fiscal por debajo del umbral; tipos 15 %, 18 % y escala de microempresa/ERD; entidades excluidas; orden de bonificaciones y deducciones por doble imposición; deducciones pendientes.
- Fuente: art. 30 bis LIS, https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-018 — Modelo 202: mínimo de pago fraccionado con exclusiones y tipo especial incompletos
- Severidad: ALTA.
- Estado: CONFIRMADA como limitación del endpoint 40.3.
- Componentes: `supabase/functions/premium-modelo202-calculate/index.ts` (40.3 Premium) y `calculadora-202.js` (40.2 gratuito).
- Evidencia: el endpoint calcula el mínimo como el 23 % del campo `accounting` menos pagos previos. No recoge las exclusiones y ajustes expresamente previstas para el resultado positivo contable ni el supuesto del 25 % para contribuyentes sujetos al tipo especial del primer párrafo del art. 29.6 LIS. Tampoco clasifica los supuestos excluidos del mínimo de la DA 14.ª.
- Norma: DA 14.ª.1.a LIS: mínimo del 23 % del resultado positivo de pérdidas y ganancias, minorado exclusivamente por pagos fraccionados previos, con exclusiones expresas (quitas/esperas en la parte no integrada en base imponible y aumentos de fondos propios por compensación de créditos no integrados, entre otras reglas para entidades parcialmente exentas y rentas bonificadas); el porcentaje es 25 % para contribuyentes del tipo indicado en el art. 29.6. La propia disposición excluye ciertos regímenes y entidades.
- Impacto: mínimo calculado por exceso o por defecto; además, el resultado no puede considerarse fiable si el usuario introduce el resultado contable sin depurar.
- Acción segura: convertir el campo único en desglose trazable del resultado contable positivo y sus exclusiones; identificar tipo art. 29.6 y supuestos excluidos; bloquear el mínimo automático si falta la información. No alterar el 23 % general ni el 25 % especial sin clasificar primero el régimen.
- Pruebas: resultado negativo/cero/positivo; quitas y esperas; capitalización de créditos no integrada; rentas exentas/parcialmente exentas y bonificadas; tipo art. 29.6; entidades excluidas; minoración exclusiva de pagos previos del mismo período.
- Fuente: DA 14.ª LIS y AEAT: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328 ; https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/folleto-actividades-economicas/4-impuesto-sobre-sociedades/4_8-pagos-fraccionados/4_8_1-modalidades-pagos-fraccionados.html

## 19. Revisión de alcance y decisión técnica

1. El porcentaje general de BIN del 70/50/25 % y el mínimo de 1 millón son coherentes como regla general; no se declara que cubran excepciones ni grupos fiscales.
2. El techo 20/25 % de la reserva de capitalización en la rama es solo un control parcial del límite sobre la base. No prueba el importe generado conforme al incremento de fondos propios ni los porcentajes superiores por plantilla.
3. La tributación mínima del art. 30 bis continúa fuera del cálculo. El bloqueo actual depende de una afirmación del usuario y no es una verificación jurídica independiente.
4. El mínimo del Modelo 202 40.3 es una estimación incompleta mientras el endpoint no capture las exclusiones de la DA 14.ª, el supuesto del 25 % y las entidades excluidas.
5. No se modifican funciones desplegadas ni se fusiona el PR. Las próximas modificaciones de código deben ser pequeñas, con pruebas unitarias y de integración en entorno no productivo. El objetivo inmediato es mejorar los bloqueos y mensajes de alcance, no simular una cobertura legal que el motor no tiene.


## 20. Tercera fase — deducciones, bonificaciones y orden de aplicación

### SOC-019 — Campo único de deducciones y bonificaciones sin límites ni arrastres del artículo 39
- Severidad: ALTA.
- Estado: CONFIRMADA como limitación funcional del simulador.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `supabase/functions/premium-sociedades-calculate/index.ts`.
- Evidencia: el formulario solo recoge un importe agregado `credits` bajo la etiqueta «Deducciones y bonificaciones aplicables». El servidor lo limita a la cuota íntegra disponible mediante `Math.min(gross, credits)`, sin identificar la naturaleza de cada incentivo ni calcular sus límites propios o conjuntos.
- Norma: art. 39.1 LIS: las deducciones del Capítulo IV se aplican después de las deducciones por doble imposición de los arts. 31 y 32 y de las bonificaciones de los arts. 33 y 34. El límite conjunto ordinario de las deducciones del Capítulo IV es el 25 % de la cuota íntegra minorada por doble imposición y bonificaciones, elevado al 50 % en el supuesto legal de I+D+i / producciones audiovisuales. El art. 39.1 establece plazos de arrastre de 15 años, y de 18 años para I+D; el art. 39.2 prevé, bajo condiciones, la opción de exclusión del límite y abono de determinadas deducciones de I+D+i, con límite anual y requisitos específicos.
- Impacto: una cantidad agregada puede reducir la cuota más allá del límite legal; no se controla el orden de aplicación ni la antigüedad de saldos pendientes, caducidad, grupos o requisitos de monetización. La simple limitación al importe de la cuota íntegra no sustituye los límites legales.
- Acción segura: conservar el campo solo como entrada agregada expresamente declarada por el usuario como «importe ya calculado y limitado» y cambiar el resultado/aviso para no afirmar que el motor calcula deducciones. Para un cálculo fiscal automatizado, separar: doble imposición arts. 31/32, bonificaciones arts. 33/34, incentivos arts. 35–39 por clase y período de generación, límite aplicable, saldo pendiente, grupo y, cuando proceda, régimen de abono. Hasta entonces, bloquear la etiqueta de liquidación completa.
- Pruebas necesarias: cuota ajustada 100.000 €; deducciones Cap. IV 25.000 € y 25.000,01 €; supuesto 50 %; I+D 18 años frente a resto 15; arrastre con años de generación distintos; deducción por doble imposición y bonificación antes de incentivo; art. 39.2 y límite anual; pertenencia a grupo.
- Fuente: art. 39 LIS, texto consolidado vigente a 21/11/2026, especialmente apartados 1 y 2: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-020 — No se desglosa la doble imposición internacional ni las bonificaciones
- Severidad: ALTA.
- Estado: CONFIRMADA como limitación funcional.
- Componentes: formulario y backend del Modelo 200 Premium.
- Evidencia: no existen campos específicos para deducción jurídica del impuesto extranjero (art. 31), deducción económica por dividendos extranjeros (art. 32), bonificación por rentas de Ceuta/Melilla (art. 33) ni bonificación por determinados servicios públicos locales (art. 34). Todo se mezcla en un solo importe de `credits`.
- Norma: arts. 31 y 32 establecen límites propios y requisitos diferentes, incluido el límite de cuota española correspondiente a las rentas; arts. 33 y 34 exigen identificar y atribuir rentas elegibles. El art. 39.1 ordena aplicar estas deducciones y bonificaciones antes de las deducciones del Capítulo IV.
- Impacto: el simulador no puede comprobar el derecho, el límite por país/establecimiento permanente o dividendo, la atribución de rentas bonificadas, ni el orden de aplicación frente a incentivos. Una cifra global puede ocultar un exceso.
- Acción segura: separar estos conceptos y exigir desglose por país/establecimiento permanente, renta, impuesto extranjero efectivamente pagado, límite de convenio, participación y período de tenencia en dividendos, y rentas elegibles de bonificación. No convertir una cifra global en una deducción validada.
- Pruebas: impuesto extranjero superior/inferior a cuota española; varios países; establecimiento permanente separado; dividendos con participación del 5 % y plazo de tenencia; rentas Ceuta/Melilla con y sin cierre de ciclo mercantil; bonificación de servicios públicos locales; combinación con incentivos del Capítulo IV.
- Fuente: arts. 31–34 y 39 LIS, texto consolidado BOE: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-021 — Modelo 202: modalidad 40.3 no anualiza ni calcula el tipo efectivo por tramos
- Severidad: MEDIA-ALTA.
- Estado: CONFIRMADA como limitación de alcance y de interfaz.
- Componentes: `calculadora-202.html`, `calculadora-202.js`, `premium-modelo202-calculate/index.ts`.
- Evidencia: el formulario solicita un único tipo de gravamen plano y la base imponible acumulada. El endpoint aplica `5/7` del tipo redondeado por defecto para INCN inferior a 10 millones, o `19/20` del tipo redondeado por exceso para INCN igual o superior a 10 millones; no calcula automáticamente el tipo efectivo cuando la base acumulada combina tramos de microempresa ni identifica el tipo aplicable a cada parte.
- Norma: art. 40.3 LIS determina el porcentaje sobre el tipo de gravamen aplicable y la DA 14.ª introduce la regla especial de 19/20 para INCN de al menos 10 millones, además del mínimo de pago. La escala de gravamen de microempresa y sus disposiciones transitorias deben integrarse con la base acumulada del período.
- Impacto: si se introduce un tipo plano sin calcular el gravamen efectivo correcto de una base acumulada que atraviesa tramos, el pago fraccionado puede desviarse. El texto informativo de la interfaz advierte que en microempresas el tipo efectivo debe calcularse por tramos, pero el motor no lo hace.
- Acción segura: mantener el campo como tipo ya determinado y validado externamente, con advertencia expresa; o desarrollar un motor de tipos por tramos que calcule la cuota acumulada aplicable y derive el porcentaje de pago fraccionado de forma trazable. No inferir el tipo desde el selector general sin controlar INCN, grupo, ejercicio y período.
- Pruebas: microempresa con base acumulada por debajo, exactamente en y por encima del umbral; períodos 1/P, 2/P y 3/P; INCN justo por debajo/igual/encima de 10 millones; tipos ordinarios y especiales; redondeo del tipo y porcentaje conforme a instrucciones AEAT del ejercicio.
- Fuente: art. 40.3 y DA 14.ª LIS: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

## 21. Decisiones de diseño derivadas
1. El importe agregado de deducciones no debe convertirse en una liquidación fiscal validada. Se mantiene como entrada de importes ya calculados por el usuario, con límites y orden externos al motor.
2. El Modelo 200 Premium no es todavía un motor integral de cuota líquida: no calcula por separado arts. 31–39 ni la tributación mínima del art. 30 bis.
3. El Modelo 202 40.3 depende de que el tipo de gravamen introducido sea el correcto para toda la base acumulada. En microempresas y situaciones con tipos múltiples, el campo plano es insuficiente.
4. Antes de programar estas áreas se debe preparar un contrato de datos por concepto fiscal y una matriz de ejercicios; no se añadirán más campos genéricos que oculten la naturaleza legal de los importes.
5. No se modifican funciones desplegadas ni se fusiona el PR. Los cambios futuros se harán en rama aislada y con pruebas Deno/Node, regresión y revisión de interfaz.


## 22. Cuarta fase — amortizaciones, gastos, financiación y operaciones vinculadas

### SOC-022 — Amortizaciones: el motor recibe ajustes agregados, no calcula la amortización fiscal
- Severidad: ALTA.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: formulario y backend Premium del Modelo 200.
- Evidencia: el formulario solo pide importes globales de diferencias de amortización positivas y negativas. No recoge ficha de cada elemento, coste amortizable, fecha de puesta en funcionamiento, vida útil, coeficiente de tablas, método, amortización contable acumulada, régimen de usado, intangible, leasing ni incentivos de libertad de amortización.
- Norma: arts. 12 y 103 LIS; art. 102 para libertad de amortización de entidades de reducida dimensión; disposiciones adicionales 16.ª a 18.ª y transitorias que puedan resultar aplicables según inversión y ejercicio.
- Impacto: el motor no puede determinar si la amortización contable es fiscalmente deducible ni calcular diferencias temporarias/reversiones. El usuario puede introducir una cifra incorrecta o duplicar ajustes sin que el sistema lo detecte.
- Acción segura: conservar los campos como ajustes manuales ya calculados y etiquetarlos expresamente así; no presentarlos como cálculo de amortización. Para automatizar, crear un registro de inmovilizado por activo con trazabilidad de coste, fecha, afectación, categoría, método, coeficientes, incentivos y cuadro contable/fiscal anual.
- Pruebas: alta/baja durante ejercicio; prorrateo temporal; activo no amortizable; amortización superior a tabla; libertad de amortización; ERD; elemento usado; leasing; reversión de diferencias temporarias.
- Fuente: arts. 12, 102 y 103 LIS, BOE consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20260902&tn=1

### SOC-023 — Gastos no deducibles: campo único sin clasificación del artículo 15
- Severidad: MEDIA-ALTA.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts`.
- Evidencia: el formulario ofrece un importe global de «Gastos no deducibles / sanciones» que el servidor suma directamente a los aumentos extracontables. No se identifica clase de gasto ni se comprueba su tratamiento fiscal.
- Norma: art. 15 LIS, además de reglas específicas como art. 15 bis y los requisitos de inscripción contable, justificación e imputación temporal del art. 11.
- Impacto: no detecta gastos parcialmente deducibles, límites cuantitativos, gastos no deducibles específicos ni diferencias entre sanciones, donativos/liberalidades, retribución de fondos propios, impuesto sobre sociedades, atenciones a clientes u otros conceptos. Tampoco previene doble cómputo entre este campo y «otros aumentos».
- Acción segura: indicar que el importe es un ajuste manual previamente calificado; añadir categorías y reglas solo tras construir un catálogo legal por ejercicio. Incorporar controles de duplicidad y soporte documental sin almacenar más datos personales de los necesarios.
- Pruebas: cada letra del art. 15, atenciones a clientes con límite del 1 % INCN, sanciones, donativos, gastos contabilizados en ejercicios distintos y reversión de gastos no deducibles.
- Fuente: art. 15 LIS: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20260902&tn=1

### SOC-024 — Deterioros y provisiones: tratamiento agregado insuficiente
- Severidad: MEDIA-ALTA.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: formulario y backend Premium del Modelo 200.
- Evidencia: existe un campo global «Provisiones y deterioros no deducibles» que se incorpora íntegramente como aumento. No hay clasificación por tipo de activo, crédito, riesgo, provisión o reversión, ni control de requisitos temporales y excepciones.
- Norma: arts. 13 y 14 LIS; art. 104 para deterioro de créditos en entidades de reducida dimensión; art. 11.12 para determinadas dotaciones con reglas de integración temporal.
- Impacto: el motor no distingue pérdidas por deterioro no deducibles de deterioros deducibles, provisiones deducibles, dotaciones pendientes de integración o reversiones de gastos que fueron fiscalmente no deducibles.
- Acción segura: mantenerlo como dato manual ya calificado; separar deterioros de provisiones y dotaciones del art. 11.12; incorporar saldo pendiente por ejercicio de origen, integración y reversión. Bloquear conclusiones automáticas si faltan datos.
- Pruebas: insolvencias con antigüedad y circunstancias del art. 13.1; créditos frente a vinculadas; deterioros de participaciones; provisiones de responsabilidades; garantías/reparaciones; reversión posterior; límite del 1 % del art. 104 y dotaciones del art. 11.12.
- Fuente: arts. 11, 13, 14 y 104 LIS: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20260902&tn=1

### SOC-025 — Gastos financieros: no existe cálculo del límite del artículo 16
- Severidad: ALTA.
- Estado: AUSENCIA FUNCIONAL CONFIRMADA.
- Componentes: formulario y backend Premium del Modelo 200.
- Evidencia: no existen entradas para gastos e ingresos financieros netos, beneficio operativo fiscal, gastos pendientes de deducir, capacidad no utilizada de los cinco ejercicios anteriores ni deuda de adquisición de participaciones. El motor tampoco practica el ajuste extracontable correspondiente.
- Norma: art. 16 LIS: límite general del 30 % del beneficio operativo, deducibilidad mínima de 1 millón de euros, arrastre de gastos no deducidos y capacidad no utilizada durante los cinco ejercicios inmediatos y sucesivos; existen límites adicionales para deuda de adquisición de participaciones y reglas de grupo.
- Impacto: si el contribuyente tiene gastos financieros netos sujetos a limitación, la base imponible calculada puede quedar reducida en exceso al no incorporar el ajuste positivo necesario. La ausencia puede ser material.
- Acción segura: bloquear o derivar a revisión cuando se declaren gastos financieros netos relevantes y no se haya verificado el art. 16. Desarrollar un módulo separado con cálculo de beneficio operativo, umbral mínimo, arrastres por año, regla de adquisición y tratamiento de grupo.
- Pruebas: beneficio operativo positivo/cero/negativo; gastos netos inferiores/superiores a 1 millón; límite 30 %; capacidad no usada; arrastres antiguos; adquisición de participaciones; grupo fiscal; período inferior al año y entidades excluidas.
- Fuente: art. 16 LIS, BOE consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20260902&tn=1

### SOC-026 — Operaciones vinculadas: no se solicita ni se ajusta valor de mercado
- Severidad: ALTA.
- Estado: AUSENCIA FUNCIONAL CONFIRMADA.
- Componentes: formulario y backend Premium del Modelo 200.
- Evidencia: no existe apartado para identificar partes vinculadas, tipo de relación, operaciones, contraprestación, método de valoración, comparables, ajuste secundario o documentación. El motor acepta los resultados contables y ajustes introducidos sin evaluar operaciones vinculadas.
- Norma: art. 18 LIS y obligaciones de documentación y valoración a valor de mercado; deben revisarse las excepciones y simplificaciones reglamentarias aplicables a cada operación y contribuyente.
- Impacto: rentas y gastos contabilizados a valores distintos del valor de mercado pueden distorsionar la base imponible; también existe riesgo de incumplimiento de obligaciones de documentación e información.
- Acción segura: incorporar un cuestionario de detección de vinculación y operaciones, no una validación automática indiscriminada. Si hay operaciones vinculadas, solicitar revisión de valoración, método, documentación y obligaciones informativas; enlazar con el modelo 232 cuando proceda.
- Pruebas: socio con participación relevante; administradores; familiares; entidades del mismo grupo; operaciones transfronterizas; servicios intragrupo; préstamos; alquileres; operaciones excluidas de documentación y umbrales.
- Fuente: art. 18 LIS: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20260902&tn=1

### SOC-027 — Reserva de nivelación del artículo 105 no contemplada
- Severidad: MEDIA-ALTA.
- Estado: AUSENCIA FUNCIONAL CONFIRMADA.
- Componentes: formulario y backend Premium del Modelo 200.
- Evidencia: el simulador recoge reserva de capitalización y BIN, pero no dispone de campo, saldo pendiente ni cálculo de reserva de nivelación.
- Norma: art. 105 LIS: entidades que cumplan art. 101 y apliquen el tipo previsto en el primer párrafo del art. 29.1 pueden minorar hasta el 10 % de la base imponible positiva, con máximo de 1 millón de euros y prorrateo de ese máximo en períodos inferiores al año. La minoración se adiciona en los cinco ejercicios inmediatos y sucesivos conforme se generen bases negativas, y el resto al concluir el plazo; exige reserva indisponible y tiene reglas de incompatibilidad y regularización.
- Impacto: las entidades de reducida dimensión que puedan aplicar el incentivo no pueden simular correctamente la base imponible ni controlar las adiciones futuras y posibles regularizaciones.
- Acción segura: no confundirla con la reserva de capitalización ni con BIN. Crear un módulo separado de saldos por ejercicio, minoración aplicada, base negativa absorbida, adición obligatoria al quinto año, dotación y disponibilidad de la reserva. Aplicar las condiciones del art. 101, incluida la exclusión de entidades patrimoniales y las reglas de cifra de negocios de grupo.
- Pruebas: 10 % de base positiva; máximo de 1 millón; período corto; generación de BIN en años 1–5; ausencia de BIN y adición al final del plazo; insuficiencia de resultados para dotar reserva; incompatibilidades y regularización por incumplimiento.
- Fuente: arts. 101 y 105 LIS, BOE consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20260902&tn=1


## 23. Comprobación adicional de SOC-011 en la rama principal

La revisión de `calculadora-202.js` y `calculadora-202.html` confirma que SOC-011 sigue afectando a dos capas:
- Cliente gratuito: usa `t >= 6000000` y bloquea 40.2 con INCN exactamente igual a 6.000.000 €, aunque la ley exige haber superado el umbral.
- Backend Premium: exige `opted403 === true` solo cuando `turnover < 6000000`; por tanto, con igualdad exacta permite 40.3 sin comprobar la opción voluntaria.
- La etiqueta del checkbox del formulario también limita la acreditación de la opción a INCN «inferior» a 6 millones y debe actualizarse a «igual o inferior».

Esto se mantiene dentro del hallazgo SOC-011 y no se duplica como una incidencia nueva. La corrección propuesta en la rama de auditoría debe armonizar cliente, texto y backend: obligatoriedad 40.3 solo si INCN > 6.000.000 €; opción acreditada para 40.3 si INCN <= 6.000.000 €.

## 24. Estado de esta fase

La revisión de los archivos actuales de `main` confirma que el simulador Premium trabaja con importes globales introducidos por el usuario y no calcula de forma nativa amortizaciones, gastos no deducibles, provisiones/deterioros, gastos financieros, operaciones vinculadas ni reserva de nivelación. Los hallazgos SOC-022 a SOC-027 describen límites de cobertura y ausencias funcionales; no se atribuye al motor un cálculo que no existe.

SOC-011 sigue confirmado en `main` tanto en cliente como en servidor para el caso frontera de INCN exactamente igual a 6 millones. La rama de auditoría contiene una propuesta de corrección, pero no está integrada ni desplegada.

No se han modificado motores, formularios, datos, configuración ni funciones desplegadas en esta fase. No se ha ejecutado cálculo en producción. La rama de auditoría sigue divergida respecto de `main` (31 commits ahead y 42 behind en la comparación consultada); no debe fusionarse ni actualizarse automáticamente. Antes de integrar cualquier propuesta se requiere reconciliar cambios concurrentes, revisar el diff completo y ejecutar compilación, pruebas unitarias, integración y regresión en entorno no productivo.


## 25. Quinta fase — elegibilidad del tipo de nueva creación

### SOC-029 — Tipo del 15 % para entidades de nueva creación sin validación de requisitos
- Severidad: ALTA.
- Estado: DEFECTO DE VALIDACIÓN CONFIRMADO.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts`.
- Evidencia: el selector permite elegir `new` y el backend aplica directamente el 15 % a toda la base imponible positiva. El servidor no recibe ni comprueba fecha de constitución, inicio de actividad, ejercicio de primera base positiva, ejercicio siguiente, actividad económica previa, transmisión de actividad por vinculadas, participación superior al 50 % de una persona física que ejerciera la actividad en el año anterior, pertenencia a grupo mercantil ni condición de entidad patrimonial. El texto de interfaz dice «si cumple requisitos», pero esa advertencia no es una validación.
- Norma: art. 29.1 LIS. El tipo del 15 % se aplica a entidades de nueva creación que realicen actividades económicas, en el primer período impositivo en que la base imponible resulte positiva y en el siguiente, con exclusiones expresas por continuidad de actividad, titularidad y grupo; no se aplica a entidades patrimoniales. También debe respetarse la regla de tipo inferior cuando proceda.
- Impacto: una entidad no elegible, patrimonial, integrada en grupo, continuadora de actividad o fuera de los dos períodos positivos puede obtener una cuota calculada incorrectamente al 15 %.
- Acción segura: hasta disponer de un expediente de elegibilidad verificable, retirar el tipo automático «nueva creación» o bloquear el cálculo y derivarlo a revisión. Si se desarrolla, pedir y validar fechas, historia de actividad, vinculaciones, grupo, condición patrimonial y número de período positivo; no confiar en un simple checkbox.
- Pruebas: primera base positiva; segundo período positivo; tercero y siguientes; actividad previa por vinculada; actividad previa por persona física con participación >50 %; pertenencia a grupo art. 42 CCom; entidad patrimonial; período con base negativa; entidades que deban aplicar un tipo inferior.
- Fuente: art. 29.1 LIS, texto consolidado BOE: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328&p=20260902&tn=1

## 26. Control adicional de tipos transitorios del ejercicio 2026

La revisión normativa confirma que el 23 % para entidades que cumplen el artículo 101 y el 19/21 % de microempresas para períodos iniciados en 2026 tienen fundamento en las disposiciones transitorias aplicables. No se clasifica como defecto la cifra 23 % de la opción «reducida dimensión» para el ejercicio 2026 declarado por la página. La advertencia relevante es que estas cifras son específicas del ejercicio: no deben reutilizarse en ejercicios posteriores sin una versión normativa y un selector de ejercicio actualizado. La interfaz actual se presenta expresamente como «períodos iniciados en 2026».


## 27. Sexta fase — exenciones y reglas de imputación temporal

### SOC-030 — «Rentas exentas» se trata como disminución manual sin expediente de elegibilidad
- Severidad: ALTA si se utiliza para dividendos, plusvalías de participaciones o rentas de establecimientos permanentes; MEDIA en los demás casos.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts).
- Evidencia: el formulario permite introducir un único importe de «Rentas exentas / ajustes que disminuyen». El cliente lo envía como `exemptIncome` y el backend lo resta íntegramente de la base previa. No se solicita origen de la renta, porcentaje de participación, período de tenencia, residencia y tributación de la participada, naturaleza de la renta, gastos de gestión, pérdidas previas ni condición del establecimiento permanente.
- Norma: arts. 21 y 22 LIS. La exención de dividendos y rentas por transmisión de participaciones requiere, entre otros requisitos, participación mínima del 5 % y período de tenencia de un año (con las reglas legales específicas); con carácter general la exención se reduce por el 5 % de gastos de gestión, salvo excepciones. El art. 22 establece requisitos propios para establecimientos permanentes en el extranjero y reglas específicas para rentas negativas y cese.
- Impacto: una cifra introducida como «renta exenta» puede reducir la base sin acreditar que la renta esté comprendida en los artículos 21/22 ni calcular el ajuste correcto. El campo también puede incluir otros ajustes legales, por lo que su semántica actual es demasiado amplia.
- Acción segura: renombrar a «Disminuciones extracontables previamente calculadas y justificadas» y advertir expresamente que no determina exenciones. Para automatizar, crear subtipos separados (dividendos, transmisión de participaciones, EP extranjero y otros), con datos de elegibilidad, cálculo del porcentaje exento, gastos asociados, límites, pérdidas y trazabilidad documental.
- Pruebas: participación del 4,99 % y 5 %; tenencia inferior/igual/superior a un año; participada residente/no residente; requisito de tributación mínima extranjera y excepciones; gasto de gestión del 5 %; transmisión con pérdidas; EP extranjero con impuesto nominal inferior/igual/superior al 10 %; cese y recuperación de rentas negativas.
- Fuente: arts. 21 y 22 LIS, BOE consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-031 — No hay control de imputación temporal, ingresos/gastos de ejercicios anteriores ni reversiones
- Severidad: ALTA en contribuyentes con operaciones a plazo, errores de ejercicios anteriores, deterioros revertidos o cambios contables; MEDIA como limitación general.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: formulario y backend Premium del Modelo 200.
- Evidencia: el motor parte del resultado contable y permite introducir «otros aumentos», «otras disminuciones» y ajustes agregados de amortización/provisiones. No recoge período de devengo, período contable, período fiscal correcto, fecha de exigibilidad de cobros, autorización administrativa para criterios alternativos, ajuste de reservas, reversiones ni trazabilidad del ajuste por ejercicio.
- Norma: art. 11 LIS: regla general de devengo contable; reglas de imputación de ingresos/gastos contabilizados en período distinto; operaciones a plazo o precio aplazado; reversión de gastos no deducibles; reversión de deterioros fiscalmente deducibles y otras reglas específicas.
- Impacto: no se puede comprobar que el ajuste se integre en el período correcto ni evitar duplicar una renta/gasto en el ejercicio original y en el de contabilización o reversión. Un importe agregado puede ser matemáticamente correcto pero fiscalmente imputado al ejercicio incorrecto.
- Acción segura: mantener los ajustes agregados solo como datos previamente determinados; incorporar un registro por ajuste con ejercicio de devengo, ejercicio contable, ejercicio fiscal, importe, fundamento legal, saldo pendiente, reversión y referencia documental. Alertar sobre operaciones a plazo y errores de ejercicios anteriores, con derivación a revisión.
- Pruebas: gasto contabilizado tardíamente sin menor tributación; ingreso contabilizado anticipadamente; cambio de criterio contable con reservas; operación a plazo superior a un año; cobro anticipado/endoso; reversión de gasto no deducible; reversión de deterioro deducido; ajustes temporarios con saldo pendiente y reversiones parciales.
- Fuente: art. 11 LIS, BOE consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

## 28. Estado de la sexta fase

Se confirma que el motor no determina por sí mismo la exención de rentas de los artículos 21 y 22 ni la imputación temporal del artículo 11. Los importes se aceptan como ajustes introducidos por el usuario y se incorporan aritméticamente. Esto debe presentarse como una limitación de alcance y no como una validación fiscal automática.

No se han modificado los cálculos, formularios ni funciones desplegadas. Se ha realizado revisión estática de los archivos de `main` y contraste normativo. No se ha ejecutado compilación Deno, integración ni prueba de navegador.


## 29. Séptima fase — incentivos a actividades y doble imposición

### SOC-032 — Deducciones I+D+i y producciones audiovisuales sin expediente de cálculo
- Severidad: ALTA si se utiliza el simulador para calcular cuota con estos incentivos; MEDIA como límite de alcance cuando el usuario aporta una cifra calculada externamente.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts).
- Evidencia: el formulario solo contiene un campo global «Deducciones y bonificaciones aplicables». El cliente lo envía como `credits`; el backend calcula `creditsApplied = Math.min(gross, credits)` y lo resta directamente de la cuota íntegra. No hay expedientes por proyecto, gasto elegible, subvención, personal investigador, inversión, certificado/informe, producción/episodio, territorio, productor/financiador, ayudas acumuladas, mantenimiento, ejercicio de generación o saldo pendiente.
- Norma: arts. 35 y 36 LIS, en relación con art. 39. La deducción I+D requiere gastos e inversiones directamente relacionados e individualizados por proyectos, con reglas y porcentajes específicos; innovación tecnológica tiene definición, base y porcentaje propios. Las producciones audiovisuales y espectáculos tienen bases, porcentajes, límites y requisitos documentales y territoriales propios. Art. 39 fija orden de aplicación, límites conjuntos del 25 %/50 % según supuesto, plazos de arrastre (15 años y 18 años para art. 35) y opciones específicas para I+D+i bajo condiciones.
- Impacto: el motor no determina si una actividad es I+D o innovación, no calcula la base elegible ni distingue el régimen de productor y financiador; tampoco controla los límites conjuntos, los arrastres o la compatibilidad con otras deducciones. El tope `Math.min(gross, credits)` solo impide que este campo agregado exceda la cuota íntegra; no es una aplicación del art. 39.
- Acción segura: etiquetar el campo como «Deducciones y bonificaciones previamente calculadas y validadas» y mantener aviso visible de que no existe cálculo ni validación de incentivos. Para desarrollo futuro, separar cada deducción por artículo, ejercicio de generación, base, porcentaje, límite, importe aplicado, saldo pendiente, grupo, documentos y requisitos de mantenimiento. Implementar primero el orden de los arts. 31–34 y después el Capítulo IV, art. 39.
- Pruebas: I+D frente a innovación tecnológica; gastos directos e individualización por proyecto; subvenciones; personal investigador exclusivo; inversión afectada; proyecto rutinario excluido; gasto encargado; gastos audiovisuales en España/EEE; largometraje frente a serie por episodio; productor frente a financiador; límite de cuota 25 %/50 %; arrastre 15/18 años; opción de monetización I+D+i y límites anuales/grupo.
- Fuente: arts. 35, 36 y 39 LIS, texto consolidado BOE actualizado a 21/11/2026: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-033 — Doble imposición internacional: ausencia de cálculo jurídico y orden de aplicación
- Severidad: ALTA cuando existan rentas extranjeras, dividendos internacionales o establecimientos permanentes; MEDIA en entidades sin operaciones internacionales.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: formulario y backend Premium del Modelo 200.
- Evidencia: el campo único de deducciones/bonificaciones no separa impuesto extranjero soportado, renta extranjera integrada, país, convenio aplicable, establecimiento permanente, dividendos, porcentaje/antigüedad de participación, impuesto subyacente ni saldos pendientes. El backend resta el total de créditos del gross sin ejecutar los cálculos de los arts. 31 y 32.
- Norma: art. 31 LIS limita la deducción jurídica a la menor entre impuesto extranjero efectivamente satisfecho (con el límite del convenio, si procede) y cuota española atribuible a la renta; agrupa rentas por país, salvo establecimientos permanentes, que se computan individualmente, y permite arrastre por insuficiencia de cuota. Art. 32 regula la doble imposición económica internacional de dividendos y participaciones en beneficios, con sus requisitos y límites. Estas deducciones y las bonificaciones de los arts. 33 y 34 preceden a las deducciones del Capítulo IV, conforme al art. 39.1.
- Impacto: el motor no puede verificar el límite por renta/país/EP ni distinguir impuesto jurídico soportado de impuesto subyacente sobre beneficios distribuidos. Tampoco garantiza el orden legal previo a deducciones incentivadoras.
- Acción segura: separar art. 31, art. 32, arts. 33–34 y Capítulo IV; registrar país/EP, renta neta y bruta, impuesto pagado, convenio, límite español, impuesto subyacente, requisitos de participación, ejercicio de origen y saldos pendientes. No permitir que una cifra global se presente como doble imposición validada.
- Pruebas: renta extranjera con impuesto pagado inferior/igual/superior al límite español; convenio que limita imposición; varios países; varios EP; impuesto no pagado por beneficio fiscal; dividendos con participación que cumple/no cumple; insuficiencia de cuota y arrastre; orden frente a deducciones del Capítulo IV.
- Fuente: arts. 31, 32 y 39 LIS, texto consolidado BOE actualizado a 21/11/2026: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

## 30. Estado de la séptima fase

La revisión estática confirma que la aplicación no calcula autónomamente I+D+i, incentivos audiovisuales ni doble imposición internacional. El campo global de deducciones solo resta una cantidad introducida por el usuario hasta el máximo de la cuota íntegra; no valida requisitos, bases, límites legales ni arrastres. SOC-032 y SOC-033 desarrollan operativamente limitaciones ya anticipadas en SOC-019 y SOC-020, sin duplicar la numeración ni presentarlas como errores aritméticos independientes.

El BOE consultado muestra como última actualización de la LIS la publicada el 21/11/2026. Se han contrastado los artículos 31, 32, 35, 36 y 39 en esa redacción. No se han modificado motores, formularios, Edge Functions ni producción. La fase es estática/documental; no se ha ejecutado compilación Deno, integración ni navegador.


## 31. Octava fase — determinación de INCN para tipos y dimensión empresarial

### SOC-034 — Umbrales de microempresa y entidad de reducida dimensión dependen de una INCN introducida manualmente, sin validar agregación de grupo ni anualización
- Severidad: ALTA si la cifra introducida no está previamente calculada; MEDIA si el operador aporta una INCN ya validada externamente.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts), `sociedades.html`.
- Evidencia: el formulario recoge un único campo manual «INCN de los 12 meses anteriores al inicio». El backend utiliza ese valor directamente para admitir/rechazar los tipos micro (umbral inferior a 1 millón) y reducida dimensión (umbral inferior a 10 millones), y para límites de BIN. No solicita sociedades vinculadas, perímetro del grupo mercantil, eliminaciones/incorporaciones contables, relaciones familiares relevantes ni duración de actividad/ejercicio anterior para anualizar cuando proceda.
- Norma: art. 29.1 remite expresamente a los apartados 2 y 3 del art. 101 para determinar la INCN aplicable a la escala de microempresa. Art. 101.2 contiene reglas para entidades de nueva creación y períodos/actividad inferiores al año; art. 101.3 exige considerar el conjunto de entidades del grupo del art. 42 CCom, con independencia de residencia y obligación de consolidar, y extiende el criterio a determinados supuestos de control por personas físicas y familiares. El art. 101 también excluye entidades patrimoniales del régimen de reducida dimensión.
- Impacto: una entidad puede introducir solo su facturación individual y superar incorrectamente el control del umbral, o no anualizar correctamente la cifra de negocios. Esto puede alterar el tipo aplicable (micro/ERD), incentivos de reducida dimensión y límites dependientes de INCN. El aviso actual de la interfaz menciona reglas de grupo/vinculación, pero no recopila datos ni verifica que la cifra suministrada ya los incorpore.
- Acción segura: cambiar la etiqueta a «INCN fiscal de referencia, calculada conforme a arts. 29.1 y 101.2–3 LIS (incluidos grupo y anualización)» y exigir confirmación documentada de que se ha calculado correctamente. Para automatizar, crear cuestionario de estructura societaria, entidades del grupo, porcentajes/control, vínculos familiares, ejercicios y períodos, facturación individual y eliminaciones. Bloquear la selección automática del tipo cuando la cifra no esté acreditada.
- Pruebas: sociedad individual sin grupo; grupo mercantil con filiales residentes/no residentes; grupo sin obligación de consolidar; control de persona física y familiares hasta segundo grado; entidad de nueva creación; período anterior inferior al año; inicio efectivo de actividad parcial; entidad patrimonial; INCN exactamente 1.000.000 € y 10.000.000 €; INCN apenas por debajo/encima de cada umbral.
- Fuente: arts. 29.1 y 101.2–3 LIS, BOE consolidado actualizado a 21/11/2026: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

## 32. Estado de la octava fase

Se confirma que el backend no calcula la INCN legal a partir de la estructura del grupo ni anualiza por sí mismo los supuestos de art. 101.2. El dato es manual. La limitación no implica que todo resultado calculado sea erróneo: si el operador introduce una INCN fiscal correctamente agregada y anualizada, el motor utiliza ese dato; el sistema, sin embargo, no acredita ni comprueba tal condición.

No se han modificado cálculos, formularios ni funciones desplegadas. Revisión estática de `main` y contraste de los arts. 29.1 y 101.2–3 en BOE actualizado a 21/11/2026. Sin pruebas Deno, integración ni navegador en esta fase.


## 33. Novena fase — clasificación de entidad y vigencia temporal del tipo

### SOC-035 — La condición de entidad patrimonial se confía a una selección manual, sin contraste de activos ni actividad económica
- Severidad: ALTA cuando la entidad puede ser patrimonial y se pretende aplicar tipo/incentivos reservados a entidades no patrimoniales.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts).
- Evidencia: el servidor rechaza la petición si `entityRegime` no es exactamente `ordinary`, lo que constituye una barrera útil para quien declara correctamente su situación. Sin embargo, si el cliente envía `ordinary`, el backend no verifica el activo, su afectación, la composición de valores ni la existencia de actividad económica. Los selectores del cliente no son prueba de la calificación tributaria.
- Norma: art. 5.2 LIS: es entidad patrimonial aquella en la que más de la mitad del activo está constituido por valores o no está afecto a una actividad económica, con las reglas y exclusiones legales; art. 5.1 define actividad económica y establece regla específica para arrendamiento de inmuebles. La condición patrimonial afecta, entre otros, a la aplicación de tipos reducidos del art. 29.1 y a incentivos de reducida dimensión del art. 101.1.
- Impacto: una entidad patrimonial que seleccione por error «régimen común / ordinario» puede obtener un cálculo con tipo reducido o incentivos que no le correspondan. No es una elusión del control de acceso, sino una insuficiencia de validación material del dato fiscal.
- Acción segura: añadir declaración expresa y documentada de no patrimonialidad, con aviso de que la aplicación no la determina. Para automatizar, solicitar composición del activo y afectación, valores, participaciones cualificadas, medios materiales/personales y actividad de arrendamiento; exigir revisión cuando el cálculo de más de la mitad del activo sea dudoso. Mantener el rechazo server-side de regímenes no implementados.
- Pruebas: más/menos del 50 % del activo no afecto; tesorería procedente de beneficios no distribuidos dentro de límites legales; valores excluidos por art. 5.2; participaciones cualificadas; arrendamiento con/sin empleado a jornada completa; grupo mercantil; cambios de composición del activo en los períodos de referencia.
- Fuente: arts. 5.1, 5.2, 29.1 y 101.1 LIS, BOE: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-036 — Tipo impositivo manual libre sin justificación normativa ni validación del supuesto
- Severidad: MEDIA-ALTA.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts).
- Evidencia: cuando `rateType === "manual"`, el backend acepta cualquier porcentaje entre 0 % y 35 % y lo aplica directamente a la base imponible. No exige ejercicio, artículo, condición del contribuyente, resolución o justificación del tipo; tampoco valida que el porcentaje corresponda a un tipo vigente para ese contribuyente.
- Norma: arts. 29 y 30 LIS, sus disposiciones transitorias y las leyes especiales que resulten aplicables. El tipo depende del ejercicio, naturaleza y circunstancias de la entidad; no es una variable de libre elección.
- Impacto: el simulador puede devolver una cuota aritméticamente correcta con un porcentaje fiscal incorrecto, sin que la respuesta del servidor indique que el tipo está pendiente de validación.
- Acción segura: cambiar la etiqueta a «Tipo previamente determinado por asesor» y exigir un campo de fundamento normativo/ejercicio, mostrar advertencia persistente y etiquetar el resultado como no validado. Alternativamente, deshabilitar el tipo manual hasta desarrollar catálogo de tipos con vigencia y requisitos.
- Pruebas: porcentajes 0, 1, 15, 19, 20, 23, 25, 30 y 35; ejercicio anterior y posterior a 2026; entidades parcialmente exentas, cooperativas, entidades de crédito, hidrocarburos y otras categorías con tipos específicos.
- Fuente: arts. 29 y 30 LIS y normativa específica aplicable, BOE: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-037 — El backend no recibe ejercicio ni fechas del período y aplica tipos fijos anunciados para 2026
- Severidad: ALTA si se utiliza para ejercicios distintos de 2026.
- Estado: DEFECTO DE DISEÑO CONFIRMADO EN MAIN.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts).
- Evidencia: la interfaz presenta el simulador como «períodos iniciados en 2026», pero el payload no contiene fecha de inicio, fecha de fin ni ejercicio fiscal; envía únicamente `periodMonths`. El backend acepta meses 1–12 y aplica directamente los tipos micro 19/21 %, reducida dimensión 23 %, general 25 % y nueva creación 15 %, sin determinar la fecha de inicio del período ni comprobar la vigencia del tipo.
- Norma: art. 27 LIS sobre período impositivo y art. 29 LIS, junto con disposiciones transitorias que establecen tipos por períodos iniciados en años concretos. Los tipos transitorios no pueden extrapolarse a otros ejercicios sin comprobación.
- Impacto: el backend no puede impedir que se envíe una duración de 12 meses correspondiente a un ejercicio distinto de 2026 y calcule con la escala fijada para 2026. La etiqueta de la interfaz no sustituye a una validación de servidor.
- Acción segura: incorporar fecha de inicio y fin, derivar el ejercicio y la duración real en servidor, validar períodos admitidos y seleccionar los tipos desde una tabla normativa versionada por fecha. Rechazar cualquier período no soportado.
- Pruebas: períodos iniciados 2025, 2026 y 2027; inicio y fin en años distintos; período corto; ejercicio coincidente con año natural y ejercicio partido; período de 12 meses iniciado en ejercicio distinto de 2026.
- Fuente: arts. 27 y 29 y DT 44.ª LIS, BOE: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

## 34. Estado de la novena fase

La revisión del backend de `main` confirma tres límites adicionales: (i) la calificación patrimonial depende de una selección declarativa y no se calcula; (ii) el tipo manual admite un rango matemático sin validar su fundamento jurídico; y (iii) el servidor no recibe ejercicio ni fechas aunque aplica tipos anunciados para 2026. SOC-037 es especialmente relevante porque la validación del ejercicio debe residir en el servidor, no únicamente en el texto de la interfaz.

No se han modificado el motor, la interfaz ni las funciones desplegadas. Se ha añadido documentación de auditoría a la rama aislada. No se han ejecutado pruebas Deno, integración Supabase ni navegador.


## 35. Décima fase — correspondencia con casillas del Modelo 200 y bases imponibles negativas

### SOC-038 — Resultado agregado no conciliable con las casillas oficiales de liquidación
- Severidad: MEDIA-ALTA.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades-premium.js`, `calculadora-sociedades.html`, `premium-sociedades-calculate/index.ts).
- Evidencia: el backend devuelve `gross`, `creditsApplied`, `liquid` y `balance`; el cliente presenta «Cuota íntegra», «Deducciones y bonificaciones», «Cuota líquida» y «Saldo final». No genera un cuadro de conciliación con las casillas oficiales ni diferencia la cuota íntegra ajustada positiva (00582), cuota líquida mínima (00619), cuota líquida (00592), cuota del ejercicio (00599), cuota diferencial (00611/00612) y resultado final (00621/00622). Tampoco desglosa las retenciones por clase y las imputadas por AIE/UTE ni los pagos fraccionados por períodos.
- Norma y referencia oficial: el Manual práctico de Sociedades 2025 de AEAT estructura la liquidación en páginas 14 y 14 bis y distingue esas magnitudes/casillas; art. 30 bis regula la cuota líquida mínima y art. 41 la deducción de retenciones, ingresos a cuenta y pagos fraccionados.
- Impacto: el saldo matemático de este simulador no se puede trasladar directamente a una casilla concreta ni cotejar de forma completa con la declaración oficial. El sistema advierte que es una simulación, pero su presentación como «liquidación estimada» puede inducir a confundir conceptos que legalmente son distintos.
- Acción segura: añadir una hoja de conciliación que muestre por separado cada etapa, su fórmula, casilla de referencia y fuente del importe; identificar las partidas no calculadas y no asignar número de casilla cuando no exista información suficiente. Mantener el aviso de que no genera ni presenta un Modelo 200.
- Pruebas: cuota íntegra con bonificaciones; cuota líquida mínima superior a cuota calculada; retenciones superiores a cuota líquida; tres pagos fraccionados; resultado a devolver; imputaciones AIE/UTE; incremento por pérdida de beneficios fiscales e intereses de demora.
- Fuentes: Manual práctico Sociedades 2025, capítulos 5 y 6 y anexo Modelo 200: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025.html ; art. 41 LIS: https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328

### SOC-039 — La base imponible negativa se convierte en cero y se pierde su importe fiscal
- Severidad: ALTA para entidades con base imponible negativa.
- Estado: DEFECTO DE CÁLCULO CONFIRMADO EN MAIN.
- Componentes: `supabase/functions/premium-sociedades-calculate/index.ts`, `calculadora-sociedades-premium.js).
- Evidencia: el backend calcula `afterReserve = Math.max(0, preBase - reserve)` y `taxableBase = Math.max(0, afterReserve - losses)`. Cuando `preBase` es negativa, el motor la sustituye por cero; no devuelve una base imponible negativa ni el saldo fiscal negativo del período. Si se introduce una BIN aplicada en un período con base negativa, el límite calculado también fuerza el resultado de compensación a cero, pero no conserva la base negativa del ejercicio.
- Norma: la casilla [00550] del Modelo 200 recoge la base imponible previa a reserva y compensación incluso cuando sea cero o negativa; la casilla [00552] debe reflejar igualmente el importe negativo cuando proceda. La base imponible negativa podrá compensarse con rentas positivas de períodos siguientes conforme al art. 26 LIS.
- Impacto: la salida no representa la liquidación fiscal de una entidad con pérdidas. Aunque la cuota resulte cero, omitir el importe negativo impide conciliar la declaración y llevar el control de BIN generada en el ejercicio.
- Acción segura: conservar los importes con signo: base previa, reserva aplicable (cero si no hay base positiva), compensación de BIN (cero si la base previa es no positiva) y base imponible final negativa. Separar «BIN generada en el ejercicio» de «BIN de ejercicios anteriores aplicada» y mantener un registro por ejercicio de origen, importe pendiente y vencimiento/condiciones de disponibilidad. Nunca convertir una base negativa en cero para fines informativos o de trazabilidad.
- Pruebas: base previa -100.000 €; base previa 0 €; base previa positiva consumida por ajustes; base positiva reducida por reserva; BIN anteriores en presencia de base negativa; base final negativa después de ajustes; ejercicio siguiente con compensación parcial.
- Fuente: Manual práctico Sociedades 2025, cálculo de la base imponible después de reserva y compensación, que ordena [00550], [01032], [00547] y [00552] y exige conservar el signo negativo: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-05-liquidacion-is-determinacion-imponible/bi-despues-reserva-capitalizac-compensac-00552/calculo-bi-despues-reserva-capitalizac-neg.html

## 36. Estado de la décima fase

Se identifica un defecto material adicional en `main`: las bases imponibles negativas del período se truncan a cero, por lo que el simulador no conserva la base negativa que debe figurar en Modelo 200 y servir de origen a BIN futuras. SOC-038 es una limitación de conciliación/presentación, mientras SOC-039 sí afecta al valor fiscal devuelto para casos con resultado negativo.

No se ha aplicado todavía una corrección de código. Se ha actualizado únicamente el documento de auditoría en la rama aislada. No se ha desplegado ni modificado producción. Sin Deno check, integración Supabase ni pruebas de navegador en esta fase.


## 37. Undécima fase — precisión del tratamiento de BIN y reservas fiscales

### Aclaración normativa vinculante para SOC-039
La formulación de SOC-039 se precisa para evitar una interpretación errónea: no se trata de permitir que la compensación de BIN antiguas deje negativa la base imponible. El defecto confirmado es que el motor trunca la propia base fiscal negativa del ejercicio.

Según el Manual AEAT 2025:
- [00550] conserva el resultado fiscal previo con su signo, también si es negativo.
- Si [00550] es cero o negativa, [00547] (BIN de ejercicios anteriores aplicadas) debe ser cero.
- En ese supuesto, [00552] conserva el importe cero o negativo de [00550].
- Si [00550] es positiva, se aplica la reserva de capitalización y después la compensación de BIN anteriores, sin que esta compensación pueda dejar [00552] negativa.

El código actual hace `Math.max(0, preBase - reserve)` y `Math.max(0, afterReserve - losses)`, con lo que transforma la base fiscal negativa en cero. La corrección debe mantener [00550]/[00552] negativas en ese supuesto y bloquear BIN anteriores cuando [00550] no sea positiva. Referencia AEAT: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-05-liquidacion-is-determinacion-imponible/bi-antes-reserva-capitalizac-compensac-00550/calculo-bi-antes-reserva-capitalizac-neg.html y https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-05-liquidacion-is-determinacion-imponible/bi-despues-reserva-capitalizac-compensac-00552/calculo-bi-despues-reserva-capitalizac-neg.html.

### SOC-040 — No existe módulo de reserva de nivelación ni de reversión de saldos pendientes
- Severidad: ALTA para entidades que aplican o deben revertir el incentivo del art. 105 LIS.
- Estado: AUSENCIA FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts`.
- Evidencia: el formulario y payload recogen reserva de capitalización y BIN, pero no contienen reserva de nivelación, saldos pendientes por ejercicio, adiciones obligatorias de ejercicios anteriores, dotación de reserva indisponible ni regularización por incumplimiento. La salida tampoco calcula la base imponible después de nivelación [01330].
- Norma: art. 105 LIS. El incentivo permite a entidades que cumplan los requisitos de ERD y apliquen el tipo legal correspondiente minorar hasta el 10 % de la base imponible positiva, con máximo de 1 millón de euros prorrateado si el período es inferior al año. Las cantidades minoradas se adicionan a las bases imponibles negativas de los cinco períodos siguientes hasta el importe de estas; el resto se integra al finalizar el plazo. Exige dotación de reserva indisponible. El incumplimiento determina regularización de cuota con incremento del 5 % e intereses de demora.
- Impacto: no se calcula correctamente la base imponible [01330] ni se conserva la obligación de reversión futura. Una entidad podría omitir una adición obligatoria o aplicar una reducción sin cumplir requisitos.
- Acción segura: mantener el incentivo desactivado/no calculado hasta desarrollar expediente específico: elegibilidad ERD y tipo, base positiva tras [00552], límite del 10 %, tope anual prorrateado, reserva indisponible, saldos por año de origen, adiciones por BIN de cada uno de los cinco ejercicios siguientes, integración al vencimiento y regularización [01038] por incumplimiento. Diferenciar reserva de nivelación de capitalización y BIN.
- Pruebas: entidad elegible y no elegible; base positiva y negativa; ejercicio corto; minoración máxima; BIN en cada uno de los cinco años; saldo remanente al quinto año; pérdida de ERD en años de reversión; incumplimiento de reserva y cálculo de cuota/intereses.
- Fuente: Manual práctico Sociedades 2025, reserva de nivelación y casilla [01330]: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-10-regimenes-tributarios-especiales-ii/regimen-especial-empresas-reducida-dimension/incentivos-fiscales/reserva-nivelacion.html ; https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-10-regimenes-tributarios-especiales-ii/regimen-especial-empresas-reducida-dimension/cumplimentacion-modelo-200/determinacion-bi-despues-reserva-nivelacion-200/calculo-bi-despues-reserva-nivelacion-01330.html

### SOC-041 — Reserva de capitalización: límite numérico parcial sin cálculo del incentivo elegible ni saldos
- Severidad: ALTA si se utiliza el importe calculado como validación del incentivo.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA; el control de techo existente no acredita el derecho.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `premium-sociedades-calculate/index.ts`.
- Evidencia: el backend recibe una cifra manual `capitalizationReserve` y solo comprueba que no supere `preBase`. La auditoría ya documentó un techo parcial 20/25 %, pero no calcula incremento elegible de fondos propios, porcentaje 20/23/26,5/30 % según plantilla, mantenimiento, dotación formal ni reducciones pendientes. Tampoco distingue ejercicios de generación y aplicación de importes pendientes.
- Norma: art. 25 LIS y Manual AEAT 2025. Para períodos iniciados desde 2025, la reducción parte del 20 % del incremento de fondos propios, con porcentajes incrementados del 23 %, 26,5 % o 30 % si aumenta la plantilla en los tramos legales y se mantiene el incremento durante tres años. El límite es 20 % de la base positiva previa (25 % si INCN de los 12 meses anteriores es inferior a 1 millón). Las cantidades no aplicadas por insuficiencia pueden aplicarse en los dos períodos siguientes, respetando los límites.
- Impacto: el usuario puede introducir una reducción arbitraria dentro del techo de base previa, sin que el servidor compruebe si existe incremento de fondos propios ni si el porcentaje o saldo pendiente son correctos.
- Acción segura: etiquetar el campo como importe calculado externamente y no validado, o implementar un expediente por ejercicio con fondos propios computables al inicio y cierre, exclusiones legales, incremento de plantilla y su mantenimiento, INCN, reserva indisponible, importe generado, aplicado y pendiente, antigüedad y límite. Mantener el rechazo cuando exceda el techo.
- Pruebas: incremento negativo/cero/positivo de fondos propios; plantilla sin incremento y tramos 2–5 %, 5–10 % y >10 %; INCN inferior/igual/superior a 1 millón; base insuficiente; saldos pendientes de dos ejercicios; incumplimiento del mantenimiento o indisponibilidad.
- Fuente: Manual práctico Sociedades 2025, cálculo y requisitos de reserva de capitalización: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-05-liquidacion-is-determinacion-imponible/bi-despues-reserva-capitalizac-compensac-00552/reserva-capitalizacion/calculo-incentivo.html ; https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-05-liquidacion-is-determinacion-imponible/bi-despues-reserva-capitalizac-compensac-00552/reserva-capitalizacion/requisitos.html

## 38. Estado de la undécima fase

Se ha afinado SOC-039 conforme al Manual AEAT: conservar [00550] y [00552] negativas cuando proceda, con [00547]=0; no aplicar BIN antiguas a una base previa no positiva. Se añaden SOC-040 y SOC-041 por ausencia de reserva de nivelación y por cálculo incompleto de reserva de capitalización.

La limitación del motor en esta fase queda documentada, pero no corregida en código. No se ha modificado ni desplegado producción. No se han ejecutado pruebas Deno, integración Supabase ni navegador.


### SOC-042 — El pago mínimo del Modelo 202 no se concilia con el resultado contable corregido de las casillas oficiales
- Severidad: ALTA para contribuyentes obligados al pago mínimo del art. 40.3.
- Estado: LIMITACIÓN DE CÁLCULO CONFIRMADA.
- Componentes: `calculadora-202.js`, `calculadora-202.html`, `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: el endpoint recibe un único importe `accounting` y calcula `minimumPayment = max(0, accounting * 0.23 - prior)` cuando INCN alcanza 10 millones. No recibe por separado el resultado contable después del IS y del Impuesto Complementario (casilla 04), aumentos/disminuciones por IS e IC, correcciones fiscales adicionales ni los componentes que forman la base de referencia del mínimo. El frontend tampoco etiqueta de forma inequívoca que `accounting` debe corresponder al resultado contable acumulado de los 3/9/11 primeros meses, después del IS e IC, y ajustado conforme a la hoja del Modelo 202.
- Norma y referencia: Manual AEAT Modelo 202 2025 y siguientes, modalidad 40.3: casilla 04 resultado contable después del IS e IC; casillas 05/06 correcciones por IS; casillas 37/07 y 08 y 67 correcciones adicionales; casillas 38/39 totales; casilla 13 base imponible previa. El mínimo del 23 % se calcula sobre el resultado positivo de pérdidas y ganancias del período de 3, 9 u 11 meses, determinado conforme a normativa contable, y se minora exclusivamente en pagos fraccionados anteriores del mismo período impositivo. Hay exclusiones y especialidades, entre ellas entidades navieras en tonelaje.
- Impacto: una cifra contable no reconciliada puede provocar un pago mínimo incorrecto. Restar `prior` es adecuado en términos generales, pero no corrige una base contable de partida mal definida ni contempla las especialidades legales.
- Acción segura: desglosar los campos oficiales y calcular casillas intermedias, o mantener el importe como dato manual previamente conciliado y exigir confirmación explícita de que corresponde al resultado contable acumulado correcto. Separar el cálculo del porcentaje ordinario del pago mínimo. Añadir ruta de exclusiones/especialidades y bloquear el cálculo automático cuando se marque régimen de tonelaje u otra excepción.
- Pruebas: INCN inferior e igual/superior a 10 millones; resultados contables positivos, cero y negativos; ajustes IS/IC positivos y negativos; primer, segundo y tercer pago; período partido; pagos anteriores superiores al mínimo; régimen de tonelaje; conciliación de casillas 04–13 del Modelo 202.
- Fuente: Manual AEAT modalidad 40.3 y casillas de liquidación: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-15-pago-fraccionado-is-2026/pago-fraccionado-is-2026/calculo-importe-pago-fraccionado/b-calculo-pago-fraccionado-modalidad-lis.html ; instrucciones Modelo 202 2025 y siguientes: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html

## 39. Estado de la duodécima fase

Se ha extendido la revisión al Modelo 202 frente a las instrucciones AEAT 2025 y siguientes. SOC-042 documenta que el pago mínimo del 23 % utiliza una única cifra contable sin desglose ni conciliación con las casillas 04–13 del modelo, y que el motor no puede verificar el corte temporal 3/9/11 meses ni las especialidades a partir de ese dato agregado. El endpoint permanece sin cambios.



## 40. Decimotercera fase — revisión de períodos, tipos múltiples y modalidad 40.2 del Modelo 202

### SOC-043 — Modalidad 40.3: el motor no admite bases separadas por tipo de gravamen
- Severidad: ALTA cuando la entidad tenga rentas sometidas a más de un tipo.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA EN LA RAMA AUDITADA.
- Componentes: `calculadora-202.html`, `calculadora-202.js`, `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: el formulario recoge una sola base imponible acumulada y un único tipo de gravamen; el endpoint calcula un único porcentaje y una única cuota. No existen tramos separados ni distribución de bases por tipos. Las instrucciones oficiales prevén expresamente varios tipos y bases separadas (casillas [20], [23], [61] y [64]), respetando el orden de los tipos declarados. La regla de porcentaje 5/7 o 19/20 debe aplicarse a cada tipo y tramo que corresponda, con sus redondeos legales.
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, apartado 4.B.2, casillas de bases por tipo y cálculo de porcentajes.
- Impacto: una entidad con rentas sujetas a varios tipos no puede obtener una estimación fiable usando un tipo único; puede producir una cuota distinta de la liquidación oficial.
- Acción segura: mientras no exista desglose por tipo, bloquear el cálculo automático cuando se marque «otras entidades con posibilidad de aplicar más de un tipo» o cuando se introduzca más de un tipo. En la futura implementación, registrar cada tramo, base, tipo, porcentaje resultante y cuota por separado.
- Pruebas: dos, tres y cuatro tipos; tramos con porcentajes resultantes iguales y diferentes; entidades con actividad general y régimen naviero; bases cero/negativas y redondeos por exceso/defecto.
- Fuente: https://www3.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html (apartados de claves [20], [23], [61], [64]).

### SOC-044 — El ejercicio seleccionado en la interfaz no se transmite ni valida en el servidor
- Severidad: ALTA para períodos distintos de 2026.
- Estado: DEFECTO DE VALIDACIÓN CONFIRMADO EN EL CÓDIGO AUDITADO.
- Componentes: `calculadora-202.html`, `calculadora-202.js`, `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: la interfaz ofrece un selector de ejercicio (2026/2027), pero el payload JavaScript no envía `m202-year`; el endpoint tampoco recibe ni valida ejercicio o fecha de inicio. El servidor calcula porcentajes y mínimo a partir de INCN, tipo y demás importes sin poder comprobar qué normativa temporal corresponde. Las instrucciones oficiales requieren consignar el ejercicio y la fecha de inicio del período impositivo.
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, apartado «Devengo», ejercicio y fecha de inicio; art. 27 y 29 LIS y disposiciones transitorias aplicables.
- Impacto: el usuario puede seleccionar 2027 y recibir el cálculo basado en reglas fijas del endpoint sin que el servidor detecte la discrepancia. La etiqueta de la interfaz no constituye validación jurídica.
- Acción segura: incluir ejercicio y fechas de inicio/fin en el payload; derivar en servidor el período y la normativa aplicable desde una tabla versionada; rechazar ejercicios sin reglas verificadas. No confiar en el ejercicio enviado por el cliente sin validación de fechas.
- Pruebas: ejercicio 2025, 2026 y 2027; inicio de período en año distinto del de presentación; ejercicios partidos; fechas imposibles; cambio de ejercicio manteniendo los mismos importes.
- Fuente: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html

### SOC-045 — Se excluyen los períodos impositivos no coincidentes con el año natural
- Severidad: MEDIA por ausencia funcional; ALTA si se intenta eludir el bloqueo y utilizar una base de corte incorrecta.
- Estado: LIMITACIÓN FUNCIONAL EXPLÍCITA CONFIRMADA.
- Componentes: `calculadora-202.html`, `calculadora-202.js`, `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: la interfaz informa que el simulador solo cubre períodos coincidentes con el año natural y el endpoint rechaza `noncalendar === true`. Sin embargo, la AEAT contempla expresamente para modalidad 40.3 el cálculo sobre la parte de base imponible correspondiente a los días transcurridos desde el inicio del período impositivo hasta el día anterior al inicio de cada período de ingreso (abril, octubre y diciembre).
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, apartado «Cálculo de la base del pago fraccionado», y manual práctico de Sociedades 2025.
- Impacto: la herramienta no atiende a sociedades con ejercicio partido; no es un error de cuota para las solicitudes rechazadas, pero sí una carencia funcional relevante y no debe presentarse como calculadora universal.
- Acción segura: mantener el rechazo y el aviso visibles hasta implementar fechas reales, cálculo por días y cortes de período. Nunca sustituirlo por una aproximación de meses.
- Pruebas: ejercicios 1 julio–30 junio; 1 octubre–30 septiembre; pagos de abril, octubre y diciembre; año bisiesto; fechas límite y día anterior al inicio del período de ingreso.
- Fuente: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html

### SOC-046 — Modalidad 40.2: la anualización de períodos cortos se deja íntegramente a un dato manual
- Severidad: MEDIA-ALTA.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA EN LA CALCULADORA GRATUITA.
- Componentes: `calculadora-202.html`, `calculadora-202.js`.
- Evidencia: el usuario introduce una sola «Base del pago fraccionado», la duración del último período en meses y marca una casilla declarando que ya incorporó la parte proporcional de períodos anteriores. El cálculo aplica directamente el 18 % a ese importe. No recoge las cuotas de cada período anterior ni calcula la suma algebraica hasta cubrir al menos 365 días, ni el prorrateo del período más remoto cuando el conjunto supera 365 días.
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, clave [01], que exige sumar algebraicamente las cuotas de los períodos impositivos considerados hasta abarcar un mínimo de 365 días y prorratear el período más remoto si se excede.
- Impacto: el cálculo es correcto únicamente si el importe introducido ya ha sido calculado y revisado fuera de la herramienta. La casilla de confirmación no verifica el cálculo ni evita errores de anualización.
- Acción segura: renombrar el campo como «Base 40.2 anualizada y previamente conciliada» y mantener el aviso; o desarrollar una tabla de períodos con fechas, cuotas y días computables para que el servidor realice la suma algebraica y el prorrateo. No inferir anualización a partir del número de meses.
- Pruebas: período base de 365 días; períodos de 6, 9 y 11 meses; suma de dos períodos que supera 365 días; cuota negativa en período anterior; período remoto parcialmente computable; fusión y supuestos AIE/UTE.
- Fuente: https://www3.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html, claves [01] y [03].

## 41. Estado de la decimotercera fase

La revisión de los componentes del Modelo 202 añade cuatro limitaciones concretas: ausencia de tramos de tipo múltiples en 40.3; selector de ejercicio no transmitido ni validado en backend; exclusión explícita de ejercicios partidos; y anualización manual no comprobada en 40.2. Se han contrastado con las instrucciones oficiales AEAT «Modelo 202. Instrucciones 2025 y siguientes».

No se ha cambiado el motor, la interfaz ni la configuración de producción. Esta fase es documental y de auditoría. No se han ejecutado pruebas Deno, integración Supabase, pruebas de navegador ni validación de liquidaciones reales. Los hallazgos no equivalen a una certificación fiscal del simulador.



### SOC-047 — El campo de resultado contable del Modelo 202 rechaza importes negativos
- Severidad: MEDIA-ALTA.
- Estado: DEFECTO DE VALIDACIÓN CONFIRMADO EN EL ENDPOINT.
- Componentes: `supabase/functions/premium-modelo202-calculate/index.ts`, `calculadora-202.html`.
- Evidencia: la función común `n()` rechaza cualquier valor inferior a cero y se utiliza también para validar `accounting`. Por ello, el endpoint devuelve error cuando el resultado contable acumulado es negativo. La interfaz también fija `min="0"` y etiqueta el dato como positivo. Sin embargo, la base de referencia del pago mínimo parte del resultado positivo de pérdidas y ganancias; cuando no existe resultado positivo, el mínimo no puede generar una cantidad positiva. Una base fiscal acumulada positiva puede coexistir con un resultado contable negativo por ajustes fiscales.
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, clave [33] y disposición adicional decimocuarta LIS: el mínimo se refiere al resultado positivo de la cuenta de pérdidas y ganancias del período computado, con las exclusiones previstas.
- Impacto: el simulador no permite calcular la modalidad 40.3 en escenarios contables negativos aunque el pago por porcentaje pueda resultar procedente a partir de la base imponible fiscal. El usuario puede verse obligado a falsear el dato para continuar.
- Acción segura: separar la validación de importes no negativos de la validación del resultado contable firmado; aceptar valores negativos en `accounting` y calcular la base del mínimo como cero cuando no haya resultado positivo, sin alterar el cálculo ordinario por porcentaje. La interfaz debe permitir signo negativo y explicar el tratamiento.
- Pruebas: resultado contable -100.000 €, 0 €, +100.000 €; base fiscal positiva con resultado contable negativo; base fiscal negativa con resultado contable positivo; y pagos previos superiores al mínimo.
- Fuente: https://www3.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html, claves [13], [32] y [33].

### SOC-048 — No se contempla el importe ingresado en una declaración anterior del mismo período cuando se presenta una complementaria
- Severidad: MEDIA-ALTA para declaraciones complementarias.
- Estado: AUSENCIA FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-202.html`, `calculadora-202.js`, `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: el endpoint recibe `prior`, que la interfaz identifica como pagos fraccionados de períodos anteriores del mismo período impositivo, pero no existe un campo independiente para el resultado ingresado en una declaración anterior del mismo concepto y período ni un flujo de declaración complementaria. Las instrucciones oficiales del Modelo 202 denominan clave [02] al importe del pago fraccionado ingresado previamente en la declaración que se complementa. La clave [30] no es la referencia aplicable en las instrucciones oficiales 2025 y siguientes consultadas.
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, claves [02] y [03].
- Impacto: si se usa la herramienta para una complementaria, el importe ya ingresado en la declaración que se rectifica no queda identificado ni descontado como concepto separado. La estimación no debe utilizarse para ese supuesto.
- Acción segura: declarar expresamente que no se calculan complementarias y bloquear ese supuesto; o añadir tipo de presentación, referencia/código de la declaración anterior e importe ingresado, validando que corresponde al mismo concepto y período y descontándolo en la etapa legal correcta.
- Pruebas: primera declaración; complementaria con ingreso previo; complementaria con resultado previo cero; declaración previa sin ingreso; discrepancia de período y duplicidad de pagos.
- Fuente: https://www3.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html, claves [30] a [32].

## 42. Estado de la decimocuarta fase

Se añaden SOC-047 y SOC-048: el servidor rechaza resultados contables negativos aunque el cálculo del mínimo debe partir únicamente de un resultado positivo, y el motor no separa los pagos fraccionados previos de la cantidad ya ingresada en una declaración anterior del mismo período cuando se presenta una complementaria. Ambos supuestos quedan fuera de un uso fiable del simulador hasta su corrección o bloqueo explícito.



### SOC-049 — La etiqueta del resultado contable contradice la casilla oficial que el formulario debe recoger
- Severidad: ALTA por riesgo de introducir una magnitud contable distinta de la exigida.
- Estado: DEFECTO DE INTERFAZ CONFIRMADO.
- Componentes: `calculadora-202.html`, `calculadora-202.js`, `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: el formulario etiqueta el campo como «Resultado contable positivo acumulado antes de IS». Las instrucciones oficiales del Modelo 202 describen la casilla [04] como resultado de pérdidas y ganancias después del Impuesto sobre Sociedades y del Impuesto Complementario. El mismo valor se remite al backend como `accounting` y se utiliza para calcular el mínimo del 23 %. La etiqueta actual puede llevar al usuario a introducir el resultado antes del impuesto, que no es el dato que la casilla [04] solicita.
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, clave [04] (resultado contable después del IS y del IC) y clave [33] (mínimo a ingresar calculado sobre el resultado positivo de pérdidas y ganancias, con exclusiones legales).
- Impacto: el motor puede calcular el mínimo a partir de una magnitud contable diferente de la que se documenta en el modelo, incluso aunque el usuario introduzca correctamente la cifra que la interfaz le pide.
- Acción segura: corregir la etiqueta y ayuda contextual para identificar con precisión el resultado contable acumulado del período computado después del IS y del IC, distinguirlo de la base imponible fiscal [13] y del resultado contable usado para el mínimo [33], y pedir confirmación de las exclusiones aplicables. No reutilizar un mismo dato para magnitudes distintas sin conciliación explícita.
- Pruebas: resultado contable antes/después de IS; ajuste por Impuesto Complementario; diferencia entre resultado contable y base imponible fiscal; resultado positivo con exclusiones y resultado negativo.
- Fuente: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-15-pago-fraccionado-is-2026/pago-fraccionado-is-2026/calculo-importe-pago-fraccionado/b-calculo-pago-fraccionado-modalidad-lis.html (casilla [04]); https://www3.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html (claves [04] y [33]).

## 43. Estado de la decimoquinta fase

Se detecta una contradicción adicional entre el formulario y las instrucciones oficiales: el campo utilizado para el mínimo se solicita como resultado contable «antes de IS», mientras que la casilla [04] oficial recoge el resultado después del IS y del Impuesto Complementario. Se añade SOC-049 y se mantiene el bloqueo de uso del Modelo 202 como liquidación validada hasta que las magnitudes estén separadas y conciliadas.



### SOC-050 — La calculadora gratuita bloquea indebidamente el INCN exactamente igual a 6.000.000 €
- Severidad: MEDIA-ALTA.
- Estado: DEFECTO DE UMBRAL CONFIRMADO EN MAIN.
- Componentes: `calculadora-202.js`, `calculadora-202.html`.
- Evidencia: el flujo gratuito 40.2 rechaza el cálculo cuando `t >= 6000000` y muestra que la modalidad 40.3 es obligatoria con INCN de «al menos 6 millones». Las instrucciones oficiales dicen que la modalidad 40.3 es obligatoria cuando la cifra de negocios es **superior** a 6.000.000 €. Por tanto, el límite exacto no activa por sí solo la obligatoriedad; puede existir opción voluntaria por 40.3, pero no se debe bloquear 40.2 solo por igualdad.
- Norma y referencia: art. 40.3 LIS e instrucciones AEAT Modelo 202 2025 y siguientes, apartado B: «superior a 6.000.000 de euros».
- Impacto: una entidad con INCN exactamente 6.000.000 € no puede utilizar la modalidad 40.2 en el simulador gratuito aunque la obligatoriedad legal no nace de la igualdad exacta.
- Acción segura: cambiar la condición del cliente gratuito a `t > 6000000`; mantener separado el supuesto de opción voluntaria por 40.3 y las demás circunstancias que puedan obligar a esa modalidad. Asegurar que los textos del cliente, Premium y servidor usan el mismo operador legal.
- Pruebas: 5.999.999,99 €; 6.000.000,00 €; 6.000.000,01 €; entidad que optó voluntariamente por 40.3 con INCN igual a 6m; entidad naviera por tonelaje.
- Fuente: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html

### SOC-051 — El Modelo 202 no permite introducir el pago ingresado en la declaración anterior al presentar una complementaria
- Severidad: MEDIA-ALTA para declaraciones complementarias.
- Estado: AUSENCIA FUNCIONAL CONFIRMADA EN CLIENTE Y ENDPOINT.
- Componentes: `calculadora-202.js`, `calculadora-202.html`, `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: el payload contiene `prior`, mostrado como pagos fraccionados anteriores del mismo período impositivo, pero no envía un indicador de declaración complementaria ni el importe ingresado en la autoliquidación anterior. El endpoint solo descuenta `prior` de la cuota calculada. Las instrucciones oficiales asignan a la clave [02] el pago fraccionado previamente ingresado cuando la declaración actual es complementaria; ese importe se resta del resultado calculado en clave [03].
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, claves [02] y [03].
- Impacto: una complementaria no puede estimarse de forma correcta con el campo de pagos de períodos anteriores, porque son conceptos distintos. Se podría descontar dos veces o no descontar el importe previo.
- Acción segura: bloquear expresamente las complementarias hasta disponer de flujo separado. Si se implementa, incorporar indicador de complementaria, código electrónico de la declaración anterior e importe ingresado [02], mantener separado `prior` (pagos anteriores del mismo período en 40.3) y aplicar cada importe solo en su casilla/modalidad legal.
- Pruebas: primera declaración; complementaria con ingreso anterior; complementaria con importe anterior cero; importe previo mayor que la cuota recalculada; discrepancia de modalidad y período.
- Fuente: https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html (clave [02]).

## 44. Estado de la decimosexta fase

La revisión del código de la modalidad gratuita 40.2 ha confirmado un error de frontera: el cliente bloquea INCN exactamente igual a 6 millones aunque la obligatoriedad del art. 40.3 se activa por superar esa cifra. Se añade SOC-050. También se concreta el defecto de complementarias: el campo ausente corresponde a la clave [02] oficial del Modelo 202, no a una clave [31]; se corrige la referencia normativa de SOC-048 y se añade SOC-051 para separar esta carencia del simple descuento de pagos previos en modalidad 40.3.

La revisión se mantiene documental. No se ha modificado el simulador ni se ha desplegado código.


### SOC-052 — Retenciones, ingresos a cuenta y pagos fraccionados se agrupan sin conciliación por concepto
- Severidad: MEDIA-ALTA.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA EN CLIENTE Y ENDPOINT.
- Componentes: `calculadora-sociedades-premium.js`, `calculadora-sociedades.html`, `supabase/functions/premium-sociedades-calculate/index.ts`.
- Evidencia: el formulario solo recoge dos importes agregados: `withheld` («Retenciones e ingresos a cuenta») e `installments` («Pagos fraccionados Modelo 202»). El servidor calcula `balance = liquid - withheld - installments`. No desglosa retenciones ordinarias, imputaciones de AIE/UTE, retenciones de premios de loterías y apuestas ni distribución entre Administración del Estado y Diputaciones Forales/Navarra. Tampoco muestra una secuencia verificable de cuota del ejercicio [00599], pagos fraccionados por Administración [00601]-[00606] y cuota diferencial [00611]/[00612].
- Norma y referencia: Manual práctico Sociedades 2025, capítulo 6 (determinación de cuota líquida, cuota del ejercicio, cuota diferencial y resultado); el esquema AEAT separa las retenciones e ingresos a cuenta de los pagos fraccionados y calcula la cuota diferencial después de la cuota del ejercicio.
- Impacto: una cifra global puede servir para una estimación aritmética si el usuario la ha conciliado previamente, pero no permite verificar que los importes corresponden al ejercicio, concepto y Administración correctos ni reproducir las casillas oficiales.
- Acción segura: conservar los campos agregados solo como importes previamente conciliados y advertirlo junto a ellos; o desarrollar subregistros por concepto, ejercicio, entidad pagadora/imputadora y Administración, con conciliación explícita de [00599], [00601]-[00606] y [00611]/[00612]. Bloquear el resultado oficial cuando falten esos datos.
- Pruebas: solo retenciones; solo pagos fraccionados; ambos; AIE/UTE; premios; distribución Estado/Forales; pagos de otro ejercicio; importe duplicado o no acreditado.
- Fuente: https://sede.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/Sociedades/Manual_Sociedades_2025.pdf (capítulo 6, esquema de liquidación y cuota diferencial).

### SOC-053 — No existe fase de ajustes finales entre cuota diferencial y resultado de la autoliquidación
- Severidad: MEDIA para contribuyentes con regularizaciones o abonos; BAJA en supuestos ordinarios sin ajustes, porque la interfaz sí advierte que el saldo se muestra «antes de otras regularizaciones».
- Estado: AUSENCIA FUNCIONAL CONFIRMADA.
- Componentes: `calculadora-sociedades-premium.js`, `calculadora-sociedades.html`, `supabase/functions/premium-sociedades-calculate/index.ts`.
- Evidencia: el endpoint termina el cálculo en `liquid - withheld - installments`; no recibe ni calcula incrementos por pérdida de beneficios fiscales de ejercicios anteriores, incumplimientos SOCIMI, intereses de demora, importes vinculados a devoluciones/ingresos de declaraciones originarias ni abonos de deducciones I+D+i o producciones audiovisuales. El cliente presenta ese saldo como «Saldo orientativo a ingresar / devolver».
- Norma y referencia: Manual práctico Sociedades 2025, esquema de liquidación del capítulo 6 y apartado de resultado de la autoliquidación; el esquema AEAT sitúa ajustes finales después de la cuota diferencial y antes del líquido a ingresar o devolver.
- Impacto: el saldo puede no coincidir con el resultado de la autoliquidación cuando exista cualquiera de esos conceptos. La denominación «saldo final» puede inducir a pensar que ya incorpora todos los ajustes.
- Acción segura: renombrar el resultado como «saldo parcial antes de ajustes finales no incluidos» y mostrar una advertencia junto al importe; alternativamente implementar campos separados con validación legal, límites y trazabilidad documental. No inferir que el importe negativo es una devolución definitiva ni que el positivo es la deuda final exigible.
- Pruebas: ausencia de ajustes; pérdida de beneficios; regularización SOCIMI; intereses; devolución/ingreso originario; abono I+D+i; producciones audiovisuales; combinaciones y signos.
- Fuente: https://sede.agenciatributaria.gob.es/static_files/Sede/Biblioteca/Manual/Practicos/Sociedades/Manual_Sociedades_2025.pdf (página 57 y capítulo 6).

### SOC-054 — No hay expediente de autoliquidación rectificativa del Modelo 200
- Severidad: MEDIA-ALTA cuando se pretenda corregir una declaración presentada.
- Estado: AUSENCIA FUNCIONAL CONFIRMADA EN EL SIMULADOR.
- Componentes: `calculadora-sociedades.html`, `calculadora-sociedades-premium.js`, `supabase/functions/premium-sociedades-calculate/index.ts`.
- Evidencia: no se recoge si el cálculo corresponde a una primera autoliquidación o a una rectificativa; tampoco número de justificante de la declaración anterior, motivo de rectificación, resultado anterior ni importes de ingreso/devolución previos. El endpoint calcula una liquidación ordinaria aislada y no dispone de las casillas [01578]-[01585] ni de la casilla de rectificación [00866].
- Norma y referencia: Manual práctico Sociedades 2025, capítulo 6, apartado «Rectificativa»; AEAT exige marcar la autoliquidación rectificativa, identificar el justificante de la anterior e informar el motivo, y cumplimentar los importes que correspondan a los resultados previos.
- Impacto: el simulador no puede determinar el resultado de una rectificativa ni conciliar lo ya ingresado o devuelto. Recalcular el impuesto sin incorporar la declaración anterior puede generar una diferencia errónea.
- Acción segura: declarar expresamente que el simulador solo calcula escenarios de primera liquidación y bloquear/derivar las rectificativas; o implementar expediente específico con identificación de la declaración previa, motivo, importes anteriores por Administración y cálculo separado de la rectificación. No reutilizar el campo de pagos fraccionados para importes de la declaración originaria.
- Pruebas: primera autoliquidación; rectificativa con ingreso anterior; con devolución anterior; menor ingreso; mayor ingreso; mayor devolución; rectificación por discrepancia de criterio; Administración estatal y foral.
- Fuente: https://sede.agenciatributaria.gob.es/Sede/impuesto-sobre-sociedades/campana-sociedades/autoliquidacion-rectificativa.html y https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-06-liquidacion-is-determinacion-tributaria/rectificativa/cumplimentacion-modelo-200-casillas-01578-01584.html

## 17. Estado de la decimoséptima fase

La revisión del tramo final del Modelo 200 confirma tres carencias adicionales: los pagos a cuenta se introducen como dos cifras globales sin conciliación por concepto/Administración (SOC-052); el motor no contempla los ajustes finales posteriores a la cuota diferencial (SOC-053); y no dispone de expediente para autoliquidaciones rectificativas (SOC-054). Los hallazgos se clasifican como limitaciones funcionales del simulador, no como prueba de que una liquidación oficial presentada sea incorrecta.

La comprobación se ha realizado mediante lectura estática de los archivos de `main` y contraste con el Manual práctico Sociedades 2025 y la información oficial AEAT sobre autoliquidación rectificativa. No se han modificado los archivos funcionales, ni se ha ejecutado Deno check, integración, navegador o pruebas dinámicas. No se ha desplegado ni alterado producción.


### SOC-055 — La modalidad 40.2 no identifica ni verifica el período del Modelo 200 que constituye la base de cada pago
- Severidad: MEDIA-ALTA.
- Estado: LIMITACIÓN FUNCIONAL CONFIRMADA EN CLIENTE Y ENDPOINT.
- Componentes: `calculadora-202.html`, `calculadora-202.js`, `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: el simulador gratuito recoge una cifra manual denominada «Base del pago fraccionado», un número de meses y una confirmación de anualización. No solicita el ejercicio/fecha de cierre del Modelo 200 del que procede la cuota, su fecha de vencimiento ni los importes de cuota, deducciones, bonificaciones y retenciones que forman la base. El endpoint Premium solo recibe `base402`, `months` y `adjusted`; no recibe la autoliquidación anual de origen ni valida que corresponda al último período cuyo plazo de declaración estaba vencido el día 1 del mes del pago.
- Norma y referencia: art. 40.2 LIS e instrucciones AEAT Modelo 202 2025 y siguientes. La base es la cuota íntegra del último período cuyo plazo de declaración estuviese vencido el día 1 del mes de abril, octubre o diciembre, minorada por deducciones, bonificaciones y retenciones/ingresos a cuenta. Si el período no tuvo duración anual, se aplica la regla de suma algebraica hasta completar 365 días. El ejemplo oficial para 2026 utiliza el ejercicio 2024 en abril y el ejercicio 2025 en octubre y diciembre.
- Impacto: una cifra aritméticamente válida puede proceder de un ejercicio incorrecto o de una liquidación todavía no vencida en la fecha legal de referencia. La casilla de confirmación de anualización no verifica la fuente ni la vigencia del Modelo 200.
- Acción segura: renombrar el campo como «Base 40.2 calculada y conciliada con el último Modelo 200 cuyo plazo estaba vencido el día 1 del mes del pago»; exigir ejercicio de origen, fecha de vencimiento, duración y justificante/hoja de conciliación. En una futura versión, derivar automáticamente el ejercicio de referencia a partir de la fecha de cada pago y de la fecha límite legal de presentación. Mantener el bloqueo de supuestos especiales (AIE/UTE, fusiones, forales y períodos cortos sin historial suficiente).
- Pruebas: pagos de abril, octubre y diciembre de 2026; ejercicio 2024/2025 según fecha de vencimiento; declaración anual presentada dentro/fuera de plazo; período partido; período corto; inicio de actividad; fusión/absorción; base negativa o cero; discrepancia entre cuota del Modelo 200 y base manual.
- Fuente: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-15-pago-fraccionado-is-2026/pago-fraccionado-is-2026/calculo-importe-pago-fraccionado/a-calculo-pago-fraccionado-modalidad-lis.html (casilla [01] y ejemplo 2026).

## 18. Estado de la decimoctava fase

El contraste del Modelo 202 con el calendario de vencimiento del Modelo 200 ha detectado una carencia distinta de la anualización de períodos cortos (SOC-046): la calculadora 40.2 no identifica qué ejercicio del Modelo 200 constituye la base legal de cada pago ni verifica que su plazo de declaración estuviese vencido el día 1 del mes correspondiente. Se documenta como SOC-055. El ejemplo oficial AEAT confirma que para pagos de abril de 2026 se toma el ejercicio 2024 y para octubre/diciembre de 2026 el ejercicio 2025.

La revisión es estática y documental. No se ha modificado código funcional ni desplegado. No se han ejecutado pruebas dinámicas de Deno, integración o navegador.


## 19. Estado de la decimonovena fase

Se ha realizado una comprobación específica de la secuencia de cálculo de la modalidad 40.3 en el endpoint Premium, contrastando las casillas [27]-[34] con las instrucciones oficiales del Modelo 202 2025 y siguientes. No se abre un nuevo hallazgo por el orden de bonificaciones, retenciones y porcentaje territorial: el endpoint rechaza expresamente la tributación conjunta con Hacienda Foral y, por tanto, el único supuesto territorial que admite es la tributación íntegra al Estado, cuyo porcentaje [29] es el 100 %. En ese escenario, restar bonificaciones y retenciones antes o después de multiplicar por el 100 % produce el mismo resultado. La secuencia de pagos previos y la comparación entre el pago porcentual y el mínimo siguen sujetas a las limitaciones ya documentadas en SOC-018, SOC-042, SOC-047, SOC-048 y SOC-051.

La revisión confirma, además, que el cálculo del mínimo del 23 % no implementa las exclusiones y especialidades de la disposición adicional decimocuarta LIS; estas continúan cubiertas por los hallazgos existentes SOC-018/SOC-042 y por el bloqueo de supuestos especiales. No se ha certificado el motor como apto para autoliquidaciones reales.

La revisión de esta fase ha sido estática y documental. No se ha modificado código funcional, no se ha desplegado, y no se han ejecutado Deno check, pruebas de integración ni pruebas de navegador. No se han alterado tablas, políticas RLS, Auth, permisos, secretos ni configuración productiva.

Fuente oficial contrastada: https://www3.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/capitulo-15-pago-fraccionado-is-2026/pago-fraccionado-is-2026/calculo-importe-pago-fraccionado/b-calculo-pago-fraccionado-modalidad-lis/calculo-resultado-cantidad-ingresar.html y https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones.html.


### SOC-056 — Redondeo binario puede truncar un medio céntimo en los cálculos del Modelo 202 (40.2 y 40.3)
- Severidad: MEDIA; afecta a importes concretos de frontera y puede infravalorar el pago fraccionado en un céntimo.
- Estado: DEFECTO ARITMÉTICO REPRODUCIDO POR PRUEBA LOCAL DEL CÁLCULO.
- Componente: `supabase/functions/premium-modelo202-calculate/index.ts`.
- Evidencia: el endpoint Premium 40.3 calcula `gross=Math.round(base*ratePercent/100*100)/100`; el simulador gratuito 40.2 calcula `Math.round(base*.18*100)/100`. La representación binaria puede dejar el resultado inmediatamente por debajo del medio céntimo y `Math.round` redondea a la baja. Casos reproducidos con las expresiones exactas: 40.3, base 1,50 € al 19 % devuelve 0,28 € en vez de 0,29 €; 14,50 € al 1 % devuelve 0,14 € en vez de 0,15 €; 7,25 € al 2 % devuelve 0,14 € en vez de 0,15 €; 2,50 € al 23 % devuelve 0,57 € en vez de 0,58 €. También afecta al 40.2 gratuito: base 1,25 € al 18 % devuelve 0,22 € en vez de 0,23 € (el producto binario evaluado equivale a 22,499999999999996 céntimos).
- Norma y referencia: instrucciones AEAT Modelo 202 2025 y siguientes, clave [03], indican dos decimales y que, si el resultado termina exactamente en medio céntimo, se redondea a la cifra superior. Las instrucciones también exigen importes en euros con dos decimales. Referencia: https://www3.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sociedades/modelo-202-is-i_____resencia-territorio-fraccionado_/instrucciones/Instrucciones-para-2025.html
- Impacto: en casos de empate exacto, el pago calculado puede quedar infravalorado un céntimo. No afecta a todos los importes, pero es una desviación objetiva de la regla de redondeo.
- Acción segura: sustituir el cálculo monetario basado en decimales binarios por aritmética decimal o entera en céntimos con redondeo half-up explícito. No basta con añadir un epsilon arbitrario sin pruebas de límites. Aplicar una función común y auditada a cuota bruta, minoraciones, pago porcentual y mínimo, comprobando que no altera importes no frontera.
- Pruebas mínimas: 40.2, 1,25 € al 18 % → 0,23 €; 40.3, 1,50 € al 19 % → 0,29 €, 14,50 € al 1 % → 0,15 €, 7,25 € al 2 % → 0,15 € y 2,50 € al 23 % → 0,58 €; valores inmediatamente inferiores/superiores al empate; cantidades elevadas; entradas negativas y máximos; comparación exacta con una referencia decimal/entera.
- No se ha modificado el endpoint ni desplegado. El hallazgo queda documentado para corrección aislada y pruebas antes de cualquier integración.


## 20. Estado de la vigésima fase

La comprobación de redondeos del Modelo 202 ha detectado y reproducido un defecto de precisión binaria en ambas modalidades: 40.2 gratuito y 40.3 Premium. Se han ejecutado las expresiones exactas de cada componente y se ha contrastado el resultado con redondeo decimal/entero al céntimo. En empates matemáticos de medio céntimo, la representación binaria puede quedar ligeramente por debajo y producir un céntimo menos. Se documenta como SOC-056. La regla de la AEAT exige dos decimales y redondeo a la cifra superior cuando el resultado queda exactamente en medio céntimo.

La corrección se mantiene pendiente: requiere aritmética decimal o entera en céntimos, pruebas de frontera y regresión sobre los importes de cuota, minoraciones y mínimo. No se ha tocado el endpoint funcional ni el cliente. No se ha desplegado ni se han alterado recursos productivos. La prueba reproducida es local y no equivale a una validación de integración.


### SOC-057 — Precisión binaria en el redondeo de cuota del Modelo 200
- Severidad: MEDIA-BAJA; defecto aritmético reproducible en importes concretos de la cuota orientativa.
- Estado: DEFECTO TÉCNICO REPRODUCIDO; la regla jurídica específica de redondeo de cada casilla debe confirmarse con el diseño/instrucciones del Modelo 200 del ejercicio antes de corregir.
- Componentes: `supabase/functions/premium-sociedades-calculate/index.ts` y `sociedades-gratis.js`.
- Evidencia: ambos componentes redondean la cuota mediante `Math.round(quota*100)/100` o equivalente. La operación binaria puede representar un empate matemático medio céntimo por debajo. Pruebas con las expresiones exactas: tipo general 25 %, base 0,58 € → el motor devuelve 0,14 € mientras el producto decimal es 0,145 €; tipo micro 19 %, base 42,50 € → devuelve 8,07 € mientras el producto decimal es 8,075 €; tipo 15 %, base 1,50 € → devuelve 0,22 € mientras el producto decimal es 0,225 €; tipo 30 %, base 0,75 € → devuelve 0,22 € mientras el producto decimal es 0,225 €.
- Impacto: la cuota mostrada puede diferir un céntimo en casos de frontera. La detección es aritmética; no se atribuye aquí una regla específica de casilla no verificada del Modelo 200.
- Acción segura: comprobar el criterio de redondeo aplicable a las casillas del Modelo 200 en el manual/diseño de registro del ejercicio y sustituir la aritmética binaria por cálculo decimal o entero en céntimos con política explícita y trazable. Evitar redondeos intermedios que alteren el saldo final.
- Pruebas mínimas: reproducir 0,58 × 25 %, 42,50 × 19 %, 1,50 × 15 % y 0,75 × 30 %; contrastar importes de cuota con el criterio oficial del ejercicio; comprobar bases de importes grandes y límites; verificar que el saldo final no cambia por acumulación de redondeos intermedios.
- No se ha modificado código funcional ni desplegado.

## 21. Estado de la vigesimoprimera fase

Se ha ampliado SOC-056 para incluir también la modalidad gratuita 40.2: 1,25 € × 18 % devuelve 0,22 € en lugar de 0,23 € por precisión binaria. El defecto afecta, por tanto, a 40.2 y 40.3 del Modelo 202.

Se ha revisado además el redondeo de cuota del Modelo 200 en los dos motores (gratuito y Premium). Se reproduce el mismo riesgo de precisión binaria en cuotas porcentuales, y se registra SOC-057 como riesgo técnico separado. Antes de corregirlo debe verificarse la regla de redondeo concreta aplicable a cada casilla del Modelo 200 para el ejercicio, evitando trasladar automáticamente la regla del Modelo 202.

La revisión ha sido estática y con pruebas locales de las expresiones JavaScript. No se ha modificado código funcional, no se ha desplegado y no se han ejecutado pruebas de integración Supabase ni de navegador.


### SOC-058 — INCN del Modelo 202 no es un dato obligatorio ni se valida como no negativo en la modalidad gratuita 40.2
- Severidad: MEDIA-ALTA por posible selección de modalidad incorrecta.
- Estado: DEFECTO DE VALIDACIÓN CONFIRMADO POR INSPECCIÓN DEL CLIENTE.
- Componente principal: `calculadora-202.html` y `calculadora-202.js`; el mismo formulario envía el dato a `premium-modelo202-calculate`.
- Evidencia corregida tras revisar el contrato de servidor: el campo `m202-turnover` tiene `min="0"` y valor inicial 0, pero no tiene atributo `required`. En el cálculo gratuito, `t=Number(turnover.value)` hace que un campo vacío se convierta en 0; la lógica solo comprueba `t>6000000` y no comprueba `turnover.value.trim()`, finitud ni valor negativo. En consecuencia, el cálculo gratuito puede continuar con el campo vacío, y también con un valor negativo escrito manualmente. En el flujo Premium, el cliente convierte el campo vacío en 0 al construir el payload (`Number(turnover.value)`), por lo que el endpoint recibe un cero aparentemente válido. Importante: el endpoint sí valida servidoramente que `turnover` sea un número finito, no negativo y dentro del máximo, mediante `n(x.turnover,"INCN")`; si se llama directamente sin el campo o con valor negativo, rechaza la petición. El defecto está en la pérdida de distinción entre campo omitido y cero real en el cliente y en la falta de validación del flujo gratuito, no en la validación numérica del endpoint.
- Impacto: una entidad con INCN superior a 6 millones podría obtener una estimación 40.2 incorrecta si deja el dato sin completar. En Premium, un INCN negativo es rechazado por el endpoint; en el cálculo gratuito, no se rechaza expresamente y la comparación `t>6000000` resulta falsa.
- Acción segura: marcar INCN como obligatorio y retirar el valor cero por defecto; comprobar `value.trim() !== ""` antes de convertirlo; validar finitud y no negatividad en la ruta gratuita. En Premium, no convertir vacío a cero: rechazarlo en el cliente y mantener la validación estricta del endpoint. Añadir pruebas de frontera 6.000.000/6.000.000,01 y de campo vacío/negativo en ambas rutas.
- No se ha modificado código funcional ni desplegado.

## 22. Estado de la vigesimosegunda fase

Se ha comprobado el control de entrada del INCN en el Modelo 202. Se registra SOC-058 porque el dato que determina la obligatoriedad de la modalidad 40.3 no es obligatorio y la modalidad gratuita 40.2 no rechaza valores negativos ni el dato omitido convertido a cero. La limitación puede provocar una estimación de modalidad incorrecta. Se requiere validación doble en cliente y servidor antes de utilizar el resultado.

La revisión ha sido estática. No se ha modificado código funcional, no se ha desplegado y no se han ejecutado pruebas de navegador ni integración. Producción permanece intacta.


## 23. Estado de la vigesimotercera fase — precisión del hallazgo SOC-058

La inspección adicional del endpoint ha afinado SOC-058 para no atribuirle un defecto que no existe en servidor. La función Premium utiliza `n(x.turnover,"INCN")`, que rechaza valores ausentes, no numéricos, infinitos, negativos o superiores al máximo. El defecto se origina antes: el cliente convierte un campo vacío en `0` al construir el payload, por lo que el servidor no puede distinguirlo de un INCN real igual a cero. La ruta gratuita también convierte vacío a cero y no rechaza explícitamente valores negativos. Se mantiene SOC-058, limitado a esos defectos de interfaz/flujo gratuito y pérdida de presencia del dato en el payload Premium.

Esta precisión reduce el alcance del hallazgo: no se considera vulnerada la validación numérica del endpoint. La corrección propuesta es conservar la ausencia como ausencia y bloquear el cálculo en ambas interfaces si no se ha informado INCN. No se ha modificado código funcional ni desplegado.


### SOC-059 — Las bases del Modelo 202 admiten ausencia de dato como base cero
- Severidad: MEDIA-BAJA; riesgo de resultado orientativo engañoso, no defecto cuando la base cero es real.
- Estado: LIMITACIÓN DE VALIDACIÓN CONFIRMADA EN LA INTERFAZ.
- Componentes: `calculadora-202.html` y `calculadora-202.js`.
- Evidencia: los campos `m202-base402` y `m202-base403` se inicializan a `value="0"`; al construir valores, el cliente utiliza `Number(input.value)`. No existe una comprobación de que el usuario haya informado expresamente la base. En 40.2, una base vacía puede convertirse en cero y mostrar pago cero; en Premium 40.3, una base 403 vacía se envía como cero, que el endpoint acepta como número válido. Cero puede ser un importe fiscal real, por lo que la solución no debe prohibirlo, sino distinguir entre cero declarado y dato omitido.
- Impacto: una omisión puede confundirse con una base realmente nula y producir una estimación de pago cero, sin advertir al usuario de que faltan datos.
- Acción segura: quitar valores cero preestablecidos en campos de datos que requieren declaración expresa; comprobar que el texto del campo no está vacío antes de convertir; permitir cero explícito; en 40.3 validar la presencia de base, tipo y magnitudes obligatorias aunque su valor real sea cero. Los importes opcionales solo deben asumir cero cuando se indique expresamente que no existen.
- Pruebas: base vacía, cero introducido explícitamente, base positiva, espacios, formato inválido, y comprobar bloqueo/continuidad correcta en ambas modalidades.
- No se ha modificado código funcional ni desplegado.

## 24. Estado de la vigesimocuarta fase — presencia de bases de cálculo

Se registra SOC-059 al comprobar que los campos de base del Modelo 202 parten de cero y el cliente convierte automáticamente una entrada vacía en cero. El servidor acepta correctamente el cero numérico, pero no puede saber si fue introducido deliberadamente o generado por el cliente. Se recomienda exigir presencia expresa sin impedir bases realmente nulas. Esta incidencia es distinta de SOC-058: SOC-058 afecta al INCN que determina la modalidad; SOC-059 afecta a la base concreta sobre la que se calcula el pago.

En la misma fase se ha contrastado la instrucción oficial del Modelo 202: para la modalidad 40.2, la cantidad a ingresar se expresa con dos decimales y el medio céntimo exacto se redondea hacia arriba. Esto confirma la regla documentada en SOC-056. Para el Modelo 200, la fuente consultada no ha permitido confirmar una regla general idéntica para todas las casillas; SOC-057 permanece pendiente de confirmación por casilla y ejercicio. No se trasladará automáticamente el criterio del Modelo 202 al Modelo 200.

La revisión ha sido estática y documental. No se ha modificado código funcional, no se ha desplegado y no se han ejecutado pruebas de integración o navegador.


### SOC-060 — Resultado contable del Modelo 200 puede quedar sin informar y convertirse en cero
- Severidad: MEDIA-BAJA; riesgo de resultado orientativo sin datos contables completos.
- Estado: LIMITACIÓN DE VALIDACIÓN CONFIRMADA EN CLIENTE.
- Componentes: `calculadora-sociedades.html` y `calculadora-sociedades-premium.js`.
- Evidencia: el campo obligatorio desde el punto de vista funcional `soc-profit` no tiene atributo `required` y tiene `value="0"`. El cliente recoge sus valores mediante `Number(node?.value??0)`; si el usuario borra el campo, `Number("")` devuelve 0 y se transmite un cero numérico al endpoint. El endpoint valida correctamente que el resultado contable sea numérico y admite negativos, pero no puede distinguir un cero introducido deliberadamente de un campo vacío transformado por el cliente.
- Impacto: una omisión del resultado contable puede producir una simulación con base cero o distorsionada, presentada como cálculo completado.
- Acción segura: quitar el cero inicial del resultado contable, exigir presencia expresa en cliente antes de convertir y mantener en servidor la aceptación de cero y negativos cuando sean datos reales. Aplicar la misma distinción de presencia a INCN y a cualquier magnitud principal requerida. Los ajustes opcionales podrán conservar cero por defecto solo si la interfaz los identifica como opcionales.
- Pruebas: campo vacío, cero explícito, resultado negativo, resultado positivo, entrada no numérica y restablecimiento del formulario.
- No se ha modificado código funcional ni desplegado.

## 25. Estado de la vigesimoquinta fase — presencia de resultado contable Modelo 200

Se registra SOC-060 al comprobar que el resultado contable principal del Modelo 200 puede omitirse en pantalla y convertirse silenciosamente en cero en el cliente Premium. La validación numérica del endpoint no detecta la omisión porque recibe un número válido. Se propone exigir presencia explícita sin prohibir resultados contables reales iguales a cero o negativos.

Se mantiene la protección de producción. Revisión estática del HTML, cliente y endpoint; sin cambios funcionales, pruebas de navegador, integración o despliegue.


## 26. Estado de la vigesimosexta fase — revisión estática de seguridad de los endpoints

Se ha completado una nueva lectura de los dos endpoints Premium y de `supabase/config.toml`, limitada a controles observables en código:

- Ambos endpoints tienen `verify_jwt = true` en la configuración versionada.
- Ambos comprueban método POST, origen de navegador permitido cuando existe cabecera Origin, autenticación Bearer y validación de usuario mediante `auth.getUser`.
- Ambos consultan el perfil en servidor y exigen nivel Premium; a administradores les exigen nivel MFA `aal2`.
- Ambos limitan el cuerpo a 4 KiB también mediante lectura incremental, validan objeto JSON y tipos/rangos numéricos.
- Las respuestas incorporan `Cache-Control: no-store`, `Pragma: no-cache` y cabeceras defensivas; no se han observado claves privadas o secretos embebidos en los dos archivos inspeccionados.

No se registra un hallazgo nuevo de seguridad crítica o alta a partir de esta lectura estática. Esto no equivale a verificar RLS efectivo de la tabla de perfiles, comportamiento de los roles en Supabase desplegado, validez de MFA en tiempo real, CORS desde navegador, expiración de sesión, abuso de endpoints ni configuración productiva. Esos controles permanecen pendientes de pruebas dinámicas autorizadas en entorno no productivo. La configuración de `verify_jwt` del repositorio tampoco prueba por sí sola la configuración del proyecto desplegado.

No se han modificado archivos funcionales, configuración Supabase, Auth, RLS, secretos, permisos, datos ni despliegues. No se ha ejecutado fuzzing ni prueba destructiva.


## 27. Estado de la vigesimoséptima fase — fallo de CI y actualización de aserción

Se ha consultado la ejecución de GitHub Actions asociada al PR #40. El workflow `Security audit` falló en el script `scripts/security-audit.mjs` porque la aserción del motor Premium de Sociedades exigía literalmente la fórmula antigua de microempresa con tramo fijo de 50.000 €. La rama contiene el cálculo actualizado con `microThreshold=Math.min(taxableBase,50000*periodDays/365)`, necesario para el prorrateo por días del período inferior al año. El fallo no demuestra un defecto del motor ni una vulnerabilidad: es una prueba estática desactualizada que rechazaba la implementación nueva.

Se ha actualizado únicamente esa aserción del script para verificar tanto el cálculo del umbral prorrateado por días como la aplicación de los tramos del 19 % y 21 %. Se han conservado las demás comprobaciones del script, incluidas las verificaciones de autenticación, perfil, MFA, ausencia de fórmulas fiscales en cliente y escaneo de secretos. No se ha modificado ningún otro módulo ni regla fiscal.

La ejecución previa fallida se produjo antes de las comprobaciones posteriores de política JWT explícita y rechazo de llamadas no autenticadas, por quedar omitidas tras el fallo del paso principal. La actualización del script queda pendiente de una nueva ejecución de CI para confirmar que el control completo supera el nuevo contrato. CodeQL permanecía pendiente en la consulta anterior.

No se ha cambiado el motor fiscal ni se ha desplegado. La modificación se limita a la prueba automatizada en la rama de auditoría. La rama sigue divergente de `main`; no se ha fusionado ni rebaseado.


## 28. Estado de la vigesimoctava fase — CI de seguridad superado

Tras actualizar la aserción obsoleta del control de microempresa, se ha consultado una nueva ejecución de GitHub Actions sobre el commit `c4071f27943f879dd087de2e6728a7a228ee9b93`. El workflow `Security audit` ha finalizado con conclusión `success`. Se han completado correctamente tanto el paso principal `Run security audit` como las dos comprobaciones que en la ejecución previa habían quedado omitidas: política JWT explícita de Edge Functions y rechazo de llamadas no autenticadas.

La ejecución de CodeQL asociada al mismo cambio seguía en estado `queued` en la última consulta; no se declara superada ni fallida hasta que finalice. La comprobación de seguridad superada es la automatizada estática y de humo del repositorio; no sustituye pruebas de cálculo fiscal, Deno check de ambos motores, integración completa, navegador ni pruebas de seguridad contra Supabase desplegado.

No se ha cambiado el motor de cálculo ni se ha desplegado. La única modificación funcional de esta fase ha sido ajustar una aserción automatizada desactualizada para reflejar el prorrateo legal ya presente en la rama. Producción y las demás áreas permanecen intactas.


## 29. Estado de la vigesimonovena fase — corrección aritmética monetaria

### Cambios funcionales propuestos en la rama de auditoría
Se incorpora `supabase/functions/shared/sociedades-money.mjs`, módulo común basado en enteros de céntimos y `BigInt`, sin epsilon artificial. Convierte importes decimales a céntimos con redondeo explícito de mitades hacia arriba (en valor absoluto), calcula porcentajes como cocientes enteros y permite prorratear el tramo micro por días sin redondear prematuramente el umbral.

- **Modelo 202 40.2 gratuito:** el 18 % se calcula desde céntimos enteros y el resultado se redondea una sola vez al céntimo más próximo.
- **Modelo 202 40.3 Premium:** cuota por porcentaje, minoraciones, pagos previos y mínimo simplificado del 23 % se calculan y concilian en céntimos enteros.
- **Modelo 200 Premium:** bases, límites porcentuales de reserva/BIN, cuota íntegra, deducciones, retenciones, pagos fraccionados y saldo se procesan con enteros en céntimos; el tramo micro utiliza un cálculo racional exacto sobre los días del período.
- **Modelo 200 gratuito:** base y cuota orientativa aplican la misma aritmética decimal, incluido el tramo micro prorrateado.
- Los módulos compartidos se cargan como módulos ES en las páginas correspondientes; se han actualizado los parámetros de versión para evitar servir JavaScript antiguo desde caché.

### Pruebas de regresión integradas en CI
Se han añadido quince casos a `scripts/security-audit.mjs`, ejecutados por el workflow Security audit. Incluyen los cinco casos de frontera del Modelo 202 (1,25 × 18 %; 1,50 × 19 %; 14,50 × 1 %; 7,25 × 2 %; 2,50 × 23 %), los cuatro casos detectados del Modelo 200 (0,58 × 25 %; 42,50 × 19 %; 1,50 × 15 %; 0,75 × 30 %), los valores inmediatamente inferiores/superiores a una frontera, y dos pruebas de tramo micro/prorrateo, una de período corto de 182 días y otra de redondeo de entrada de 1,005 €. Se comprueba también la conversión de céntimos a euros.

**Resultado observado:** Security audit #2435 terminó con `SUCCESS`. Pasaron las pruebas monetarias añadidas, el análisis estático, la comprobación de `verify_jwt=true` y la prueba de rechazo de llamadas sin autenticar.

### Límites de la conclusión
- **SOC-056 (Modelo 202):** corrección aritmética implementada en la rama y regla de medio céntimo hacia arriba contrastada con las instrucciones oficiales 2025 y siguientes. No se ha desplegado.
- **SOC-057 (Modelo 200):** se elimina la imprecisión binaria y se aplica una política técnica explícita de redondeo decimal. La consulta del Manual práctico de Sociedades 2025 confirma la fórmula de cuota [00562] = base [00552] × tipo [00558]/100, pero no se ha localizado una regla general expresa de desempate al céntimo para todas las casillas. Por ello, la corrección técnica está probada; la certificación normativa del criterio de redondeo del Modelo 200 sigue pendiente de contraste por casilla/ejercicio. No se declara resuelto jurídicamente.
- El CI de seguridad no sustituye Deno check, pruebas integrales de los Edge Functions, integración Supabase, prueba real de navegador ni validación de resultados contra Sociedades WEB de AEAT.
- CodeQL #2083 permanece pendiente en la última consulta; deberá revisarse cuando finalice.

No se ha desplegado ninguna función ni cambiado producción, tablas, Auth, RLS, secretos, permisos o datos. La rama sigue siendo una propuesta aislada pendiente de reconciliación selectiva con `main`.
