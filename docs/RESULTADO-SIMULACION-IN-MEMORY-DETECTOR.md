# Resultado de simulación lógica del detector de versiones

**Código:** VER-DRYRUN-RESULT-001  
**Fecha:** 10/12/2026  
**Tipo:** harness lógico en memoria, aislado y no persistente.  
**Estado:** 15 comprobaciones superadas; no equivale a prueba del detector real.

## 1. Resultado

Se ejecutó una simulación determinista en memoria con las reglas definidas en `PROTOCOLO-SIMULACION-DETECTOR-VERSIONES.md`.

**Resultado: 15/15 comprobaciones superadas.**

| Caso | Entrada | Resultado esperado y observado |
|---|---|---|
| DR-01 | Cambio funcional aceptado en un motor | Incremento único del propietario |
| DR-02 | Dos componentes del mismo motor en una entrega | Un único incremento |
| DR-03 | Añadir prueba transversal | Ningún incremento del motor probado |
| DR-04 | Cambio exclusivo de caché | Ningún incremento |
| DR-05 | Cambio editorial | Ningún incremento |
| DR-06 | Cambio funcional de extracción documental genérica | Solo PLAT-DOC |
| DR-07 | Archivo mixto sin bloque identificable | Bloqueo |
| DR-08 | Shell con impacto ambiguo | Bloqueo |
| DR-09 | Pruebas fallidas | No aceptar ni incrementar |
| DR-10a | Primera recepción de una entrega | Incremento |
| DR-10b | Repetición del mismo identificador de entrega | Duplicado, sin segundo incremento |
| DR-11 | Una entrega aceptada afecta Auth y Admin | Un incremento por propietario |
| DR-12 | Cambio del indicador cliente normativo | Solo LEGAL-NORM |
| DR-13 | Monitor sin procedencia acreditada | Bloqueo |
| DR-14 | Una entrega aceptada afecta dos motores | Un incremento por cada motor afectado |

## 2. Totales de la ejecución de prueba

Los contadores siguientes pertenecen exclusivamente a los datos ficticios de la simulación; no son versiones ni contadores reales del repositorio.

| Propietario simulado | Incrementos de prueba |
|---|---:|
| TAX-ITP-HOU | 3 |
| PLAT-DOC | 1 |
| TAX-IVA-303 | 2 |
| PLAT-AUTH | 1 |
| PLAT-ADMIN | 1 |
| LEGAL-NORM | 1 |

La repetición DR-10b no produjo un segundo incremento. Los casos ambiguos y sin procedencia quedaron bloqueados.

## 3. Qué valida

La prueba confirma que el conjunto de reglas simulado puede:
- deduplicar propietarios repetidos en una misma entrega;
- deduplicar una entrega reintentada mediante clave evento/propietario;
- separar pruebas, caché y documentación;
- bloquear entradas ambiguas o con fuente desconocida;
- aplicar incrementos independientes cuando una entrega afecta a varios propietarios.

## 4. Qué NO valida

No se ha probado:
- un detector que lea Git diffs reales;
- la resolución automática de propiedad por bloque o función;
- el análisis de renames, cherry-picks, merges, rebase o entregas con commits múltiples;
- la detección real de cambios funcionales frente a refactors;
- la conexión a GitHub Actions o a Supabase;
- persistencia, concurrencia, transacciones, auditoría durable o rollback;
- integración con el manifiesto real ni escritura de versiones.

El harness fue ejecutado en memoria en la sesión de trabajo y no se guardó ni desplegó código. Por tanto, el resultado es una comprobación de la lógica de decisión, no una certificación técnica ni una autorización para automatizar.

## 5. Conclusión

La lógica conceptual supera los 15 escenarios preparados. El siguiente paso sigue siendo completar el ownership y crear fixtures reproducibles a partir de diffs reales, para probar un prototipo local sin escritura. Solo después de validar ese prototipo y recibir autorización expresa podrá considerarse implementar un detector real.

**Estado global:** automatización desactivada; ninguna versión funcional asignada; ninguna ruta funcional, migración, permiso, secreto o despliegue modificado.

## 6. Segunda pasada: fixtures de commits reales clasificados manualmente

Se incorporaron cinco fixtures basados en diffs reales de `main`, descritos en [FIXTURES-REALES-OWNERSHIP-DRYRUN.md](FIXTURES-REALES-OWNERSHIP-DRYRUN.md). Se ejecutó otra comprobación en memoria de deduplicación por propietario dentro de cada entrega.

**Resultado: 5/5 fixtures coinciden con la matriz de expectativa.**

| Fixture | Propietarios esperados | Resultado |
|---|---|---|
| FX-01 · gestión profesional y panel administrativo | PLAT-ADMIN, PLAT-CASE, PLAT-AUTH, PLAT-DOC | Correcto |
| FX-02 · papelera de expedientes | PLAT-CASE | Correcto |
| FX-03 · panel de actividad | PLAT-AUDIT, PLAT-ADMIN | Correcto |
| FX-04 · canal prioritario | PLAT-COMMS | Correcto |
| FX-05 · mapeo documental ITP vivienda | PLAT-DOC, TAX-ITP-HOU | Correcto |

Esta prueba usa propietarios asignados manualmente a partir de la lectura de los diffs; no demuestra que un detector pueda descubrirlos automáticamente. Los resultados siguen siendo simulación conceptual en memoria.
