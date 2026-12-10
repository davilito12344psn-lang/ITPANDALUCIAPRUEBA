# Revisión ISD Andalucía: tarifa, acumulación y usufructo
Fecha: 10-12-2026
Rama: `audit/isd-legal-and-engine-fixes`

## Alcance
Revisión estática del motor Premium de ISD, centrada en `money.ts`, `accumulation.ts`, `transfer-history.ts` e `inheritance-rules.ts`. No se han modificado datos ni objetos de producción. Esta revisión no equivale a una validación fiscal individual ni a una prueba autenticada extremo a extremo.

## Resultado

### 1. Tarifa autonómica (art. 37 Ley 5/2021)
La función `tariff()` usa los tramos de 8.000, 15.000, 30.000, 50.000, 70.000, 100.000, 150.000, 200.000, 400.000 y 800.000 euros, con tipos marginales del 7% al 26%. La escala coincide con el artículo 37 de la Ley 5/2021, en su redacción originaria, aplicable desde el 1 de enero de 2022. Por tanto, para los devengos admitidos por el motor (desde 2022) no se aprecia aquí un desfase temporal de tarifa.

**Advertencia de fuentes:** una página informativa de la Junta todavía indexa una escala anterior (7,65% a 36,50%). No debe copiarse esa tabla al motor sin comprobar su vigencia: el texto legal del artículo 37 es la referencia que debe prevalecer.

### 2. Acumulación de donaciones y sucesiones (art. 30 LISD)
La implementación separa correctamente:
- Donaciones/transmisiones inter vivos acumulables entre el mismo donante y donatario dentro de tres años.
- Donaciones y adquisiciones en vida acumulables a la sucesión del mismo causante a favor del mismo adquirente dentro de cuatro años.
- La base liquidable anterior acreditada, que se usa para la base teórica, del importe bruto de la operación anterior que sirve para el cómputo documental del artículo 40 andaluz.
- La cuota teórica total, de la cuota que corresponde a la adquisición actual.

El cálculo forma la base liquidable teórica sumando las bases anteriores y la actual, aplica la tarifa y el coeficiente de parentesco, obtiene el tipo medio y lo aplica exclusivamente a la base liquidable actual. Las cuotas ya pagadas en adquisiciones previas no se descuentan automáticamente como crédito, al no establecerlo así el mecanismo del artículo 30.

Los filtros por partes y plazo se encuentran en `transfer-history.ts`. El sistema bloquea operaciones con la misma fecha natural que la actual cuando no puede acreditarse el orden temporal, y exige referencias internas diferenciadas para donante/causante y adquirente.

### 3. Usufructo y nuda propiedad
El cálculo hereditario no intenta aproximar estos supuestos: exige confirmar que no existen usufructo, nuda propiedad, derechos de uso/habitación ni consolidación de dominio y rechaza el cálculo si no se confirma. Esta exclusión es preferible a producir una cuota ordinaria incorrecta. El artículo 26 LISD requiere valorar separadamente el usufructo y la nuda propiedad y aplicar el tipo medio efectivo correspondiente al pleno dominio; la Junta también explica la liquidación inicial y la posterior consolidación.

### 4. Pruebas existentes revisadas
- `money_test.ts`: importes en céntimos, tramos de tarifa y monotonía en límites.
- `accumulation_test.ts`: cálculo del tipo medio, coeficientes de parentesco, bases previas cero, precisión del tipo medio y ejemplo publicado por la Junta.
- `transfer-history_test.ts`: ventanas de tres y cuatro años, coincidencia de partes, exclusión de operaciones ajenas y separación entre acumulación del artículo 30 y umbral documental del artículo 40.
- `inheritance-rules_test.ts`: distribución individual, reducciones, discapacidad y vivienda habitual; los supuestos de usufructo quedan bloqueados.

No se añadieron cambios de código en esta revisión porque no se encontró un defecto confirmado en estas cuatro áreas que justificase alterar el cálculo. Tampoco se desplegó una nueva versión de la Edge Function.

## Pendientes y límites
1. El usufructo, nuda propiedad, uso/habitación y consolidación de dominio siguen fuera del cálculo automático y deben permanecer bloqueados hasta implementar reglas específicas y pruebas.
2. La exactitud del historial depende de que el usuario declare todas las operaciones anteriores y de que las referencias internas identifiquen correctamente a las mismas personas. El motor no consulta escrituras ni expedientes tributarios.
3. No se ha ejecutado una prueba autenticada de Premium ni una prueba E2E en navegador: el proyecto STAGING no dispone de un usuario de prueba creado.
4. Esta revisión no modifica ni autoriza despliegue en producción.

## Fuentes normativas y administrativas
- Ley 29/1987, del Impuesto sobre Sucesiones y Donaciones: artículos 26 y 30.
- Ley 5/2021, de Tributos Cedidos de Andalucía: artículos 37 y 38.
- Junta de Andalucía, ayuda de autoliquidación del ISD: explicación de usufructo, nuda propiedad y tipo medio efectivo.

### 6. Implementación de las reducciones hereditarias de empresa familiar (arts. 30 y 31)
Se implementó en el motor Premium una validación y aplicación de la reducción del 99 % para:
- Artículo 30: empresa individual o negocio profesional, valor neto cualificado conforme al artículo 11 de la Ley 19/1991, actividad habitual/personal/directa y rendimientos del causante; o vía de jubilación/incapacidad con continuidad de actividad y rendimientos por persona del grupo I–III/equiparada.
- Artículo 31: participaciones en entidades, umbral del 5 % individual o 20 % del grupo familiar hasta sexto grado, funciones efectivas de dirección remuneradas, entidad no dedicada principalmente a gestión patrimonial y valor neto cualificado revisado, aplicando la proporción de activos necesarios menos deudas respecto del patrimonio neto y las reglas de beneficios no distribuidos de hasta diez ejercicios.
- Grupo IV: se admite únicamente por activo cuando se identifican referencias internas de herederos y se confirma documentalmente contrato vigente con antigüedad mínima de cinco años, responsabilidades de gestión/dirección durante tres años ininterrumpidos y prueba de grupo 1/2 de cotización o apoderamiento especial.
- Mantenimiento de los bienes o participaciones durante tres años, salvo fallecimiento; valoración fiscal revisada; adjudicación del activo en la misma proporción que el reparto hereditario general; validación de referencias de grupo IV contra los herederos reales.
- Bienes comunes del matrimonio o pareja equiparada en el artículo 30: solo se incluyen si se usan en la actividad y se cumplen los requisitos legales.

El usuario debe introducir el valor neto cualificado atribuible al causante, ya revisado fiscalmente. El motor no calcula por sí solo el valor de los activos necesarios, las deudas afectas, el patrimonio neto de sociedades participadas ni los beneficios retenidos. La UI solicita revisión explícita y bloquea la reducción si faltan requisitos. Los activos declarados no aptos pueden incluirse en la herencia ordinaria tras confirmar expresamente que no cumplen los requisitos, sin aplicar la reducción.

### 7. Límites expresos de esta implementación
- La adjudicación de empresa/participaciones se distribuye con el mismo porcentaje general de herencia. Si el activo se adjudica en una proporción distinta, el usuario no puede confirmar la condición y el cálculo se bloquea.
- El grupo IV solo obtiene la reducción si su referencia interna se incluye en la lista específica de ese activo y se confirma la revisión de pruebas; no se presume la elegibilidad.
- Los usufructos, nuda propiedad, derechos de uso/habitación y consolidaciones de dominio siguen bloqueados en el motor general, aunque los artículos 30 y 31 contemplen algunos derechos sobre usufructos. No se calcula automáticamente una reducción en esos supuestos.
- La herramienta no verifica escrituras, contratos, libros contables, certificados de cotización, poderes, parentesco ni la realidad de la actividad. Las casillas de revisión son declaraciones del usuario, no comprobación documental automática.

### 8. Verificación técnica de esta entrega
- GitHub Actions runs 48516013774 y 48516168141: sintaxis de navegador, comprobación de tipos de la Edge Function y pruebas unitarias ISD completadas correctamente. El segundo run incluye las pruebas añadidas de artículo 31, grupo IV y validaciones de adjudicación/referencias.
- Supabase STAGING `premium-isd-calculate`: versión 5, activa, `verify_jwt=true`; se comprobó que el código desplegado contiene las validaciones de los artículos 30 y 31, adjudicación proporcional y vía de grupo IV.
- No se ejecutó una invocación autenticada de Premium ni prueba E2E de navegador por falta de usuario de prueba STAGING.
- Producción permanece intacta; no se fusionó la rama.
