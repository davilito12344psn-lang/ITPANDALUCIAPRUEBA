# ISD: integración de valoración y consolidación ordinaria

Fecha: 10-12-2026

## Interfaz de valoración

La página `sucesiones-donaciones.html` incorpora un módulo separado para valorar usufructos temporales, vitalicios, combinados, de persona jurídica y derechos de uso/habitación. El resultado se presenta como valoración orientativa, no como liquidación. La página conserva el bloqueo de la calculadora hereditaria ordinaria cuando existen usufructo, nuda propiedad, uso/habitación o consolidación.

## Consolidación ordinaria Premium

Se incorpora `consolidation.ts`, integrado como operación específica en `premium-isd-calculate/index.ts`. El flujo está limitado a:
- Primer nudo propietario.
- Título inicial sujeto a ISD por herencia o donación.
- Extinción por fallecimiento o vencimiento del plazo.
- Usufructo simple; el usufructo conjunto de cónyuges solo se admite cuando ha fallecido el último usufructuario.
- Valor original del usufructo, reducción pendiente y tipo medio efectivo procedentes de la autoliquidación inicial.
- Referencia y fecha de la declaración inicial.

La operación calcula: base de consolidación = valor original del usufructo − reducción pendiente; cuota estimada = base de consolidación × tipo medio efectivo inicial. Los importes se manejan en céntimos y se devuelven en euros. Se exige confirmación expresa de que los cuatro datos documentales se han contrastado.

## Supuestos rechazados

Se rechazan los títulos onerosos (ITP/AJD), causas distintas de muerte/vencimiento, segundos o posteriores nudos propietarios, transmisión intermedia de nuda propiedad, renuncia de usufructo aceptado, usufructo de persona jurídica y usufructos sucesivos. Se rechaza también la consolidación conjunta antes del fallecimiento del último cónyuge.

## Salvaguardas y límites

- La herramienta Premium exige autenticación y entitlement del servidor ya existente.
- No se permite que el cliente determine el resultado fiscal; la operación se valida y calcula en Edge Function.
- El resultado se etiqueta como estimación y no como liquidación final.
- No se reconstruye ni verifica la liquidación inicial; los datos y documentos deben ser contrastados por el usuario/profesional.
- La calculadora ordinaria sigue bloqueando estos casos; el nuevo flujo no retira ese bloqueo.
- Desplegado únicamente en el proyecto Supabase STAGING `yfshrpzfvmrrpwscjhjz`, versión 7, estado ACTIVE y `verify_jwt=true`. No se ha desplegado en producción.
- No se ha ejecutado E2E autenticado, por ausencia de cuenta de prueba autorizada.
- La valoración del usufructo en la interfaz es un cálculo informativo local; la consolidación es Premium servidor.

## Pruebas

Se añade `consolidation_test.ts` con casos de herencia/donación, títulos onerosos, causas de extinción, primer nudo propietario, transmisión intermedia, renuncia, persona jurídica, usufructos sucesivos/conjuntos, vencimiento de plazo, fechas, límites del TME y datos inconsistentes. Se incluye en `.github/workflows/isd-tests.yml`.

CI: ejecución 48519813008 completada correctamente para la integración inicial; la última corrección cronológica (fecha de constitución separada de fecha de presentación) también superó la ejecución 48520312722. (validación de sintaxis del navegador, comprobación de tipos de la Edge Function y todas las pruebas unitarias ISD, incluida consolidación). La función STAGING se verificó después del despliegue: versión 7 ACTIVE, `verify_jwt=true`, con `consolidation.ts` incluido y la validación de fecha de constitución confirmada. No se ha realizado E2E autenticado por falta de cuenta de prueba autorizada.

## Base legal

- Ley 29/1987, artículo 26.
- Real Decreto 1629/1991, artículos 49, 50 y 51.
- Criterios de ayuda oficial de ATRIAN sobre desmembración y consolidación del dominio.

Fuentes oficiales:
- https://www.boe.es/buscar/act.php?id=BOE-A-1987-28141
- https://www.boe.es/buscar/act.php?id=BOE-A-1991-27678
- https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/preguntas-frecuentes/impuestos-sucesiones/autoliquidar.html
