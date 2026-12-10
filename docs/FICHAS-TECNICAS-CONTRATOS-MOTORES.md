# Fichas técnicas iniciales y mapa de contratos

**Proyecto:** ITPRF Andalucía  
**Fecha de revisión:** 10/12/2026  
**Rama:** `docs/inventario-versiones-motores-2026-12`  
**Tipo de revisión:** estática, de solo lectura, sobre archivos de `main`.  
**Alcance:** primera pasada de contratos e integración; no es certificación fiscal, jurídica, funcional ni de seguridad.

## 1. Reglas de interpretación

- Los SHA indicados identifican los blobs leídos en `main`; no son versiones funcionales.
- La presencia de un endpoint en el cliente no acredita que el despliegue remoto coincida con el código inspeccionado.
- No se han ejecutado pruebas dinámicas ni se han enviado solicitudes a producción.
- Los hallazgos son observaciones estáticas. Antes de corregirlos hay que comprobar consumidores, tests, datos y compatibilidad.
- No se autoriza con este documento ningún cambio de código, esquema, permisos, contratos ni despliegue.

## 2. Mapa inicial de contratos

| Código | Motor | Interfaz / cliente | Endpoint observado | Contrato o modos visibles |
|---|---|---|---|---|
| `TAX-IVA-303` | IVA régimen general / Modelo 303 | `calculadora-303-server.js`, `calculadora-303-ui.js` | `premium-modelo303-calculate` | Cliente envía `mode: general` o `mode: reda`; sesión Bearer |
| `TAX-IVA-SIM` | IVA simplificado / módulos | `calculadora-modulos-server.js` | `premium-modulos-calculate` | Un endpoint con modos `m131`, `s303` y `annual`; sesión Bearer |
| `TAX-IS-202` | Pagos fraccionados / Modelo 202 | `calculadora-202.js` | `premium-modelo202-calculate` | Cliente envía modalidad, período, bases, tipo, pagos y opciones |
| `TAX-IS-200` | Impuesto sobre Sociedades / Modelo 200 | `calculadora-sociedades-premium.js` | `premium-sociedades-calculate` | Resultado contable, ajustes, BIN, reservas, tipo, retenciones y pagos |
| `TAX-ISD` | Sucesiones y Donaciones | `sucesiones-donaciones.js` | `premium-isd-calculate` | Operación, grupo, fecha, masas/valores, participación, reducciones y circunstancias |
| `LEGAL-IMM` | Extranjería e Inmigración | `extranjeria-orientador.js`, `extranjeria-premium.js` | `extranjeria-premium` | Sesiones y procedimientos; respuestas y documentos vinculados al usuario |

## 3. Fichas técnicas iniciales

### 3.1 TAX-IVA-303 — Modelo 303 general

**Archivos y revisión**
- Cliente: `calculadora-303-server.js`, blob `30bd9ae92fd2461162d698ceef60c095b6b89f27`.
- UI/preview: `calculadora-303-ui.js`, blob `184622e96f97c8f77eea67b552f2f950d29a4ff8`.
- Endpoint: `supabase/functions/premium-modelo303-calculate/index.ts` (ruta observada en el repositorio; su SHA debe registrarse en una pasada específica de contrato).

**Flujo observado**
1. El cliente obtiene la sesión Supabase.
2. Envía POST a `/functions/v1/premium-modelo303-calculate` con token Bearer.
3. Distingue cálculo general y modalidad REDA.
4. La interfaz gratuita mantiene una vista previa local separada del flujo Premium.

**Controles / límites por verificar**
- Contrato exacto de cada modo, casillas, bases, cuotas, rectificativas y regímenes.
- Igualdad de criterios de redondeo entre preview, servidor y representación.
- Correspondencia de cada campo del Modelo 303 con el modelo oficial del ejercicio.
- Pruebas de errores de sesión, permisos, valores fuera de rango y regresiones.

### 3.2 TAX-IVA-SIM — Régimen simplificado y módulos

**Archivos y revisión**
- Cliente: `calculadora-modulos-server.js`, blob `90b3ef3aa48e6daa16b988daaf8f3f9cb0fa6668`.
- Endpoint: `supabase/functions/premium-modulos-calculate/index.ts`, blob `32a92fc6a389105fb0c819c2b1c8067b1ba51b10`.

**Flujo observado**
- Un endpoint procesa tres modos: `m131` (Modelo 131), `s303` (IVA simplificado) y `annual` (rendimiento anual).
- El cliente comprueba sesión y envía el token Bearer.
- La respuesta se acepta cuando `status === calculated`.

**Riesgo de diseño a controlar**
- Aunque compartan endpoint, Modelo 131, IVA simplificado y cálculo anual tienen dominios, normativa y contratos diferentes. Mantenerlos separados a nivel de lógica y pruebas; no confundir Modelo 303 general con IVA simplificado.
- Revisar que cada modo rechace campos ajenos y valide año, trimestre, actividad, unidades de módulo y límites específicos.

### 3.3 TAX-IS-202 — Pagos fraccionados del Impuesto sobre Sociedades

**Archivos y revisión**
- Cliente: `calculadora-202.js`, blob `9d21f99668af8a688dbc7e6b711a8ca362a9eeb2`.
- Endpoint: `supabase/functions/premium-modelo202-calculate/index.ts`, blob `1cc8af522ef8b971f02741aca243601afc940816`.

**Flujo observado**
- El cliente ofrece simulación gratuita de modalidad 40.2 en navegador.
- El flujo Premium envía los datos a servidor; la implementación del endpoint inspeccionada declara que corresponde a modalidad 40.3 y rechaza otros modos.
- El endpoint contempla período, INCN, bases, tipo, créditos, retenciones, pagos previos, resultado contable y determinadas exclusiones.

**Puntos de control**
- La separación entre simulación 40.2 local y Premium 40.3 debe ser inequívoca en textos, botones y resultados.
- Verificar umbrales de INCN, opción válida, períodos, anualización y porcentajes frente a normativa del ejercicio.
- Revisar que los mensajes de cobertura no sugieran que el endpoint calcula modalidades que rechaza.

### 3.4 TAX-IS-200 — Impuesto sobre Sociedades / Modelo 200

**Archivos y revisión**
- Cliente: `calculadora-sociedades-premium.js`, blob `671df202b9bd186b83123eb93cce65a85eb477fa`.
- Endpoint: `supabase/functions/premium-sociedades-calculate/index.ts`, blob `bcba748534ed4d33782a28badb03cbb89aa70cfc`.

**Flujo observado**
- El cliente transforma los campos de resultado contable, ajustes, BIN, reservas, deducciones, retenciones, pagos, INCN y duración del período en un payload.
- El endpoint valida sesión y perfil; para administradores exige AAL2.
- La implementación inspeccionada limita el cálculo al régimen ordinario y exige confirmación expresa de que no aplica tributación mínima; rechaza determinados regímenes y supuestos.
- El resultado se presenta como simulación orientativa y enumera limitaciones.

**Puntos de control prioritarios**
- Mantener como bloqueos explícitos los regímenes especiales, grupos fiscales, tributación mínima y demás exclusiones hasta implementar reglas completas.
- Contrastar tipo impositivo, límites BIN, reserva de capitalización, deducciones y tributación mínima con la normativa y manual AEAT del ejercicio concreto.
- Comprobar que la UI no permite interpretar como liquidación completa un supuesto rechazado o no modelado.
- Separar Modelo 202 (pagos fraccionados) de Modelo 200 (liquidación anual).

### 3.5 TAX-ISD — Sucesiones y Donaciones

**Archivos y revisión**
- Cliente: `sucesiones-donaciones.js`, blob `1edb66af871ae198cf76cc0e47f416321ca8e496`.
- Endpoint: `supabase/functions/premium-isd-calculate/index.ts`, blob `406a29dd6ae3502457a821decc2a8262c16b33b1`.

**Flujo observado**
- El cliente contiene cálculo gratuito local y lógica tarifaria propia.
- El endpoint Premium valida sesión, perfil, grupo, operación y fecha; excluye expresamente discapacidad y acumulación de donaciones anteriores.
- El endpoint devuelve una estimación con límites y exclusiones explícitos.

**Hallazgo de arquitectura**
- Hay lógica tributaria visible tanto en el cliente como en el endpoint (tarifa, coeficientes, reducciones/bonificaciones). Esto crea riesgo de divergencia entre cálculo gratuito y Premium cuando se actualiza una regla.
- No se declara que los dos cálculos sean equivalentes. Antes de refactorizar, preparar una batería de casos de comparación y un contrato de salida estable.
- Las exclusiones actuales deben mostrarse antes del cálculo y no solo en una nota posterior.

**Puntos de control normativo**
- Validar fecha de devengo y normativa autonómica aplicable, residencia, punto de conexión, bienes en varias comunidades, no residentes y normativa estatal supletoria.
- Verificar por separado sucesión y donación, seguros de vida, ajuar, cargas, deudas, legados, acumulación, discapacidad, vivienda habitual, empresa familiar, usufructo y formalización de donaciones.
- No asumir que una tarifa simplificada cubre todos los supuestos del ISD.

### 3.6 LEGAL-IMM — Extranjería e Inmigración

**Archivos y revisión**
- Endpoint: `supabase/functions/extranjeria-premium/index.ts`, blob `95778f6b8ddb5cddb1ef31429588f39722386ba0`.
- Cliente: `extranjeria-orientador.js` y `extranjeria-premium.js` (pendiente de completar el mapa de sus contratos en una revisión separada).

**Flujo y datos observados**
- El endpoint exige token Bearer y valida usuario mediante Supabase Auth.
- Consulta perfil en `perfiles`; el acceso Premium y el acceso administrador se diferencian, con AAL2 para administradores.
- Consulta procedimientos, requisitos, pasos, documentos y citas normativas en tablas `ext_procedures`, `ext_requirements`, `ext_steps`, `ext_documents` y `ext_citations`.
- Recupera sesiones propias desde `ext_sessions` y estados documentales propios desde `ext_document_status`.
- La vista previa administrativa de borradores advierte que no están aprobados ni constituyen orientación jurídica validada.

**Puntos de control**
- Verificar RLS, ownership por usuario y políticas de Storage para cada documento; la comprobación de filtro por `user_id` en la función no sustituye la auditoría de políticas.
- Cada procedimiento debe tener versión, fuente oficial, fecha de consulta, vigencia, territorio, requisitos y responsable de revisión.
- No publicar procedimientos en borrador ni convertir orientación automática en dictamen jurídico.
- Auditar vencimientos, cambios normativos, historial y trazabilidad de respuestas.

## 4. Observaciones transversales de seguridad y calidad

1. En los endpoints tributarios revisados aparece el patrón de autenticación Bearer, validación de usuario, consulta de perfil y control Premium; las funciones revisadas aplican MFA AAL2 a administradores. Falta prueba dinámica negativa para confirmar el comportamiento real.
2. Los límites de tamaño de cuerpo y validación numérica deben comprobarse en todos los endpoints y en todas las rutas de lectura/escritura.
3. La comprobación de origen/CORS no es autorización: siempre debe mantenerse validación de sesión y permisos en servidor.
4. Las etiquetas de interfaz y los mensajes de error deben reflejar exactamente qué modalidad/supuesto calcula el endpoint.
5. No se ha comprobado en esta pasada la coincidencia del contenido desplegado con los blobs de `main`, salvo las dos funciones ya conciliadas en el inventario maestro.
6. No se han ejecutado pruebas dinámicas, pruebas fiscales de referencia, pruebas de usuario ni validaciones visuales.

## 5. Prioridades de la siguiente pasada

| Prioridad | Trabajo | Criterio de cierre |
|---|---|---|
| P0 | Asegurar que ISD gratuito y Premium no divergen silenciosamente | Casos dorados comunes y diferencias justificadas por alcance |
| P0 | Completar matriz normativa y exclusiones de ISD y Sociedades | Fuentes oficiales por ejercicio, fecha y supuesto |
| P1 | Formalizar contratos de 303 y módulos por modo | Esquemas de entrada/salida y errores por modo |
| P1 | Revisar límites de Modelo 202 y cobertura 40.2/40.3 | Casos de umbral y textos de interfaz coherentes |
| P1 | Completar mapa de Extranjería y permisos de datos/documentos | Matriz tabla/operación/rol/RLS/Storage |
| P2 | Añadir pruebas de integración y autorización | Evidencia CI reproducible, incluidos casos negativos |

## 6. Regla de preservación

No renombrar ni mover componentes existentes. No cambiar endpoints, tablas, columnas, permisos, secretos, payloads ni respuestas sin:
1. localizar todos los consumidores;
2. definir contrato anterior y nuevo;
3. mantener compatibilidad o alias;
4. añadir pruebas de regresión;
5. preparar rollback;
6. obtener autorización expresa para el cambio y el despliegue.

**Estado de esta entrega:** documentación técnica inicial; no modifica el comportamiento de la plataforma.
