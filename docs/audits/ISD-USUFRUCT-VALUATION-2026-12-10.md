# ISD: valoración de usufructo, nuda propiedad y uso/habitación

Fecha: 10-12-2026

## Alcance implementado

Se incorpora `usufruct-valuation.ts` como módulo puro de valoración en céntimos de euro. No calcula cuota del ISD, reducciones, tipo medio efectivo ni liquidaciones posteriores. Su resultado declara expresamente `isTaxCalculation: false`.

Reglas codificadas:
- Usufructo temporal: 2% por año completo, sin contar fracciones inferiores al año; si dura menos de un año, 2%; máximo 70%.
- Usufructo vitalicio: 70% por debajo de 20 años; resta un punto porcentual por cada año adicional; mínimo 10%.
- Vitalicio que además es temporal: selecciona el porcentaje que produce menor nuda propiedad (mayor porcentaje de usufructo).
- Usufructo a favor de persona jurídica: regla temporal con máximo 60%; duración indeterminada: 60%.
- Uso y habitación: aplica las reglas de usufructo sobre el 75% del valor del bien. No etiqueta el remanente como nuda propiedad.
- Valores monetarios en céntimos enteros y redondeo al céntimo más próximo.

## Límites deliberados

- El módulo es una utilidad de valoración aislada; aún no está conectado al formulario ni al flujo de liquidación Premium.
- El simulador mantiene el bloqueo general para casos con usufructo, nuda propiedad, uso/habitación o consolidación. No se debe retirar hasta completar integración y pruebas de cálculo fiscal.
- No se liquida consolidación: requiere título de constitución, causa de extinción, datos de primera o sucesiva nuda propiedad, reducciones inicialmente consumidas y pendientes, tipo medio efectivo, titularidad actual y antecedentes de liquidación.
- Los usufructos sucesivos, simultáneos de cónyuges, renuncia de usufructo aceptado, condición resolutoria y transmisión intermedia de nuda propiedad quedan fuera del cálculo automático.

## Verificación

Se añade `usufruct-valuation_test.ts` y se incorpora al workflow `.github/workflows/isd-tests.yml`. Casos cubiertos: límites temporales y vitalicios, edades extremas, combinación vitalicio/temporal, persona jurídica, uso/habitación, céntimos y datos inválidos.

La ejecución de GitHub Actions debe confirmarse antes de declarar los tests superados. No se ha desplegado esta utilidad en Supabase ni se ha tocado producción. No se ha realizado E2E autenticado.

## Base legal

- Ley 29/1987, del Impuesto sobre Sucesiones y Donaciones, artículo 26.
- Real Decreto 1629/1991, Reglamento del ISD, artículos 49, 50 y 51.

Fuentes oficiales:
- https://www.boe.es/buscar/act.php?id=BOE-A-1987-28141
- https://www.boe.es/buscar/act.php?id=BOE-A-1991-27678
