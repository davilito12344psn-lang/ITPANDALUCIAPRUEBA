# AMPLIACIÓN DE AUDITORÍA DE CONTRATOS: ISD, SOCIEDADES, MODELO 202, MÓDULOS E ITP

**Código:** ARCH-CONTRACT-002  
**Fecha de revisión:** 10-12-2026  
**Base:** fuentes de `main`; auditoría estática, sin ejecución de peticiones  
**Dependencia:** `docs/MATRIZ-CONTRATOS-ENTRADA-SALIDA.md`

## 1. Resultado ejecutivo

Se ha ampliado la comparación entre los clientes y las Edge Functions de Sucesiones y Donaciones, Sociedades, Modelo 202, Modelo 131/IVA simplificado/cálculo anual de módulos, Modelo 130, Modelo 100 e ITP de vehículos.

Resultado:
- No se ha confirmado una incompatibilidad de nombres entre el payload Premium del ISD y las propiedades principales que consume su Edge Function.
- Sí se confirma una diferencia de validación entre el cálculo gratuito local del ISD y el cálculo Premium en servidor respecto de la fecha de devengo.
- En Sociedades, el cliente no envía `entityNif`, aunque el servidor lo admite y devuelve; la UI conserva y muestra el NIF localmente. Es una diferencia informativa, no un fallo de cálculo confirmado.
- El Modelo 202 envía `mode` seleccionado por el usuario y el endpoint solo admite `40.3`. La interfaz ofrece también el modo 40.2, cuyo cálculo gratuito es local. Debe asegurarse que el flujo Premium solo se usa con 40.3.
- Los tres modos de módulos utilizan discriminadores y respuestas diferentes; la UI los consume de forma diferenciada.
- La interfaz de ITP vehículos distingue los estados `exempt` y `calculated`; otros estados de revisión se muestran como error controlado.
- No se ejecutaron pruebas dinámicas ni se cambió código.

## 2. Hallazgo ISD: validación distinta de fecha entre gratuito y Premium

**Fuentes**
- Cliente `sucesiones-donaciones.js`, SHA `1edb66af871ae198cf76cc0e47f416321ca8e496`.
- Edge `supabase/functions/premium-isd-calculate/index.ts`, SHA `406a29dd6ae3502457a821decc2a8262c16b33b1`.

**Cliente gratuito**
- Comprueba que el año extraído de la fecha no sea anterior a 2022.
- No valida de forma equivalente el formato ISO, que el día exista en el calendario o que la fecha no sea futura.
- Determina las reglas temporales de 2026 comparando la cadena de fecha con `2026-01-01`.

**Servidor Premium**
- Exige formato `YYYY-MM-DD`.
- Comprueba que la fecha exista realmente.
- Rechaza fechas anteriores a 2022 y posteriores al día actual.

**Impacto**
El mismo formulario puede producir un resultado local para una fecha futura o mal formada que el servidor Premium rechaza. Esto crea una diferencia de comportamiento entre las dos modalidades y puede inducir al usuario a interpretar el resultado gratuito como equivalente al Premium.

**Severidad:** P2 de coherencia de producto y validación. No se afirma que el servidor acepte una fecha incorrecta: la validación Premium es más estricta.

**Corrección recomendada, no ejecutada**
- Compartir una única función de validación de fecha o reproducir exactamente las reglas en ambos modos.
- Añadir pruebas para fecha válida, día imposible, formato incorrecto, 01-01-2022, fecha actual y fecha futura.
- Asegurar que la UI no muestra un cálculo gratuito si la fecha es inválida.

## 3. ISD: comparación de payload y respuesta

El payload Premium del cliente incluye:
- `operation`, `group`, `date`.
- `previousDonations`, `disability`.
- Variables de masa hereditaria: `assets`, `household`, `added`, `charges`, `debts`, `expenses`, `exemptions`, `legacies`, `share`, `insurance`.
- Variables de donación: `giftValue`, `giftCharges`.
- Formalización y origen de fondos: `publicDeed`, `fundsOrigin`, `giftCash`, `giftRequiresDeed`, `voluntary`, `giftDeedTimely`.

La Edge Function lee estos campos y devuelve `status`, `op`, `group`, `model`, `mass`, `estateBeforeLegacies`, `individual`, `base`, `reduction`, `taxable`, `gross`, `coefficient`, `preBonus`, `bonus`, `due`, `reason` y `note`.

La función de presentación del cliente utiliza las propiedades principales devueltas por el servidor. No se detectó en esta comparación una clave principal del payload Premium que el servidor ignore ni una clave principal de resultado requerida por la UI que el servidor no devuelva.

**Límite:** esto no valida la exactitud jurídico-tributaria de la tarifa, reducciones o bonificaciones. La nota del servidor excluye expresamente discapacidad, vivienda habitual, empresa familiar, usufructo/nuda propiedad, acumulación de donaciones, seguros con reglas especiales, no residentes y otros supuestos.

## 4. Sociedades: NIF no incluido en la petición

**Fuentes**
- Cliente `calculadora-sociedades-premium.js`, SHA `671df202b9bd186b83123eb93cce65a85eb477fa`.
- Edge `supabase/functions/premium-sociedades-calculate/index.ts`, SHA `bcba748534ed4d33782a28badb03cbb89aa70cfc`.

La UI envía `companyName` y magnitudes de cálculo, pero no incluye `entityNif`. La Edge Function lee `entityNif` como cadena opcional y lo devuelve en la respuesta. La UI presenta el NIF obtenido del campo local `soc-nif`, no del resultado remoto.

**Conclusión:** diferencia confirmada, pero no se ha demostrado que cause un fallo de cálculo o de autorización. El NIF no participa en las operaciones aritméticas inspeccionadas.

**Severidad:** P3 informativa / trazabilidad.

**Acción recomendada**
- Decidir si el NIF debe formar parte del contrato de cálculo.
- Si no es necesario en servidor, retirar su expectativa documental y mantenerlo solo en presentación local.
- Si se requiere para trazabilidad, enviarlo con validación de formato y propósito definido.
- No utilizarlo como sustituto de la identidad autenticada del usuario.

## 5. Modelo 202: modo UI frente al modo admitido por el endpoint

**Fuentes**
- Cliente `calculadora-202.js`, SHA `9d21f99668af8a688dbc7e6b711a8ca362a9eeb2`.
- Edge `supabase/functions/premium-modelo202-calculate/index.ts`, SHA `1cc8af522ef8b971f02741aca243601afc940816`.

El cliente:
- Permite seleccionar modalidad 40.2 o 40.3.
- Realiza el cálculo gratuito 40.2 localmente.
- Construye la petición Premium con `mode: mode.value`.
- Envía `turnover`, `period`, `base403`, `rate`, `credits`, `withheld`, `prior`, `accounting`, `special`, `foral`, `noncalendar` y `opted403`.

El servidor:
- Rechaza cualquier modo distinto de `40.3`.
- Valida periodo 1, 2 o 3.
- Rechaza tributación foral conjunta, ejercicio no natural y regímenes especiales.
- Para INCN inferior a 6 millones exige `opted403=true).
- Devuelve `status`, `mode`, `period`, `turnover`, `base`, `rate`, `ratePercent`, `credits`, `withheld`, `prior`, `accounting`, `gross`, `afterBonifications`, `percentagePayment`, `minimumPayment`, `due` y `note`.

**Riesgo condicional:** si se pulsa el botón Premium con la modalidad 40.2 seleccionada, el servidor responderá con error de validación. No se ha demostrado en esta revisión si el botón está oculto o deshabilitado en ese estado.

**Acción recomendada**
- Hacer que la UI deshabilite el botón Premium cuando el modo no sea 40.3, o muestre antes una explicación clara.
- Añadir prueba de contrato para 40.2 (rechazo esperado) y 40.3 (cálculo sujeto a requisitos).
- Verificar en navegador el comportamiento real del botón y su visibilidad.

## 6. Módulos: tres esquemas separados en un único endpoint

**Fuentes**
- Cliente `calculadora-modulos-server.js`, SHA `90b3ef3aa48e6daa16b988daaf8f3f9cb0fa6668`.
- Edge `supabase/functions/premium-modulos-calculate/index.ts`, SHA `32a92fc6a389105fb0c819c2b1c8067b1ba51b10`.

| Modo | Petición principal | Respuesta consumida |
|---|---|---|
| `m131` | ejercicio, trimestre, actividad, personal, módulos/rendimiento, porcentaje, ingresos agrarios, retenciones, pagos previos y flags | `amount`, `base`, `rate`, `payment`, retenciones, minoraciones, `noObligation`, mensaje y nota |
| `s303` | período, cuota anual, porcentaje, IVA soportado, pagos a cuenta, mínimo y ajustes | `amount`, mensaje y nota |
| `annual` | ejercicio, actividad, rendimiento previo, amortización, índice, gasóleo y fertilizantes | `result`, desglose de minoraciones, amortización, flags de importes ignorados y nota |

La UI construye un payload separado por modo y verifica `status === "calculated"` en los tres flujos. El resultado anual se lee de `result.result`, mientras que los otros dos modos leen `result.amount`.

**Conclusión:** la diferencia de claves de salida es intencional por modo y está reflejada en el cliente. No unificar nombres sin migración coordinada.

**Pruebas obligatorias**
- Ejecutar cada modo con payload válido e inválido.
- Enviar cada modo con un payload perteneciente a otro modo y comprobar rechazo.
- Confirmar que el cliente usa la propiedad de salida correcta.
- Comprobar que los mensajes de importes ignorados se muestran al usuario.

## 7. Modelo 130: estados alternativos correctamente diferenciados

**Fuentes**
- Cliente `calculadora-130-server.js`, SHA `e4a1b33dedd59fa43b35d497e552ee046ca49c82`.
- Edge `supabase/functions/premium-modelo130-calculate/index.ts`, SHA `6f64dc6347b3d03e7534e14ab3168e28aca5d50b`.

La UI contempla expresamente:
- `exempt`
- `requirements_not_met`
- `aeat_option`
- `calculated`

La Edge Function devuelve esos estados en ramas diferenciadas. Para `calculated`, las propiedades mostradas por UI (`amount`, `gross`, `net`, `rate`, `difficult`, `installment`, `withheld`, `lowIncomeReduction`, `homeApplied`, `paid`, `previous`) están presentes en la respuesta inspeccionada.

**Pendiente:** probar que el formulario transmite correctamente los flags de opciones 2027 y que no se muestra como declaración presentada lo que es una estimación. La Edge incluye una nota de comprobación de vigencia normativa 2027 que requiere revisión jurídica separada.

## 8. Modelo 100: contrato explícitamente limitado

**Fuentes**
- Cliente `irpf-modelo100-server.js`, SHA `95578930b04d1eb33f6bf608815aa12ba4890031`.
- Edge `supabase/functions/premium-irpf-calculate/index.ts`, SHA `d7df818a965b714e0ead985a4ff815eeec66da73`.

La UI envía ejercicio, comunidad, situación, edad, descendientes, discapacidad, salario, especie, Seguridad Social, retenciones y otras rentas/deducciones.

El servidor admite un supuesto muy acotado: ejercicio 2025, contribuyente individual de 18 a 64 años, sin descendientes ni discapacidad, solo salario dinerario y sin otras rentas. Para otros supuestos devuelve `unsupported`; la UI lo muestra como supuesto no admitido, no como resultado.

**Conclusión:** el contrato protege frente a presentar un cálculo parcial como declaración completa, siempre que se mantenga el manejo de `unsupported`. Pruebas necesarias para cada condición de exclusión y para que el resultado incluya siempre la nota de alcance.

## 9. ITP vehículos: estados de revisión

**Fuentes**
- Cliente `calculadora-premium.js`, SHA `bb70f44b683bfaec827166ec2a221c2c525bc4bc`.
- Edge `supabase/functions/premium-itp-calculate/index.ts`, SHA `e943445d399a4b2f31a1747f332ca478ab9c2b5d`.

El cliente envía fecha de compra/matriculación, vendedor, operación, territorio, clase, adquirente, datos técnicos, valores, ID de selección BOE y flags. La Edge devuelve estados como `review_required`, `exempt` y `calculated`. El cliente trata `exempt` por separado y solo presenta el cálculo ordinario si `status === "calculated"`; otros estados se convierten en mensaje de revisión/error.

**Pruebas necesarias**
- Alterar el ID de tabla y comprobar que el servidor verifica la selección.
- Datos técnicos incompletos y no coincidentes.
- Fecha fuera del ejercicio cubierto.
- Estado de exención frente a cuota cero.
- Estado `review_required` sin que la UI presente importe calculado.

## 10. Seguridad y transporte común observado

En los clientes Premium inspeccionados se observa:
- Método POST.
- `Content-Type: application/json`.
- Clave publicable Supabase en `apikey`.
- Token de sesión en `Authorization: Bearer`.
- `credentials: omit` y `cache: no-store`.

Las Edge Functions inspeccionadas verifican el token con Auth, consultan el perfil y exigen Premium o administrador; en la rama de administrador exigen AAL2. Esta conclusión es estática y no sustituye pruebas dinámicas de JWT ausente, inválido, usuario gratuito, Premium suspendido, administrador sin MFA y administrador con MFA.

## 11. Lista de pruebas ampliada

| ID | Área | Caso |
|---|---|---|
| ISD-01 | Fecha | Fecha inválida/futura rechazada tanto en gratuito como Premium |
| ISD-02 | Paridad | Mismo caso simple produce importe equivalente con redondeo documentado |
| ISD-03 | Límites | Discapacidad y donaciones previas no producen cálculo definitivo |
| ISD-04 | Respuesta | Todas las propiedades presentadas por UI existen en respuesta |
| SOC-01 | NIF | Decidir si `entityNif` forma parte del contrato o solo de presentación |
| M202-01 | Modo | 40.2 no invoca endpoint Premium o explica rechazo |
| M202-02 | Modo | 40.3 envía `opted403` y periodo válido |
| MOD-01 | Discriminador | Los tres modos no mezclan payloads ni esquemas de salida |
| MOD-02 | Salida | UI consume `amount` en M131/S303 y `result` en anual |
| M130-01 | Estados | `exempt`, `requirements_not_met`, `aeat_option` y `calculated` |
| IRPF-01 | Alcance | Cada exclusión genera `unsupported` y no resultado parcial |
| VEH-01 | BOE | Manipulación de ID o datos técnicos rechazada |
| AUTH-01 | Auth | Ejecutar matriz de perfiles A0–A8 en STAGING |

## 12. Estado final

- Revisión estática ampliada: completada para los archivos indicados.
- Diferencia ISD fecha gratuito/Premium: confirmada.
- Diferencia Sociedades `entityNif`: confirmada, impacto funcional no demostrado.
- Condición de modo 40.2 en botón Premium del Modelo 202: requiere verificación visual.
- Pruebas dinámicas: **NOT RUN**.
- Modificaciones de código, Supabase, permisos, RLS o despliegues: **ninguna**.
- Los SHA corresponden a los blobs consultados y deben revalidarse antes de actuar.

Este documento registra contratos observados, no certifica el cumplimiento fiscal ni jurídico de las fórmulas.
