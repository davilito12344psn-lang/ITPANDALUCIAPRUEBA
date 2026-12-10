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

### 5. Bloqueo preventivo de empresa/negocio y participaciones en herencias
La revisión detectó que el inventario admitía activos de tipo empresa/negocio y acciones/participaciones, pero el cálculo hereditario no aplicaba las reducciones mortis causa específicas de los artículos 30 y 31 de la Ley 5/2021. Para evitar una liquidación automática incompleta, se añadió una validación de servidor que bloquea esos activos y una prueba de regresión para ambos tipos. La interfaz ahora avisa de que requieren revisión fiscal específica. No se calcula una cuota parcial ni se omite silenciosamente una posible reducción del 99%.

El bloqueo es deliberadamente conservador: también deriva a revisión los activos empresariales que finalmente no cumplan los requisitos. La funcionalidad correcta requerirá un formulario y motor específicos que calculen valor neto cualificado, proporción de activos afectos, deudas, parentesco, funciones de dirección y mantenimiento, además de reglas para el grupo IV.
