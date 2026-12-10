# Protocolo de simulación del detector de versiones funcionales

**Código:** VER-DRYRUN-001  
**Fecha:** 10/12/2026  
**Estado:** especificación documental; simulación ejecutable NO REALIZADA; automatización DESACTIVADA.

## 1. Objetivo

Definir cómo comprobar, sin modificar archivos ni incrementar versiones, que un futuro detector:
- identifica los componentes realmente modificados;
- asigna cada cambio al propietario correcto;
- agrupa una entrega con varios commits en un único evento;
- evita incrementar motores por pruebas transversales, caché o documentación;
- rechaza cambios con propietario ambiguo;
- es idempotente y no procesa dos veces el mismo evento.

Este documento no implementa un workflow ni ejecuta código.

## 2. Unidad de versionado

La unidad será una **entrega funcional aceptada**, no un commit individual.

Cada evento de versión deberá tener como mínimo:
- identificador estable de entrega;
- SHA base y SHA final;
- conjunto de archivos y componentes modificados;
- propietarios canónicos afectados;
- clasificación del cambio (MAJOR, MINOR, PATCH, mantenimiento, documentación, prueba);
- evidencia de pruebas y revisión;
- decisión de aceptación;
- versiones anterior y propuesta;
- huella de idempotencia.

No se calculará un incremento si falta propietario, clasificación o aceptación.

## 3. Reglas de decisión

1. **Cambio funcional dentro de un motor:** solo ese motor puede recibir incremento.
2. **Cambio compartido con varios consumidores:** enumerar expresamente cada propietario realmente afectado; no inferirlo solo por imports.
3. **Pruebas transversales:** registran cobertura, pero no incrementan las versiones de los motores probados.
4. **Caché, query strings y nombres de assets:** no incrementan versión funcional.
5. **Documentación editorial:** no incrementa versión funcional.
6. **Refactor equivalente:** no incrementa por sí solo; requiere evidencia de cambio de contrato/comportamiento para otro nivel.
7. **Migración:** se atribuye al dominio/servicio dueño de los datos o políticas modificados; si afecta identidad o seguridad compartida, se clasifica también el componente común correspondiente.
8. **Archivo mixto:** la propiedad se resuelve por bloque, función o componente. Si no puede resolverse, el evento queda en cuarentena.
9. **Cambio normativo:** no equivale automáticamente a una versión del motor. Debe acreditarse la regla afectada, su fecha de vigencia, la implementación y la regresión.
10. **Sin pruebas o aprobación:** se registra como candidato, no como versión aceptada.

## 4. Idempotencia

La clave de deduplicación debe derivarse de:
- repositorio;
- SHA base;
- SHA final;
- identificador de entrega;
- propietario;
- conjunto normalizado de componentes.

El detector debe:
- reconocer una entrega ya procesada;
- no incrementar de nuevo al reintentar;
- no volver a incrementar al reejecutar sobre el mismo SHA final;
- tratar un cherry-pick/rebase como nueva evidencia técnica pero no como nueva entrega funcional si el identificador de entrega y el contenido funcional coinciden;
- permitir corrección auditada de una clasificación sin duplicar la versión;
- conservar un registro inmutable de decisiones y motivos.

No usar únicamente el mensaje del commit ni el nombre de la rama como clave.

## 5. Matriz de casos de simulación

| Caso | Entrada simulada | Resultado esperado | Incremento |
|---|---|---|---|
| DR-01 | Cambio de regla en un bloque exclusivo de ITP vivienda, pruebas superadas y entrega aceptada | Propietario TAX-ITP-HOU | Una vez en HOU |
| DR-02 | Cambio de la misma entrega en cliente y Edge de ITP vivienda | Agrupar ambos componentes bajo el mismo evento | Una vez en HOU, no dos |
| DR-03 | Script PLAT-AUDIT añade prueba para Modelo 303 sin cambiar el 303 | Registrar cobertura de prueba | Ninguno en 303 |
| DR-04 | Solo cambia ?v= en URL de asset o versión de caché | Clasificar como mantenimiento de caché | Ninguno |
| DR-05 | Solo se corrige ortografía de documento técnico | Clasificar documentación editorial | Ninguno |
| DR-06 | Cambio en función de extracción documental genérica | Propietario PLAT-DOC | Solo PLAT-DOC, salvo cambio real de consumidor |
| DR-07 | Cambio en archivo mixto app.js sin identificación de bloque | Propiedad ambigua | Bloquear; ninguno |
| DR-08 | Cambio en shell compartido con varios consumidores pero sin mapa de impacto | Propiedad incompleta | Bloquear; ninguno |
| DR-09 | Cambio de una regla fiscal con pruebas fallidas | Candidato no aceptado | Ninguno |
| DR-10 | Reintento idéntico de evento ya aceptado | Detectar clave idempotente existente | Ninguno adicional |
| DR-11 | Una migración cambia roles/MFA compartidos | Revisar PLAT-AUTH y consumidores afectados | Solo tras atribución y aceptación |
| DR-12 | Se modifica solo el indicador cliente de normativa | Propietario LEGAL-NORM cliente | No incrementar MON-* sin fuente |
| DR-13 | Cambio en una Edge desplegada sin fuente localizada | Procedencia no acreditada | Bloquear |
| DR-14 | Una entrega aceptada cambia dos motores con pruebas separadas | Crear dos impactos bajo un mismo evento | Una vez por motor afectado |

## 6. Niveles de versión propuestos

- **MAJOR:** ruptura deliberada de contrato público o incompatibilidad funcional que exige migración de consumidores.
- **MINOR:** capacidad funcional nueva compatible, con pruebas y aceptación.
- **PATCH:** corrección funcional compatible, especialmente de cálculo/validación, con regresión aprobada.
- **Sin incremento:** documentación, caché, refactor equivalente, prueba transversal o cambio no aceptado.

La política final deberá decidir si se expone SemVer completo (por ejemplo, 1.2.3) o solo sufijo secuencial .N. La propuesta vigente del usuario es .N al final del nombre del motor; no sustituirla silenciosamente por SemVer.

## 7. Condiciones de salida del modo simulado

La simulación no puede considerarse aprobada hasta que:
1. Todos los componentes versionables tengan propietario confirmado.
2. Los archivos mixtos tengan atribución por bloque/función.
3. Los tres monitores desplegados tengan procedencia recuperada o estén explícitamente excluidos.
4. Los casos DR-01 a DR-14 se hayan ejecutado en un entorno aislado con resultados reproducibles.
5. Reintentos y cambios de base/rebase no generen duplicados.
6. Se haya verificado que no se escriben versiones ante eventos bloqueados.
7. El manifiesto de motores y el registro de versiones concuerden.
8. Exista un procedimiento de reversión y auditoría.
9. Se revise el resultado y se autorice expresamente la activación.

## 8. Estado actual

- Manifiesto funcional: sin versiones iniciales asignadas.
- Modo automático: desactivado.
- Harness lógico en memoria: ejecutado con 15 comprobaciones, todas superadas; no es un detector real ni prueba de integración.
- Simulación del detector leyendo diffs reales: no realizada.
- Código de detector: no creado.
- Workflow: no creado ni activado.
- Renombrado de archivos/rutas: no realizado.
- Código funcional, base de datos, RLS, permisos, secretos y despliegues: sin cambios en esta fase.

## 9. Resultado de prueba lógica en memoria

Se ejecutó un harness determinista no persistente con los casos DR-01 a DR-14; DR-10 se comprobó en recepción inicial y repetición (15 comprobaciones). Resultado 15/15 esperado. El detalle está en [RESULTADO-SIMULACION-IN-MEMORY-DETECTOR.md](RESULTADO-SIMULACION-IN-MEMORY-DETECTOR.md). Esta ejecución valida únicamente la lógica conceptual de decisión e idempotencia; no prueba un detector que lea Git diffs, ni resolución de propiedad automática, persistencia, concurrencia o integración.


Se añadió una segunda pasada con cinco fixtures basados en commits reales, clasificados manualmente, con resultado 5/5 esperado. Véase [FIXTURES-REALES-OWNERSHIP-DRYRUN.md](FIXTURES-REALES-OWNERSHIP-DRYRUN.md) y el informe actualizado de resultados. La suma de ambas pasadas es 20 comprobaciones conceptuales superadas, no 20 pruebas de un detector real.

## 10. Próxima secuencia

1. Completar ownership de componentes mixtos y migraciones.
2. Resolver procedencia de monitores.
3. Construir fixtures de prueba con cambios representativos y SHA conocidos.
4. Ejecutar simulación aislada sin escritura.
5. Revisar falsos positivos, falsos negativos e idempotencia.
6. Presentar resultados y solicitar autorización específica antes de implementar cualquier automatización.
