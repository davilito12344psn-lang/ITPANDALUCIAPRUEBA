# Reconstrucción del historial de actualizaciones por motor

**Código:** VER-HIST-001  
**Fecha de consulta:** 10/12/2026  
**Repositorio:** `davilito12344psn-lang/ITPANDALUCIAPRUEBA`  
**Rama documental:** `docs/inventario-versiones-motores-2026-12`  
**Fuente:** historial de commits de GitHub filtrado por las rutas de implementación asociadas a cada motor en la rama principal por defecto.  
**Estado:** reconstrucción histórica preliminar contrastada; no asigna todavía versiones funcionales `.N`.

## 1. Objetivo

Reconstruir cuántas revisiones del repositorio han afectado a cada motor antes de implantar el sufijo de versión `CODIGO_CANONICO.N`. El objetivo es que el número futuro refleje el punto real de evolución del motor y que cada incremento pueda justificarse.

## 2. Método y límites

- Se consultó el historial de commits por ruta para los archivos de interfaz, cliente y Edge Function que el inventario actual atribuye a cada motor principal.
- Los SHA repetidos entre varios archivos del mismo motor se contaron una sola vez dentro de ese motor.
- Se registró el número de commits distintos que tocaron al menos una de las rutas mapeadas. Es un **contador de revisiones de Git observadas**, no un contador directo de versiones funcionales.
- El historial puede incluir creación inicial, nuevas funciones, correcciones fiscales, cambios de validación, seguridad, interfaz, formato y mantenimiento. No todos esos cambios deben incrementar el contador funcional.
- Los resultados cubren las rutas conocidas y consultadas. No prueban que el mapa de propiedad esté completo ni incluyen necesariamente componentes históricos con rutas antiguas, renombradas o todavía no asociadas.
- Los recuentos se obtuvieron por motor; si un mismo commit afectase a dos motores, aparecería en el recuento de ambos. Por ello no deben sumarse como número global de commits únicos del repositorio.
- No se consultaron PR, Actions, ramas de trabajo ni despliegues para esta reconstrucción.

## 3. Recuento de historial por motor

| Código canónico | Motor | Commits distintos observados en rutas asignadas | Periodo observado | Estado de línea base |
|---|---|---:|---|---|
| `TAX-ITP-VEH` | ITP de vehículos | 38 | 08/12/2026 10:16 – 10/12/2026 05:24 UTC | Pendiente de clasificación funcional |
| `TAX-ITP-HOU` | ITP de vivienda | 249 | 08/12/2026 11:37 – 10/12/2026 05:01 UTC | Pendiente de clasificación funcional |
| `TAX-IRPF-100` | IRPF anual / Modelo 100 | 11 | 08/12/2026 06:14 – 08/12/2026 12:33 UTC | Pendiente de clasificación funcional |
| `TAX-IVA-303` | IVA / Modelo 303 | 11 | 08/12/2026 11:35 – 10/12/2026 03:53 UTC | Pendiente de clasificación funcional |
| `TAX-IRPF-130` | IRPF / Modelo 130 | 7 | 08/12/2026 11:32 – 08/12/2026 12:33 UTC | Pendiente de clasificación funcional |
| `TAX-IS-202` | Pagos fraccionados / Modelo 202 | 10 | 08/12/2026 12:12 – 08/12/2026 12:34 UTC | Pendiente de clasificación funcional |
| `TAX-IVA-SIM` | IVA simplificado / módulos | 7 | 08/12/2026 11:40 – 08/12/2026 12:34 UTC | Pendiente de clasificación funcional |
| `TAX-IS-200` | Impuesto sobre Sociedades / Modelo 200 | 17 | 08/12/2026 10:21 – 08/12/2026 13:11 UTC | Pendiente de clasificación funcional |
| `TAX-ISD` | Sucesiones y Donaciones | 20 | 08/12/2026 12:01 – 08/12/2026 12:37 UTC | Pendiente de clasificación funcional |
| `LEGAL-IMM` | Extranjería e inmigración | 44 | 09/12/2026 01:24 – 09/12/2026 04:48 UTC | Pendiente de clasificación funcional |

**Lectura correcta:** por ejemplo, ITP vivienda presenta 249 commits distintos que tocaron las rutas conocidas del motor durante el periodo consultado. Eso no significa que deba llamarse `TAX-ITP-HOU.249`: algunos commits son correcciones pequeñas, otros cambios de interfaz o seguridad, y varios forman parte de una misma entrega funcional.

## 4. Rutas consultadas

| Motor | Rutas consultadas |
|---|---|
| ITP vehículos | `itp-vehiculos-gratis.js`; `calculadora-premium.js`; `supabase/functions/premium-itp-calculate/index.ts` |
| ITP vivienda | `itp-vivienda-territorios.js`; `calculadora-itp-viviendas-server.js`; `supabase/functions/premium-itp-housing-calculate/index.ts` |
| IRPF 100 | `irpf-gratis.js`; `irpf-modelo100-server.js`; `irpf-wizard.js`; `supabase/functions/premium-irpf-calculate/index.ts` |
| IVA 303 | `calculadora-303-ui.js`; `calculadora-303-server.js`; `calculadora-303-free-preview.js`; `supabase/functions/premium-modelo303-calculate/index.ts` |
| IRPF 130 | `calculadora-130-server.js`; `supabase/functions/premium-modelo130-calculate/index.ts` |
| Modelo 202 | `calculadora-202.js`; `supabase/functions/premium-modelo202-calculate/index.ts` |
| IVA simplificado | `calculadora-modulos-server.js`; `supabase/functions/premium-modulos-calculate/index.ts` |
| Sociedades 200 | `calculadora-sociedades-premium.js`; `sociedades-gratis.js`; `supabase/functions/premium-sociedades-calculate/index.ts` |
| ISD | `sucesiones-donaciones.js`; `supabase/functions/premium-isd-calculate/index.ts` |
| Extranjería | `extranjeria-orientador.js`; `extranjeria-premium.js`; `supabase/functions/extranjeria-premium/index.ts` |

## 5. Qué se puede concluir ahora

1. Los motores no han evolucionado al mismo ritmo: ITP vivienda y Extranjería tienen historiales especialmente densos; los modelos 130, 202 y módulos tienen historiales más acotados en las rutas consultadas.
2. El historial visible permite localizar la evolución y preparar una clasificación de hitos, pero no permite convertir automáticamente cada commit en una nueva versión funcional.
3. No se asignará retrospectivamente un sufijo arbitrario. La línea base de cada motor se establecerá después de agrupar commits en entregas funcionales, separar mantenimiento y comprobar el estado actual.
4. Los contadores de despliegue de Supabase siguen siendo independientes. No se usarán para rellenar el sufijo del motor.
5. Los motores aún no incluidos en este recuento (por ejemplo, monitores normativos, revisión jurídica, asistentes y servicios transversales) quedan pendientes de reconstrucción con sus rutas propias.

## 6. Próxima fase de trabajo

- Cerrar el mapa completo de propiedad de rutas, incluidos componentes auxiliares, monitores y servicios transversales.
- Agrupar los commits por hitos funcionales, detectando commits múltiples de una misma entrega y separando cambios editoriales, seguridad, interfaz y dominio.
- Identificar la última línea base estable y las funcionalidades efectivamente presentes en cada motor.
- Proponer un sufijo inicial respaldado por la reconstrucción, con una nota de trazabilidad y margen de incertidumbre cuando falte historial.
- Preparar el manifiesto central que usará la futura automatización de versiones.
- Probar la automatización primero en modo simulación: mostrar qué versión habría incrementado sin modificar código ni desplegar.

## 7. Regla de seguridad

Este informe no cambia código, contratos, nombres técnicos, base de datos, permisos, RLS, secretos ni despliegues. No activa todavía el incremento automático. El cambio automático solo se habilitará después de cerrar la propiedad de componentes y validar el mecanismo de clasificación e idempotencia.


## 8. Segunda tanda: servicios transversales y gobierno jurídico

Se amplió la consulta a rutas transversales y paneles de gobierno. Los recuentos siguen siendo commits distintos por conjunto de rutas conocido, no versiones funcionales.

| Código | Servicio | Commits observados | Periodo UTC | Observaciones |
|---|---|---:|---|---|
| `PLAT-AUTH` | Identidad, cuenta, acceso Premium y MFA | 99 | 08/12/2026 06:20 – 10/12/2026 04:22 | Incluye rutas de cuenta y portal Premium; separación de propiedad pendiente. |
| `PLAT-DOC` | Documentos, expedientes y extracción privada | 27 | 08/12/2026 05:42 – 10/12/2026 05:12 | Incluye cargador y dos Edge Functions documentales. |
| `PLAT-AI` | Asistente IA | 14 | 08/12/2026 12:58 – 09/12/2026 01:02 | Cliente y Edge Function. |
| `PLAT-AUDIT` | Auditoría y pruebas de seguridad | al menos 116 | 08/12/2026 10:24 – 10/12/2026 05:18 | La ruta `scripts/security-audit.mjs` alcanzó el límite de 100 registros en la consulta; el recuento es un límite inferior y requiere paginación. |
| `PLAT-NOTIFY` | Notificaciones y canal prioritario | 7 | 08/12/2026 10:35 – 10/12/2026 04:22 | Cliente de canal prioritario y Edge de correo. |
| `PLAT-ADMIN` | Administración y moderación | 2 | 10/12/2026 03:34 – 10/12/2026 04:02 | Recuento de las rutas concretas consultadas, cobertura estrecha. |
| `PLAT-VEH-DATA` | Consulta y catálogo de vehículos | 3 | 08/12/2026 08:18 – 10/12/2026 04:08 | No equivale al motor de liquidación ITP vehículos. |
| `LEGAL-REVIEW` | Panel de revisión jurídica | 41 | 09/12/2026 01:35 – 09/12/2026 04:41 | Panel, cliente y Edge administrativa. |
| `LEGAL-NORM` | Estado normativo compartido en calculadoras | 3 | 08/12/2026 23:31 – 08/12/2026 23:35 | Corresponde a `normativa-calculadoras.js`; no acredita historial de monitores Edge desplegados. |

## 9. Límites y componentes aún sin atribución completa

- `PLAT-AUDIT` tiene recuento mínimo, no total, porque una ruta alcanzó 100 resultados. No se asignará una cifra final hasta completar la paginación.
- `PLAT-ADMIN` está representado por dos rutas concretas; deben revisarse consumidores y funciones de administración para completar el mapa de propiedad.
- `PLAT-AUTH` incluye páginas con responsabilidades mixtas (cuenta, catálogo Premium, navegación y acceso). Antes de automatizar versiones hay que separar los componentes por función, no asignar el archivo entero a un único propietario.
- `normativa-calculadoras.js` muestra estado/avisos de vigilancia normativa en el cliente. No es fuente de código de las tres funciones Edge desplegadas cuya procedencia sigue pendiente: `boe-modelo303-monitor`, `official-tax-pages-monitor` y `legal-normative-monitor`.
- El árbol de la rama principal consultado contiene también áreas que no tienen todavía código canónico independiente en el mapa actual, como orientación agraria, gestión de casos profesionales y partes generales de la aplicación. No se incorporan a un motor existente por semejanza: quedan para decidir su encaje y propietario.
- Algunos commits/rutas aparecen en dominios cercanos; los recuentos pueden solaparse entre códigos y no deben sumarse como commits globales únicos.

## 10. Resultado de esta fase

Se han ampliado los recuentos preliminares y el manifiesto central con estos datos. No se han asignado sufijos funcionales definitivos ni activado automatizaciones. La siguiente tarea es cerrar el mapa de propiedad de componentes, resolver las áreas sin código canónico y clasificar los commits en hitos funcionales.
