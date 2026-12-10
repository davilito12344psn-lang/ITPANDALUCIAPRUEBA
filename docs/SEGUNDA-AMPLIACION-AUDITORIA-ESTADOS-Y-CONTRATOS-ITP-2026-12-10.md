# SEGUNDA AMPLIACIÓN — ESTADOS DE RESPUESTA Y MATRIZ DE CAMPOS ITP
**ID:** AUD-ITP-CONTRACTS-2026-12-10-02  
**Fecha:** 10-12-2026  
**Base:** revisión estática de `main`; complemento de AUD-ITP-CONSUMIDORES-2026-12-10-01.  
**Estado de ejecución:** estático completado; dinámico NOT RUN.

## 1. ITP vehículos — estados y salidas

### 1.1 Estados observados en el motor

El endpoint `premium-itp-calculate` devuelve tres estados funcionales principales:

- `calculated`: cálculo con base, cuota, tipo, regla, fundamento, fuente, jurisdicción, advertencias y, cuando procede, trazabilidad de selección BOE/depreciación.
- `exempt`: el motor determina exención o ausencia de obligación de autoliquidar; no equivale a una cuota calculada ordinaria.
- `review_required`: no se calcula automáticamente cuando falta información esencial, el supuesto no está soportado o la regla exige comprobación.

También existen errores HTTP/JSON para entradas inválidas o fallos de validación. El cliente solo acepta `exempt` o `calculated`; cualquier otro estado HTTP exitoso termina en mensaje de revisión/error controlado. Las respuestas HTTP no exitosas también se presentan como error.

### 1.2 Control positivo

- Fecha de devengo: el motor exige fecha real ISO y limita el conjunto integrado al ejercicio 2026. Si el devengo es de otro ejercicio, devuelve `review_required` en lugar de aplicar una tabla desactualizada.
- Operación: el motor limita el cálculo automático a compraventas onerosas entre particulares; otros supuestos se derivan a revisión.
- Jurisdicción, clase de vehículo y territorio foral: valida enumeraciones y rechaza clase genérica, no residente y selección foral incompleta.
- Datos técnicos: solicita cilindrada, CVF, kW o MMA cuando son necesarios para descartar tipos o aplicar reglas específicas.
- Catálogo BOE: la selección se verifica en servidor, incluida fuente/anexo y coherencia técnica.
- La base se construye con los candidatos positivos y toma el mayor valor de los candidatos admitidos; no confía en un único campo de UI.
- La respuesta `calculated` incluye identificador de reglaset `ES-ITP-VEHICULOS-2026-12-10`.

### 1.3 H-VEH-06 — Renderizado HTML con valores de respuesta
**Prioridad:** P2 — endurecimiento preventivo de salida.

El consumidor construye el panel de cálculo con `innerHTML` e interpola campos recibidos del endpoint, entre ellos `jurisdiction`, `rateReason`, `ruleId`, `legalBasis`, `sourceUrl`, `selected[]` y `warnings[]`. El panel de exención también interpola `message`, `legalBasis` y `sourceUrl`.

La Edge inspeccionada genera gran parte de estos valores desde reglas y constantes del servidor, por lo que esta revisión no demuestra una vía explotable de XSS. No obstante, la frontera UI-servidor debe tratarse como no confiable: si el origen de una regla, advertencia o URL cambia en el futuro, el uso de HTML interpolado puede convertir datos en marcado ejecutable.

**Recomendación:** construir nodos DOM y asignar texto mediante `textContent`; para enlaces, aceptar únicamente URLs HTTPS de una lista de dominios oficiales permitidos. No se modifica código.

### 1.4 H-VEH-07 — Exención provisional y obligación de presentar
**Prioridad:** P2 — claridad jurídico-funcional.

El motor contiene una rama de exención provisional de revendedores que devuelve `status: "calculated"`, tipo y cuota cero, además de `provisionalExemption: true`, `filingExempt: false`, `filingRequired: true` y plazo de reventa. El cliente inspeccionado representa todo estado `calculated` como “Estimación orientativa calculada en servidor” y no usa de forma visible esas banderas en el bloque mostrado.

**Impacto:** existe riesgo de que una cuota cero provisional se confunda visualmente con exención definitiva, aunque la respuesta de servidor distingue expresamente que sigue existiendo obligación de presentar y que la exención es provisional.

**Recomendación:** si la respuesta incluye `provisionalExemption === true`, mostrar un aviso destacado y específico: “exención provisional condicionada; autoliquidación obligatoria y plazo de reventa”. No reutilizar el texto de exención definitiva. Confirmar el resto del render del documento antes de implementar.

### 1.5 Matriz de estados y pruebas

| Respuesta del motor | Tratamiento esperado en UI | Prueba |
|---|---|---|
| `calculated`, ordinario | Mostrar estimación, base, tipo/cuota, norma y advertencias | V-R01 |
| `calculated`, `provisionalExemption=true` | Mostrar cuota cero provisional + obligación de presentar + plazo | V-R02 |
| `exempt` | Mostrar exención/ausencia de obligación, fundamento y condiciones | V-R03 |
| `review_required` HTTP 422 | Mostrar revisión requerida sin cuota calculada | V-R04 |
| `review_required` HTTP 503 | Mostrar indisponibilidad de verificación, sin aceptar valor de cliente | V-R05 |
| Error HTTP 400 | Mensaje controlado, sin resultado anterior obsoleto | V-R06 |
| Respuesta JSON malformada | Error controlado; no presentar cuota | V-R07 |
| `calculated` con base/cuota/tipo NaN o infinito | Rechazo de salida; no renderizar importe | V-R08 |
| Advertencias no vacías | Etiquetar el resultado como pendiente de revisión | V-R09 |
| URL no HTTPS/no oficial | No crear enlace externo | V-R10 |

## 2. ITP vivienda — correspondencia de contrato

### 2.1 Resultado de la comparación nominal

Se extrajeron las claves del objeto enviado por `calculadora-itp-viviendas-server.js` y las lecturas `x.<campo>` de `premium-itp-housing-calculate`.

- Claves de payload detectadas: 193 (excluyendo el literal `body`).
- Claves de lectura directa detectadas: 197.
- No se detectaron campos del payload sin lectura directa en la Edge en esta comparación sintáctica.
- Cuatro lecturas del objeto de entrada no se envían en el payload normal de la UI: `galiciaAllBuyers`, `galiciaDisabilityAllBuyers`, `galiciaFamilyAllBuyers` y `alavaRuralZone`.

La comparación nominal no demuestra que todos los campos se utilicen en una fórmula: algunos pueden ser controles de seguridad, variables heredadas o campos de compatibilidad. Tampoco sustituye pruebas por supuesto fiscal.

### 2.2 H-HOU-01 — Campos de Galicia leídos pero no usados después de su asignación
**Prioridad:** P3 — limpieza/contrato residual.

En la Edge se asignan `galiciaAllBuyers`, `galiciaDisabilityAllBuyers` y `galiciaFamilyAllBuyers` desde el objeto de entrada, pero las búsquedas posteriores del archivo solo muestran su declaración/asignación, no uso en las reglas. La UI tampoco envía esos tres campos.

**Impacto:** parece haber contrato residual o lógica incompleta. No se debe inferir que los requisitos de todos los compradores estén cubiertos por esos flags. Es necesario contrastar las reglas gallegas con el formulario y la normativa aplicable antes de eliminar o reintroducir campos.

### 2.3 H-HOU-02 — Guard de Álava no expuesto por el payload normal
**Prioridad:** P3 — control defensivo no alcanzable desde la UI ordinaria.

La Edge contiene una condición que rechaza `x.alavaRuralZone === true` con un mensaje aclaratorio de que la disposición adicional 34.ª de IRPF no constituye un tipo reducido de TPO. Sin embargo, la UI no envía `alavaRuralZone` y el campo no forma parte del payload normal inspeccionado.

**Impacto:** el guard solo se activa ante una petición construida manualmente o por otro consumidor. No se ha observado una opción ordinaria de UI que active el supuesto. Mantener el rechazo defensivo; documentar el campo como legado/compatibilidad hasta revisar consumidores completos.

### 2.4 H-HOU-03 — Fecha de devengo validada, pero limitada a 2026
**Clasificación:** control positivo con limitación funcional explícita.

La UI envía `date` desde `house-premium-date`. La Edge exige formato ISO, fecha real y prefijo de ejercicio 2026. Las fechas inválidas o de otro ejercicio se rechazan. No se observa una comprobación general de “fecha no futura” en la validación común; cualquier regla temporal particular puede tener sus propias condiciones.

**Impacto:** el motor es una versión fiscal cerrada a 2026; no debe usarse para devengos de otros ejercicios. La UI muestra el error del servidor en el panel y no convierte una respuesta distinta de `calculated` en cuota.

**Pruebas necesarias:** fecha 2026 válida, día imposible, formato local, fecha de 2025, fecha de 2027, fecha futura dentro de 2026 y fecha de devengo en límites de vigencia de cada reforma territorial.

### 2.5 Tratamiento de salida de vivienda

El cliente de vivienda:
- rechaza HTTP no exitoso y extrae mensaje de error;
- exige `result.status === "calculated"`;
- muestra cuota, base, territorio, tipo, razón y fuente como texto;
- asigna `sourceUrl` al atributo `href` de un enlace.

No interpola el detalle fiscal mediante `innerHTML` en el fragmento inspeccionado, lo que reduce el riesgo de inyección HTML respecto al panel de vehículos. Queda pendiente validar la política de dominios permitidos para `sourceUrl` y comprobar que el enlace no pueda provenir de datos de usuario.

### 2.6 Pruebas de vivienda ampliadas

| ID | Caso | Resultado esperado |
|---|---|---|
| H-V01 | Fecha ISO válida de 2026 | Aceptada si el resto del supuesto es válido |
| H-V02 | Fecha imposible (31/02) | Rechazo |
| H-V03 | Fecha 2025 o 2027 | Rechazo de versión no soportada |
| H-V04 | Fecha futura de 2026 | Revisión de coherencia temporal; no asumir automáticamente validez |
| H-V05 | Comunidad/uso/perfil fuera de enumeración | Rechazo |
| H-V06 | Baleares sin isla | Rechazo |
| H-V07 | Andalucía rural sin municipio acreditado en anexo | Rechazo o revisión, sin tipo reducido automático |
| H-V08 | Galicia rural sin parroquia validada | Revisión, sin tipo reducido automático |
| H-V09 | Campo legado Galicia omitido | No activar bonificación/condición implícita |
| H-V10 | Campo `alavaRuralZone=true` manipulado | Rechazo defensivo |
| H-V11 | HTTP 422 / error JSON | Mostrar error; no mantener cuota previa como vigente |
| H-V12 | URL de fuente externa no permitida | No abrir enlace |

## 3. Estado de las pruebas

Todas las pruebas V-R01–V-R10 y H-V01–H-V12 quedan **NOT RUN**. Esta ampliación se basa en inspección estática del código de la rama `main`; no se ejecutaron llamadas HTTP, no se consultó la base de datos, no se validó el contenido desplegado y no se revisó el cálculo fiscal contra normativa oficial artículo por artículo.

## 4. Archivos y SHA revisados

| Archivo | SHA |
|---|---|
| `calculadora-premium.js` | `001fc194704fbce748a9e4dc0a430669e4a4aaba` |
| `supabase/functions/premium-itp-calculate/index.ts` | `cf0e8b97f9d6460f78e95ac30051e69d14744549` |
| `calculadora-itp-viviendas-server.js` | `0dcf7e029291c411ed1e466b3f1bb525f313380f` |
| `supabase/functions/premium-itp-housing-calculate/index.ts` | `7f5b6431a76089eaf25b51eb7308651d1cb89755` |

## 5. Próximo orden de trabajo

1. Revisar si la UI o los componentes posteriores muestran `provisionalExemption`, `filingRequired` y `resaleDeadlineMonths` en el resto del documento, para cerrar V-07 sin duplicar hallazgos.
2. Seguir todos los consumidores de `premium-itp-housing-calculate` y confirmar que no existe otro payload que use los campos Galicia/Álava.
3. Preparar matriz fiscal por comunidad autónoma, separando tipo general, reducidos, bonificaciones, requisitos documentales y límites temporales.
4. Mantener todos los cambios de código bloqueados hasta autorización concreta; las correcciones propuestas son recomendaciones, no cambios ejecutados.

---
**Fin de la segunda ampliación.**
