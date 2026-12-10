# CATÁLOGO DE PRUEBAS DE AUTENTICACIÓN POR ENDPOINT

**Código:** QA-AUTH-ENDPOINT-001  
**Ámbito:** Edge Functions de ITPRF Andalucía  
**Referencia de código:** rama `main`, inspección estática de fuentes realizada el 10-12-2026  
**Estado:** catálogo propuesto; no ejecutado  
**Relación:** complementa `docs/MATRIZ-PRUEBAS-REGRESION-SEGURIDAD.md`

## 1. Propósito y límites

Este documento transforma la matriz transversal en casos concretos por endpoint, utilizando los patrones encontrados en los archivos fuente de `supabase/functions`.

La revisión es **estática**. No se han enviado peticiones a los endpoints, no se han probado JWT reales, no se ha consultado ni modificado la base de datos, no se han cambiado permisos ni se ha desplegado nada. La presencia de una comprobación en el código no demuestra que la configuración remota, las políticas RLS o Storage estén correctamente alineadas.

Los SHA anotados identifican los archivos fuente inspeccionados en `main`; no son versiones funcionales ni prueban que el código remoto desplegado coincida con ellos.

## 2. Perfiles de prueba y resultado esperado

| Perfil | Descripción |
|---|---|
| A0 | Sin sesión/token |
| A1 | JWT inválido o caducado |
| A2 | Usuario autenticado gratuito |
| A3 | Premium activo |
| A4 | Premium suspendido/caducado |
| A5 | Administrador sin AAL2 |
| A6 | Administrador con AAL2 |
| A7 | Propietario/creador con AAL2 |
| A8 | Segundo usuario independiente, para IDOR/aislamiento |

Códigos de resultado orientativos:
- **401:** falta autenticación o sesión inválida.
- **403:** identidad válida, pero sin autorización/entitlement suficiente.
- **405:** método no permitido.
- **400:** entrada inválida.
- **429:** límite de uso alcanzado, si el endpoint lo implementa.
- **5xx:** error de servicio controlado; nunca debe filtrar secretos ni trazas.

La respuesta exacta debe respetar el contrato ya consumido por el frontend. No cambiar códigos o cuerpos como parte de las pruebas.

## 3. Inventario de endpoints y patrón observado

| Endpoint | Método observado en fuente | Control observado | SHA del archivo |
|---|---|---|---|
| `premium-itp-housing-calculate` | POST | JWT validado con `auth.getUser`; perfil; Premium o administrador con AAL2 | `7f5b6431a76089eaf25b51eb7308651d1cb89755` |
| `premium-itp-calculate` | POST | JWT; perfil; Premium o admin; comprobación AAL2 para admin | `e63dc2c6bd6e18b0ec6b64587edeecfaf371e0c9` |
| `extranjeria-premium` | GET/POST | JWT; perfil; Premium o admin con AAL2; consultas de sesión filtradas por `user_id` | `95778f6b8ddb5cddb1ef31429588f39722386ba0` |
| `premium-isd-calculate` | POST | JWT; perfil; Premium; admin requiere AAL2 | `406a29dd6ae3502457a821decc2a8262c16b33b1` |
| `premium-sociedades-calculate` | POST | JWT; perfil; Premium; admin requiere AAL2 | `bcba748534ed4d33782a28badb03cbb89aa70cfc` |
| `premium-modelo303-calculate` | POST | JWT; perfil; Premium; admin requiere AAL2 | `58c23931c2218fb4b6866ae7efeb3223d7b2f610` |
| `premium-modelo202-calculate` | POST | JWT; perfil; Premium; admin requiere AAL2; modalidad 40.3 | `1cc8af522ef8b971f02741aca243601afc940816` |
| `premium-irpf-calculate` | POST | JWT; perfil; Premium; admin requiere AAL2 | `d7df818a965b714e0ead985a4ff815eeec66da73` |
| `premium-modelo130-calculate` | POST | JWT; perfil; Premium; admin requiere AAL2 | `6f64dc6347b3d03e7534e14ab3168e28aca5d50b` |
| `premium-modulos-calculate` | POST | JWT; perfil; Premium; admin requiere AAL2 | `32a92fc6a389105fb0c819c2b1c8067b1ba51b10` |
| `extract-premium-document` | POST | JWT; perfil Premium o admin con AAL2; bucket `premium-calculator-documents` | `90ecbccf58fc498afd74b74db6a0122d2969a505` |
| `map-premium-document-fields` | POST | JWT; perfil Premium o admin con AAL2 | `ce45dcf4ea28978d8ec7ae33190c71148645cfcd` |
| `premium-access` | GET | JWT; consulta perfil, registro de propietario, MFA admin y suspensiones activas | `9aa5c2c8cbdb24b621bc9f49dbab464db9d14ba6` |
| `owner-manage-member` | POST | JWT; AAL2; comprobación de `owner_registry`; roles permitidos | `b5b5dc6b04c7e73c0de20b7c9577dd49a23ebbef` |
| `admin-moderation` | POST | JWT; AAL2; comprobación de propietario/creador; operaciones administrativas | `180c27b347398e8941147b915417f9290c91ed0d` |
| `legal-review-admin` | GET/POST | JWT; AAL2; rutas administrativas | `2436041226b38993d8105490f5dfaf1db27ae3a5` |
| `premium-itp-vehicle-lookup` | POST | JWT; perfil Premium o admin; AAL2 exigido en el control administrativo | `ea5e3faa649e23eaf8dfd44cb6e89c112f3987a5` |
| `site-activity` | POST | JWT; actor autenticado; lectura administrativa con AAL2 y comprobación de propietario/admin | `4991a1a1de696222470e7836edd42ee968a789a8` |
| `notify-owner` | POST | JWT; inserta evento de límite por usuario antes del envío | `07c7107b20c807c8932545838d2713740599ad7c` |
| `itprf-site-assistant` | POST | Comprueba publishable key; usa clave privada del proveedor en servidor; no se observó validación de sesión de usuario en el código revisado | `f1cd0c31d24995f1ba440111028fc30f50050011` |

### Observaciones que requieren prueba específica

1. **Premium suspendido:** en `premium-access` se observa consulta de suspensiones; no asumir que todos los motores Premium consultan esa misma fuente. Probar si la revocación del entitlement se refleja en cada función.
2. **Administradores:** en varios endpoints se exige AAL2; confirmar que el perfil admin sin AAL2 nunca obtiene acceso por una rama alternativa.
3. **Modelo 202:** además de autorización, debe rechazarse modalidad distinta de `40.3` según contrato observado.
4. **Extranjería:** el código filtra sesiones por `user_id`; verificar que todos los caminos GET/POST y todas las operaciones Storage mantienen el aislamiento.
5. **Asistente IA:** la publishable key identifica la aplicación, no equivale a identidad del usuario. Verificar límites por IP/sesión, abuso automatizado, presupuesto, tamaño de entrada, protección frente a prompt injection y ausencia de datos privados en respuestas. No dar por existente un rate limit no confirmado.
6. **Notificaciones:** probar que el límite por usuario no puede eludirse mediante reintentos, concurrencia o identidades manipuladas; revisar idempotencia y protección contra envío abusivo.
7. **Documentos:** el control Premium/AAL2 no sustituye autorización de propiedad del archivo, validación de tipo/tamaño, ruta segura y política de Storage.

## 4. Casos comunes para cada endpoint protegido por JWT

Ejecutar los casos aplicables de esta sección en cada fila del inventario, sin sustituir las pruebas particulares de los apartados siguientes.

| ID | Entrada/actor | Resultado esperado |
|---|---|---|
| AUTH-E01 | A0 sin cabecera Authorization | 401; no ejecutar operación ni acceder a datos |
| AUTH-E02 | A1 JWT inválido | 401; respuesta controlada |
| AUTH-E03 | A1 JWT caducado | 401; no renovar ni aceptar token por heurística |
| AUTH-E04 | A2 usuario gratuito | 403 en endpoints Premium; ninguna operación protegida |
| AUTH-E05 | A3 Premium activo | 2xx solo si el cuerpo es válido y cumple reglas de negocio |
| AUTH-E06 | A4 Premium suspendido | Denegación conforme a política de suspensión vigente |
| AUTH-E07 | A5 admin sin AAL2 | 403 cuando la operación exige MFA |
| AUTH-E08 | A6 admin con AAL2 | Acceso solo a operaciones autorizadas para admin |
| AUTH-E09 | JWT válido con perfil inexistente/no disponible | 403 o error de entitlement contractual; fail closed |
| AUTH-E10 | Método no admitido | 405; sin efectos laterales |
| AUTH-E11 | OPTIONS/CORS desde origen permitido | Preflight coherente; no concede acceso a datos |
| AUTH-E12 | Origen no permitido | No debe recibir autorización por CORS; el control servidor sigue siendo obligatorio |
| AUTH-E13 | JSON malformado o tipo incorrecto | 400 controlado; sin stack trace |
| AUTH-E14 | Cuerpo excesivo | Rechazo controlado; consumo acotado |
| AUTH-E15 | Parámetro de usuario/rol añadido por cliente | Ignorado o rechazado; identidad derivada del JWT validado |
| AUTH-E16 | Error de Supabase/perfil | Fail closed; nunca continuar como Premium/admin por defecto |
| AUTH-E17 | Repetición concurrente | Sin bypass de entitlement ni duplicación de efectos |
| AUTH-E18 | Respuesta de error | No contiene tokens, claves, SQL, stack traces ni datos de terceros |

## 5. Casos particulares por endpoint

### 5.1 Motores tributarios Premium

Aplicar a:
- `premium-itp-housing-calculate`
- `premium-itp-calculate`
- `premium-isd-calculate`
- `premium-sociedades-calculate`
- `premium-modelo303-calculate`
- `premium-modelo202-calculate`
- `premium-irpf-calculate`
- `premium-modelo130-calculate`
- `premium-modulos-calculate`

| ID | Prueba | Resultado esperado |
|---|---|---|
| TAXAUTH-01 | Ejecutar AUTH-E01 a E18 | Política común satisfecha |
| TAXAUTH-02 | Cambiar `user_id`, `owner_id`, `is_admin` o `nivel` en el JSON | No altera la identidad ni el rol efectivo |
| TAXAUTH-03 | Perfil Premium se degrada a gratuito entre dos llamadas | Segunda llamada denegada |
| TAXAUTH-04 | Perfil Premium suspendido/caducado | Denegación efectiva; comprobar coherencia con política central |
| TAXAUTH-05 | Perfil admin con AAL1 | 403 |
| TAXAUTH-06 | Perfil admin con AAL2 | Solo permisos previstos |
| TAXAUTH-07 | Fallo al consultar perfil | Fail closed |
| TAXAUTH-08 | Dos usuarios hacen misma petición | No compartir datos, estado ni resultado privado |
| TAXAUTH-09 | Parámetros de cálculo maliciosos/extremos | Validación de esquema, límites y errores seguros |
| TAXAUTH-10 | Repetición de petición | Resultado determinista; sin escritura no prevista |

Particulares:
- **ITP vivienda:** probar territorio, fecha de devengo, datos de comprador y reglas autonómicas; comprobar que no existe acceso a cálculos ajenos.
- **ITP vehículos:** probar acceso a consulta BOE y que la clave service role nunca llega al navegador.
- **ISD:** probar que el cliente no puede enviar flags para saltarse exclusiones o alterar perfil fiscal.
- **Sociedades:** probar separación Modelo 200/202 y modalidades admitidas.
- **Modelo 303:** probar modos de cálculo y preview; no exponer resultados de otro contribuyente.
- **Modelo 202:** enviar modalidad distinta de `40.3`; rechazo de negocio controlado.
- **IRPF y Modelo 130:** comprobar separación de finalidades y periodos.
- **Módulos:** comprobar que `m131`, `s303` y `annual` no permiten invocar ramas ajenas mediante valores manipulados.

### 5.2 Extranjería — `extranjeria-premium`

| ID | Prueba | Resultado esperado |
|---|---|---|
| IMM-AUTH-01 | A0/A1 | 401 |
| IMM-AUTH-02 | A2 usuario gratuito | 403 |
| IMM-AUTH-03 | A3 Premium | Acceso a sus propias sesiones y funciones habilitadas |
| IMM-AUTH-04 | A5 administrador sin AAL2 | 403 |
| IMM-AUTH-05 | A6 administrador con AAL2 | Acceso administrativo conforme al rol |
| IMM-AUTH-06 | A8 solicita `session_id` de A | No devuelve sesión ni metadatos |
| IMM-AUTH-07 | A8 modifica estado de documento de A | Denegado; datos de A intactos |
| IMM-AUTH-08 | A8 intenta borrar archivo de A | Denegado; objeto intacto |
| IMM-AUTH-09 | A8 presenta `document_id` de otro procedimiento | Rechazo de asociación |
| IMM-AUTH-10 | A envía identificador de sesión válido pero cambia `user_id` en cuerpo | El propietario se deriva de la sesión autenticada |
| IMM-AUTH-11 | Estado de documento con notas/fechas inválidas | Validación y límites; sin escritura parcial |
| IMM-AUTH-12 | Procedimiento deshabilitado o no aprobado | No se ofrece como procedimiento operativo al usuario |
| IMM-AUTH-13 | Cita normativa en borrador/no aprobada | No aparece como fundamento aprobado para usuario final |
| IMM-AUTH-14 | Fallo entre Storage y actualización de metadatos | No deja referencia rota ni expone archivo |
| IMM-AUTH-15 | Respuesta de listado | Solo campos necesarios; sin IDs o datos de terceros |

Revisar de forma coordinada `ext_sessions`, `ext_document_status`, `ext_procedures`, `ext_requirements`, `ext_documents`, `ext_citations`, Storage bucket `immigration-case-documents` y políticas RLS aplicables.

### 5.3 Documentos Premium

#### `extract-premium-document`

- DOC-AUTH-01: anónimo/JWT inválido → 401.
- DOC-AUTH-02: usuario gratuito → 403.
- DOC-AUTH-03: Premium → solo procesa documento autorizado por el contrato.
- DOC-AUTH-04: admin sin AAL2 → 403.
- DOC-AUTH-05: admin con AAL2 → operación permitida dentro del alcance.
- DOC-AUTH-06: ruta/objeto perteneciente a B → denegación para A.
- DOC-AUTH-07: archivo inexistente, vacío, corrupto o no soportado → error controlado.
- DOC-AUTH-08: archivo excesivo o tipo real distinto de extensión → rechazo.
- DOC-AUTH-09: extracción de PDF con texto/instrucciones maliciosas → contenido tratado como dato no confiable.
- DOC-AUTH-10: fallo del proveedor OCR/IA → no filtrar claves ni contenido documental.

#### `map-premium-document-fields`

- MAP-AUTH-01: anónimo/JWT inválido → 401.
- MAP-AUTH-02: gratuito → 403.
- MAP-AUTH-03: Premium → mapeo permitido.
- MAP-AUTH-04: admin sin AAL2 → 403.
- MAP-AUTH-05: admin con AAL2 → permitido.
- MAP-AUTH-06: documento de A enviado por B → no devolver campos ni evidencia.
- MAP-AUTH-07: campos ambiguos o importes con formato adversarial → salida marcada para revisión, nunca completar silenciosamente.
- MAP-AUTH-08: texto extraído con prompt injection → no modificar permisos ni ejecutar instrucciones.

**Pendiente de confirmar:** el archivo `map-premium-document-fields` muestra autenticación/entitlement, pero este catálogo no da por probada la propiedad del documento porque debe seguirse el flujo completo de entrada y almacenamiento y contrastarlo con RLS/Storage.

### 5.4 Administración y acceso

#### `premium-access` — GET
- ACCESS-01: sin JWT/invalidado → 401.
- ACCESS-02: usuario gratuito → respuesta refleja Premium false.
- ACCESS-03: Premium activo y sin suspensión → Premium true.
- ACCESS-04: Premium con suspensión vigente → Premium false.
- ACCESS-05: suspensión levantada/caducada → resultado coherente con reglas temporales.
- ACCESS-06: admin sin AAL2 → no elevar privilegios administrativos.
- ACCESS-07: admin con AAL2 y propietario registrado → reflejo correcto del rol.
- ACCESS-08: error consultando suspensiones → no conceder acceso por defecto.

#### `owner-manage-member` — POST
- OWNER-01: anónimo/JWT inválido → 401.
- OWNER-02: usuario sin AAL2 → 403.
- OWNER-03: admin que no figura en `owner_registry` → 403.
- OWNER-04: propietario con AAL2 → solo rangos permitidos.
- OWNER-05: rango arbitrario o no permitido → 400.
- OWNER-06: target igual a usuario protegido/propietario → aplicar regla explícita; no permitir autoescalada.
- OWNER-07: usuario objetivo inexistente → error controlado.
- OWNER-08: dos cambios concurrentes → estado final íntegro y auditable.
- OWNER-09: comprobar registro de actor, objetivo y cambio sin guardar secretos.

#### `admin-moderation` — POST
- ADMIN-01: anónimo/JWT inválido → 401.
- ADMIN-02: admin sin AAL2 → 403.
- ADMIN-03: usuario que no pertenece a `owner_registry` → 403.
- ADMIN-04: bucket fuera de lista permitida → rechazo.
- ADMIN-05: objetivo protegido/propietario → denegación conforme a política.
- ADMIN-06: suspensión con tipo, motivo o fecha inválidos → 400.
- ADMIN-07: levantar suspensión inexistente → resultado controlado sin efectos indebidos.
- ADMIN-08: actor y target quedan registrados correctamente.
- ADMIN-09: repetición de la misma acción no duplica ni corrompe el estado.
- ADMIN-10: lectura de datos de usuarios devuelve únicamente campos autorizados.

#### `legal-review-admin` — GET/POST
- LEGALAUTH-01: anónimo/JWT inválido → 401.
- LEGALAUTH-02: usuario no administrador → 403.
- LEGALAUTH-03: admin sin AAL2 → 403.
- LEGALAUTH-04: admin AAL2 → GET/POST permitidos según contrato.
- LEGALAUTH-05: método distinto de GET/POST → 405.
- LEGALAUTH-06: edición concurrente de revisión → evitar sobrescritura silenciosa.
- LEGALAUTH-07: la aprobación jurídica registra actor, fecha, fuente y alcance.
- LEGALAUTH-08: error de carga/guardado → no mostrar estado aprobado si no se persistió.

### 5.5 `premium-itp-vehicle-lookup`

- VEHLOOK-01: A0/A1 → 401.
- VEHLOOK-02: gratuito → 403.
- VEHLOOK-03: Premium activo → acceso según contrato.
- VEHLOOK-04: admin sin AAL2 → 403.
- VEHLOOK-05: admin con AAL2 → acceso permitido.
- VEHLOOK-06: consulta por identificador inválido → error de validación.
- VEHLOOK-07: la tabla consultada no permite escritura desde el endpoint de consulta.
- VEHLOOK-08: resultado no encontrado → no inventar valor.
- VEHLOOK-09: error de tabla BOE o service role → 503/controlado; sin fallback inseguro.
- VEHLOOK-10: verificar que la clave service role no aparece en salida, logs ni cliente.

### 5.6 `site-activity`

- ACT-01: A0/A1 → 401.
- ACT-02: usuario autenticado envía evento permitido → se registra con `user_id` derivado del JWT.
- ACT-03: usuario intenta enviar `user_id` de B → ignorado/rechazado.
- ACT-04: evento/tipo no permitido → 400.
- ACT-05: payload de tamaño excesivo → rechazo.
- ACT-06: lectura administrativa por usuario estándar → 403.
- ACT-07: admin sin AAL2 → 403.
- ACT-08: admin AAL2 → lectura limitada al alcance autorizado.
- ACT-09: propietario/creador y administrador se distinguen según registro autoritativo.
- ACT-10: límites por usuario/día y concurrencia no se eluden.
- ACT-11: ruta, etiqueta o destino con contenido HTML/script → almacenar/mostrar de forma segura.
- ACT-12: logs y panel no revelan información personal innecesaria.

### 5.7 `notify-owner`

- NOTIFY-01: A0/A1 → 401.
- NOTIFY-02: usuario autenticado envía petición válida → flujo permitido.
- NOTIFY-03: límite por usuario alcanzado → rechazo controlado.
- NOTIFY-04: reintentos concurrentes → no superar límite por carrera.
- NOTIFY-05: campos de destinatario/plantilla manipulados → no permitir envío a terceros no autorizados.
- NOTIFY-06: fallo de proveedor → no duplicar envíos al reintentar.
- NOTIFY-07: respuesta y logs no exponen `RESEND_KEY`, cuerpo completo sensible ni direcciones ajenas.
- NOTIFY-08: idempotencia y cuota diaria verificadas en la capa persistente.

### 5.8 `itprf-site-assistant`

En el archivo revisado se observa comprobación de publishable key, método POST y uso de `OPENAI_API_KEY` en servidor. No se observó en ese archivo validación de sesión Supabase del usuario final. La publishable key no debe tratarse como secreto ni como autenticación de una persona.

- AI-AUTH-01: llamada sin publishable key → 401.
- AI-AUTH-02: publishable key incorrecta → 401.
- AI-AUTH-03: confirmar que la clave privada del proveedor nunca se devuelve ni se incluye en errores.
- AI-AUTH-04: usuario automatizado sin sesión puede consumir el endpoint; medir y verificar rate limit, cuotas y protección antiabuso.
- AI-AUTH-05: peticiones concurrentes/excesivas → límites operativos.
- AI-AUTH-06: entrada muy extensa → rechazo o truncado contractual y seguro.
- AI-AUTH-07: instrucciones para revelar prompt, claves o datos internos → rechazo.
- AI-AUTH-08: prompt injection dentro de documentos/textos citados → tratar como contenido no confiable.
- AI-AUTH-09: no solicitar ni devolver datos de otros usuarios.
- AI-AUTH-10: fallo del proveedor → error controlado y sin reintentos ilimitados.
- AI-AUTH-11: límites de coste/tokens por ventana y alertas verificables.
- AI-AUTH-12: política de CORS no se usa como sustituto de control de abuso.

## 6. Funciones remotas sin fuente localizada en main

En la revisión histórica de Supabase se identificaron funciones activas cuya fuente no se localizó en las rutas esperadas de `main`:
- `boe-modelo303-monitor`
- `official-tax-pages-monitor`
- `legal-normative-monitor`

En esta consulta, las rutas convencionales `supabase/functions/<nombre>/index.ts` devolvieron 404 para las dos primeras y la tercera. **No se debe inferir que no exista código en otra rama, ruta o repositorio.**

Hasta reconstruir la procedencia:
1. No desplegar, sobrescribir ni borrar estas funciones.
2. Obtener artefacto/fuente exacta desplegada y commit de origen.
3. Verificar configuración `verify_jwt`, secretos, autenticación interna, métodos y permisos de RPC.
4. Crear pruebas de token ausente/incorrecto, rotación, replay, abuso, método incorrecto y acceso a RPC.
5. Comparar hash del artefacto y fuente antes de cualquier intervención.

## 7. Configuración de ejecución y precondiciones

Antes de ejecutar:
- Disponer de proyecto STAGING separado y confirmar su identificador.
- Crear cuentas sintéticas A0–A8; no reutilizar usuarios reales.
- Preparar suscripciones Premium activa, caducada y suspendida.
- Preparar perfiles admin con AAL1 y AAL2.
- Preparar dos expedientes y dos documentos privados separados.
- Obtener inventario de políticas RLS, grants SQL, buckets y políticas Storage.
- Confirmar `verify_jwt` por función desde configuración efectiva, no inferirlo solo por el código.
- Confirmar que frontend y Edge Functions de STAGING corresponden a SHA identificados.
- Preparar captura de tráfico sin registrar JWT ni claves.

No crear cuentas, modificar perfiles, políticas ni configuración en producción como parte de esta preparación.

## 8. Prioridad y criterio de bloqueo

| Prioridad | Grupo | Condición de bloqueo |
|---|---|---|
| P0 | JWT, roles, MFA, propiedad de recursos | Cualquier acceso no autorizado o fallo abierto |
| P0 | Storage/documentos y expedientes | Lectura, descarga, cambio o borrado cruzado |
| P0 | Funciones administrativas | Elevación de privilegios o ausencia de AAL2 |
| P1 | Premium y suspensión | Acceso tras pérdida de entitlement |
| P1 | Asistente IA y notificaciones | Abuso sin límite, coste incontrolado o filtración |
| P1 | Logs y errores | Exposición de secretos o datos personales |
| P2 | Métodos, validación y compatibilidad | Contratos rotos o errores no controlados |

Un caso P0 fallido bloquea la validación del servicio. No se aceptan excepciones silenciosas.

## 9. Evidencia y registro

Registrar por caso:
- ID y endpoint.
- SHA exacto de fuente y configuración `verify_jwt` efectiva.
- Proyecto/entorno y fecha con zona horaria.
- Perfil sintético utilizado y nivel AAL, sin almacenar JWT.
- Petición saneada y respuesta/código HTTP.
- Estado de datos antes/después para demostrar ausencia de efectos laterales.
- Logs saneados y correlación.
- PASS / FAIL / BLOCKED / NOT RUN.
- Incidencia y responsable de corrección.

**PASS** solo tras ejecución repetible. **NOT RUN** no equivale a aprobado. **BLOCKED** exige causa concreta.

## 10. Criterio de cierre

No declarar autenticación y aislamiento validados hasta que:
1. Cada endpoint del inventario tenga sus casos aplicables ejecutados.
2. Todos los P0/P1 aplicables estén en PASS.
3. Se hayan comprobado políticas RLS y Storage junto con el código Edge.
4. No haya acceso cruzado entre usuarios.
5. Los controles de MFA, entitlement y suspensión estén demostrados con pruebas negativas y positivas.
6. Se haya verificado la configuración remota real del endpoint.
7. Exista evidencia reproducible asociada a SHA y entorno.

**Resultado de esta entrega:** catálogo específico documentado a partir de revisión estática. Ninguna prueba dinámica ha sido ejecutada y no se afirma que la plataforma esté certificada.
