# Inventario maestro de motores y versiones

**Proyecto:** ITPRF Andalucía  
**Fecha de inventario:** 10/12/2026  
**Rama de documentación:** `docs/inventario-versiones-motores-2026-12`  
**Commit base inicial:** `9ee92cc3e90d82a237a809ed41194d6f4a9e8098`  
**Último `main` comprobado:** `8bac705487c306963e87a1d4da9cd2301a9d0daa` (10/12/2026 04:00:50 UTC).  
**Estado:** inventario técnico contrastado con el estado remoto de Supabase; no equivale a certificación funcional ni a auditoría normativa.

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

`02b1f533180808996ffc182104177f02d66d63f8` (rama `main`, último commit observado el 10/12/2026 04:08:49 UTC).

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

1. Conciliar las 18 carpetas inicialmente identificadas con las 23 funciones remotas activas (desglosado en el apartado 9).
2. Obtener el historial de despliegues de GitHub Pages y asociar el commit publicado.
3. Auditar cada motor para localizar versiones internas, cobertura territorial y ejercicio fiscal.
4. Incorporar pruebas automatizadas y resultados por motor.
5. Acordar con cada responsable la primera versión SemVer oficial, sin inventar equivalencias.
6. Mantener este documento actualizado en cada publicación.

---

**Regla de control:** ningún agente debe cambiar la versión de otro motor ni declarar una versión validada sin evidencia, pruebas y revisión del responsable correspondiente.


## 9. Verificación remota de Supabase (10/12/2026)

Consulta directa del proyecto remoto `mlfdqdroqtzptfjbgbjt`: **23 Edge Functions con estado ACTIVE**. Las versiones siguientes son los contadores de despliegue que devuelve Supabase; no son versiones SemVer del motor ni certifican su corrección fiscal.

| Función desplegada | Versión remota | verify_jwt | SHA-256 desplegado |
|---|---:|---|---|
| `admin-moderation` | 1 | Sí | `87b4796428ea6af660e71efe3c189f181a11eb0670f04aad312754c6a01c08f6` |
| `boe-modelo303-monitor` | 5 | No | `1f358cd1be2772830f28f0561ae29844be1a9614f5f845ef8b50e81e34b2f4ee` |
| `extranjeria-premium` | 33 | Sí | `cbd2184c243cb354989f01708cda03c94cd59a2f94c7002201e137aefea56a37` |
| `extract-premium-document` | 7 | Sí | `5f3f00967cf20abd5aad12f4e4f9c8e7230805795087ae59f7333163bad7dc5d` |
| `itprf-site-assistant` | 9 | No | `e36d80c6f6d9be566317fec0fbc3db4167062385bb7e1174806c71e663cab9fe` |
| `legal-normative-monitor` | 11 | No | `cebf0681dadb4e8ccde1b768eb8889867176d220e5d9332f657d382e1797899f` |
| `legal-review-admin` | 12 | Sí | `933c168e1e5dc805b90a53602f9f89a9a794625f53e136b77f6d04a492451f6c` |
| `map-premium-document-fields` | 5 | Sí | `90e2844d3310dc064a44839a83f970e976806fe8a9ef80508c0cfc1b5d01933c` |
| `notify-owner` | 11 | Sí | `fba5e90e636eb6ad3b6f7da1a07046f16d3dafdc64e5e146e64df53a64685783` |
| `official-tax-pages-monitor` | 2 | No | `d0ce7f1325cd80dc9d5b4ce697380de99ceef8b00bdb7cc788c98f559fceef81` |
| `owner-manage-member` | 6 | Sí | `46f09720f456483885712030c84d2d2db2195bb390872ca90b44519ca053a012` |
| `premium-access` | 10 | Sí | `4f2a9121288e2ba1f097e0a544971426408e69d204e77ce42f31dcac29d75fd9` |
| `premium-irpf-calculate` | 7 | Sí | `26367f896e8a5fbca227ad6eb478cd96bfecac30a39cd3fe8e136ef0af673433` |
| `premium-isd-calculate` | 12 | Sí | `03d052ced217f5b4377c12acbb4e43b64845049dba8c36d45c4ccd43bc9e4238` |
| `premium-itp-calculate` | 37 | Sí |
| `premium-itp-housing-calculate` | 185 | Sí | `610b76fd8787bbed01c579194692b16b6868d0fdb8f14ef2138aff460f425732` |
| `premium-itp-vehicle-lookup` | 1 | Sí | `1e21037e6363b09a6d50db3610632ee08b1d6cf0432a37ed1e0ac9bf47086b5c` |
| `premium-modelo130-calculate` | 7 | Sí | `9b8ac4849696fc5a9bc3555b8eb98644d14158fb72485f1034d3f906a41b40bd` |
| `premium-modelo202-calculate` | 8 | Sí | `ae40d0ccf60906241d771a5b3039b06e71244966fb07540434b726feba60ac14` |
| `premium-modelo303-calculate` | 9 | Sí | `522e38c5e429cf86bd2f72b6cc82a17b68d3e8695d244e0bb9012c07c0fb1ebe` |
| `premium-modulos-calculate` | 7 | Sí | `1b2f932e931220d122b33d46e1b7b56646b393c3b7615c0baf53152efebf05ae` |
| `premium-sociedades-calculate` | 12 | Sí | `afca313b0c7852043802290135957b44ef9ee90c956c611c552df555617b340d` |
| `site-activity` | 2 | Sí | `ddbb162f733bb19db565756187f970db0d96c7cb403218277d46dca7db54fe48` |

### Diferencia entre repositorio y producción

El inventario inicial encontró 18 directorios de funciones en el repositorio. La consulta remota devuelve 23 funciones activas. De las cinco funciones que no aparecían en el inventario inicial, la conciliación con rutas concretas de `main` da este resultado:

- `premium-itp-vehicle-lookup` (v1): **sí está versionada** en `supabase/functions/premium-itp-vehicle-lookup/index.ts`.
- `site-activity` (v2): **sí está versionada** en `supabase/functions/site-activity/index.ts`.
- `boe-modelo303-monitor` (v5): **no se encontró** en la ruta esperada `supabase/functions/boe-modelo303-monitor/index.ts`.
- `official-tax-pages-monitor` (v2): **no se encontró** en la ruta esperada `supabase/functions/official-tax-pages-monitor/index.ts`.
- `legal-normative-monitor` (v11): **no se encontró** en la ruta esperada `supabase/functions/legal-normative-monitor/index.ts`.

Por tanto, hay tres funciones desplegadas sin fuente localizada en esas rutas de `main`; debe investigarse si proceden de otra rama, una ruta alternativa o un despliegue directo. No se debe sobrescribirlas ni eliminarlas hasta reconstruir su procedencia. El estado ACTIVE y el contador de versión se obtuvieron de la API de gestión de Supabase.

## 10. Verificación de GitHub Actions y GitHub Pages

- Último commit observado en `main`: `02b1f533180808996ffc182104177f02d66d63f8`, mensaje `Optimize Premium BOE vehicle lookup brand filtering`.
- En ese commit, `ITP Vehículos Premium`, `Security audit` y `CodeQL security analysis` estaban en ejecución cuando se consultaron; sus resultados finales quedan pendientes.
- Para el commit del inventario `bb053265b2888ee8a1b8c0f3e5ead88d70fe6770`, los workflows `CodeQL security analysis` y `Security audit` asociados a `pull_request` finalizaron con `success`.
- No se ha obtenido evidencia concluyente del deployment de GitHub Pages ni del SHA exacto publicado. El endpoint de la página pública no pudo recuperarse en esta comprobación y los workflows consultados no proporcionaron un despliegue Pages asociado. Por tanto, **versión/SHA publicado en Pages: pendiente de verificar**. No debe equipararse automáticamente con el último commit de `main`.

## 11. Criterio de interpretación de versiones remotas

1. El contador de Supabase identifica una revisión de despliegue de una Edge Function concreta.
2. El hash SHA-256 devuelto por Supabase identifica el contenido desplegado; debe conservarse como huella técnica junto con la fecha de consulta.
3. El contador remoto no es SemVer ni demuestra que el motor supere pruebas fiscales.
4. La versión funcional SemVer seguirá como **No declarada** hasta que exista responsable, alcance, pruebas reproducibles y aprobación.
5. No se ha desplegado, modificado ni eliminado ninguna función durante esta auditoría.

## 12. Próximas verificaciones pendientes

1. Conciliar las 23 funciones remotas con los directorios y commits actuales de `supabase/functions/`.
2. Identificar el SHA efectivamente publicado por GitHub Pages mediante su historial de deployments o workflow específico.
3. Obtener y registrar SHA-256, versión remota y fecha de cada función en una instantánea fechada.
4. Revisar la autenticación interna de las cinco funciones con `verify_jwt=false` antes de valorar su exposición.
5. Definir pruebas por motor y asignar SemVer solo con aprobación de su responsable.
6. No fusionar este PR ni desplegar cambios sin revisión y autorización correspondiente.


## 13. Revisión estática inicial de autenticación de funciones remotas

Se inspeccionó el código desplegado mediante `get_edge_function`; esta revisión es estática y no sustituye pruebas dinámicas ni una auditoría integral.

### Funciones con `verify_jwt=false`

- `boe-modelo303-monitor` v5: exige POST y la cabecera `x-boe-monitor-token`; valida el token mediante `verify_boe_modelo303_monitor_token` antes de usar operaciones privilegiadas. La política CORS de la función permite cualquier origen, pero CORS no sustituye autenticación.
- `official-tax-pages-monitor` v2: exige igualmente la cabecera interna y valida el token antes de procesar páginas oficiales.
- `legal-normative-monitor` v11: exige la cabecera interna y valida el mismo token antes de consultar y actualizar registros normativos.

### Comprobación de la RPC de validación

Consulta SQL de solo lectura sobre `public.verify_boe_modelo303_monitor_token(text)`:
- Retorna booleano y compara el valor recibido con el secreto descifrado en Supabase Vault.
- Está declarada `SECURITY DEFINER` y fija `search_path TO ''`.
- Los privilegios efectivos mostrados conceden ejecución a `postgres` y `service_role`; no aparece `anon` ni `authenticated`.
- La función Edge invoca la RPC con la clave de servicio, no expone el secreto en el código inspeccionado.

**Conclusión limitada:** se observa una barrera de autenticación interna coherente y la RPC no aparece ejecutable por roles públicos. No se ha comprobado la entropía, rotación, caducidad ni limitación de intentos del secreto, ni la configuración de red/monitorización. Se recomienda añadir o verificar rate limiting y rotación documentada del token. No se ha detectado una vulnerabilidad confirmada en esta revisión.

### Funciones con `verify_jwt=true`

- `premium-itp-vehicle-lookup` v1: valida el JWT con `auth.getUser`, consulta el perfil y exige nivel premium o administrador; al administrador le exige MFA AAL2.
- `site-activity` v2: valida JWT; para la lectura administrativa exige MFA AAL2 y comprueba CREADOR/ADMINISTRADOR; limita los tipos de evento y el volumen por usuario.

**Pendiente:** probar autorización negativa (sin JWT, JWT inválido, usuario estándar, premium y administrador sin/con MFA), límites de cuerpo y tasa, y rutas de lectura/escritura. La inspección del código no acredita que esas pruebas se hayan ejecutado.

## 14. GitHub Pages: estado de la evidencia

- La consulta del endpoint público de `index.html` no pudo completarse desde el entorno de verificación.
- No se localizaron los archivos de workflow Pages en las rutas convencionales consultadas (`.github/workflows/pages.yml`, `deploy.yml`, `static.yml`, `deploy-pages.yml`, `publish.yml`).
- No hay acceso confirmado en las herramientas disponibles a la API de deployments de Pages para asociar un deployment ID y SHA.

**Resultado:** commit publicado en Pages y fecha de despliegue siguen **sin verificar**. No inferir el SHA publicado a partir de `main`.


## 15. Supabase Security Advisor y permisos de base de datos

Consulta del Security Advisor del proyecto el 10/12/2026:

### Avisos detectados

1. **RLS habilitado sin políticas (INFO, 6 tablas):**
   - `private.boe_modelo303_monitor_runs`
   - `private.boe_modelo303_normative_events`
   - `private.official_tax_page_snapshots`
   - `private.propietarios`
   - `public.site_activity_events`
   - `public.vehicle_price_tables_2026`

   La consulta de `information_schema.table_privileges` mostró, para las tablas revisadas, privilegios de tabla asignados a `service_role`; no mostró grants a `anon` ni `authenticated`. La ausencia de políticas RLS no debe corregirse añadiendo políticas permisivas sin estudiar antes el flujo previsto. Para estas tablas, el patrón observado parece ser acceso exclusivo desde servidor/Edge Function con service role. Debe confirmarse también la configuración de esquemas expuestos y las políticas de las tablas relacionadas.

2. **Función SECURITY DEFINER ejecutable por authenticated (WARN):**
   - `public.restaurar_expediente(uuid)` aparece en el aviso.
   - La definición inspeccionada comprueba `auth.uid()` y `private.es_administrador()` antes de restaurar.
   - `private.es_administrador()` exige `auth.jwt()->>'aal' = 'aal2'` y que el usuario sea propietario o administrador.
   - El privilegio EXECUTE para authenticated existe. El control de autorización está en el cuerpo de la función y exige MFA AAL2. El aviso del linter es una señal para revisión, no prueba por sí sola de acceso indebido.
   - Recomendación: conservar la comprobación de MFA/rol, añadir pruebas negativas y valorar mover la función a un esquema no expuesto o revocar EXECUTE a authenticated si el flujo de aplicación puede invocarla por otra vía. No cambiar privilegios sin comprobar dependencias.

3. **Protección contra contraseñas filtradas desactivada (WARN):**
   - Supabase Auth informa que la comprobación contra contraseñas comprometidas está desactivada.
   - Recomendación de seguridad: valorar su activación desde la configuración Auth, tras revisar impacto operativo y política de contraseñas. No se ha modificado la configuración.

### Conclusión de esta pasada

No se han aplicado cambios a RLS, grants, funciones SQL ni configuración Auth. Los hallazgos quedan registrados como tareas de revisión y endurecimiento, sin presentar los avisos informativos como vulnerabilidades confirmadas.


## 16. Concordancia exacta entre fuente Git y despliegue Supabase

Se comparó el texto completo del archivo `index.ts` en `main` con el contenido que devuelve Supabase para el despliegue activo:

| Función | Versión remota | Coincidencia exacta del código |
|---|---:|---|
| `premium-itp-vehicle-lookup` | 1 | Sí |
| `site-activity` | 2 | Sí |

En ambas comparaciones, el contenido de GitHub y el contenido remoto coincidieron byte por byte en la cadena recuperada (misma longitud y mismo texto). Esto acredita sincronía de esos dos archivos en el momento de la consulta; no acredita pruebas funcionales ni que no existan otros archivos de soporte o dependencias.

Las tres funciones de monitorización sin fuente localizada en las rutas de `main` siguen pendientes de reconciliación y procedencia.


## 17. Clasificación funcional oficial propuesta

La clasificación se organiza por **dominio funcional**, no por nombre de archivo, tecnología ni modalidad comercial. Un motor de cálculo es distinto de su interfaz, de su API y de los servicios compartidos que lo soportan.

### 17.1 Motores tributarios principales

| Código canónico | Nombre oficial del motor | Alcance funcional | Componentes actuales / alias localizados |
|---|---|---|---|
| `TAX-ITP-VEH` | Motor ITP de vehículos | Valoración, tipo, bonificaciones y cuota de transmisiones de vehículos | `itp-vehiculos-gratis.js`, `calculadora-premium.js`, `premium-itp-calculate` |
| `TAX-ITP-HOU` | Motor ITP de vivienda | Cálculo de transmisiones de vivienda por territorio, fecha y condiciones | `itp-vivienda-territorios.js`, `calculadora-itp-viviendas-server.js`, `premium-itp-housing-calculate` |
| `TAX-IRPF-100` | Motor IRPF anual / Modelo 100 | Liquidación anual de IRPF | `irpf-gratis.js`, `irpf-modelo100-server.js`, `irpf-wizard.js`, `premium-irpf-calculate` |
| `TAX-IVA-303` | Motor IVA / Modelo 303 | Régimen general, liquidación periódica y reglas específicas soportadas | `calculadora-303-ui.js`, `calculadora-303-server.js`, `calculadora-303-free-preview.js`, `premium-modelo303-calculate` |
| `TAX-IRPF-130` | Motor pagos fraccionados IRPF / Modelo 130 | Cálculo de pagos fraccionados de estimación directa | `calculadora-130-server.js`, `premium-modelo130-calculate` |
| `TAX-IS-202` | Motor pagos fraccionados Sociedades / Modelo 202 | Pagos fraccionados del Impuesto sobre Sociedades | `calculadora-202.js`, `premium-modelo202-calculate` |
| `TAX-IVA-SIM` | Motor IVA simplificado / módulos | Cuotas, índices, pagos a cuenta y regularización del régimen simplificado | `calculadora-modulos-server.js`, `premium-modulos-calculate` |
| `TAX-IS-200` | Motor Impuesto sobre Sociedades | Liquidación del impuesto y Modelo 200, según alcance implementado | `calculadora-sociedades-premium.js`, `sociedades-gratis.js`, `premium-sociedades-calculate` |
| `TAX-ISD` | Motor Sucesiones y Donaciones | Sucesiones, donaciones, reducciones, bonificaciones y cuota | `sucesiones-donaciones.js`, `premium-isd-calculate` |

**Separación obligatoria:** Modelo 303 general y régimen simplificado son motores diferenciados, aunque ambos pertenezcan al dominio IVA. Modelo 100 y Modelo 130 también son motores distintos. Modelo 202 y la liquidación anual del Impuesto sobre Sociedades no se deben confundir.

### 17.2 Área jurídica y de extranjería

| Código canónico | Nombre oficial | Alcance |
|---|---|---|
| `LEGAL-IMM` | Motor de Extranjería e Inmigración | Orientación y tramitación guiada por procedimiento, nacionalidad, situación, vigencia y documentación |
| `LEGAL-NORM` | Motor de normativa y vigencia | Fuentes oficiales, versiones normativas, fechas de entrada en vigor y trazabilidad |
| `LEGAL-REVIEW` | Motor de revisión jurídica | Revisión asistida y escalado de expedientes; no sustituye aprobación profesional |

Componentes actuales de Extranjería: `extranjeria-orientador.js`, `extranjeria-premium.js` y Edge Function `extranjeria-premium`. La función remota identificada como versión de despliegue 33 no equivale a versión funcional 33.

### 17.3 Servicios de plataforma y motores transversales

| Código canónico | Nombre oficial | Componentes actuales |
|---|---|---|
| `PLAT-AUTH` | Servicio de identidad, acceso y permisos | `premium-access`, controles de administración y autenticación |
| `PLAT-DOC` | Servicio documental | `premium-document-upload.js`, `extract-premium-document`, `map-premium-document-fields` |
| `PLAT-AI` | Asistente general de plataforma | `asistente-ia.js`, `itprf-site-assistant` |
| `PLAT-AUDIT` | Auditoría y actividad | `site-activity`, registros de actividad y trazabilidad |
| `PLAT-NOTIFY` | Notificaciones | `notify-owner` |
| `PLAT-ADMIN` | Administración y moderación | `admin-moderation`, `owner-manage-member` |
| `PLAT-VEH-DATA` | Servicio de consulta de datos de vehículos | `premium-itp-vehicle-lookup` |

Los servicios de plataforma no deben contener reglas tributarias propias. Pueden proporcionar identidad, documentos, auditoría o datos a los motores, pero la decisión fiscal debe permanecer en el motor tributario responsable.

### 17.4 Vigilancia normativa

| Código canónico | Nombre oficial | Función remota identificada |
|---|---|---|
| `MON-BOE-303` | Monitor normativo BOE de Modelo 303 | `boe-modelo303-monitor` |
| `MON-TAX-SOURCES` | Monitor de páginas tributarias oficiales | `official-tax-pages-monitor` |
| `MON-LEGAL-NORM` | Monitor jurídico-normativo | `legal-normative-monitor` |

Estas tres funciones están activas en Supabase, pero su fuente no se localizó en las rutas esperadas de `main` durante la revisión documentada. Sus nombres canónicos son etiquetas de inventario, no una orden de renombrado ni de redepliegue. Antes de asignarles propietario técnico definitivo hay que reconstruir la procedencia de su código.

## 18. Convención de nombres técnicos

### 18.1 Identidad estable

Cada componente tendrá:
- **Código canónico:** identificador estable, por ejemplo `TAX-IVA-303`.
- **Nombre funcional:** etiqueta legible y única.
- **Nombre de implementación:** ruta, archivo o Edge Function existente.
- **Responsable:** equipo o agente que mantiene la lógica.
- **Contrato:** entradas, salidas, errores y dependencias.
- **Versión funcional:** SemVer, inicialmente `No declarada` hasta aprobación.
- **Versión normativa:** territorio, ejercicio, fecha de vigencia y fuente oficial.
- **Revisión técnica:** SHA del commit y huella del artefacto desplegado cuando exista.
- **Estado:** propuesto, en desarrollo, en revisión, validado, desplegado o retirado.

### 18.2 Convención de rutas y símbolos para nuevas piezas

- Archivos de dominio: `<dominio>-<materia>-<modelo>-<capa>.ts` o `.js`, en minúsculas y kebab-case.
- Edge Functions: nombres orientados a acción y dominio, por ejemplo `tax-iva-303-calculate`, solo para funciones nuevas o tras migración compatible.
- Tipos y contratos compartidos: `<dominio>-<materia>.types.ts` y `<dominio>-<materia>.contract.ts`.
- Pruebas: `<nombre>.test.ts` o `<nombre>_test.ts`, manteniendo una sola convención por paquete cuando sea viable.
- Constantes normativas: identificadas por territorio y ejercicio; nunca ocultar el año fiscal dentro de una versión de software.
- Evitar nombres ambiguos como `server`, `premium`, `new`, `final`, `v2` o `copy` como única identidad del motor.

Los nombres actuales se conservan como **alias de compatibilidad** hasta que exista plan de migración, búsqueda de todas las referencias, pruebas de contrato y autorización de despliegue.

## 19. Arquitectura y límites de responsabilidad

Se establece la siguiente separación lógica:

1. **Presentación:** formularios, asistentes visuales, resultados y accesibilidad. No decide reglas fiscales.
2. **Orquestación/API:** autentica, valida el contrato, llama al motor adecuado y normaliza errores. No duplica cálculos.
3. **Dominio:** contiene reglas, fórmulas, límites, redondeos y decisiones del impuesto o procedimiento.
4. **Normativa/datos:** mantiene tablas, fuentes, vigencias, territorios y trazabilidad de la regla aplicada.
5. **Infraestructura común:** identidad, permisos, documentos, auditoría, notificaciones y observabilidad.
6. **Pruebas y control:** pruebas unitarias, integración, regresión, seguridad y evidencia de publicación.

Una regla fiscal debe tener una única fuente de verdad. Si existe versión gratuita y prémium, ambas deben reutilizar el mismo núcleo de dominio siempre que el alcance funcional lo permita; las diferencias de acceso o presentación no pueden alterar silenciosamente el cálculo.

## 20. Órdenes técnicas para los responsables de motores

Estas órdenes son el estándar de trabajo para nuevas entregas y revisiones. No autorizan cambios en producción ni renombrados masivos.

1. Identificar el motor por su código canónico y declarar el responsable técnico.
2. Enumerar archivos, funciones remotas, tablas y dependencias que realmente utiliza.
3. Declarar por separado versión funcional, versión normativa, revisión Git y contador de despliegue.
4. Documentar entradas, salidas, errores, permisos y límites del contrato.
5. Separar interfaz, API y núcleo de cálculo; eliminar duplicación de reglas mediante refactorización controlada y pruebas.
6. Para cada regla normativa, registrar territorio, ejercicio, fecha de vigencia, artículo/disposición y URL oficial.
7. Crear pruebas reproducibles: caso normal, mínimo, máximo, frontera temporal, territorio, valores nulos/incorrectos, redondeos y regresiones.
8. No reutilizar porcentajes, umbrales o tablas de otro ejercicio sin comprobar vigencia.
9. No incluir secretos, claves de servicio ni tokens en cliente, logs o repositorio.
10. No cambiar nombres públicos, rutas, contratos ni tablas sin plan de compatibilidad y análisis de impacto.
11. No declarar validado un motor por superar únicamente compilación o lint; se requieren pruebas de dominio y revisión normativa.
12. Entregar evidencia: commit, archivos afectados, pruebas ejecutadas y resultado, fuentes oficiales, limitaciones y riesgos abiertos.

## 21. Matriz de estados y criterio de aceptación

| Estado | Significado | Evidencia mínima |
|---|---|---|
| Propuesto | Clasificación o alcance definido, no implementado | Ficha y responsable pendiente/asignado |
| En desarrollo | Cambios en curso | Rama y alcance identificados |
| En revisión | Implementación presentada | Diff revisable y pruebas adjuntas |
| Validado técnicamente | Contratos, seguridad y pruebas técnicas superadas | CI y pruebas reproducibles |
| Validado normativamente | Reglas cotejadas con fuentes oficiales vigentes | Matriz normativa revisada |
| Desplegado | Artefacto activo en entorno identificado | ID/versión de despliegue y huella |
| Retirado | Ya no debe recibir tráfico ni ser mantenido | Migración, sustituto y retirada acreditados |

Un motor solo podrá figurar como **validado integralmente** cuando tenga validación técnica y normativa, además de despliegue identificado si se presenta como disponible en producción.

## 22. Orden de ejecución de la normalización

1. **Fase A — Inventario y propiedad:** asignar código canónico, responsable y lista de componentes por motor.
2. **Fase B — Contratos:** documentar entradas, salidas, errores, permisos y dependencias.
3. **Fase C — Fuentes normativas:** fijar territorio, ejercicio y fechas de vigencia.
4. **Fase D — Pruebas:** completar matriz de casos y regresiones por motor.
5. **Fase E — Versionado:** aprobar primera versión SemVer a partir de evidencia real.
6. **Fase F — Migración de nombres:** solo si aporta valor, con alias, compatibilidad, pruebas y despliegue controlado.

**Prioridad de control:** primero conciliar los tres monitores desplegados sin fuente localizada; después completar fichas y contratos de los motores fiscales principales; a continuación Extranjería y los servicios transversales. No iniciar renombrados masivos antes de cerrar las fases A–D.

## 23. Límites de esta orden

- Esta clasificación establece nombres canónicos y responsabilidades lógicas; no afirma que la arquitectura actual ya esté separada de esa forma.
- No se asignan versiones SemVer retrospectivas.
- No se cambian archivos, imports, rutas, nombres de Edge Functions, tablas, permisos ni secretos como consecuencia automática de esta documentación.
- No se fusiona el PR ni se despliega a producción por el hecho de documentar el estándar.
- Las asignaciones nominales de responsables quedan pendientes de confirmación; no se atribuye trabajo a agentes concretos sin evidencia.


## 24. Mapa maestro de arquitectura y nomenclatura

Se establece como documento rector complementario:

- `docs/MAPA-MAESTRO-ARQUITECTURA-MOTORES-NOMENCLATURA.md`
- Código: `ARC-MAP-001`
- Alcance: catálogo canónico de motores, separación de responsabilidades, correspondencia con nombres técnicos, servicios transversales, vigilancia normativa, dependencias permitidas/prohibidas y esquema de versiones.

**Jerarquía documental:**
1. Este inventario registra qué componentes y despliegues existen o se han observado.
2. El mapa maestro establece cómo se clasifican y qué responsabilidad corresponde a cada motor.
3. Las fichas técnicas describen contratos, componentes y riesgos concretos.
4. Las matrices de dependencias y pruebas documentan relaciones y evidencia.
5. Los informes de auditoría registran hallazgos acotados, sin alterar por sí mismos la arquitectura.

Cuando dos documentos parezcan usar nombres distintos, prevalece el código canónico del mapa maestro para la identidad funcional; los nombres de archivos, rutas y Edge Functions se conservan como identificadores técnicos históricos y alias de compatibilidad.

**Importante:** esta jerarquía ordena la documentación. No certifica que el código ya esté dividido en esos módulos ni autoriza refactorizaciones, renombrados, cambios de contratos o despliegues.


## 25. Política de contador funcional por motor

Se adopta la convención `CODIGO_CANONICO.N` (por ejemplo, `TAX-IVA-303.5`). El sufijo es un contador funcional independiente por motor, no el ejercicio fiscal, el número de despliegue ni la revisión documental.

**Incrementa una unidad** cuando una entrega aceptada cambia cálculos, reglas, validaciones, elegibilidad, contrato o comportamiento funcional del motor. No incrementa por erratas, formato, comentarios, documentación ni refactorizaciones demostrablemente equivalentes. Si una entrega afecta a varios motores, cada motor afectado incrementa una vez. Los números nunca se reutilizan ni retroceden; una reversión se registra como nueva revisión con trazabilidad.

La versión inicial `.1` solo se asignará tras conciliar la línea base real. Hasta entonces se indicará **VERSIÓN PENDIENTE DE BASELINE**. No se reconstruirá un contador histórico por intuición: se revisarán commits y cambios atribuibles al motor, y se documentará el alcance temporal y las lagunas del historial.

**Automatización prevista:** el mecanismo deberá usar un manifiesto versionado de propiedad de componentes, clasificar cambios funcionales, calcular el incremento de forma idempotente, actualizar el registro y guardar commit, motivo y pruebas. No se activará un incremento automático por cualquier modificación de archivo: primero debe cerrarse la correspondencia componente → motor y probarse el mecanismo para evitar asignaciones erróneas o dobles incrementos. Hasta entonces, el versionado será controlado y documentado, sin tocar código funcional ni despliegues.

Se mantienen separados: versión funcional, versión normativa/ejercicio, SHA técnico, identificador de despliegue y revisión documental.


## 26. Reconstrucción histórica de actualizaciones por motor

Se ha incorporado el informe `docs/RECONSTRUCCION-HISTORIAL-ACTUALIZACIONES-MOTORES.md` (código `VER-HIST-001`). Contiene los recuentos de commits distintos que tocaron las rutas conocidas de cada motor, deduplicados dentro de cada motor, el periodo observado, el método y sus límites.

**Resultado principal:** ITP vehículos 38; ITP vivienda 249; IRPF Modelo 100 11; IVA Modelo 303 11; IRPF Modelo 130 7; Modelo 202 10; IVA simplificado/módulos 7; Sociedades/Modelo 200 17; Sucesiones y Donaciones 20; Extranjería 44.

Estos valores son recuentos de commits observados, no números de versión funcional. Antes de asignar el sufijo `.N` se deben agrupar commits por entregas funcionales y separar correcciones, interfaz, seguridad, mantenimiento y documentación. Los motores transversales y monitores quedan pendientes de reconstrucción.


## 27. Manifiesto central legible por automatización

Se crea `docs/MANIFIESTO-VERSIONES-MOTORES.json` (código `VER-MANIFEST-001`) como registro estructurado inicial de los 22 códigos canónicos. Incluye rutas conocidas, recuentos históricos observados, estado de línea base y reglas de versionado. Los motores sin reconstrucción histórica quedan marcados expresamente como pendientes; los tres monitores conservan estado de procedencia pendiente.

El manifiesto está validado como JSON. El campo de versión funcional permanece sin asignar y la automatización se declara `DISABLED_PENDING_COMPONENT_OWNERSHIP_AND_DRY_RUN`: es una estructura preparada para el futuro, no un workflow activado ni un cambio de código funcional.


## 28. Mapa de propiedad de componentes

Se crea `docs/MAPA-PROPIEDAD-COMPONENTES-MOTORES.md` (código `ARC-OWN-001`) a partir del árbol de 186 rutas de archivo de `main`. El documento asigna rutas conocidas a motores fiscales, servicios jurídicos y transversales; separa componentes auxiliares de motores de cálculo; y marca páginas mixtas, servicios sin código canónico y monitores desplegados sin procedencia como pendientes.

La propiedad es preliminar y se debe resolver a nivel de componente/función cuando una página o archivo contenga varias responsabilidades. No se han cambiado nombres técnicos ni código funcional.

La reconstrucción histórica ampliada está en `docs/RECONSTRUCCION-HISTORIAL-ACTUALIZACIONES-MOTORES.md`; el manifiesto estructurado está en `docs/MANIFIESTO-VERSIONES-MOTORES.json`.


## 29. Clasificación de hitos funcionales

Se ha incorporado la primera clasificación histórica preliminar para preparar la línea base de versiones funcionales: [`docs/CLASIFICACION-HITOS-FUNCIONALES-VERSIONES.md`](CLASIFICACION-HITOS-FUNCIONALES-VERSIONES.md). Cubre ITP vivienda, Extranjería, ITP vehículos, Revisión jurídica y Auditoría/Pruebas. Los grupos identificados son candidatos a hitos, no versiones aprobadas. No se asignan todavía sufijos `.N` y la automatización permanece desactivada.

La ruta `scripts/security-audit.mjs` se ha paginado: 110 commits (100 en página 1 y 10 en página 2). El agregado previo de `PLAT-AUDIT` se conserva como mínimo de 116 hasta reconstruir y deduplicar todas sus rutas; no se sustituye por el recuento de una sola ruta.


La clasificación de hitos se ha ampliado con una segunda tanda para `TAX-IRPF-100`, `TAX-IVA-303`, `TAX-IRPF-130`, `TAX-IS-202`, `TAX-IVA-SIM`, `TAX-IS-200` y `TAX-ISD`. Los hitos siguen siendo candidatos históricos pendientes de cotejo de diffs, pruebas y revisión normativa; no son versiones funcionales asignadas.


## 30. Clasificación de hitos transversales

Se ha incorporado la clasificación preliminar de servicios comunes: PLAT-AUTH, PLAT-DOC, PLAT-AI, PLAT-NOTIFY, PLAT-ADMIN, PLAT-VEH-DATA y shell compartido, además de decisiones pendientes para Agraria, Empresa desde cero y contacto. Documento: [CLASIFICACION-HITOS-TRANSVERSALES-VERSIONES.md](CLASIFICACION-HITOS-TRANSVERSALES-VERSIONES.md).

Los hitos son candidatos históricos, no versiones funcionales asignadas. Se mantienen pendientes la recuperación completa de rutas/migraciones, la atribución por bloque de componentes mixtos, la procedencia de tres monitores desplegados y la simulación idempotente. El manifiesto sigue con functionalVersion sin asignar y modo automático desactivado.


## 31. Protocolo de simulación del detector

Se ha definido el protocolo documental de simulación e idempotencia en [PROTOCOLO-SIMULACION-DETECTOR-VERSIONES.md](PROTOCOLO-SIMULACION-DETECTOR-VERSIONES.md), con 14 casos esperados y reglas para bloquear componentes ambiguos, pruebas fallidas, cambios de caché y procedencia incompleta. Es una especificación, no una simulación ejecutada. El detector y la automatización siguen sin implementarse y desactivados.


## 32. Propiedad de componentes mixtos: casos, comunicaciones y shell

La revisión de fuentes y migraciones de `main` ha separado gestión de expedientes de custodia documental, y conversaciones prioritarias de entrega de correo. Se documenta en [DECISION-OWNERSHIP-COMPONENTES-MIXTOS.md](DECISION-OWNERSHIP-COMPONENTES-MIXTOS.md).

Códigos candidatos sujetos a aprobación: `PLAT-CASE` (casos y expedientes), `PLAT-COMMS` (conversaciones prioritarias), `PLAT-SHELL` (utilidades globales), `LEGAL-AGR` (orientación agraria) y `BIZ-START` (puesta en marcha empresarial). No se incorporan aún como motores activos ni reciben sufijo de versión.

## 33. Procedencia de los monitores desplegados

La comprobación del árbol recursivo de `main` (220 rutas, sin truncamiento) no localiza fuente para `boe-modelo303-monitor`, `official-tax-pages-monitor` ni `legal-normative-monitor`. La búsqueda exacta de código tampoco devolvió coincidencias. Esto acredita que no se han localizado en el repositorio examinado, no que se haya comprobado su estado actual en Supabase.

El detalle, las evidencias necesarias y la regla de exclusión del detector quedan en [PROCEDENCIA-MONITORES-DESPLEGADOS.md](PROCEDENCIA-MONITORES-DESPLEGADOS.md). Se mantiene `SOURCE_PROVENANCE_PENDING`: no modificar, borrar, reconstruir ni redeplegar esos monitores sin recuperar fuente y evidencia de origen.


## 34. Descomposición de páginas y archivos compartidos

Se ha ampliado el mapa de propiedad a nivel de función:
- `cuenta.html`: identidad/MFA, casos, mensajería, canal prioritario, avisos y administración quedan separados por bloque.
- `app.js`: `recordSiteActivity` es auditoría; autenticación y permisos son Auth; seguimiento de casos, avisos y mensajes pertenecen a los servicios correspondientes; navegación global queda pendiente como shell.
- `premium.html`: carrito informativo sin pasarela ni cobro real; no existe un motor de pagos activo en el código examinado.
- `calculadora-premium.js`: lookup/catálogo de vehículos separado del cálculo tributario.
- `index.html`: estimador ITP vehículos separado de slider, navegación y shell.
- `modelos-complementarios.js`: modelos 111, 115, 180, 190, 390, 347, 349, 720 y 036 son bloques distintos; no atribuir todo el archivo a un único motor.

Detalle y reglas en [DECISION-OWNERSHIP-COMPONENTES-MIXTOS.md](DECISION-OWNERSHIP-COMPONENTES-MIXTOS.md). Los componentes ambiguos siguen bloqueando cualquier automatización de versiones.


## 35. Primera comprobación lógica de idempotencia

Se ejecutó un harness determinista en memoria con 15 comprobaciones basadas en DR-01 a DR-14 (el caso DR-10 se probó en recepción y repetición). Resultado: 15/15 resultados esperados. El informe está en [RESULTADO-SIMULACION-IN-MEMORY-DETECTOR.md](RESULTADO-SIMULACION-IN-MEMORY-DETECTOR.md).

Este resultado solo valida la lógica conceptual de decisión e idempotencia. No es un detector real, no lee diffs de Git y no prueba persistencia, concurrencia, integración, despliegues ni escritura del manifiesto. El siguiente paso es construir fixtures reproducibles a partir de diffs reales y ejecutar un prototipo local sin escritura. Automatización sigue desactivada.


## 36. Fixtures de commits reales y segunda simulación

Se han documentado cinco fixtures de commits reales con clasificación manual de propietarios: gestión profesional/panel (9dec5078cf4e), papelera de expedientes (c22272b921aa), panel de actividad (379f172fc6a8), canal prioritario (4fcdfe3774e1) y mapeo documental ITP vivienda (8cc506afb4b3). La matriz está en [FIXTURES-REALES-OWNERSHIP-DRYRUN.md](FIXTURES-REALES-OWNERSHIP-DRYRUN.md).

La segunda comprobación lógica en memoria obtuvo 5/5 coincidencias con la matriz de expectativa. Sumada a la primera prueba, hay 20 comprobaciones conceptuales superadas. Esto no prueba detección automática de propietarios ni lectura de diffs: los propietarios de estos fixtures se asignaron manualmente. El detector real sigue sin existir y la automatización permanece desactivada.
