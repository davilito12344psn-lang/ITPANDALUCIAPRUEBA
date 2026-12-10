# Auditoría inicial — Impuesto sobre Sociedades

- Fecha de revisión: 10/12/2026
- Repositorio: `davilito12344psn-lang/ITPANDALUCIAPRUEBA`
- Rama de referencia revisada: `main`
- Commit raíz observado: `58f08ccc1f8e00e6469b343c9b61be73a159ac21`
- Rama documental de auditoría: `audit/sociedades-protocolo-20261210`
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
- Evidencia: el servidor únicamente comprueba que la reserva introducida no supere la base previa positiva. No verifica incremento de fondos propios, exclusiones, mantenimiento, indisponibilidad, límites porcentuales, plantilla ni requisitos del artículo 25 LIS.
- Contexto: la interfaz indica que la reserva debe estar previamente revisada y el motor la trata como dato introducido, no como cálculo propio.
- Impacto: el resultado puede ser erróneo si se introduce una reserva que no cumple los requisitos o excede el límite legal.
- Acción: mantener claramente la limitación visible; como mejora posterior, incorporar un asistente específico y validaciones del art. 25 antes de admitir el importe como aplicado.
- Fuente: art. 25 LIS, BOE consolidado.

### SOC-003 — Compensación de BIN: excepciones no parametrizadas
- Severidad: MEDIA.
- Estado: LIMITACIÓN CONFIRMADA.
- Evidencia: el motor aplica límites generales estimados 70 %, 50 % o 25 % según INCN y mínimo de 1.000.000 € prorrateado por meses. No identifica expresamente supuestos de excepción del art. 26.3 y 26.4 LIS, ni reglas de grupos fiscales; rechaza importes superiores al límite estimado.
- Impacto: puede bloquear una compensación legalmente admisible (por ejemplo, en los tres primeros períodos con base positiva de determinadas entidades de nueva creación) o no resolver situaciones especiales.
- Acción: incorporar clasificación de supuestos y derivación a revisión; sustituir prorrateo por meses por duración exacta cuando proceda; probar límites y excepciones.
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

1. Obtener SHA/versión desplegada de ambos Edge Functions y cotejarla con `main`.
2. Ejecutar pruebas de cálculo en entorno seguro para 2025, 2026 y 2027, con tipos y transitorios correspondientes.
3. Verificar períodos cortos usando fechas exactas y prorrateos.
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

En esta fase solo se han añadido documentos de protocolo y auditoría en una rama separada. No se ha modificado lógica de cálculo, interfaz, base de datos, Supabase, permisos, RLS, Auth, secretos ni despliegues.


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
