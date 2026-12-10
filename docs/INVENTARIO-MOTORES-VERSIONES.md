# Inventario maestro de motores y versiones

**Proyecto:** ITPRF Andalucía  
**Fecha de inventario:** 10/12/2026  
**Rama inspeccionada:** `main`  
**Commit base inspeccionado:** `9ee92cc3e90d82a237a809ed41194d6f4a9e8098`  
**Estado:** inventario inicial; no equivale a certificación funcional ni a auditoría normativa.

## 1. Criterio de versionado

En la revisión del repositorio no se ha localizado una versión semántica global ni un número de versión explícito y consistente para cada motor. Por ello:

- **Versión funcional:** figura como **No declarada** cuando el código no contiene una versión inequívoca.
- **Revisión técnica:** se identifica mediante el SHA del commit que contiene el archivo. No debe confundirse con una versión comercial o funcional.
- **Etiqueta de caché:** los parámetros `?v=` de CSS/JS son identificadores de recursos; no acreditan por sí solos la versión del motor ni de toda la web.
- **Ejercicio fiscal:** indica el ejercicio normativo para el que el código declara cobertura; no sustituye al número de versión.
- **Estado de validación:** no se presume que un archivo existente esté terminado, probado o desplegado.

## 2. Motores y calculadoras identificados

| Área | Archivos / componentes localizados | Versión funcional |
|---|---|---|
| ITP vehículos | `itp-vehiculos-gratis.js`, `calculadora-premium.js`, función `premium-itp-calculate` | No declarada |
| ITP vivienda | `itp-vivienda-territorios.js`, `calculadora-itp-viviendas-server.js`, función `premium-itp-housing-calculate` | No declarada |
| IRPF / Modelo 100 | `irpf-gratis.js`, `irpf-modelo100-server.js`, `irpf-wizard.js`, función `premium-irpf-calculate` | No declarada |
| IVA / Modelo 303 | `calculadora-303-ui.js`, `calculadora-303-server.js`, `calculadora-303-free-preview.js`, función `premium-modelo303-calculate` | No declarada |
| IRPF / Modelo 130 | `calculadora-130-server.js`, función `premium-modelo130-calculate` | No declarada |
| Modelo 202 | `calculadora-202.js`, función `premium-modelo202-calculate` | No declarada |
| Régimen simplificado / módulos | `calculadora-modulos-server.js`, función `premium-modulos-calculate` | No declarada |
| Impuesto sobre Sociedades | `calculadora-sociedades-premium.js`, `sociedades-gratis.js`, función `premium-sociedades-calculate` | No declarada |
| Sucesiones y Donaciones | `sucesiones-donaciones.js`, función `premium-isd-calculate` | No declarada |
| Normativa transversal | `normativa-calculadoras.js` | No declarada |

## 3. Módulos especializados y servicios auxiliares

| Área | Componentes identificados | Versión funcional |
|---|---|---|
| Extranjería | `extranjeria-orientador.js`, `extranjeria-premium.js`, función `extranjeria-premium` | No declarada |
| Asistente de la web | `asistente-ia.js`, función `itprf-site-assistant` | No declarada |
| Revisión jurídica | `legal-review.js`, función `legal-review-admin` | No declarada |
| Gestión de documentos | `premium-document-upload.js`, funciones `extract-premium-document` y `map-premium-document-fields` | No declarada |
| Acceso y administración | Funciones `premium-access`, `admin-moderation`, `owner-manage-member` | No declarada |
| Notificaciones | Función `notify-owner` | No declarada |

## 4. Funciones de Supabase presentes en el repositorio

Se han localizado estas carpetas bajo `supabase/functions/`. Su presencia en GitHub no demuestra por sí sola que cada función esté desplegada o activa en el proyecto remoto.

1. `admin-moderation`
2. `extract-premium-document`
3. `extranjeria-premium`
4. `itprf-site-assistant`
5. `legal-review-admin`
6. `map-premium-document-fields`
7. `notify-owner`
8. `owner-manage-member`
9. `premium-access`
10. `premium-irpf-calculate`
11. `premium-isd-calculate`
12. `premium-itp-calculate`
13. `premium-itp-housing-calculate`
14. `premium-modelo130-calculate`
15. `premium-modelo202-calculate`
16. `premium-modelo303-calculate`
17. `premium-modulos-calculate`
18. `premium-sociedades-calculate`

## 5. Identificadores de recursos de la página principal

En `index.html` se encontraron estos identificadores de caché:

| Recurso | Identificador observado |
|---|---|
| `styles.css` | `20261209-motion1` |
| `app.js` | `assistant-izquierda-20261209-7` |
| `ui-motion.js` | `1` |

Son etiquetas de recursos HTML. **No existe evidencia suficiente para afirmar que la web completa tenga una versión global numerada.**

## 6. Versión oficial de la web

**Versión global de la web: No declarada en el repositorio inspeccionado.**

Para identificar exactamente el estado del código, utilizar el commit de Git:

`9ee92cc3e90d82a237a809ed41194d6f4a9e8098` (rama `main`, inspección del 10/12/2026).

La versión publicada en GitHub Pages debe comprobarse por separado mediante el despliegue y el commit asociado. No se debe asumir que coincide con el último commit de `main`.

## 7. Convención propuesta para futuras versiones

Adoptar SemVer por motor, sin asignar números retroactivos hasta que cada responsable confirme el estado real:

- **MAJOR**: cambio incompatible en entradas, salidas, reglas o estructura.
- **MINOR**: nueva funcionalidad o cobertura normativa compatible.
- **PATCH**: corrección compatible de errores o precisión.
- Añadir metadatos de ejercicio fiscal, territorio, fecha de vigencia normativa y commit.
- Cada versión debe enlazarse a pruebas reproducibles: casos positivos, negativos, límites, redondeos y regresiones.
- No marcar una versión como validada sin revisión jurídica y pruebas técnicas documentadas.
- Registrar por separado versión de código, versión normativa y versión desplegada.

## 8. Pendientes para cerrar el inventario

1. Confirmar mediante Supabase cuáles de las 18 funciones están desplegadas y sus versiones remotas.
2. Obtener el historial de despliegues de GitHub Pages y asociar el commit publicado.
3. Auditar cada motor para localizar versiones internas, cobertura territorial y ejercicio fiscal.
4. Incorporar pruebas automatizadas y resultados por motor.
5. Acordar con cada responsable la primera versión SemVer oficial, sin inventar equivalencias.
6. Mantener este documento actualizado en cada publicación.

---

**Regla de control:** ningún agente debe cambiar la versión de otro motor ni declarar una versión validada sin evidencia, pruebas y revisión del responsable correspondiente.
