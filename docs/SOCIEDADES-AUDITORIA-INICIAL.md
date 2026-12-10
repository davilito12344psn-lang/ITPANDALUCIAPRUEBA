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
