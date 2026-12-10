# Informe de octava fase — pruebas de lógica del configurador y simulador

**Fecha:** 10/12/2026  
**Archivo examinado:** `empresa-desde-cero.html`  
**SHA del HTML:** `2aef4730e3dd7d2777993b01c72116348a8d5308`  
**Tipo:** ejecución de la lógica JavaScript en un entorno de prueba controlado con DOM simulado. No es una prueba real de navegador.

## 1. Configurador: 432 combinaciones ejecutadas

Se extrajo la función pura `groups()` del script del configurador y se ejecutaron todas las combinaciones del producto cartesiano de sus opciones:

- 3 formas jurídicas: autónomo, SLU y SL.
- 6 actividades: servicios, comercio, online, hostelería, agraria y otra.
- 2 situaciones de local.
- 2 situaciones de contratación.
- 3 estados de actividad regulada.
- 2 opciones de operaciones internacionales.

**Resultado:** 432/432 combinaciones ejecutadas sin excepciones. Las ramas de local, contratación, actividad regulada e internacional se activan según la respuesta correspondiente. No se detectaron duplicados literales de títulos de tareas.

### EMP-018 — La comunicación de apertura del centro de trabajo puede aparecer dos veces en la misma hoja de ruta
- **Prioridad:** Baja.
- **Ubicación:** función `groups()`, bloques «Local o establecimiento» y «Contratación de personal».
- **Evidencia:** cuando el usuario marca que tendrá local y contratará trabajadores, aparecen dos tareas equivalentes: «Comprobar comunicación de apertura del centro de trabajo cuando sea exigible» y «Comprobar comunicación de apertura del centro de trabajo cuando corresponda».
- **Impacto:** duplicación de una comprobación en la lista, con riesgo de confusión o doble trabajo.
- **Corrección propuesta:** mantener una única tarea en el bloque común de local/centro de trabajo y hacer que el bloque de contratación remita a ella, o condicionar la tarea a que no se haya generado previamente.
- **Estado:** Confirmado por ejecución de la lógica; pendiente de corrección.

**Límite:** estas pruebas ejercitan la función de generación de tareas, no la interacción del formulario, el marcado de casillas, el progreso, la impresión ni el DOM real.

## 2. Simulador: ejecución de la lógica con DOM simulado

Se ejecutó el script del simulador con elementos DOM simulados y valores iniciales extraídos del HTML.

| Prueba | Resultado observado |
|---|---|
| Valores iniciales como autónomo | 525,00 € de gastos iniciales; 0,00 € de capital; 90,00 € mensuales. |
| Capital SL de 0,50 € | Se muestra como 0,50 € sin error ni aviso. |
| Gasto inicial negativo de -100 € | Se convierte silenciosamente en 0 € en el cálculo; el campo conserva -100. |
| Campo vacío o texto no numérico en el entorno simulado | Se interpreta como 0 € sin mensaje de validación. |
| Importe decimal de 0,50 € en un campo con `step=1` | Se computa como 0,50 €; no se aplica validación de paso. |
| Importe extremo de 100.000.000.000.000.000.000 € | Se admite y se muestra; no existe límite superior. |
| Valores iniciales SL | 943,19 € de gastos iniciales; 3.000,00 € de capital; 90,00 € mensuales. |

**Resultado:** las sumas predeterminadas coinciden con el recálculo manual. La ejecución confirma los hallazgos EMP-001 y EMP-006: se admite capital inferior al mínimo legal y los negativos se ocultan del cálculo sin informar al usuario.

## 3. Conclusión de pruebas

- 432 combinaciones lógicas del configurador: sin excepciones.
- Se detecta una tarea semánticamente duplicada cuando hay local y trabajadores.
- El simulador produce los resultados esperados con valores iniciales.
- El simulador no valida correctamente el capital social ni comunica importes negativos.
- No se ha ejecutado un navegador real ni se ha probado impresión, red, accesibilidad dinámica o integración de autenticación.
- No se ha modificado ningún archivo de producción ni se ha desplegado ningún cambio.
