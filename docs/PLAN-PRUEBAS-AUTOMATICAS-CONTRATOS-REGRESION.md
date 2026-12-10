# Plan de pruebas automáticas de contratos y regresión

**ID:** QA-CONTRACT-REG-001  
**Fecha de inspección:** 2026-12-10  
**Rama documental:** `docs/inventario-versiones-motores-2026-12`  
**Estado global:** DISEÑO DOCUMENTADO · EJECUCIÓN NOT RUN  
**Alcance:** pruebas de contrato UI → Edge Functions y regresión de validaciones.  
**Restricción:** este entregable no modifica lógica de negocio, interfaz, funciones desplegadas, configuración, base de datos, permisos ni despliegues.

## 1. Resultado de la inspección del arnés

Se inspeccionó el árbol de `main` y los ficheros relevantes de cliente y Edge Functions. En el árbol consultado no aparece un `deno.json`, `package.json`, Vitest/Jest ni una suite de tests para Modelo 303 o ISD. Sí existen tests aislados de reglas regionales para ITP y flujos GitHub Actions específicos de ITP/ISD Cantabria.

**Decisión segura:** no introducir un runner nuevo ni añadir tests ejecutables a la rama principal sin acordar previamente el entorno y la integración. Este documento define casos reproducibles y criterios de aceptación; la ejecución queda pendiente de un entorno aislado con Deno compatible con Supabase Edge Runtime, fixtures sintéticos y credenciales de prueba. No se utilizarán credenciales ni datos reales.

## 2. Hallazgos que motivan la batería

### H-303-01 · Falta de `jointTerritory` en el payload del cliente

- El cliente `calculadora-303-server.js` lee el control `jointTerritory` para ocultar/mostrar la sección territorial.
- En la llamada `post({...})` de modo `general`, envía `territoryPercent`, pero no incluye `jointTerritory`.
- La Edge Function `premium-modelo303-calculate/index.ts` lee `x.jointTerritory` y rechaza el caso cuando `territoryPercent < 100` y el indicador no es verdadero.
- **Impacto:** un supuesto de tributación conjunta con porcentaje inferior al 100 % puede ser rechazado aunque el usuario haya marcado el control correspondiente.
- **Prioridad:** P2 · contrato UI/servidor.
- **Estado:** discrepancia estática reproducida por lectura de ambos extremos; test dinámico NOT RUN.

### H-ISD-01 · Validación de fecha desigual entre cálculo gratuito y Premium

- El cálculo gratuito de `sucesiones-donaciones.js` solo comprueba que el año extraído de la cadena no sea anterior a 2022.
- La Edge `premium-isd-calculate/index.ts` exige formato `YYYY-MM-DD`, fecha calendario real, fecha desde 2022 y no posterior a hoy.
- **Impacto:** una fecha mal formada, imposible o futura puede superar la primera comprobación del cliente y ser rechazada por Premium.
- **Prioridad:** P2 · coherencia de validación.
- **Estado:** discrepancia estática reproducida; test dinámico NOT RUN.

## 3. Matriz de casos de prueba

Todos los datos son sintéticos. Los tests marcados como “bloqueado” no deben ejecutarse contra producción.

| ID | Motor | Caso / entrada | Resultado esperado | Prioridad | Estado |
|---|---|---|---|---|---|
| 303-CT-01 | Modelo 303 | `territoryPercent=100`, control conjunto desmarcado | El payload conserva el valor 100; la Edge no exige `jointTerritory` para este porcentaje | P1 | NOT RUN |
| 303-CT-02 | Modelo 303 | `territoryPercent=75`, control conjunto marcado | Payload contiene `jointTerritory:true`; respuesta no debe ser rechazada por ausencia del indicador | P1 | NOT RUN · afectado por H-303-01 |
| 303-CT-03 | Modelo 303 | `territoryPercent=75`, control conjunto desmarcado | Rechazo explícito con mensaje de confirmación territorial | P1 | NOT RUN |
| 303-CT-04 | Modelo 303 | `territoryPercent=0`, control conjunto marcado | Rechazo explícito por tributación exclusiva foral; no producir cálculo de territorio común | P1 | NOT RUN |
| 303-CT-05 | Modelo 303 | `territoryPercent=-1` o `101` | Rechazo de rango por validador de importe | P1 | NOT RUN |
| ISD-CT-01 | ISD | Fecha válida `2026-12-10` | Cliente y Edge aceptan el formato (la fecha debe actualizarse al día de ejecución) | P1 | NOT RUN |
| ISD-CT-02 | ISD | Fecha `2026-02-30` | Cliente gratuito y Edge rechazan por fecha calendario imposible | P1 | NOT RUN · cliente actualmente no garantiza este rechazo |
| ISD-CT-03 | ISD | Fecha `10/12/2026` | Cliente y Edge rechazan formato no ISO | P1 | NOT RUN · cliente actualmente no garantiza este rechazo |
| ISD-CT-04 | ISD | Fecha anterior a `2022-01-01` | Ambos rechazan por quedar fuera del ámbito temporal | P1 | NOT RUN |
| ISD-CT-05 | ISD | Fecha futura respecto del día de ejecución | Ambos rechazan; no debe aceptarse una fecha futura | P1 | NOT RUN · cliente actualmente no garantiza este rechazo |
| ISD-CT-06 | ISD | Fecha `2022-01-01` | Ambos aceptan el límite inferior temporal si es fecha real | P2 | NOT RUN |
| ISD-CT-07 | ISD | Fecha igual al día de ejecución | Ambos aceptan el límite superior | P2 | NOT RUN |
| ISD-CT-08 | ISD | `previousDonations > 0` | Ambos bloquean el cálculo ordinario y requieren revisión específica | P1 | NOT RUN |
| ISD-CT-09 | ISD | `disability=true` | Ambos bloquean el cálculo ordinario y explican la exclusión | P1 | NOT RUN |
| ISD-CT-10 | ISD | Operación distinta de herencia/donación o grupo no admitido | Edge responde con error de validación; UI muestra mensaje y no presenta cuota calculada | P1 | NOT RUN |

## 4. Pruebas complementarias de regresión

| ID | Área | Caso | Criterio de aceptación | Estado |
|---|---|---|---|---|
| REG-01 | Modelo 303 | Régimen distinto de `general` en endpoint general | Estado `unsupported_regime`; no calcula módulos/REDA por endpoint equivocado | NOT RUN |
| REG-02 | Modelo 303 | Rectificativa activada | Estado `unsupported_rectification`; no presenta liquidación ordinaria | NOT RUN |
| REG-03 | Modelo 303 | Período no válido o ejercicio fuera de rango | Rechazo controlado, sin resultado numérico | NOT RUN |
| REG-04 | ISD | Donación con base neta no positiva | Rechazo controlado | NOT RUN |
| REG-05 | ISD | Participación hereditaria superior al 100 % | Rechazo controlado | NOT RUN |
| REG-06 | ISD | Importes negativos, NaN o infinitos | Rechazo controlado por validación de importes | NOT RUN |
| REG-07 | Ambos | Respuesta HTTP no satisfactoria / JSON inválido | UI presenta error; no muestra una cuota anterior como si fuera el nuevo cálculo | NOT RUN |
| REG-08 | Ambos | Sesión ausente o token inválido | 401 controlado; no se ejecuta cálculo ni se filtra información | NOT RUN |
| REG-09 | Ambos | Usuario sin Premium | 403 controlado; no se presenta resultado Premium | NOT RUN |
| REG-10 | Ambos | Origen HTTP no permitido | 403 controlado | NOT RUN |

## 5. Contrato mínimo que debe quedar protegido

### Modelo 303

El payload del modo `general` debe transmitir como mínimo:
- `mode`, `regime`, `year`, `period`;
- `territoryPercent`;
- `jointTerritory` como booleano derivado del control visible;
- los importes y flags de elegibilidad ya recogidos por el formulario.

Regla de servidor a proteger:
- si el porcentaje es inferior a 100 y no se confirma tributación conjunta, rechazar;
- si el porcentaje es 0, rechazar el cálculo en este endpoint de territorio común;
- si el porcentaje es inferior a 100 y sí se confirma tributación conjunta, continuar las validaciones ordinarias.

### ISD

Contrato temporal común:
- cadena ISO estricta `YYYY-MM-DD`;
- fecha calendario real (no basta con comprobar el año);
- desde 1 de enero de 2022;
- no posterior a la fecha local/administrativa de referencia definida por el motor.

El mismo conjunto de casos debe aplicarse a cálculo gratuito y Premium. La referencia de “hoy” debe inyectarse en pruebas para que los tests sean deterministas; no fijar fechas futuras ni depender del reloj real del runner.

## 6. Recomendación de implementación futura (no ejecutada)

1. Extraer un validador puro de fecha ISD reutilizable por el cliente y por el servidor, o mantener implementaciones equivalentes con una batería de casos compartida.
2. Corregir el payload del Modelo 303 para incluir el booleano `jointTerritory` sin alterar el resto de campos ni el contrato de otros regímenes.
3. Añadir tests unitarios del validador y tests de contrato del payload con DOM simulado o una función pura de construcción de payload.
4. Añadir pruebas de integración Edge en entorno local/staging con usuario Premium de prueba y fixtures sintéticos.
5. Ejecutar regresión visual del flujo Premium y verificar que los estados de error no conservan importes antiguos.

Estas recomendaciones requieren una autorización de cambio separada. No se han aplicado.

## 7. Puerta de ejecución y evidencias obligatorias

Antes de marcar cualquier caso como PASS:
- entorno local/staging aislado y versión de Edge Functions identificada;
- runtime y comando de test documentados;
- fixtures sintéticos versionados;
- usuario Premium de prueba y usuario no Premium de prueba, sin compartir tokens;
- evidencia de salida por caso (ID, fecha, commit, resultado);
- cero llamadas de prueba a producción;
- verificación de que no se han modificado datos persistentes.

**Estado de ejecución:** NOT RUN. No se han lanzado tests dinámicos, no se ha invocado ningún endpoint, no se ha accedido a staging y no se ha alterado producción.

## 8. Registro de seguridad y cambios

- Archivos de aplicación: sin cambios.
- Edge Functions: sin cambios.
- Supabase, Auth, RLS, tablas y permisos: sin cambios.
- GitHub Actions y workflows: sin cambios.
- Despliegues y producción: sin cambios.
- Este documento es únicamente un plan de pruebas y una especificación de aceptación.
