# Auditoría de seguridad y conciliación de inventario — 10/12/2026

**Proyecto:** ITP ANDALUCÍA  
**Entorno inspeccionado:** Supabase de producción, solo lectura; repositorio GitHub.  
**Commit base de esta rama:** `fba7fa278e932db297af41336b1c667bdbc813df`.  
**Estado:** informe de diagnóstico; no certifica ausencia de vulnerabilidades ni sustituye pruebas en STAGING.

## 1. Alcance y límites

Se consultaron metadatos y código desplegado de Edge Functions, configuración versionada, permisos de un conjunto delimitado de tablas y funciones SQL, registros de Edge Functions y resultados de GitHub Actions.

No se ejecutaron escrituras SQL, cambios de RLS/grants, rotaciones de secretos, despliegues ni pruebas de carga. No se realizaron pruebas de intrusión. Las observaciones de tráfico se interpretan como telemetría, no como prueba de compromiso.

## 2. Inventario remoto de Edge Functions

Consulta de gestión de Supabase: 23 funciones con estado ACTIVE.

| Función | Versión remota | verify_jwt | SHA-256 desplegado |
|---|---:|---|---|
| admin-moderation | 1 | true | 87b4796428ea6af660e71efe3c189f181a11eb0670f04aad312754c6a01c08f6 |
| boe-modelo303-monitor | 5 | false | 1f358cd1be2772830f28f0561ae29844be1a9614f5f845ef8b50e81e34b2f4ee |
| extranjeria-premium | 33 | true | cbd2184c243cb354989f01708cda03c94cd59a2f94c7002201e137aefea56a37 |
| extract-premium-document | 7 | true | 5f3f00967cf20abd5aad12f4e4f9c8e7230805795087ae59f7333163bad7dc5d |
| itprf-site-assistant | 9 | false | e36d80c6f6d9be566317fec0fbc3db4167062385bb7e1174806c71e663cab9fe |
| legal-normative-monitor | 12 | false | 86fdb7b9564f8392b1b0c5df40e2d79d4948ca10a1805043153c6703a106229b |
| legal-review-admin | 12 | true | 933c168e1e5dc805b90a53602f9f89a9a794625f53e136b77f6d04a492451f6c |
| map-premium-document-fields | 7 | true | cdd0e485d867ff2080b7819050816cdb0ebd3d16cd87914390763dfbe6b7262b |
| notify-owner | 11 | true | fba5e90e636eb6ad3b6f7da1a07046f16d3dafdc64e5e146e64df53a64685783 |
| official-tax-pages-monitor | 2 | false | d0ce7f1325cd80dc9d5b4ce697380de99ceef8b00bdb7cc788c98f559fceef81 |
| owner-manage-member | 6 | true | 46f09720f456483885712030c84d2d2db2195bb390872ca90b44519ca053a012 |
| premium-access | 10 | true | 4f2a9121288e2ba1f097e0a544971426408e69d204e77ce42f31dcac29d75fd9 |
| premium-irpf-calculate | 7 | true | 26367f896e8a5fbca227ad6eb478cd96bfecac30a39cd3fe8e136ef0af673433 |
| premium-isd-calculate | 12 | true | 03d052ced217f5b4377c12acbb4e43b64845049bda8c36d45c4ccd43bc9e4238 |
| premium-itp-calculate | 52 | true | b0418b026f43e516e6a2c37f5ae380f33688dcd150bbcaf1fb5a128cbba860f1 |
| premium-itp-housing-calculate | 200 | true | 80ff97b487fb943d4f7105ab57304651420c5a454aa392429ae38d10807b05a4 |
| premium-itp-vehicle-lookup | 2 | true | 83e7bb253f691dc4ae634055ec0003cc2b72bbf755cf21242345356567e6ff35 |
| premium-modelo130-calculate | 7 | true | 9b8ac4849696fc5a9bc3555b8eb98644d14158fb72485f1034d3f906a41b40bd |
| premium-modelo202-calculate | 8 | true | ae40d0ccf60906241d771a5b3039b06e71244966fb07540434b726feba60ac14 |
| premium-modelo303-calculate | 9 | true | 522e38c5e429cf86bd2f72b6cc82a17b68d3e8695d244e0bb9012c07c0fb1ebe |
| premium-modulos-calculate | 7 | true | 1b2f932e931220d122b33d46e1b7b56646b393c3b7615c0baf53152efebf05ae |
| premium-sociedades-calculate | 12 | true | afca313b0c7852043802290135957b44ef9ee90c956c611c552df555617b340d |
| site-activity | 2 | true | ddbb162f733bb19db565756187f970db0d96c7cb403218277d46dca7db54fe48 |

**Resumen:** 19 funciones exigen JWT en el gateway y cuatro tienen `verify_jwt=false`. El contador de despliegue de Supabase no es una versión SemVer ni acredita corrección funcional.

## 3. Excepciones sin JWT

Las cuatro excepciones identificadas son:

- `boe-modelo303-monitor`
- `official-tax-pages-monitor`
- `legal-normative-monitor`
- `itprf-site-assistant`

En los tres monitores se inspeccionó el código desplegado y se observó validación de un token operativo propio antes de continuar con las operaciones protegidas. La RPC de comprobación de token consultada restringe la ejecución a roles de servidor. Mantener estas excepciones exige conservar la validación del secreto en servidor, evitar que aparezca en el cliente y probar expiración, ausencia, valor incorrecto y rotación en STAGING.

El asistente público usa clave publicable, comprobación estricta de `Origin`, límites de tamaño y una limitación de frecuencia en memoria de instancia. Estas medidas no identifican a una persona ni equivalen a autenticación. La precedencia de `x-forwarded-for` frente a `cf-connecting-ip` debe revisarse para evitar que una cabecera controlable influya en el identificador de rate limit.

**Acciones recomendadas para el asistente:**
1. Sustituir el contador local por rate limiting compartido y persistente, con límites por IP verificada y, si procede, por sesión.
2. Confiar en cabeceras de IP solo cuando estén garantizadas por el proxy de confianza; documentar la cadena de proxies.
3. Mantener límites estrictos de cuerpo, tiempo, tokens de entrada/salida y gasto del proveedor.
4. Añadir protección antiabuso adecuada al carácter público del asistente; valorar CAPTCHA o una sesión efímera firmada.
5. No tratar CORS ni `Origin` como mecanismo de autenticación.
6. Verificar que `OPENAI_API_KEY` solo se lee desde secretos de servidor y nunca se devuelve al cliente.
7. Crear pruebas unitarias y de integración para límites, cabeceras falsificadas, concurrencia, errores del proveedor y costes.

No se modificó ni desplegó código del asistente.

## 4. Tráfico observado en logs

Ventana consultada: 09/12/2026 07:50 UTC a 10/12/2026 07:50 UTC, función `itprf-site-assistant`.

| Estado HTTP | Solicitudes | IPs de origen distintas | User-Agent node |
|---|---:|---:|---:|
| 401 | 1.189 | 1.111 | 1.189 |
| 400 | 1.187 | 1.109 | 1.187 |
| 413 | 243 | 238 | 243 |

En las 1.187 solicitudes con estado 400, los campos de log consultados no mostraron el origen web esperado ni cabecera `apikey`. Las 413 indican rechazo por tamaño. El patrón es compatible con tráfico automatizado no autenticado, pero no identifica por sí solo al operador, no demuestra intención maliciosa y no demuestra intrusión.

**Conclusión:** no se observó evidencia en esta consulta de que estas solicitudes superaran los controles. No debe afirmarse que hubo filtración ni compromiso a partir de estos códigos.

## 5. Código desplegado frente a GitHub

Se comparó el contenido remoto con archivos de `main` para tres funciones cuya fuente estaba disponible:

| Función | Coincidencia exacta con `main` |
|---|---|
| premium-itp-vehicle-lookup | Sí |
| site-activity | Sí |
| itprf-site-assistant | No |

El archivo de `itprf-site-assistant` en producción contiene 153 líneas y el de `main` 104; la primera diferencia aparece en torno a la línea 35. El código desplegado incluye una rama de respuesta de fallback adicional. Debe reconciliarse el origen de esa diferencia antes de cualquier nuevo despliegue.

No se localizaron en las rutas convencionales de `main` las fuentes de:
- `supabase/functions/boe-modelo303-monitor/index.ts`
- `supabase/functions/official-tax-pages-monitor/index.ts`
- `supabase/functions/legal-normative-monitor/index.ts`

Las búsquedas de código por nombre de función y por el nombre de la RPC tampoco devolvieron una fuente localizable. Esto no prueba que el código no exista en otra rama, repositorio o ruta. Se debe preservar la versión remota y recuperar la cadena de custodia antes de tocarla.

## 6. Configuración de JWT versionada

El archivo `supabase/config.toml` de `main` declara 19 funciones con `verify_jwt=true` y las cuatro excepciones anteriores con `verify_jwt=false`. La configuración coincide en recuento con el inventario remoto consultado. La coincidencia de configuración no sustituye a verificar el comportamiento de cada handler.

## 7. Base de datos, RLS, RPC y Storage

La segunda pasada amplió la consulta de catálogo a **45 tablas** de los esquemas `public` y `private`:

- 45/45 tienen RLS activado.
- 0/45 tienen RLS desactivado.
- No se detectaron privilegios directos de SELECT, INSERT, UPDATE o DELETE para `anon` en esas tablas.
- 14 tablas conceden alguna operación de escritura a `authenticated`; sus operaciones quedan sujetas a políticas RLS.
- Seis tablas no tienen políticas RLS: cuatro en `private` y dos en `public`. No tienen grants directos a `anon` ni `authenticated` en la consulta realizada; la ausencia de políticas no equivale por sí sola a exposición.

### 7.1 Funciones SECURITY DEFINER

El asesor de seguridad de Supabase identifica tres RPC públicas ejecutables por `authenticated` que usan `SECURITY DEFINER`:
- `public.priority_assign_professional`
- `public.priority_set_status`
- `public.restaurar_expediente`

Se leyó la definición de las tres. Las tres fijan un `search_path` explícito. Las comprobaciones de autorización observadas son:
- `priority_assign_professional`: requiere `private.es_administrador()`; esta función exige AAL2 y rol de administrador/propietario.
- `priority_set_status`: permite administrador AAL2 o profesional asignado a la conversación.
- `restaurar_expediente`: requiere usuario autenticado y administrador AAL2.

La advertencia del linter es real por el patrón SECURITY DEFINER + EXECUTE para usuarios autenticados, pero la revisión estática encontró guardas explícitas. No se declara cerrado el riesgo hasta probar perfiles autorizados y no autorizados en STAGING.

### 7.2 Funciones en el esquema private

El catálogo muestra USAGE del esquema `private` para `anon` y `authenticated`. También muestra EXECUTE para `anon` sobre:
- `private.modelo303_normative_status_data()`: devuelve metadatos agregados del último escaneo y el número de eventos pendientes de revisión.
- `private.marcar_expediente_eliminado()`: función de tipo trigger; no es una RPC ordinaria invocable directamente.

La exposición efectiva de `private` a través de PostgREST no se pudo confirmar con las herramientas disponibles. Por tanto, esto se registra como **comprobación pendiente**, no como acceso anónimo demostrado. Confirmar la lista de esquemas expuestos en la configuración API y, si `private` no debe ser público, revocar USAGE/EXECUTE innecesarios mediante migración revisada. No se ha cambiado ningún permiso.

### 7.3 Storage

Los buckets `immigration-case-documents` y `premium-calculator-documents` están marcados como privados. Ambos limitan el tamaño por archivo a 10 MiB y restringen los MIME declarados a PDF, texto/CSV y formatos Office Open XML de Word/Excel.

Las políticas observadas exigen autenticación y limitan lectura/borrado por carpeta del UID. La carga de documentos Premium y la lectura del bucket Premium incluyen además una comprobación de entitlement. El bucket de expedientes de extranjería exige Premium para cargar, pero permite leer/borrar los documentos propios del usuario autenticado. La revisión de políticas no verifica el contenido real de archivos ni sustituye pruebas de acceso cruzado.

### 7.4 Privilegios por defecto

El catálogo de `pg_default_acl` muestra que los objetos creados por el rol `supabase_admin` en `public` heredan privilegios por defecto para `anon`, `authenticated` y `service_role`:
- Secuencias: `USAGE/SELECT`.
- Funciones: `EXECUTE`.
- Tablas: `SELECT/INSERT/UPDATE/DELETE` y otros privilegios de tabla.

En cambio, los privilegios por defecto consultados para objetos creados por `postgres` son más restrictivos. Esto **no significa que las 45 tablas actuales estén expuestas**: el catálogo de grants actuales no mostró privilegios de tabla para `anon`. Sí representa un riesgo de exposición futura si una migración o proceso crea objetos como `supabase_admin` y no revoca los grants que no necesita.

Acción recomendada: revisar qué procesos crean objetos con `supabase_admin`, acordar una política de mínimo privilegio y ajustar los default privileges mediante migración revisada, comprobando antes las dependencias de la aplicación. No se modificaron los ACL.

### 7.5 Auth

El asesor de Supabase mantiene la advertencia de protección de contraseñas filtradas desactivada. No se cambió.

## 8. GitHub Actions

Para la PR 16, el job de controles estáticos registró:
- Auditoría estática: 39 páginas HTML, hashes CSP, ausencia de manejadores inline y análisis de secretos frontend: PASS.
- Configuración Edge Functions: 23 funciones explícitamente configuradas, 19 JWT obligatorias y cuatro excepciones revisadas: PASS.
- Pruebas de humo: las solicitudes no autenticadas a los endpoints protegidos devolvieron HTTP 401 en los casos registrados.

Estos resultados acreditan esos controles concretos en el commit probado; no son una auditoría dinámica integral ni validan las reglas fiscales.

## 9. Estado de ramas y PR 16

La PR 16 sigue abierta y en borrador. La comparación consultada entre su head `80e5b7e57c92c3cc3c3856dd2c91c83e052b41f5` y el commit de referencia `7cd8a3e4fcbca563f0a62e70c7b6d5a9828e4675` mostró divergencia: 43 commits por delante y 196 por detrás. No fusionar ni rebasar automáticamente. Se creó esta rama de auditoría desde el commit actual de `main` para separar el informe de aquella rama documental antigua.

## 10. Pendientes y criterios de cierre

| ID | Tarea | Estado |
|---|---|---|
| SEC-01 | Inventario remoto de 23 funciones, versiones, JWT y hashes | HECHO |
| SEC-02 | Verificar configuración JWT en `supabase/config.toml` | HECHO |
| SEC-03 | Revisar catálogo de 45 tablas, RLS, grants, RPC y Storage | HECHO EN REVISIÓN ESTÁTICA; pruebas dinámicas pendientes |
| SEC-04 | Recuperar fuentes originales de los tres monitores | PENDIENTE |
| SEC-05 | Reconciliar el código desplegado del asistente con Git | PENDIENTE |
| SEC-06 | Diseñar y probar rate limit compartido del asistente | PENDIENTE |
| SEC-07 | Confirmar SHA real de GitHub Pages | PENDIENTE |
| SEC-08 | Confirmar proyecto y URL de STAGING separados de producción | BLOQUEADO |
| SEC-09 | Ejecutar pruebas de autorización y aislamiento con cuentas sintéticas | BLOQUEADO |
| SEC-10 | Revisar protección de contraseñas filtradas de Auth | PENDIENTE |
| SEC-11 | Reconciliar PR 16 con `main` sin pérdida documental | PENDIENTE |\n| SEC-12 | Confirmar esquemas PostgREST expuestos y cerrar grants de `private` | PENDIENTE |\n| SEC-13 | Probar aislamiento de Storage y propiedad de expedientes en STAGING | BLOQUEADO |\n| SEC-14 | Revisar y endurecer privilegios por defecto de `supabase_admin` | PENDIENTE |

### Regla de seguridad

No desplegar, fusionar, cambiar secretos, permisos, RLS o configuración de Auth ni ejecutar pruebas con datos reales como parte de esta fase documental. Cualquier corrección debe prepararse en una rama aislada, probarse en STAGING identificado y revisarse antes de solicitar aprobación.

**Conclusión:** hay controles útiles y pruebas estáticas satisfactorias, pero la auditoría sigue abierta. No se declara la plataforma libre de vulnerabilidades ni se certifica producción.


## 11. Revalidación posterior — 10/12/2026

### 11.1 GitHub Actions de la PR de auditoría

Se volvió a consultar la ejecución asociada al head `00e921b0ba7fcad50efd372156703f1abf1c40ad` de la PR 75:
- `Security audit`: completed / success.
- `CodeQL security analysis`: completed / success.

Esto confirma que ambos workflows terminaron correctamente para ese commit. No equivale a ausencia total de vulnerabilidades ni sustituye las pruebas dinámicas pendientes.

La PR 75 continúa abierta, en borrador y sin fusionar. La rama de auditoría sigue separada de `main`.

### 11.2 Revisión granular de las seis tablas sin políticas

Se repitió la consulta de privilegios efectivos para las seis tablas señaladas por el Security Advisor:
- `private.boe_modelo303_monitor_runs`
- `private.boe_modelo303_normative_events`
- `private.official_tax_page_snapshots`
- `private.propietarios`
- `public.site_activity_events`
- `public.vehicle_price_tables_2026`

Resultado para las seis: RLS activado, cero políticas, y sin privilegios efectivos directos de SELECT, INSERT, UPDATE o DELETE para `anon` ni `authenticated`. Por tanto, el aviso `rls_enabled_no_policy` es informativo en este estado y no demuestra exposición por sí mismo. Se mantiene la comprobación de exposición de esquemas PostgREST y de accesos indirectos mediante funciones, vistas u otros objetos.

### 11.3 Funciones SECURITY DEFINER — privilegios confirmados

Se consultó de nuevo el catálogo para las tres funciones:
- Propietario de las tres: `postgres`.
- `SECURITY DEFINER`: sí.
- EXECUTE para `anon`: no.
- EXECUTE para `authenticated`: sí.

Se mantienen las guardas de autorización descritas en §7.1. El aviso del asesor se explica por la combinación de SECURITY DEFINER y EXECUTE a usuarios autenticados; no se ha demostrado una omisión de autorización. Sigue siendo obligatorio probar llamadas permitidas y denegadas en STAGING con cuentas sintéticas, incluyendo intentos sobre conversaciones y expedientes ajenos.

### 11.4 Historial de fuentes de monitores

Se consultó el historial de commits de `main` para las rutas exactas de los tres monitores:
- `supabase/functions/boe-modelo303-monitor/index.ts`: sin commits en esa ruta.
- `supabase/functions/official-tax-pages-monitor/index.ts`: sin commits en esa ruta.
- `supabase/functions/legal-normative-monitor/index.ts`: sin commits en esa ruta.

Esto refuerza que no hay historial de esas rutas en `main`, pero no descarta otras ramas, rutas, repositorios privados, artefactos de CI o copias de despliegue. No se debe reconstruir ni reemplazar el código a ciegas.

### 11.5 Estado actualizado de avisos y límites

El Security Advisor mantiene:
- Protección de contraseñas filtradas desactivada.
- Tres funciones SECURITY DEFINER ejecutables por `authenticated`.
- Seis tablas con RLS y sin políticas, sin grants directos a roles cliente según la consulta puntual.

No se identificó un entorno Supabase de STAGING en la lista de ramas de desarrollo del proyecto. La configuración de esquemas expuestos por PostgREST tampoco quedó acreditada. Ambos puntos siguen bloqueando las pruebas dinámicas y la conclusión de la auditoría.


### 11.6 Divergencia de la rama de auditoría y búsqueda ampliada

La rama `audit/security-inventory-reconciliation-20261210` conserva el informe y sus cinco commits propios, pero `main` avanzó durante la auditoría. La comparación más reciente, con `main` en `fee9b568070d7eca5a546b6273908ebc39e40f50`, indica:
- 5 commits por delante.
- 8 commits por detrás.
- Estado de comparación: `diverged`.
- Base común: `fba7fa278e932db297af41336b1c667bdbc813df`.

No se ha hecho merge, rebase, reset ni actualización forzada. Antes de integrar el informe debe revisarse el diff contra el nuevo `main` y conservarse el contenido documental.

Se inspeccionaron árboles Git de `main`, la rama de PR 16 y varias ramas relacionadas con seguridad/auditoría. En los árboles examinados no aparecieron las tres rutas fuente de monitores. La búsqueda cubrió una selección de ramas, no todas las ramas ni todos los repositorios del propietario; la procedencia de los despliegues sigue sin resolverse.

El commit de actualización documental es `de7fdd03635d750c944fbd0355a113003ec95913`. La PR 75 continúa abierta, en borrador y sin fusionar. La consulta de ejecuciones asociadas a este commit no devolvió todavía runs; no se atribuye un resultado CI a esta última actualización hasta que exista una ejecución identificable.


### 11.7 Nueva validación CI y situación de STAGING

Tras el último commit documental `11ba3a78374f2beae095f65d932170f3a4c78038`, GitHub Actions devolvió dos ejecuciones asociadas al evento `pull_request`:
- Security audit, run `48505501083`: `completed / success`.
- CodeQL security analysis, run `48505501166`: `completed / success`.

Ambas ejecuciones corresponden al commit documental consultado. El workflow de seguridad ejecuta auditoría estática, validación de configuración JWT y smoke tests de rechazo de llamadas no autenticadas. No valida aislamiento de datos, autorización completa ni lógica fiscal.

La consulta de ramas de desarrollo de Supabase para el proyecto `mlfdqdroqtzptfjbgbjt` devolvió una lista vacía. Por tanto, en este proyecto no se ha identificado una rama de desarrollo de Supabase que pueda considerarse STAGING. No se crea ninguna rama ni proyecto nuevo porque puede generar costes y requiere decisión expresa.

El repositorio confirma `has_pages=true`, rama por defecto `main`, sin URL de homepage configurada. Sin embargo, el endpoint de configuración de GitHub Pages y el historial de despliegues no estuvieron disponibles mediante el conector en esta consulta. No se puede afirmar qué SHA está publicado ni cuál es el origen de publicación. La inspección del árbol de `main` encontró workflows de CI, pero ninguno con nombre o contenido claramente identificable como despliegue de Pages. La lista consultada de ramas está limitada a 100 resultados y no incluye una rama `gh-pages` entre las devueltas; esto no acredita por sí solo el método de publicación.

### 11.8 Estado de la PR de auditoría

La PR 75 permanece abierta, en borrador y sin fusionar. Esta sección conserva el estado histórico de la revisión anterior; el head vigente y sus comprobaciones se registran en §11.9.


### 11.9 Revalidación del último commit y revisión de alertas

Se consultaron las ejecuciones asociadas al commit `dd5a373bee9e21c0e3b22b83bed75007323d3d00` mediante el evento `pull_request`:
- Security audit, run `48505840381`: `completed / success`. Los pasos de auditoría estática, política JWT y smoke test de rechazo de llamadas no autenticadas finalizaron correctamente.
- CodeQL security analysis, run `48505840346`: `completed / success`. El análisis JavaScript/TypeScript finalizó correctamente.

La consulta específica del evento `push` para ese SHA no devolvió ejecuciones ni estados combinados. Esto no contradice los dos resultados de PR: los workflows se activaron por `pull_request`, y sus definiciones reservan el evento `push` a la rama `main`.

Se revisó `.github/workflows/security-alert-email.yml`. El workflow:
- Se activa al completar el workflow `Security audit` en la rama `main`.
- Solo envía correo si la conclusión del workflow origen es `failure`.
- Depende de los secretos `RESEND_API_KEY` y `RESEND_FROM_EMAIL`; si faltan, emite una advertencia y termina sin enviar.
- Contiene una dirección de correo de destino escrita literalmente en el YAML.

El repositorio se confirmó como **público**, por lo que esa dirección de destino queda visible para cualquier persona que consulte el archivo. Se registra como exposición innecesaria de dato de contacto del propietario, no como filtración de credenciales ni como acceso a la cuenta. Recomendación: sustituir el literal por un secreto de Actions, por ejemplo `SECURITY_ALERT_TO_EMAIL`, y revisar el historial del repositorio y la configuración del workflow antes de dar el dato por retirado. No se modificó el workflow ni se enviaron correos.

Tras documentar este hallazgo, la PR 75 avanzó al commit `360f80a565b7629480b8791235de4eba73b91ee0`. Para ese nuevo head, la ejecución Security audit (`48506396698`) estaba `in_progress` en la última consulta; no se atribuye todavía un resultado final a ese commit. La PR sigue abierta, en borrador y sin fusionar. No se ha rebasado ni fusionado la rama.


### 11.10 Alcance real de los smoke tests de CI

Se inspeccionó el contenido de `scripts/security-runtime-smoke.mjs` en `main`, invocado por `.github/workflows/security-audit.yml`. El script no se limita a un entorno local: define como destino el proyecto Supabase de producción y el origen público de GitHub Pages.

La prueba realiza solicitudes sin sesión de usuario a varias Edge Functions y espera respuestas HTTP 401/403. Para el asistente, además, utiliza la clave publicable del proyecto para comprobar el rechazo de un cuerpo vacío y de otro sobredimensionado (espera HTTP 400/413). No utiliza credenciales de usuario ni incluye datos personales en los cuerpos observados. Las rutas protegidas deben rechazar las llamadas antes de realizar operaciones autorizadas; aun así, son peticiones reales a producción y consumen capacidad de los endpoints.

**Evaluación:** no se observó en el script una operación de escritura deliberada ni una prueba con datos de usuarios, pero sí existe tráfico de prueba automatizado contra producción cada vez que se ejecuta el workflow. Esto debe distinguirse de una auditoría puramente estática y del enunciado general de que no se hicieron pruebas de intrusión.

**Recomendación:** cuando se habilite STAGING independiente, parametrizar el destino de estos smoke tests para que las pruebas funcionales y de rechazo se ejecuten allí. En producción, mantener solo una comprobación sintética mínima, de bajo volumen, sin payloads grandes y con límites de frecuencia, previa revisión del impacto. No se cambió el workflow ni se ejecutaron peticiones adicionales contra producción durante esta revisión.


### 11.11 Recuperación de fuentes desplegadas y conciliación de monitores

Se recuperó directamente de Supabase la fuente `index.ts` de las tres funciones activas que no aparecían en el árbol Git inspeccionado. Se obtuvieron versiones, hashes y código desde la API de gestión de Edge Functions; no se leyeron valores de secretos.

| Función | Versión | SHA-256 desplegado | Estado JWT gateway |
|---|---:|---|---|
| `boe-modelo303-monitor` | 5 | `1f358cd1be2772830f28f0561ae29844be1a9614f5f845ef8b50e81e34b2f4ee` | false |
| `official-tax-pages-monitor` | 2 | `d0ce7f1325cd80dc9d5b4ce697380de99ceef8b00bdb7cc788c98f559fceef81` | false |
| `legal-normative-monitor` | 12 | `86fdb7b9564f8392b1b0c5df40e2d79d4948ca10a1805043153c6703a106229b` | false |

**Resultado de trazabilidad:** las rutas `supabase/functions/<slug>/index.ts` no se encontraron en `main`, ni en seis ramas candidatas examinadas (`audit/seguridad-funcionalidad-20261209`, dos ramas `security/hardening-edge-function-jwt`, `security/secret-scanning-and-incident-readiness` y dos ramas `publish-admin-case-workflow`). Las búsquedas de código por slug y por nombres de RPC/tablas tampoco devolvieron coincidencias en el índice de GitHub. Las cinco migraciones registradas en Supabase para crear/configurar estos monitores tampoco se localizaron en `main` en sus rutas esperadas. Esto no demuestra que jamás existiera una copia en otra rama, repositorio o equipo, pero sí que no se ha localizado una fuente versionada y reproducible en el repositorio y ramas examinados.

Por tanto, el código desplegado se ha **recuperado como evidencia de producción**, pero no se declara que sea la fuente original de desarrollo ni se ha reintroducido como código ejecutable en la rama de auditoría. Antes de versionarlo como fuente mantenible, deben guardarse los tres archivos exactos junto con sus dependencias/import maps, migraciones SQL y procedimiento de despliegue; revisar el diff, y obtener revisión del propietario. No se ha desplegado ni modificado ninguna función.

**Autenticación y secretos:** las tres funciones tienen `verify_jwt=false`, pero el código exige `x-boe-monitor-token` y consulta `public.verify_boe_modelo303_monitor_token` usando `SUPABASE_SERVICE_ROLE_KEY`. La función SQL de verificación es `SECURITY DEFINER`, fija `search_path` vacío y su ACL concede EXECUTE únicamente a `postgres` y `service_role`. Compara el valor recibido con el secreto de Vault llamado `boe_modelo303_monitor_token`; no se consultó ni se expuso su contenido. Las tres funciones comparten este mismo mecanismo/credencial. La clave service-role solo se obtiene de variables de entorno del runtime y no aparece como literal en los fragmentos revisados.

**Hallazgos técnicos delimitados:**
- `boe-modelo303-monitor`: CORS `*`, método POST, token propio, consulta sumarios y documentos oficiales, concurrencia acotada al inspeccionar documentos. CORS no autentica; el token es el control efectivo.
- `official-tax-pages-monitor`: CORS `*`, POST y el mismo token; consulta tres páginas oficiales y registra snapshots mediante RPC `SECURITY DEFINER` con EXECUTE limitado a service_role. El endpoint no aplica límite de frecuencia propio.
- `legal-normative-monitor`: POST y mismo token; ejecuta consultas/escrituras con service role y recorre fuentes oficiales habilitadas. Tiene un control de ejecución activa basado en consultar ejecuciones recientes y luego insertar una nueva, pero no existe índice único parcial que haga atómica esa exclusión; dos llamadas simultáneas podrían superar el control. Recomendación: serialización con advisory lock o una operación SQL atómica. No se modificó.
- La función de snapshot y la de verificación tienen `SECURITY DEFINER`, `search_path` vacío y ACL limitada a service_role/postgres. Las tablas privadas de los dos monitores BOE/AEAT tienen RLS, cero políticas y no conceden privilegios directos a anon/authenticated. Las tablas públicas del monitor jurídico tienen RLS y ACL explícita solo a postgres/service_role; la política `account_suspension_gate` para authenticated no concede por sí misma privilegios SQL. No se identificó acceso directo de anon/authenticated en las ACL consultadas.

**Programación cron observada (sin leer el comando ni credenciales):** tres jobs cada cuatro horas (`0 */4 * * *`) referencian el secreto de Vault. `official-tax-pages-check` y `legal-normative-monitor-every-4h` estaban activos. `boe-modelo303-daily-check` estaba inactivo en la consulta. La configuración de cron debe reconciliarse con la intención funcional del propietario; no se activó ni desactivó ningún job.

**Ejecución reciente:** el monitor jurídico registró la ejecución 31 como `ok`, con 19 fuentes comprobadas, 1 cambio detectado y 0 errores. Las ejecuciones 24–29 anteriores fallaron por `WORKER_RESOURCE_LIMIT` (HTTP 546), incluyendo el intento de procesar un documento oficial de 2.219 páginas; después se registró la ejecución 30 como correcta. Una fuente pesada aparece desactivada con explicación, y otra fuente de notas de prensa de Hacienda también está desactivada por timeout. El monitor BOE registró varias ejecuciones correctas consecutivas con 3 documentos escaneados y 0 eventos encontrados. No se ejecutó manualmente ningún monitor.

**Prioridad recomendada:** (1) recuperar formalmente código y migraciones en Git con revisión, (2) separar credenciales por monitor y establecer rotación/limitación de frecuencia, (3) hacer atómica la exclusión de ejecuciones concurrentes, (4) revisar el job BOE inactivo y documentar si es intencional, (5) mantener los monitores pesados desactivados hasta disponer de una estrategia de descarga/procesamiento por partes. No desplegar ni cambiar cron/secretos hasta revisión y autorización.


### 11.12 Estado de control tras recuperar evidencia de producción

En la última consulta de seguimiento, la PR 75 permanece abierta, en borrador, sin fusionar y con un único archivo documental modificado. Head: `c0789eb507d136f8e31d3eb4cf41e7dd02babbeb`. La comparación con `main` devuelve `diverged`, 12 commits ahead y 11 behind, con merge base `fba7fa278e932db297af41336b1c667bdbc813df`. El head documental más reciente no tenía una ejecución de workflow asociada devuelta por la consulta de GitHub. No se realizó rebase, merge ni actualización de `main`.


### 11.13 Revisión adicional de migraciones registradas, RPC y catálogo normativo

La consulta directa a `supabase_migrations.schema_migrations` confirma que la base de datos registra cinco migraciones relacionadas con estos monitores:
- `20261208232810` `boe_modelo303_daily_normative_monitor`
- `20261208233444` `official_tax_pages_monitor`
- `20261209011649` `create_central_legal_normative_monitor`
- `20261209011829` `store_full_legal_text_and_article_versions`
- `20261209013310` `add_boe_daily_sumario_discovery`

La existencia de esas entradas demuestra que las migraciones se aplicaron en la base de datos; no permite recuperar su texto SQL original desde el registro. Las rutas de archivo correspondientes no se localizaron en `main` durante esta revisión. No se recrearon migraciones aproximadas ni se aplicó DDL.

**Modelo de datos jurídico:** se confirmaron las tablas de fuentes, ejecuciones, eventos y artículos. Hay 1.790 artículos capturados de 20 fuentes distintas en `public.legal_normative_articles`, entre el 9 y el 10 de diciembre de 2026. La tabla de artículos tiene unicidad por `(source_id, article_ref, content_hash)`, índice por `(source_id, article_ref)` y trigger posterior a INSERT/UPDATE que invalida asesoramiento jurídico obsoleto cuando cambia un artículo. Los identificadores de eventos, ejecuciones y artículos son columnas identity; no se observó un problema de generación de IDs.

**Hallazgo de permisos que requiere aclaración:** `private.modelo303_normative_status_data()` es `SECURITY DEFINER`, fija `search_path` vacío y tiene EXECUTE concedido a `anon` y `authenticated`. La función devuelve únicamente datos agregados del monitor (última revisión, estado, documentos escaneados, número de eventos pendientes y fecha de publicación más reciente), no el texto de expedientes ni el contenido de artículos. Sin embargo, la exposición real depende de si el esquema `private` está incluido en los esquemas expuestos por PostgREST, dato que sigue sin confirmarse. No se ha demostrado acceso remoto ni se ha probado la RPC desde un cliente. Recomendación: confirmar `pgrst.db_schemas`; si `private` está expuesto o no hay necesidad funcional, revocar EXECUTE a `anon` y `authenticated` y mantenerlo solo en roles internos. No se cambió ningún permiso.

**ACL de las RPC de escritura/verificación:** `record_boe_modelo303_monitor_scan(jsonb,jsonb)`, `record_official_tax_page_snapshot(jsonb)` y `verify_boe_modelo303_monitor_token(text)` son `SECURITY DEFINER`, fijan `search_path` vacío y solo permiten EXECUTE a `postgres` y `service_role`; no se concede EXECUTE a `anon` ni `authenticated`. Esto reduce el riesgo de invocación directa desde clientes, aunque la clave de servicio en el runtime sigue siendo una credencial de alto privilegio.

**Estado cron confirmado:** se verificó de nuevo que `boe-modelo303-daily-check` (cada cuatro horas) está inactivo, mientras `official-tax-pages-check` y `legal-normative-monitor-every-4h` están activos. La base registra 19 fuentes comprobadas y 1 cambio en la ejecución jurídica 31, completada correctamente el 10-12-2026 a las 08:00 UTC. El catálogo incluye fuentes oficiales de BOE, AEAT, Hacienda, Migraciones y normativa autonómica para ITP de vehículos; las fuentes con límites de recursos o timeouts permanecen desactivadas con motivo registrado.

**Pendientes de esta fase:** recuperar los cinco SQL de migración desde el repositorio/artefactos originales o reconstruirlos solo como migraciones nuevas y revisadas, no como sustitutos silenciosos; verificar la exposición real de `private`; decidir si el estado agregado del monitor debe ser público; y obtener confirmación funcional sobre el cron BOE inactivo. Ninguna de estas acciones se ha ejecutado sobre producción.


### 11.14 Revisión de red, consumo de memoria y concurrencia de los monitores

Se inspeccionó el código exacto recuperado de las versiones desplegadas (sin ejecutarlo ni enviar solicitudes a los monitores):

**Monitor jurídico v12**
- Obtiene `source_url` desde `public.legal_normative_sources` y realiza `fetch(source_url)` con timeout de 12 segundos.
- No se observa validación explícita de protocolo/hostname, lista permitida de dominios, bloqueo de IP privadas/loopback, ni control explícito de redirecciones antes de la descarga. Las fuentes actuales son URLs institucionales registradas y las tablas no conceden escritura directa a anon/authenticated; por ello no se ha demostrado una vía SSRF explotable por un usuario normal. Aun así, una fila manipulada por un rol privilegiado o una futura vía de edición podría convertir el monitor en un vector SSRF. Recomendación: allowlist estricta de hosts oficiales, solo HTTPS, validación de destino tras cada redirección y bloqueo de rangos privados/link-local.
- Lee el cuerpo completo con `response.text()` antes de comprobar longitud; no se observa límite de bytes descargados. Una respuesta muy grande puede agotar memoria/CPU y es coherente con la clase de fallos de recursos ya observada, aunque no prueba la causa de cada HTTP 546. Recomendación: lectura streaming con límite de bytes y corte temprano.
- La exclusión de ejecuciones concurrentes se basa en consultar `running` reciente y luego insertar una nueva ejecución; son operaciones separadas. Dos solicitudes simultáneas pueden superar el control. Recomendación: lock advisory transaccional o tabla/registro de lock con restricción única y expiración atómica.
- La función procesa fuentes secuencialmente; el timeout de 12 segundos por fuente y el número de fuentes activas determinan la duración total. Conviene imponer presupuesto total de ejecución y límites de tamaño por fuente.

**Monitor de páginas tributarias v2**
- Las URLs están codificadas en el propio código y corresponden a portales institucionales conocidos, lo que reduce el riesgo de SSRF por configuración externa.
- Descarga las páginas con timeout de 60 segundos y procesa varias mediante `Promise.all`; no se observa límite explícito de tamaño del cuerpo antes de `response.text()`. Una respuesta grande o varias respuestas simultáneas pueden aumentar el consumo de memoria. Recomendación: límite de bytes, timeout global, concurrencia acotada y allowlist de hosts.

**Monitor BOE Modelo 303 v5**
- Consulta la API oficial BOE usando una URL fija y timeout de 20 segundos; el descubrimiento de documentos y el procesamiento utilizan trabajadores concurrentes limitados, no un `Promise.all` sin límite para todos los documentos.
- Mantiene la descarga restringida al dominio oficial configurado en el código para los sumarios. Debe conservarse la validación del host también para cualquier URL de documento derivada de la respuesta del BOE, y establecer límite de bytes para evitar documentos anómalos.

**Valoración global:** no se ha encontrado una entrada pública directa para editar las URLs de las fuentes jurídicas, pero el monitor jurídico necesita defensa en profundidad frente a SSRF y respuestas excesivas. El monitor de páginas tributarias necesita límites de cuerpo y concurrencia. No se realizaron cambios ni pruebas activas de red.


### 11.15 Auditoría del asistente ITPRF desplegado (versión 9)

Se recuperó la fuente desplegada de `itprf-site-assistant` v9 y se comparó con `supabase/functions/itprf-site-assistant/index.ts` en `main`.
- Desplegado: 153 líneas; SHA-256 `e36d80c6f6d9be566317fec0fbc3db4167062385bb7e1174806c71e663cab9fe`.
- Git `main`: 104 líneas; blob `f1cd0c31d24995f1ba440111028fc30f50050011`.
- `verify_jwt=false` en Supabase.
- Diferencia funcional: producción incorpora respuestas locales FAQ, aviso de revisión humana y respuestas alternativas cuando falta la clave de OpenAI o el proveedor devuelve error. La versión de Git devuelve errores 503/502 en algunos de esos escenarios y carece de las respuestas locales. No se debe sobrescribir producción con el código de `main` sin reconciliar esta lógica.

**Hallazgos de seguridad**
1. **Endpoint público con gasto potencial de IA:** la función no exige JWT de usuario. Comprueba `Origin` y una publishable key embebida en el código, ambos valores públicos y reproducibles por un cliente externo. CORS y la publishable key no autentican a una persona ni impiden llamadas directas. Si el origen se falsifica fuera de un navegador, esas comprobaciones no detienen el acceso. El único freno de volumen observado en código es un contador en memoria de instancia.
2. **Rate limiting evadible/no distribuido:** el límite es 8 solicitudes por minuto por IP aparente, almacenado en un `Map` local de cada instancia. Se reinicia al reciclar la instancia, no coordina varias instancias y puede evadirse si el cliente controla el primer valor de `x-forwarded-for`. No es una cuota fiable para proteger costes. Se recomienda rate limit distribuido en servidor, identidad o sesión efímera verificable, cuotas por usuario/IP y límites de gasto del proveedor.
3. **Límite de cuerpo incompleto:** valida `Content-Length` solo cuando existe y después llama a `req.json()`; el encabezado puede faltar o no representar el tamaño real de un cuerpo transmitido en streaming. Aunque el mensaje se limita a 2.000 caracteres y otros campos tienen recortes, el JSON completo se parsea antes de esas comprobaciones. Se recomienda leer el stream con límite duro de bytes y rechazar exceso antes de parsear.
4. **Control de costes insuficiente:** fija `max_completion_tokens=1100`, pero no se observa cuota diaria/mensual, presupuesto por usuario, límite de solicitudes global, circuito de corte ni límite de concurrencia. Cada petición que alcanza el proveedor puede generar coste. Debe añadirse presupuesto, rate limit distribuido, control de concurrencia y alertas.
5. **Timeout y tratamiento de respuesta upstream:** la llamada a OpenAI no usa `AbortSignal.timeout` ni un presupuesto de tiempo explícito. Lee JSON de respuesta sin límite de bytes. Se recomienda timeout, cancelación, límite de respuesta y manejo de errores estructurado sin registrar contenido sensible.
6. **Confianza en datos del cliente:** historial y contexto de página se aceptan desde el cliente. Hay recortes y el prompt declara el contexto como datos no confiables, lo que es una defensa útil, pero el historial del usuario se incluye como mensajes `user`/`assistant` antes de la consulta actual. No es identidad ni prueba de conversación; puede ser manipulado. No debe usarse para autorización, permisos ni decisiones de cuenta.
7. **Logs:** la versión desplegada registra errores de proveedor con estado y una representación limitada del objeto de error. Debe revisarse que ningún proveedor devuelva en esos objetos contenido sensible, cabeceras o datos de usuario; mantener logging mínimo y redacción.

**Observación de tráfico, últimas 24 horas consultadas:** los logs de `/functions/v1/itprf-site-assistant` muestran 3.203 solicitudes Edge en la consulta consolidada más reciente: 1.385 respuestas 401, 1.382 respuestas 400 y 436 respuestas 413. En esa consulta todas figuraban como POST, User-Agent `node` y país de origen informado `US`; las de 401 y 400 presentaban `Content-Length: 2`, y las de 413 `Content-Length: 20015`. Los recuentos variaron ligeramente entre consultas consecutivas por la ventana móvil de 24 horas y la ingestión de logs; se toma como referencia la última consulta consolidada. Todas las solicitudes observadas eran POST con User-Agent `node`; las de 401 y 400 presentaban `Content-Length: 2`, y las de 413 `Content-Length: 20015`. En los campos consultados no se observaron respuestas 200 ni 429 en esa ventana. Este patrón es compatible con tráfico automatizado de sondeo/validación y no demuestra por sí solo un ataque exitoso ni compromiso. No se inspeccionaron cuerpos, IPs ni datos de usuario.

**Clasificación:** riesgo alto de abuso/coste si se consigue alcanzar la ruta con cabeceras públicas válidas; el tráfico observado no muestra que esas solicitudes hayan superado los controles actuales. Recomendación prioritaria: trasladar la protección a identidad/sesión y cuotas server-side, corregir la confianza en `x-forwarded-for`, añadir límite de cuerpo streaming, timeout y presupuesto de proveedor. No se desplegó ningún cambio ni se leyó el valor de `OPENAI_API_KEY`.

### 11.16 Plan de corrección propuesto para el asistente (sin aplicar)

Orden recomendado antes de modificar producción:
1. Reconciliar la fuente v9 desplegada con el repositorio y preservar las respuestas locales/atención humana que ya están en producción.
2. Definir el modelo de acceso: asistente público con sesión efímera emitida/validada en servidor y controles antiabuso, o asistente solo para usuarios autenticados si el producto lo permite. No confiar en CORS, Origin ni publishable key como autenticación.
3. Implementar rate limiting distribuido por sesión/usuario e IP de confianza, cuotas por ventana y presupuesto máximo diario/mensual con corte automático.
4. Aplicar límite duro de bytes al stream del request antes de parsear JSON; validar tipos y longitudes de todos los campos; limitar el historial total y el contexto total.
5. Añadir timeout/cancelación a la llamada al proveedor, límites de respuesta, concurrencia acotada y reintentos controlados.
6. Redactar logs y métricas: estados, latencia, consumo/tokens y cuotas, sin mensajes completos, IPs persistentes ni secretos.
7. Añadir pruebas automatizadas de: Origin falsificado, falta de JWT/sesión, Content-Length ausente, cuerpo sobredimensionado, X-Forwarded-For manipulado, concurrencia entre instancias, cuota agotada, timeout upstream y errores de proveedor.
8. Validar en un entorno STAGING independiente. Actualmente no se ha identificado una rama de desarrollo Supabase para este proyecto; no usar producción como entorno de prueba.

No se han cambiado el código desplegado, secretos, permisos, configuración JWT ni límites de facturación.


### 11.17 Reconciliación del cliente web del asistente y modelo de identidad

Se inspeccionó el cliente `asistente-ia.js` de `main` (blob `5d5830730ef3f02767290ab4db47fc871ffcf229`) y se contrastó con la función remota v9 recuperada en §11.15.

**Flujo real observado en el navegador:**
- El cliente envía `POST /functions/v1/itprf-site-assistant` con `Content-Type: application/json` y la clave publishable en `apikey`.
- No envía cabecera `Authorization: Bearer <access_token>`, no obtiene una sesión de Supabase para el asistente y no adjunta identificador de usuario.
- El usuario puede usar el widget sin iniciar sesión; el código del asistente no consulta el estado de autenticación ni condiciona el envío a una cuenta.
- El payload incluye mensaje, hasta ocho mensajes previos mantenidos en memoria del navegador y contexto de la página (ruta, título, encabezados, texto visible y catálogo de rutas). Estos datos proceden del cliente y son manipulables.
- La respuesta se representa como texto y enlaces HTTPS. No se encontró una acción del asistente que opere sobre expedientes o cuentas; aun así, el contexto enviado no debe considerarse evidencia de identidad ni autorización.

**Consecuencia:** no es una omisión accidental de una cabecera que el servidor ya espere. El producto está implementado como asistente público. Activar simplemente `verify_jwt=true` rompería el flujo actual y no sería una corrección segura sin diseñar primero el comportamiento para usuarios anónimos y autenticados. La solución preferente, si se conserva el acceso público, es un mecanismo de sesión efímera o ticket antiabuso emitido y validado en servidor, junto con cuota compartida. Si se decide exigir login, debe modificarse el cliente y probarse el impacto funcional antes de activar JWT.

**Inventario de posibles mecanismos existentes:**
- En el árbol de `main` aparecen migraciones de limitación de frecuencia para notificaciones por correo (`email_rate_events`), pero no se encontró una tabla/migración identificada como cuota, uso o rate limit del asistente.
- Una consulta de nombres de tablas en producción encontró `email_rate_events`, `ext_sessions` y tablas de sesiones de asesoramiento jurídico, entre otras; no encontró tablas cuyo nombre identifique cuotas, uso o limitación del asistente. No se inspeccionó ni se atribuye una función a `ext_sessions`; su existencia no demuestra que sirva al asistente.
- En la inspección de nombres de archivos del árbol Git no apareció una función de CAPTCHA ni una migración específica de cuotas del asistente. Esto no descarta servicios externos ni mecanismos con nombres genéricos.

**Decisión de seguridad:** no reutilizar automáticamente el limitador de correo ni las sesiones jurídicas. Antes de programar la solución hay que diseñar un mecanismo independiente con identidad/ticket, almacenamiento compartido y caducidad; definir límites por IP confiable y sesión; y añadir un presupuesto global de proveedor. Mantener el comportamiento público actual hasta que la alternativa esté implementada y validada en STAGING.

**Estado:** análisis de cliente y búsqueda de infraestructura completados. No se cambió `asistente-ia.js`, la Edge Function, las tablas, las cabeceras CORS, la configuración JWT ni ningún secreto. La fuente desplegada v9 continúa siendo la referencia operativa hasta completar la reconciliación y pruebas.


### 11.18 Estado de entorno y trazabilidad tras esta revisión

- El proyecto Supabase separado `ITP-ANDALUCIA-STAGING-ISD` (`yfshrpzfvmrrpwscjhjz`, región `eu-west-3`) está activo, pero **no está vacío ni es desechable**. En la primera inspección de esta intervención contenía 9 migraciones, 50 tablas en los schemas de usuario y dos Edge Functions activas: `engine-registry` y `premium-isd-calculate`.
- El inventario inicial no encontró el schema `private` ni objetos con el nombre de la cuota del asistente. Las dos funciones de ISD se inspeccionaron solo para confirmar su identidad y evitar sobrescrituras; no se modificaron ni se consultaron secretos ni datos de usuarios.
- Tras autorización expresa del propietario para añadir el asistente en ese proyecto, se aplicó una migración aditiva independiente `itprf_assistant_shared_quotas` y se desplegó una tercera función, `itprf-site-assistant` (versión 1 inicialmente y versión 2 tras corregir la clave pública específica de STAGING). `premium-isd-calculate` continúa activa en versión 1. `engine-registry` figuraba en versión 3 durante la inspección inicial y en versión 4 en la verificación final; no se ejecutó ninguna llamada de despliegue de esa función desde esta intervención, por lo que ese cambio de versión se registra como actividad concurrente/externa no atribuida y queda pendiente de revisión por el responsable de ISD.
- La lista final de migraciones contiene 11 entradas. Además de la migración de cuotas aplicada en esta intervención, aparece `engine_registry_drop_unneeded_actor_indexes`; esta última no forma parte de nuestros cambios y no se modificó ni se atribuye a esta intervención.
- La PR 75 continúa abierta, en borrador, sin fusionar y con un único archivo documental modificado. La PR 92 continúa abierta en borrador; no se fusionó ni rebasó.
- No se ha tocado el proyecto de producción `mlfdqdroqtzptfjbgbjt` ni el frontend público. Esta intervención no desplegó ni editó las funciones ISD; la actualización observada de `engine-registry` a versión 4 no fue realizada mediante nuestras llamadas de despliegue.

**Siguiente puerta de control:** completar la prueba HTTP real del asistente en STAGING, validar que el runtime recibe las cabeceras esperadas y ejecutar los tests Deno/CI. No conectar el frontend de producción al endpoint de STAGING hasta superar esas pruebas.


### 11.19 Implementación de hardening del asistente y validación en STAGING

Se preparó la implementación en la rama `security/assistant-hardening-20261210` y la PR de código #92:
- Se preservan las respuestas FAQ locales y los mensajes de fallback/revisión humana recuperados de la versión desplegada v9; no se sustituye la función por la versión incompleta de `main`.
- Se mantiene `verify_jwt=false` para no romper el acceso de visitantes. La clave publishable y el control Origin siguen sin considerarse autenticación.
- Se añade cuota compartida en PostgreSQL mediante una función RPC pública con EXECUTE concedido únicamente a `service_role`; tabla privada con RLS y sin grants a `anon`/`authenticated`.
- Límites iniciales: 8 solicitudes/minuto por hash HMAC de IP, 40 solicitudes/minuto globales y 500 solicitudes/día globales. Son límites operativos provisionales, no un presupuesto monetario de OpenAI.
- La IP en claro no se persiste: se genera HMAC con una clave secreta disponible solo en Edge Function. La identificación por IP confía exclusivamente en `cf-connecting-ip`; no se usa `x-forwarded-for`. Si el proxy no entrega esa cabecera, el código cae a un identificador común, lo que puede limitar a todos los visitantes; hay que verificar este comportamiento con una prueba HTTP real.
- Se añade lectura del cuerpo por stream con máximo 16 KiB antes de parsear JSON, respuesta upstream limitada a 64 KiB, timeout de 25 segundos y fallback humano ante errores del proveedor.
- Se añaden tests Deno para el límite de cuerpo y HMAC, además de un workflow de CI.

**Aplicación y verificación en STAGING (10/12/2026):**
- Migración `itprf_assistant_shared_quotas` aplicada correctamente al proyecto `yfshrpzfvmrrpwscjhjz`. Creó el schema `private`, la tabla `private.itprf_assistant_rate_limits`, su índice y la RPC `public.consume_itprf_assistant_quota(text)`.
- Verificación SQL posterior: tabla y RPC presentes; RLS activado; `anon` y `authenticated` sin SELECT directo sobre la tabla ni EXECUTE sobre la RPC; `service_role` sí tiene EXECUTE.
- Prueba sintética de la RPC con un hash ficticio: devolvió `true`. La fila IP sintética se eliminó y la consulta posterior confirmó cero filas de prueba restantes. La llamada de prueba consumió una unidad de los contadores globales de cuota del entorno STAGING.
- Edge Function `itprf-site-assistant` desplegada inicialmente en STAGING como versión 1, SHA-256 `4ddaa65fa9fbff4d9843df65f47a87715b04228d1e9db37f9aad18a6cfd94dd9`, con `verify_jwt=false`; posteriormente se actualizó a versión 2 con la clave pública específica de STAGING (detalle en 11.20).
- El Security Advisor devuelve cinco avisos informativos de RLS sin políticas: cuatro tablas del schema `engine_control` ya existentes y la nueva tabla privada de cuotas. Para esta última, las ACL verificadas niegan acceso directo a `anon` y `authenticated`; el aviso por sí solo no demuestra exposición.
- No se leyó ni modificó ningún secreto. La clave OpenAI no se comprobó ni se presupone que esté configurada en STAGING; la prueba HTTP de FAQ local no requiere ni invoca OpenAI.
- En la primera revisión no se disponía de invocación HTTP directa; posteriormente se añadió un smoke test ejecutado desde GitHub Actions. Sus resultados y límites están descritos en 11.20.
- Deno no está instalado en el entorno local de revisión; posteriormente `deno check` y `deno test` se ejecutaron correctamente en GitHub Actions, según 11.20.

**Límites de esta intervención:** no se desplegó nada en producción, no se cambió el frontend, no se modificaron las funciones ISD, no se fusionaron PR #75/#92 y no se rebasó ninguna rama.


### 11.20 Pruebas HTTP, límites y CI del asistente en STAGING

**Ajuste detectado en la primera prueba:** la primera llamada HTTP desde CI fue rechazada por la pasarela Supabase con HTTP 401 porque la Edge Function de STAGING contenía la publishable key pública del proyecto de producción. No era una credencial secreta, pero sí pertenecía a otro proyecto. Se sustituyó únicamente en la copia desplegada en STAGING por la publishable key correspondiente a ese entorno. La rama de código destinada a producción conserva su propia clave pública; no se modificó producción.

**Despliegue de STAGING:** Edge Function `itprf-site-assistant` versión 2, SHA-256 `aacfebff2e833dbbf4206b8a83fabca030bf092bf478f344923650d01f00d7b4`. La función mantiene `verify_jwt=false`, valida el origen y la clave pública de STAGING dentro del código y usa las variables de entorno de Supabase para el acceso server-side. No se leyó ningún valor secreto.

**Pruebas HTTP reales ejecutadas desde GitHub Actions contra STAGING:**
- Preflight OPTIONS: HTTP 200 y origen CORS esperado.
- POST desde origen no autorizado: HTTP 403.
- POST con clave pública incorrecta: HTTP 401 (en una primera ejecución, la pasarela rechazó una clave de otro proyecto; después se repitió correctamente con la clave específica de STAGING).
- FAQ local `hola`: HTTP 200, respuesta `mode=local`; no se llamó a OpenAI.
- Cuerpo de aproximadamente 17 KiB: HTTP 413.
- Los logs de Supabase confirmaron que las siete peticiones de la ventana inspeccionada llegaron con `cf-connecting-ip`; no se copiaron ni se registraron aquí direcciones IP individuales. La muestra incluyó las respuestas esperadas de preflight, rechazo de origen, rechazo de clave, FAQ local y cuerpo sobredimensionado. La prueba confirma que el proxy proporciona la cabecera en estas llamadas, no que todos los caminos/redes futuros la garanticen.

**Prueba de cuota por IP:** dentro de una transacción SQL que se revirtió al terminar, se invocó nueve veces la RPC con el mismo hash HMAC sintético. Resultado: ocho permitidas y la novena bloqueada. El rollback evitó conservar los incrementos de prueba. Esto verifica el umbral individual de 8/minuto; no equivale a una prueba de carga distribuida ni valida aún el comportamiento bajo concurrencia real.

**CI en el commit `299ee3694de0367cfe72de84d90cbea788e1126a` de la rama de código:**
- `Security audit`: SUCCESS; auditoría estática, política JWT explícita y smoke checks de rechazo no autenticado completados.
- `Assistant security checks`: SUCCESS; `deno check`, `deno test` y pruebas HTTP de STAGING completados.
- `CodeQL security analysis`: SUCCESS; el análisis JavaScript/TypeScript terminó correctamente.
- Se corrigió el script de auditoría estática para reconocer el formato real del código minificado y distinguir el nombre de una variable de entorno server-side de un valor secreto literal. Se añadieron comprobaciones explícitas para cuota compartida, límite de cuerpo, timeout y cabecera de IP confiable; no se eliminaron controles de seguridad.

**Pruebas SQL adicionales:** en transacciones revertidas se verificó el límite por IP (8 permitidas y la novena bloqueada) y el límite global por minuto (40 permitidas y la 41.ª bloqueada). Las transacciones se revirtieron, por lo que estos ensayos no dejaron incrementos de cuota. No se realizó una prueba de carga concurrente ni se simuló el límite diario de 500 solicitudes; este último permanece revisado estáticamente.

**Pendiente antes de considerar apto el cambio para producción:** probar concurrencia real/limitación global con una estrategia aislada; confirmar configuración de secretos de OpenAI en STAGING sin leer sus valores; y realizar revisión funcional del frontend antes de conectarlo. No se ha modificado el frontend ni se ha conectado producción al endpoint de STAGING.

**Estado de cambios:** PR #92 sigue abierta en borrador, sin fusionar ni rebasar. PR #75 sigue abierta en borrador. No se ha desplegado nada en producción y las dos funciones existentes de ISD continúan intactas.


### 11.21 Prueba de concurrencia inicial del limitador en STAGING

Se verificó que el proyecto `ITP-ANDALUCIA-STAGING-ISD` estaba activo y se inspeccionó la definición real de `public.consume_itprf_assistant_quota(text)`:
- La función es `SECURITY DEFINER`, propiedad de `postgres`, con `search_path` vacío.
- La tabla `private.itprf_assistant_rate_limits` mantiene RLS activado.
- La función realiza incrementos mediante `INSERT ... ON CONFLICT DO UPDATE` para los buckets de IP, global por minuto y global diario.

Se lanzaron **10 llamadas SQL concurrentes** a la RPC, usando el mismo hash sintético de IP y sin invocar la Edge Function ni el proveedor de IA. La lectura posterior encontró el bucket sintético con contador 10 en la misma ventana de minuto, por lo que las llamadas concurrentes se contabilizaron en una única fila compartida. La fila sintética de IP se eliminó después y la consulta de limpieza no encontró filas residuales.

**Limitación importante:** la salida individual de cada llamada no quedó capturada de forma fiable para contar cuántas devolvieron `true` o `false`. Por ello, esta prueba confirma la contabilización concurrente en el bucket, pero **no cierra todavía la comprobación de que solo ocho solicitudes concurrentes resultan permitidas**. Se debe repetir con captura verificable de resultados o un test automatizado aislado antes de declarar superado el umbral concurrente.

Las llamadas de prueba sí incrementaron los contadores globales del entorno STAGING: la consulta posterior mostró 25 en el bucket diario y 15 en el bucket del minuto consultado. Son consumos sintéticos de esta auditoría, no tráfico de visitantes ni llamadas a OpenAI. El contador por minuto se reinicia al cambiar de ventana; el diario permanece hasta el siguiente día UTC. No se modificó el límite ni se borraron contadores globales.

No se ejecutaron llamadas a OpenAI ni se leyó, mostró o modificó ningún secreto. Las herramientas disponibles en esta sesión no proporcionaron una operación de solo lectura para confirmar la mera existencia de `OPENAI_API_KEY` sin acceder a su valor; queda pendiente verificarlo desde la configuración de secretos mediante un procedimiento que solo devuelva presencia/ausencia.

**Estado:** prueba concurrente parcial; no certifica el límite concurrente de ocho. Producción y frontend público siguen intactos. Las PR #75 y #92 permanecen sin fusionar.


### 11.22 Revisión de avisos de seguridad actuales en STAGING

Tras las pruebas se volvió a consultar el Security Advisor de STAGING. El estado de la comprobación es completo y aparecen seis avisos informativos `rls_enabled_no_policy`:
- Cuatro tablas preexistentes en `engine_control` ya identificadas en la inspección anterior.
- `engine_control.site_assistant_rate_limits`, que aparece en esta consulta actual.
- `private.itprf_assistant_rate_limits`, creada para el limitador de este asistente.

Se inspeccionaron RLS y ACL de las dos tablas de limitación:
- Ambas tienen RLS activado.
- En ambas, los grants de tabla observados corresponden a `postgres` y `service_role`; no se observaron grants directos a `anon` ni `authenticated`.
- No se modificaron las tablas ni sus permisos.

El aviso del linter indica que RLS está activo sin políticas, no que exista exposición efectiva. La tabla `engine_control.site_assistant_rate_limits` no fue creada ni modificada por esta intervención y queda pendiente de confirmar su propietario funcional y procedencia con el responsable de ISD.

La actualización documental anterior generó el commit `df1c47b6052125ee4a76555f02b0be7e19fffaf6`. Para ese commit, GitHub Actions ha iniciado `Security audit` y `CodeQL security analysis`; ambos figuraban en curso al consultar. No se atribuye todavía un resultado final de CI.

**Estado:** no se aplicaron cambios de esquema, RLS o ACL. STAGING sigue separado de producción; las PR #75 y #92 siguen abiertas, en borrador y sin fusionar.


### 11.23 Revalidación de STAGING: cambio concurrente de la Edge Function del asistente

En una inspección posterior, `itprf-site-assistant` ya no figuraba en la versión 2 documentada tras nuestro despliegue. La lista remota de funciones mostró **versión 4**, activa, con SHA-256 `dfec07c3eb4a0d248405abe85b67d06455634b3655b5ac515811d19783f231db`. El contenido recuperado corresponde a una implementación distinta de la versión 2 que habíamos desplegado (usa otra RPC y otra tabla). No se ejecutó ninguna llamada de despliegue de esta función en esta intervención después de la versión 2. El cambio v2→v4 es concurrente/externo y **no se atribuye a esta auditoría**.

Se revisó el contenido remoto de v4 sin modificarlo:
- El código utiliza `public.consume_site_assistant_rate_limit(p_ip_hash, p_limit, p_window_seconds)`, no la RPC `consume_itprf_assistant_quota` de la implementación documentada en PR #92.
- La IP aparente se transforma con SHA-256 directo, no HMAC con secreto; el hash no contiene la IP en claro, pero es susceptible de ataques de diccionario y no ofrece la misma protección frente a correlación que un HMAC con clave secreta.
- La función admite cabecera `cf-connecting-ip` o, como alternativa, `x-real-ip`; no usa `x-forwarded-for`. La confianza de `x-real-ip` requiere confirmar que el proxy la sobrescribe y no permite que el cliente la controle.
- El código remoto limita el cuerpo a 20.000 bytes, no a los 16 KiB de la rama PR #92.
- La llamada al proveedor usa timeout de 20 segundos, pero el código recuperado no aplica un límite explícito de bytes a la respuesta upstream.
- En la versión recuperada no se observan los buckets globales de 40 solicitudes/minuto y 500/día previstos en PR #92; el limitador invocado es por identificador y ventana, con límite 8/60 segundos por defecto.
- El endpoint conserva `verify_jwt=false`, Origin restringido y comprobación de publishable key; estas dos últimas medidas no equivalen a autenticar a cada persona.
- El código devuelve 503 si faltan variables server-side de Supabase o la clave de OpenAI, pero no se verificó presencia/ausencia de `OPENAI_API_KEY`: no se dispone aquí de una operación segura de metadatos de secretos que devuelva solo un booleano. No se leyó ningún valor secreto.

La RPC `public.consume_site_assistant_rate_limit` existe, es `SECURITY DEFINER`, propiedad de `postgres`, configura `search_path` vacío y comprueba que el rol JWT sea `service_role`. Su ACL permite EXECUTE a `service_role` y lo deniega a `anon` y `authenticated`. Escribe en `engine_control.site_assistant_rate_limits`, tabla con RLS activado y grants observados únicamente para `postgres` y `service_role`.

**Acción tomada:** ninguna modificación al código v4, a su RPC, a la tabla `engine_control`, ni a secretos. No se hicieron llamadas HTTP a este endpoint para evitar posibles consumos de OpenAI bajo una versión remota no conciliada. Se requiere que el responsable de ISD confirme el cambio v2→v4 y que la versión desplegada se concilie con Git antes de nuevas pruebas de proveedor o despliegue.

La prueba concurrente descrita en 11.21/11.22 se realizó sobre la RPC de la rama de endurecimiento `consume_itprf_assistant_quota` antes de detectar esta versión v4. No debe interpretarse como validación del limitador diferente que usa actualmente la Edge Function v4.


### 11.24 Disponibilidad de Storage en STAGING

Se consultó el catálogo `storage.buckets` del proyecto `ITP-ANDALUCIA-STAGING-ISD` mediante una consulta de solo lectura. El resultado fue **cero buckets**.

Por tanto, no es posible ejecutar todavía en este proyecto STAGING pruebas dinámicas de subida, descarga, políticas por propietario ni aislamiento cruzado de documentos. Esto no demuestra que Storage de producción esté vacío ni cambia los hallazgos previos sobre sus dos buckets privados. Tampoco se crearon buckets de prueba, porque ello supondría modificar la configuración de Storage y no es necesario para esta comprobación inicial.

**Pendiente:** disponer de un entorno de pruebas de Storage autorizado y de dos identidades sintéticas independientes antes de probar aislamiento entre usuarios. No se consultaron ni mostraron documentos, nombres de usuario, tokens ni datos personales.


### 11.25 Reconciliación posterior: el asistente de STAGING vuelve a cambiar a v5

En una nueva consulta de solo lectura al proyecto STAGING `yfshrpzfvmrrpwscjhjz`, la Edge Function `itprf-site-assistant` figura **ACTIVE v5**, con SHA-256 `2b236891a531141dbe071538006f7360d5ea937751fa6f2bf2a94617d4932465`. El contenido recuperado coincide con el hash publicado por el inventario remoto. Esta versión es distinta de v2 y v4 documentadas anteriormente. No se ejecutó ningún despliegue de esta función en esta intervención después de v2; el cambio no se atribuye a esta auditoría.

Se inspeccionó el código v5 y se contrastó con `main`, la rama `security/assistant-hardening-20261210` (PR #92), y las ramas de endurecimiento consultadas `security/assistant-and-activity-request-hardening-current` y `security/assistant-request-hardening`. No se localizó una copia idéntica de v5 en esas referencias examinadas. Esto no demuestra que no exista en otra rama, repositorio o historial; su procedencia sigue pendiente de confirmación.

**Mejoras observadas respecto a v4:**
- La IP se transforma mediante HMAC-SHA256 usando una clave server-side, en lugar de SHA-256 directo.
- Se elimina `x-forwarded-for`; se usa `cf-connecting-ip` y, como alternativa, `x-real-ip`.
- El cuerpo se lee por stream y se rechaza al superar 20.000 bytes; el control no depende exclusivamente de `Content-Length`.
- El limitador es persistente en PostgreSQL y falla cerrado si no puede consultar la RPC.
- La llamada al proveedor tiene timeout de 20 segundos.

**Riesgos y diferencias aún pendientes:**
- El límite es únicamente 8 solicitudes por identificador y ventana de 60 segundos. No se observan cuotas globales de 40/minuto ni 500/día de PR #92.
- La función usa `SERVICE_ROLE_KEY` como secreto HMAC. No se expone el valor, pero se recomienda separar el secreto de seudonimización de la credencial privilegiada y permitir su rotación independiente.
- La alternativa `x-real-ip` requiere verificar que el proxy la sobrescribe y que no puede ser suministrada por el cliente. No se realizó una llamada HTTP a v5 para comprobarlo.
- La respuesta del proveedor se procesa con `upstream.json()` sin límite explícito de bytes. El timeout no sustituye un límite de tamaño de respuesta.
- No se observa límite global de concurrencia ni presupuesto global de consumo.
- `verify_jwt=false`; Origin y publishable key restringen el uso casual desde navegador, pero no identifican ni autentican individualmente a cada persona.
- El código incluye FAQ locales y aviso de revisión humana solo en las ramas Git de endurecimiento examinadas, pero la v5 recuperada no contiene esos bloques de fallback local; la equivalencia funcional con la versión de producción no está demostrada.

**RPC y base de datos de v5:** `public.consume_site_assistant_rate_limit(text,integer,integer)` es `SECURITY DEFINER`, propiedad de `postgres`, con `search_path` vacío. Su implementación hace un `INSERT ... ON CONFLICT DO UPDATE` por hash de IP y ventana; valida formato del hash y rangos de parámetros, y devuelve si el contador está dentro del límite. La tabla `engine_control.site_assistant_rate_limits` tiene RLS activado, sin políticas explícitas, y concede privilegios de tabla observados a `postgres` y `service_role`. Las pruebas de privilegios efectivos devolvieron EXECUTE=false para `anon` y `authenticated`, EXECUTE=true para `service_role`; SELECT de tabla false para `anon` y `authenticated`, true para `service_role`. No se modificaron RPC, tabla, RLS ni ACL.

**Acciones:** no se llamó al endpoint, no se invocó OpenAI, no se leyeron ni modificaron secretos y no se desplegó ninguna función. Se mantiene la v5 intacta mientras se solicita conciliación de procedencia con el responsable de ISD.

### 11.26 Revalidación del inventario de Edge Functions en STAGING

La lista remota más reciente del mismo proyecto STAGING devuelve siete funciones ACTIVE, frente a las tres que figuraban en una inspección anterior. Además de `itprf-site-assistant` v5, aparecen `official-tax-pages-monitor`, `engine-registry` v4, `legal-normative-monitor`, `plan-requests-submit`, `boe-modelo303-monitor` y `premium-isd-calculate` v5. Las versiones y hashes actuales difieren de algunos inventarios previos. No se modificó ninguna de estas funciones ni se intentó reconciliar o desplegar las funciones ISD. Esta variación debe tratarse como cambio remoto no atribuido hasta contrastar con el responsable y el registro de despliegues.


### 11.27 Prueba concurrente del limitador realmente usado por STAGING v5

Se ejecutó una prueba SQL contra la RPC que invoca la Edge Function v5: `public.consume_site_assistant_rate_limit(text,integer,integer)`. Se utilizó un hash hexadecimal sintético, comprobado previamente como inexistente. Se lanzaron diez llamadas concurrentes independientes con límite de ocho por ventana de sesenta segundos.

**Resultado individual capturado:** 8 llamadas devolvieron `true` y 2 devolvieron `false`. La fila sintética reflejó contador 10. Se eliminó después la fila de prueba y una consulta final confirmó cero filas residuales para ese hash.

Esta prueba verifica el comportamiento concurrente del límite por identificador de la RPC actual de STAGING v5, sin invocar la Edge Function ni OpenAI. No prueba la resistencia de la cabecera `x-real-ip`, no valida cuotas globales (que no existen en esta RPC), no mide carga elevada sostenida y no equivale a una prueba HTTP end-to-end. No se modificaron límites, código, tablas, funciones ni secretos.


### 11.28 Incidencia nueva: plan-requests-submit en STAGING devuelve 5xx

El Security Advisor de STAGING detectó la incidencia de salud `log_edge_function_error_rate_high`: `plan-requests-submit` devolvió HTTP 5xx en al menos el 10 % de las solicitudes durante dos ventanas consecutivas de cinco minutos. El detalle del aviso indicaba 50 % de 20 solicitudes fallidas.

La función está ACTIVE v4, `verify_jwt=false`, SHA-256 `8da19cc98a477e90a74939e6dd745d58d5c6201b61faa8a696b477e19669c9e5`. Se recuperó su código sin modificarlo. El endpoint:
- exige un Origin concreto, pero no valida JWT ni comprueba una publishable key en el código;
- usa HMAC para el identificador de IP y una RPC persistente de 5 solicitudes por hora;
- usa service role para consultar e insertar solicitudes de planes;
- depende de variables de entorno de activación, Supabase y correo;
- incluye un honeypot y un límite adicional por correo, pero Origin/CORS no autentican a un cliente fuera del navegador.

**Evidencia de logs (ventana móvil de 24 horas):** se encontraron 40 registros de solicitudes de Edge Function para ese identificador: 20 respuestas 403, 19 respuestas 503 con `EDGE_FUNCTION_ERROR` y una respuesta 404. Los 403 son rechazos por Origin y no deben contarse como fallos internos. Los 503 aparecen como errores de Edge Function; la telemetría runtime consultada solo muestra eventos Boot/Shutdown con razón `EarlyDrop`, sin stack trace ni mensaje causal. No se inspeccionaron cuerpos, correos, teléfonos ni direcciones IP.

**Causa probable detectada:** el código consulta `public.plan_requests` para comprobar solicitudes recientes y después insertar la solicitud. Una consulta de catálogo confirmó que `public.plan_requests`, `public.plan_request` y `private.plan_requests` no existen en el STAGING examinado; tampoco aparecen en la lista de migraciones actual. Si una petición válida supera las primeras guardas, la consulta a esa tabla fallará y el código devuelve HTTP 503. Esto constituye una explicación probable y verificable del fallo, pero no se declara causa única confirmada porque los logs no incluyen el error SQL ni la traza de ejecución.

El limitador de esta función usa `public.consume_plan_request_ip_rate_limit`, SECURITY DEFINER, propiedad de postgres y `search_path` vacío. La tabla `engine_control.plan_request_rate_limits` tiene RLS activo, sin políticas explícitas y grants observados solo a postgres/service_role. Privilegios efectivos: EXECUTE false para anon/authenticated y true para service_role; SELECT de tabla false para anon/authenticated y true para service_role.

**Riesgo adicional:** al ser un endpoint sin JWT ni comprobación de apikey, un cliente no navegador puede falsificar el encabezado Origin. El rate limit y las validaciones reducen abuso, pero no convierten Origin en autenticación. Debe revisarse con el responsable del flujo de solicitudes antes de habilitarlo en producción; añadir una prueba antiabuso/CAPTCHA o un mecanismo de sesión efímera si el formulario debe seguir siendo público.

**Acciones:** no se creó la tabla ausente, no se cambió la función, no se modificaron secretos ni se ejecutaron peticiones HTTP. Queda bloqueada la corrección hasta confirmar el esquema previsto para el formulario, el destino de los datos y la configuración de correo con el responsable. Producción no fue consultada ni modificada en esta comprobación.


### 11.29 Movimiento concurrente de PR #92 y estado de validaciones

Durante esta auditoría, la rama `security/assistant-hardening-20261210` avanzó desde el HEAD previamente revisado `299ee3694de0367cfe72de84d90cbea788e1126a` hasta `c99c3a68de962537812fb71761897b7e164b7586`, incorporando ocho commits adicionales no realizados por esta intervención. No se modificó ni se rebasó esa rama.

Los cambios adicionales observados incluyen:
- Ajuste del nombre/versión de la migración para coincidir con el historial de STAGING.
- Cambios en el smoke test para usar la clave pública heredada del proyecto.
- Ajustes de validación de claves públicas en la función y en la auditoría estática.
- La última modificación de código examinada en esta secuencia actualiza la comprobación estática para reconocer `VALID_API_KEYS`.

El commit `6500fe23759cd6e834cafdad7d67c9b5cd0b915a` introdujo una clave JWT pública de rol anon en el workflow de pruebas. Es una clave pública de cliente, no una service-role ni una clave privada, pero para rotación y claridad operativa se recomienda usar una variable de repositorio/entorno en vez de dejarla literal en el YAML.

**CI observado:**
- En el commit `6500fe23759cd6e834cafdad7d67c9b5cd0b915a`, el job Deno pasó, pero el smoke HTTP de STAGING falló y la auditoría estática falló.
- El commit posterior `c99c3a68de962537812fb71761897b7e164b7586` corrige la aserción estática que no reconocía `VALID_API_KEYS`.
- En la consulta más reciente, para `c99c3a68de962537812fb71761897b7e164b7586`, `Security audit` estaba en curso, `CodeQL` pendiente y `Assistant security checks` en cola; aún no se consideran superados.
- El smoke test se ejecuta contra el endpoint STAGING que actualmente sirve v5, cuyo código recuperado compara la cabecera con una publishable key fija. El workflow cambió a una clave heredada anon. Esta diferencia de tipo/valor es una posible explicación del fallo HTTP, pero debe confirmarse con el resultado del job más reciente; no se ha alterado el endpoint para hacer pasar el test.

Estado de PR #92 en la última consulta: abierta, draft, sin fusionar. No se realizó merge, rebase ni despliegue. La rama debe tratarse como trabajo concurrente del propietario y no se sobrescribirá.


### 11.30 Reconciliación confirmada de STAGING v7 con PR #92

Una consulta posterior confirmó que la Edge Function `itprf-site-assistant` de STAGING está ahora ACTIVE v7, SHA-256 `3aead15ba89be512085afcd85152b0c423c594c20b8a08d4f34523ef6e1ef296`. Se recuperó su `index.ts` y se comparó byte a byte con `supabase/functions/itprf-site-assistant/index.ts` en la rama `security/assistant-hardening-20261210`, HEAD `4d8d7e20e7daeffd0666cda4a33e5b096514665b`: **coincidencia exacta** (14.127 caracteres; blob Git `d9ed1ae93fbfca15ba98fbce20b39e7fd34f4760)). La discrepancia v2/v4/v5 queda reconciliada en el estado actual: el despliegue remoto v7 contiene el código actual de PR #92. No se ejecutó el despliegue desde esta intervención.

Se verificó en la base de datos STAGING:
- Migración `20261210090847 / itprf_assistant_shared_quotas` registrada.
- RPC `public.consume_itprf_assistant_quota(text)` presente, `SECURITY DEFINER`, propiedad de `postgres` y `search_path` vacío.
- La RPC mantiene límites de 8 por IP/minuto, 40 global/minuto y 500 global/día UTC.
- Tabla `private.itprf_assistant_rate_limits` con RLS activo.
- Privilegios efectivos: EXECUTE false para anon/authenticated y true para service_role; SELECT false para anon/authenticated y true para service_role.
- La prueba concurrente anterior de esta misma RPC produjo 8 permitidas y 2 bloqueadas de 10; los hashes sintéticos se limpiaron y no quedaron filas residuales.

**Controles que ahora constan en la versión remota:** HMAC, cuota compartida, límite de cuerpo de 16 KiB, límite de respuesta upstream de 64 KiB, timeout de 25 segundos y fallback humano/local. `verify_jwt=false` se mantiene deliberadamente para el widget público; Origin y claves públicas no autentican personas. El HMAC sigue usando `SUPABASE_SERVICE_ROLE_KEY` como secreto de derivación; se recomienda separar el secreto HMAC de la credencial de servicio y permitir rotación independiente. No se observó un límite global explícito de concurrencia del proveedor.

**CI en el HEAD actual `4d8d7e20e7daeffd0666cda4a33e5b096514665b`:**
- `Security audit`: SUCCESS.
- Job Deno (type-check y unit tests): SUCCESS.
- `staging-http-smoke`: seguía en curso en la última consulta.
- CodeQL: pendiente.
- PR #92 sigue abierta y draft, sin merge. No se declara terminada hasta completar smoke HTTP y CodeQL.

No se leyó ni modificó ningún secreto, no se invocó OpenAI y no se tocó producción.



### 11.31 Reconciliación posterior de asistente STAGING v8 y CI de PR #92

Una nueva consulta de solo lectura al proyecto STAGING confirma que `itprf-site-assistant` está ACTIVE **v8**, SHA-256 `71e24b54be5e5c02982621d0d9061c6f5cc5216f8cb12f7a23ee1aa88febfaa5`. Se recuperaron los dos archivos desplegados y se compararon con la rama `security/assistant-hardening-20261210`: tanto `index.ts` (13.723 caracteres) como `security.ts` (1.582 caracteres) coinciden exactamente con Git. Por tanto, la v8 remota está conciliada con el código actual de PR #92; no se ha ejecutado un despliegue en esta intervención.

La inspección de la v8 confirma:
- Origin exacto y CORS restringido; `verify_jwt=false` se mantiene para el widget público.
- HMAC-SHA256 del identificador de IP, usando actualmente `SUPABASE_SERVICE_ROLE_KEY` como secreto de derivación.
- No se confía en `x-forwarded-for`; se usa `cf-connecting-ip`.
- Cuotas compartidas vía `public.consume_itprf_assistant_quota`.
- Cuerpo entrante limitado a 16 KiB, respuesta upstream a 64 KiB y timeout de 25 segundos.
- Si no está disponible la clave del proveedor, se ofrece respuesta local/revisión humana; no se invocó el endpoint ni OpenAI durante esta comprobación.

**CI real observado para el HEAD PR #92 `4d8d7e20e7daeffd0666cda4a33e5b096514665b`:**
- Security audit: SUCCESS.
- CodeQL: SUCCESS.
- Deno type-check y pruebas unitarias: SUCCESS.
- `staging-http-smoke`: FAILURE. El log de GitHub Actions muestra que el caso «reject foreign Origin» esperaba HTTP 403 y recibió HTTP 503 sin cuerpo. El job terminó con código 1. No se ha identificado de forma concluyente si el 503 procede de disponibilidad/plataforma, configuración runtime o despliegue; no se repitió la petición ni se invocó OpenAI.
- La descripción actual de PR #92 afirma que el smoke HTTP final pasó. Esa afirmación no coincide con el resultado del workflow recuperado para el HEAD indicado. Puede referirse a una comprobación manual posterior no adjunta, pero no se dispone de evidencia verificable de ella. Hasta obtener una ejecución verde asociada al HEAD actual, el smoke no se considera superado.

PR #92 continúa abierta y draft; no se ha fusionado ni rebasado. No se modificó el texto de la PR ni su rama.

### 11.32 Reconciliación del flujo de solicitudes de plan entre STAGING y producción

Se comparó el objeto de datos requerido por `plan-requests-submit` en ambos proyectos:
- **STAGING** `yfshrpzfvmrrpwscjhjz`: no existe ninguna relación `plan_requests` en los esquemas inspeccionados; la función ACTIVE v4 consulta e inserta en `public.plan_requests`. La lista de migraciones de STAGING tampoco contiene una migración que cree esa tabla.
- **Producción** `mlfdqdroqtzptfjbgbjt`: sí existe `public.plan_requests`, con columnas para identificador, nombre, usuario, correo, teléfono, plan, periodo, importe, mensaje, estado, aceptación/versión de privacidad, revisión y marcas temporales. La función de producción `plan-requests-submit` está ACTIVE v3 y utiliza esa misma tabla.

En producción, la tabla tiene RLS activado, una política explícita `plan_requests_deny_client_access` que aplica `false` a todas las operaciones para `anon` y `authenticated`, y los privilegios de tabla observados se limitan a `postgres` y `service_role`. Este diseño es coherente con la escritura desde una Edge Function privilegiada, no desde el navegador.

La ausencia de la tabla en STAGING explica por qué una solicitud que llegue a la consulta por correo de la función de STAGING puede fallar; no explica por sí sola el fallo HTTP del smoke del asistente, que es otra Edge Function. La falta de la tabla de pruebas debe tratarse como una diferencia de paridad entre entornos, no como una razón para crear una tabla improvisada. No se aplicó migración ni se modificó la función; queda pendiente definir si se replica en STAGING la migración exacta de producción y probar con datos sintéticos, con autorización específica.

### 11.33 Inventario ampliado de STAGING y controles de roles

La consulta actual de Edge Functions en STAGING devuelve **nueve** funciones ACTIVE, no siete como en la inspección 11.26: además de las funciones ya registradas aparecen `admin-moderation` y `site-activity`. El asistente está en v8; `plan-requests-submit` sigue en v4; `premium-isd-calculate` v5 y `engine-registry` v4 permanecen sin tocar. Las funciones adicionales/versiones y sus hashes se consideran cambios remotos no atribuidos hasta conciliar el historial de despliegues. No se desplegó, editó ni eliminó ninguna función.

La inspección del catálogo de STAGING encontró siete tablas en `engine_control`, una tabla privada `private.itprf_assistant_rate_limits` y `public.perfiles`, además de la tabla interna `supabase_migrations.schema_migrations`. Todas las tablas de aplicación enumeradas en esos esquemas tienen RLS activado; el Advisor devuelve ocho avisos informativos de RLS sin políticas para tablas de control/limitación, no una prueba de exposición. Se mantiene la comprobación de ACL como control complementario.

Los roles PostgreSQL consultados muestran:
- `anon` y `authenticated`: no superusuario, sin BYPASSRLS y sin LOGIN.
- `service_role`: BYPASSRLS, sin LOGIN, según el diseño habitual de rol de servicio.
- `postgres`: BYPASSRLS y LOGIN.
- `supabase_admin`: superusuario y BYPASSRLS.

No se leyeron secretos ni datos personales, no se realizaron escrituras de esquema, no se ejecutaron peticiones HTTP ni se tocó producción.



### 11.34 Revisión ampliada del inventario de Edge Functions de producción

La consulta actual de producción devuelve **27 Edge Functions ACTIVE**: 20 con `verify_jwt=true` y 7 con `verify_jwt=false`. La cifra difiere del inventario de 23 funciones de apartados anteriores; se actualiza el recuento sin asumir que las cuatro incorporaciones o cambios de versión sean obra de esta intervención.

Las siete excepciones a la verificación JWT de plataforma son:
- `boe-modelo303-monitor` v5: exige el token privado `x-boe-monitor-token`, validado mediante RPC server-side; CORS `*` no sustituye esa autenticación.
- `official-tax-pages-monitor` v2: mismo mecanismo de token privado.
- `legal-normative-monitor` v12: mismo mecanismo de token privado; el código recuperado verifica el token antes de procesar la operación.
- `itprf-site-assistant` v10: widget público, Origin exacto y publishable key; no autentica individualmente a la persona.
- `plan-requests-submit` v3: formulario público; Origin no autentica al cliente, pero aplica limitación persistente por IP y límite adicional por correo.
- `owner-dashboard` v2: aunque `verify_jwt=false`, valida el JWT con `auth.getUser`, exige AAL2, verifica titularidad en `owner_registry` y comprueba suspensión activa. No se detectó una ruta que conceda acceso solo por Origin.
- `site-visitor` v2: endpoint de analítica pública; exige Origin, presencia de apikey, POST y UUID de visitante válido, limita a 120 solicitudes/minuto por IP en memoria y cuerpo a 2.000 caracteres. La apikey solo se comprueba por presencia, no se usa como autenticación; el Origin puede falsificarse fuera del navegador y el rate limit en memoria no es distribuido. El efecto observado es registrar un hash de visitante para estadísticas, no conceder acceso a expedientes. Se recomienda trasladar el límite a una cuota persistente y proteger la integridad de las métricas frente a múltiples IP/instancias.

La función `owner-dashboard` comprueba además el rol propietario en `owner_registry` y suspensión, antes de devolver estadísticas o datos de usuarios. La consulta de usuarios está protegida por sesión validada, MFA AAL2 y titularidad. No se realizaron peticiones ni se consultaron registros de usuarios.

### 11.35 Hallazgos actualizados sobre asistente y controles SQL de producción

La Edge Function de producción `itprf-site-assistant` está ACTIVE v10, SHA-256 `4433dea8cf7f81f0fe64ab61b2538f2a6c0a50c0bae3120f77609731442f8919`, y no debe confundirse con la v8 conciliada en STAGING. La versión de producción:
- aplica Origin exacto y compara la publishable key; no es autenticación personal;
- combina un rate limit en memoria con una RPC persistente de 8 solicitudes por hash y ventana de 60 segundos;
- calcula el hash de IP mediante SHA-256 directo, no HMAC;
- elige `x-forwarded-for` antes de las cabeceras de proxy para el primer limitador en memoria; el limitador persistente prefiere `cf-connecting-ip`, luego `x-real-ip` y después `x-forwarded-for`;
- solo limita el tamaño mediante `Content-Length` y después llama a `req.json()`; un cuerpo sin longitud declarada no queda acotado por un lector de streaming;
- no establece timeout explícito al proveedor ni límite de bytes para la respuesta upstream, y registra parte del JSON de error del proveedor.

Estos puntos son riesgos de robustez, control de coste y resistencia a abuso que requieren una corrección separada y pruebas antes de desplegar. La función usa `OPENAI_API_KEY` exclusivamente server-side. No se leyó ningún secreto ni se invocó el endpoint o el proveedor.

La RPC `public.consume_site_assistant_rate_limit` es `SECURITY DEFINER`, propiedad de `postgres`, con `search_path = pg_catalog, public, private`; valida hash hexadecimal y rangos de parámetros y escribe de forma atómica en `private.site_assistant_rate_limits`. La tabla tiene RLS activo; `anon` y `authenticated` no tienen SELECT y solo `service_role` tiene el acceso observado. Aunque el `search_path` no es vacío, la comprobación de privilegios confirma que `anon`, `authenticated`, `service_role` y PUBLIC no tienen CREATE en `public` ni `private`, reduciendo el riesgo de inyección de objetos por usuarios de la API. Se recomienda, aun así, fijar `search_path` solo a `pg_catalog` y calificar todos los objetos para reducir dependencias implícitas.

Las RPC `record_site_visitor` y `get_site_visitor_counts` también son `SECURITY DEFINER`, pero el EXECUTE efectivo se limita a `service_role`; sus tablas no se exponen mediante privilegios directos a clientes. No se modificó ninguna función ni ACL.

### 11.36 Revisión actual de avisos de seguridad y privilegios por defecto

El Security Advisor de producción, en la consulta más reciente, no devuelve hallazgos de severidad crítica. Sí mantiene:
- Advertencia de Auth: protección frente a contraseñas filtradas desactivada. No se activó porque modificar Auth requiere una decisión operativa explícita y revisar el impacto en altas/cambios de contraseña.
- Tres avisos de funciones `SECURITY DEFINER` ejecutables por `authenticated`: `public.priority_assign_professional`, `public.priority_set_status` y `public.restaurar_expediente`. Los guards revisados en apartados anteriores requieren rol/relación autorizada y AAL2; no se ha demostrado bypass. Se mantiene la recomendación de pruebas negativas con dos identidades sintéticas.
- Ocho claves foráneas sin índice de cobertura y 33 índices marcados como no utilizados. Son avisos de rendimiento, no evidencia de exposición; no se alteraron índices sin plan de medición.

La tabla `public.plan_requests` en producción tiene RLS y una política de denegación explícita para `anon` y `authenticated`; los privilegios efectivos de SELECT/INSERT para esos roles son false, y `service_role` sí puede insertar. La RPC de cuotas del asistente también está restringida a `service_role`.

Se revalidaron los privilegios de esquema: `anon`, `authenticated`, `service_role` y PUBLIC no tienen CREATE en `public` ni `private`. Sin embargo, permanecen ACL por defecto de `supabase_admin` en `public` que conceden privilegios amplios a `anon` y `authenticated` para objetos futuros (tablas, funciones y secuencias); las ACL por defecto del rol `postgres` son más restrictivas. Esto no demuestra una exposición de los objetos actuales, pero implica que la seguridad de nuevos objetos depende del rol que los cree. Se recomienda consolidar los default privileges para todos los roles de migración/creación y validar cada nuevo objeto tras su despliegue.

La configuración consultada mediante `current_setting('pgrst.db_schemas', true)` y `current_setting('pgrst.db_extra_search_path', true)` devolvió NULL; por ello sigue sin poder confirmarse desde esta consulta qué esquemas están expuestos por PostgREST. No se afirma que `private` esté o no esté expuesto.

No se cambió Auth, RLS, ACL, índices, funciones, secretos, Storage ni despliegues.



### 11.37 Revisión de guardas MFA en calculadoras Premium y PR correctiva concurrente

Se revisaron las guardas de autenticación/entitlement de las Edge Functions Premium recuperadas de producción. En la mayoría de las calculadoras examinadas, el endpoint valida sesión con `auth.getUser`, carga el perfil y exige Premium/Profesional a usuarios ordinarios; cuando el perfil es administrador, exige MFA AAL2.

Se confirma una excepción importante en dos funciones actualmente desplegadas:
- `premium-itp-housing-calculate` v206: la condición de acceso permite que un administrador con perfil Premium satisfaga la rama Premium sin demostrar AAL2.
- `map-premium-document-fields` v8: se observa el mismo patrón lógico; la condición admite Premium por nivel/rango antes de aplicar la exigencia AAL2 específica del administrador.

La revisión de `map-premium-document-fields` detecta además que la versión desplegada no implementa un límite de tamaño de cuerpo por streaming antes de parsear JSON. La función procesa datos extraídos de documentos y el cuerpo debe tener un límite explícito para evitar consumo de memoria desproporcionado.

**Corrección concurrente existente:** la PR #115 abierta y en borrador, titulada «Enforce admin MFA and bounded Premium document requests», declara corregir ambos bypass de AAL2 mediante un helper común y añadir límite de cuerpo streaming de 128 KiB para `map-premium-document-fields`, con pruebas de regresión. La existencia de esa PR no significa que la corrección esté desplegada: la producción inspeccionada continúa en v206/v8 y no se modificó ni se desplegó ninguna función desde esta intervención. No se debe cerrar el hallazgo hasta que la PR se valide, integre con autorización y se despliegue en un cambio separado autorizado.

Las funciones `premium-modelo303-calculate`, `premium-sociedades-calculate`, `premium-irpf-calculate`, `premium-modelo130-calculate`, `premium-modelo202-calculate`, `premium-modulos-calculate` y `premium-itp-calculate` muestran validación de sesión y control de entitlement; los bloques de administrador consultados requieren AAL2. `premium-itp-vehicle-lookup` y `premium-itp-housing-calculate` también verifican perfil y MFA, con la excepción de la lógica indicada para administradores con Premium.

La recuperación del bundle de producción `extract-premium-document` falló con un error interno del proveedor de gestión de funciones. No se declara auditada esa función ni se infiere su comportamiento a partir de otras; queda pendiente recuperar la fuente mediante una ruta alternativa de solo lectura y compararla con Git.

No se alteraron los endpoints, los roles, las políticas, las pruebas ni la PR #115.



### 11.38 Conciliación de PR correctivas activas con el código desplegado

Se revisaron las fuentes de las ramas de corrección existentes, sin fusionarlas ni desplegarlas:

**PR #115 — MFA de administradores y límite de documentos**
- La rama incorpora `hasPremiumFunctionAccess`: si `es_admin=true`, exige AAL2 aunque el perfil también tenga Premium; para el resto exige nivel Premium.
- `premium-itp-housing-calculate` usa el helper y conserva el límite de cuerpo streaming de 8 KiB.
- `map-premium-document-fields` usa el helper y `readLimitedJsonObject` con límite streaming de 128 KiB; traduce cuerpo excesivo a HTTP 413.
- La rama separa los helpers y contiene una implementación razonable del límite antes de decodificar/parsear. Es una corrección pertinente, pero no se considera desplegada hasta integrar y desplegar expresamente.

**PR #108 — actividad del sitio**
- La producción sigue en `site-activity` v2: autentica sesión, pero el cuerpo se lee con `req.text()` y el límite de 12.000 caracteres se comprueba después de cargarlo; además usa patrón count-then-insert para el límite de 120 eventos por usuario/minuto, susceptible a carrera concurrente.
- La rama de PR #108 usa lectura streaming limitada a 16 KiB y una RPC transaccional con advisory lock por usuario, cuota comprobada e inserción atómica; la prueba descrita en la PR se ejecutó en transacción aislada y fue revertida.
- La rama no se ha fusionado ni desplegado. No se modificó la función ni la base de datos de producción.

**PR #106 — monitores normativos**
- La rama incorpora un helper de fetch oficial que exige HTTPS, host explícitamente permitido, sin credenciales ni puerto explícito, rechaza redirecciones, aplica timeout y límite de bytes por streaming, y trata respuestas 404 vacías solo cuando están expresamente permitidas.
- El código desplegado de `legal-normative-monitor` v12 consulta `source_url` y realiza fetch con timeout y redirecciones rechazadas, pero no se ha demostrado una allowlist de host ni un límite de bytes en streaming en esa versión.
- La descripción de PR #106 informa de ocho alertas CodeQL nuevas de severidad alta. La PR sigue en borrador y no debe integrarse hasta revisar individualmente esas alertas y obtener una validación limpia. No se desplegó ninguna modificación en los monitores.

### 11.39 Revisión de extracción temporal de documentos y correo de contacto

La recuperación del bundle de `extract-premium-document` desde el panel de Supabase falló, pero el archivo homónimo de `main` se pudo leer para una inspección preliminar; **no se declara equivalencia entre ese archivo y la versión remota**.

La fuente Git revisada incluye:
- sesión verificada con `auth.getUser`;
- acceso Premium o administrador y AAL2 para administrador;
- cuerpo JSON de control limitado a 2 KiB por streaming;
- ruta limitada al prefijo del UID del usuario, con rechazo de `..` y barras invertidas;
- extensiones PDF/TXT/CSV/DOCX/XLSX permitidas, tamaño de archivo máximo 10 MiB, texto extraído máximo 50.000 caracteres, PDF máximo 40 páginas y límites de entradas/tamaño expandido en archivos ZIP Office;
- no envía escaneos a OCR externo; devuelve aviso para revisar el texto;
- intenta eliminar el archivo temporal en `finally`, pero no comprueba el objeto `error` que devuelve Storage. Por tanto, el código puede responder `deleted:true` aunque la eliminación haya fallado. Debe comprobarse el resultado de `remove` y no afirmar borrado hasta verificarlo.

La función `notify-owner` v11 valida sesión y correo confirmado, comprueba el rango mediante RPC, limita el cuerpo a 8 KiB por streaming y registra un evento de rate limit en base de datos antes de enviar correo. El fetch a Resend no muestra timeout explícito. No se hicieron envíos de correo ni se leyeron valores de secretos.

No se desplegaron funciones, no se modificaron buckets ni se leyeron documentos de usuarios.



### 11.40 Revisión ampliada de RLS, permisos de tabla y Storage

La reconsulta del catálogo de producción confirma **49 tablas de aplicación** en los esquemas inspeccionados: 43 en `public` y 6 en `private`; las 49 tienen RLS activado. En privilegios SQL efectivos:
- `anon`: cero tablas con SELECT/INSERT/UPDATE/DELETE directos.
- `authenticated`: privilegios directos sobre 20 tablas para SELECT, 13 para INSERT, 9 para UPDATE y 9 para DELETE. Son privilegios de tabla sujetos a RLS; no equivalen a acceso global a las filas.
- `private`: ninguna de las seis tablas tiene privilegios directos para `anon` o `authenticated`.

Se revisaron las políticas de las tablas de expedientes, mensajes, movimientos, notificaciones, canal prioritario, extranjería Premium, solicitudes de plan, perfiles y administración:
- Las políticas de expedientes limitan la lectura a cliente, profesional asignado/creador o administrador; el cliente no puede modificar expedientes directamente. El personal puede crear/gestionar solo según las condiciones de titularidad/asignación y el administrador puede gestionar.
- `private.es_administrador()` exige expresamente AAL2 en el JWT además de propietario o perfil administrador. Por ello, las políticas RLS que llaman a esta función heredan la exigencia MFA para las acciones administrativas sobre expedientes, mensajes, notificaciones, movimientos y canal prioritario.
- `private.ext_is_admin_aal2()` también exige AAL2 para las políticas de administración del área de extranjería.
- Las políticas de mensajes limitan lectura a emisor/destinatario/administrador; las de notificaciones a usuario destinatario o administrador, y la creación se condiciona a staff autorizado y expediente relacionado.
- Las políticas de sesiones/documentos de extranjería exigen Premium/Profesional para los datos propios y AAL2 para administración; los estados de documentos se vinculan a una sesión del mismo usuario.
- `legal_advice_*`, `admin_moderation_audit` y `admin_user_suspensions` tienen RLS y no se observan políticas permisivas de acceso directo a usuarios autenticados; sus operaciones se realizan mediante funciones privilegiadas controladas.
- `plan_requests` deniega expresamente todas las operaciones de `anon` y `authenticated`.

No se encontraron políticas permisivas generales para PUBLIC ni condiciones `true` que concedan acceso de cliente sin límite. La única política con `qual=true` observada es SELECT para `service_role` en `owner_registry`, no para usuarios del navegador.

**Storage de producción:**
- Los dos buckets (`immigration-case-documents` y `premium-calculator-documents`) siguen siendo privados, con límite de 10 MiB y MIME restringidos a PDF, texto/CSV y formatos Office Open XML Word/Excel.
- Las políticas de objetos requieren prefijo de carpeta igual al UID para lectura/escritura/borrado del propietario.
- Una política RESTRICTIVE `account_suspension_gate` se aplica a todas las operaciones de `authenticated` en Storage y bloquea cuentas suspendidas.
- La subida y lectura del bucket Premium requiere `private.tiene_acceso_documentos_premium()`; la función exige cuenta no suspendida y Premium/Profesional o administrador con AAL2.
- Los documentos de expedientes migratorios se leen/borran solo por propietario; la subida requiere además entitlement documental.
- No hay bucket público en el inventario actual. No se hicieron cargas, descargas ni pruebas cruzadas con archivos reales.

Funciones públicas de estado normativo:
- `public.modelo303_normative_status()` es una función SQL invocable por anon/authenticated que devuelve datos agregados del último escaneo, número de documentos y eventos pendientes.
- La función interna `private.modelo303_normative_status_data()` usa `SECURITY DEFINER` y `search_path` vacío; no devuelve expedientes, usuarios ni contenido privado.
- `private.marcar_expediente_eliminado()` aparece con EXECUTE efectivo para anon/authenticated, pero se confirmó que es una función de trigger asociada a `expedientes_soft_delete`; no es una RPC normal invocable directamente por PostgREST.

Se mantienen como límites pendientes la comprobación dinámica de aislamiento con dos identidades sintéticas y la configuración exacta de schemas expuestos por PostgREST, que no pudo recuperarse mediante los parámetros de sesión consultados. No se usaron identidades reales ni se hicieron cambios de RLS/Storage.



### 11.41 Conciliación de fuentes desplegadas y configuración de funciones

Se compararon fuentes remotas de producción con los archivos de `main` y se volvió a consultar el inventario completo. La situación actual es:
- `admin-moderation`, `owner-dashboard`, `site-visitor`, `notify-owner`, `site-activity`, `plan-requests-submit` y `premium-itp-housing-calculate` coinciden byte a byte con sus archivos `index.ts` de `main` en la comparación realizada.
- Varias calculadoras/funciones Premium desplegadas difieren de `main` principalmente en la inclusión de `rango='profesional'` como entitlement: `owner-manage-member`, `premium-access`, `premium-modelo303-calculate`, `premium-sociedades-calculate`, `premium-irpf-calculate`, `premium-modelo130-calculate`, `premium-modelo202-calculate`, `premium-modulos-calculate`, `premium-itp-calculate`, `premium-itp-vehicle-lookup`, `map-premium-document-fields` y `extract-premium-document`. Esa diferencia es coherente con el rango Profesional como nivel Premium; no se ha copiado código remoto sobre Git ni al revés.
- `legal-review-admin` v12 difiere de `main` en el flujo de revisión: el despliegue conserva una operación de aprobación manual explícita de citas y documentos con AAL2 y una nota que indica que se omitió el cotejo automático. La rama principal contiene validaciones adicionales para aprobar citas. No se ha decidido si la diferencia representa una excepción operativa deliberada o una versión pendiente de reconciliación; requiere revisión del propietario jurídico.
- `itprf-site-assistant` v10 de producción difiere ampliamente de `main`; no se debe reemplazar por la versión de la rama de staging. La v8 de STAGING sí coincide con la rama específica PR #92.
- Las tres fuentes de monitores `boe-modelo303-monitor`, `official-tax-pages-monitor` y `legal-normative-monitor` no están en `main`; sí se localizaron fuentes de trabajo en la rama de PR #106, que continúa bloqueada por alertas CodeQL según su descripción.
- `plan-requests-admin` está desplegada v1 y tiene `verify_jwt=true`, pero no se localizó su fuente en `main` ni en las ramas consultadas. Requiere recuperación/versionado antes de cualquier cambio futuro.
- `extract-premium-document` v8 sí se recuperó del entorno remoto tras un fallo inicial de lectura; coincide en su diseño general con la fuente de `main`, con una diferencia observada de entitlement para `rango='profesional'`. Su `finally` llama a Storage `remove` sin comprobar el error devuelto y después responde `deleted:true`; el borrado no queda verificado.

**Descuadre entre inventario remoto y `supabase/config.toml`:**
- El archivo de configuración de `main` contiene 23 secciones de funciones; el proyecto de producción tiene 27 funciones ACTIVE.
- Faltan cuatro secciones de configuración: `owner-dashboard`, `site-visitor`, `plan-requests-submit` y `plan-requests-admin`.
- Las tres primeras están desplegadas con `verify_jwt=false`; `plan-requests-admin` con `verify_jwt=true`.
- El archivo actual sí declara las cuatro excepciones históricas `boe-modelo303-monitor`, `official-tax-pages-monitor`, `legal-normative-monitor` e `itprf-site-assistant`, pero no refleja las otras tres excepciones públicas actuales.

El descuadre no demuestra que las funciones remotas estén mal configuradas hoy; sí supone riesgo de reproducibilidad: un despliegue futuro ejecutado desde la configuración versionada puede aplicar el valor predeterminado de JWT y alterar el comportamiento esperado de `site-visitor` y `plan-requests-submit`. Debe añadirse configuración explícita y fuente versionada para los endpoints correspondientes en una PR revisada, sin desplegar hasta validación. No se modificó `config.toml`, no se desplegó ninguna función y no se cambió `verify_jwt` en producción.



### 11.42 Auditoría del frontend público, CSP y superficies DOM

Se revisaron `index.html`, `app.js`, `asistente-ia.js`, `extranjeria-premium.js`, `legal-review.js` y los clientes de calculadoras relevantes:
- Las páginas HTML incluyen CSP por meta etiqueta: `default-src 'self'`, `base-uri 'self'`, `object-src 'none'`, `form-action 'self'`, conexión restringida al proyecto Supabase, y scripts propios/CDN más hashes SHA-256 de los dos scripts inline de la portada.
- No se detectaron `eval`, `new Function`, `document.write`, atributos HTML inline `on...` ni uso de `outerHTML` en los archivos revisados.
- El asistente construye mensajes con nodos de texto; los enlaces detectados se validan como HTTPS y se abren con `noopener noreferrer`. No se interpreta la respuesta del modelo como HTML.
- Los lugares donde se usa `innerHTML` en `app.js` son plantillas estáticas o valores dinámicos acotados por una lista permitida de rangos; el resto de datos de expedientes/notificaciones se inserta mediante `textContent`/nodos.
- `extranjeria-premium.js` usa HTML estático para estados de acceso y nodos de texto para datos de procedimientos, documentos y citas.
- La calculadora de vehículos construye el resultado HTML con valores de enums, tasas numéricas y URL/razones emitidas por la Edge Function; no se ha identificado una cadena libre del usuario que se inserte directamente. Conviene conservar esta separación y no aceptar nunca HTML en los mensajes del asistente ni en campos jurídicos.

Mejoras del frontend pendientes:
- `app.js` carga `@supabase/supabase-js@2.120.0` desde jsDelivr, versión fijada, pero sin atributo SRI `integrity`. La CSP permite el origen completo de jsDelivr. Recomendada la inclusión de hash SRI verificado o alojar el SDK localmente y reducir la confianza en el CDN.
- La CSP está en una meta etiqueta y no incluye `frame-ancestors`; esa directiva no es efectiva desde una meta CSP. No se encontró archivo `_headers` en el repositorio y no se pudieron confirmar cabeceras HTTP del hosting. Queda pendiente comprobar `X-Frame-Options`/CSP de respuesta y protección anti-clickjacking en el origen publicado.
- `style-src 'unsafe-inline'` sigue permitido por estilos inline; no permite por sí solo ejecutar JavaScript, pero puede endurecerse usando hashes/nonces o moviendo estilos a ficheros.

### 11.43 Riesgo de abuso en el formulario público de solicitudes de plan

La función de producción `plan-requests-submit` v3 se recuperó y comparó con `main`; el código desplegado coincide con el archivo versionado. Su flujo:
- acepta solicitudes públicas sin JWT y sin exigir la publishable key;
- solo rechaza Origin si está presente y no coincide; una llamada directa sin Origin pasa esa comprobación;
- valida campos, usa honeypot, limita el cuerpo a 10.000 bytes mediante lector streaming y escapa los valores que inserta en el correo HTML;
- cuenta solicitudes previas por correo durante 24 horas y rechaza cuando ya hay tres; el patrón es SELECT count seguido de INSERT, no atómico;
- no aplica límite persistente por IP, límite global por hora/día ni CAPTCHA; no existe trigger de rate limit en `public.plan_requests`;
- la tabla no tiene índices observados para `email` o `created_at`, aunque la consulta de rate limit filtra por ambos campos;
- si Resend está configurado, envía un correo por cada solicitud aceptada; el fetch no tiene timeout explícito. El destinatario del correo está escrito en el código de la función en vez de estar separado como configuración.

**Evaluación:** riesgo de abuso/spam y consumo de cuota de correo, además de crecimiento de tabla y coste de consultas. La limitación por correo es fácilmente eludible con direcciones distintas y puede superar tres solicitudes mediante concurrencia por la carrera SELECT/INSERT. El control Origin no autentica al remitente. El límite de cuerpo y la validación reducen payloads malformados, pero no resuelven el abuso distribuido.

Se recomienda añadir una cuota atómica compartida (IP HMAC + correo HMAC + límites globales), índice apropiado y timeout del proveedor; considerar CAPTCHA/Turnstile como defensa adicional, no como sustituto del rate limit. El destinatario debe pasar a un secreto/configuración de entorno. La migración y el código deben revisarse primero en STAGING y no aplicarse a producción sin autorización expresa. No se ejecutó el formulario, no se enviaron correos y no se leyó ningún secreto.



### 11.44 Revisión de mitigación del formulario de plan en STAGING y diferencia con producción

La fuente remota STAGING `plan-requests-submit` v4 coincide byte a byte con la rama `feature/engine-registry-security-20261210` de la PR #100. Frente a la versión de producción v3, incorpora:
- variable de entorno `PLAN_REQUESTS_ENABLED` como interruptor de cierre; si no vale exactamente `true`, responde 404;
- destinatario de correo mediante `OWNER_NOTIFICATION_EMAIL`, no codificado en el archivo;
- Origin exacto obligatorio, rechazo de método, cuerpo limitado a 10.000 bytes por streaming;
- identidad de IP obtenida de `cf-connecting-ip` o `x-real-ip`, HMAC-SHA256 usando clave server-side y RPC persistente de 5 intentos por IP/hora;
- timeout explícito para la RPC y para el envío de Resend (10 s);
- honeypot y validación de campos, con correo escapado.

La variable `PLAN_REQUESTS_ENABLED` se lee en runtime, pero no se ha consultado ni revelado su valor; por tanto, no se afirma que el endpoint esté actualmente desactivado. La PR #100 declara que el endpoint debe permanecer deshabilitado en STAGING hasta configurar los secretos. No se envió ninguna petición.

Persisten límites en el diseño de esa rama: el límite de tres solicitudes por correo continúa siendo SELECT count + INSERT y no es atómico; no hay cuota global por minuto/día, y la cuota por IP puede distribuirse entre IP distintas. El límite de 5/hora reduce abuso simple, pero no sustituye un límite global ni un control de concurrencia por correo. La migración/RPC de IP está en la rama, no se ha aplicado a producción. La PR #100 sigue sin ser mergeable por conflictos con main y no se debe integrar hasta reconciliar el diff completo.

Producción permanece en v3, sin `PLAN_REQUESTS_ENABLED`, sin cuota IP HMAC y con destinatario codificado en la función. La mitigación de STAGING no protege al endpoint de producción.

### 11.45 Estado actualizado de las PR de seguridad concurrentes

Se reconsultaron las PR y los workflows para evitar duplicar o sobrescribir trabajo concurrente:
- **PR #120** reemplaza a la antigua PR #92 para el asistente. Está abierta como draft; Assistant security checks, Security audit y CodeQL terminaron SUCCESS. La v8 de STAGING coincide con los archivos de asistente de su rama; producción continúa en v10 y no se ha actualizado.
- **PR #117** reemplaza a las PR #108 y #115. Está abierta como draft; CodeQL, Security audit, validaciones de vivienda autonómica y Site activity request security tests terminaron SUCCESS. Contiene el helper que obliga a AAL2 a administradores incluso con perfil Premium, el lector JSON streaming y el RPC atómico de actividad. Las funciones de producción siguen pendientes de promoción; no se desplegaron.
- **PR #106** continúa abierta como draft. Sus workflows de Deno, Security audit y CodeQL figuran SUCCESS, pero la descripción de la PR registra ocho alertas CodeQL nuevas de severidad alta en el código de monitores. Un workflow SUCCESS no equivale a cero alertas; requiere revisión individual de las ocho antes de integrar.
- **PR #100** continúa abierta como draft y no mergeable por conflictos. Contiene el registro de motores y el conjunto de endurecimiento STAGING; no es una autorización para promover cambios a producción.
- **PR #75** sigue abierta como draft y contiene solo este informe. Para el HEAD `968e1c8c99c0a00eef60d62de444bb7a06810a92`, Security audit está SUCCESS y CodeQL sigue IN_PROGRESS en la última consulta.

Las PR antiguas #92, #108 y #115 están cerradas sin merge y declaradas sustituidas por #120 y #117. No se han fusionado, rebasado, cerrado ni modificado esas ramas desde esta intervención.



### 11.46 Revisión de jerarquía de rangos y administración de cuentas

Se revalidaron las funciones desplegadas relacionadas con los rangos:
- `owner-manage-member` v8 verifica el JWT con `auth.getUser`, exige AAL2, consulta `owner_registry` con cliente de servicio y solo permite asignar `registrado`, `cliente`, `premium`, `profesional` o `administrador`. No permite asignar `propietario` desde el formulario de rangos y bloquea modificar una cuenta presente en `owner_registry`.
- Al asignar `profesional`, establece también `nivel='premium'`; el rol profesional queda por encima de Premium en la clasificación y `premium-access` v11 reconoce `rango='profesional'` como entitlement Premium.
- Las ACL por columna de `public.perfiles` confirman que `authenticated` solo tiene UPDATE sobre `nivel`; no tiene UPDATE sobre `es_admin` ni `rango`. Esto impide la escalada de privilegios mediante actualización directa desde el navegador.
- `private.es_administrador()` exige AAL2 y las funciones `admin-moderation`, `owner-dashboard` y `plan-requests-admin` también comprueban AAL2 en sus rutas administrativas.
- `plan-requests-admin` v1 exige pertenencia a `owner_registry`; `owner-manage-member` también es exclusivo del propietario. `admin-moderation` permite al propietario o administrador AAL2 operar sobre usuarios, pero protege la cuenta titular.
- `owner-dashboard` v5 permite al propietario o a un administrador AAL2 consultar el panel y listados de cuentas. La asignación de rangos sigue siendo exclusiva del propietario. Debe confirmarse con el responsable si los administradores deben poder consultar el listado completo de correos y rangos o si esa vista debe ser solo del propietario.

**Trazabilidad pendiente:** `owner-manage-member` actualiza `perfiles` con service_role, pero no inserta un evento de auditoría de cambio de rango en la función recuperada. La tabla `admin_moderation_audit` registra acciones de moderación, no se ha demostrado que registre cambios de rango. Se recomienda registrar cada cambio con actor, objetivo, rango anterior/nuevo, fecha y motivo, en tabla append-only protegida y accesible solo a propietario/servicio. No se modificaron rangos ni cuentas.



### 11.47 Auditoría de seguridad del registro de motores ERSC en STAGING

La Edge Function STAGING `engine-registry` v4 tiene `verify_jwt=false`, pero el código realiza controles propios antes de usar el service role:
- exige Origin exacto de la web;
- valida Bearer JWT contra el proyecto de Auth de producción con `auth.getUser`;
- exige AAL2;
- comprueba UUID del usuario;
- aplica límite persistente de 30 operaciones por actor cada cinco minutos mediante RPC;
- limita JSON de entrada a 8 KiB por streaming;
- usa cliente service_role solo después de validar la identidad; las RPC vuelven a comprobar la lista de propietarios.

Las cuatro RPC `engine_registry_list`, `engine_registry_history`, `engine_registry_mutate` y `engine_registry_rate_limit` son `SECURITY DEFINER`, propiedad de postgres, con `search_path` vacío y EXECUTE efectivo solo para `service_role`. Cada RPC verifica que `p_actor` exista en `engine_control.owner_allowlist`. Las siete tablas del esquema `engine_control` tienen RLS; `anon` y `authenticated` no tienen SELECT, mientras que `service_role` sí.

La función SQL `engine_registry_mutate`:
- exige propietario y payload máximo de 8 KiB;
- valida identificadores y tipos de bump SemVer;
- exige commit nuevo y SHA-256 de 64 hexadecimales para cada release;
- bloquea el retroceso de versión y los cambios de artefacto sin incremento SemVer;
- incrementa release_number solo al cambiar versión;
- bloquea borrado de motores, que deben marcarse deprecated/disabled.

Un trigger registra cambios en `engine_control.release_history`, con hash SHA-256 encadenado al evento previo. Otro trigger impide UPDATE/DELETE de historial y otro impide borrar motores. Las RPC y triggers tienen `search_path` vacío. Esto constituye una cadena de auditoría append-only a nivel de aplicación/DB, pero no es almacenamiento WORM externo: un superusuario o administrador de base de datos con privilegios suficientes podría alterar objetos, deshabilitar triggers o reconstruir la cadena. El propio alcance de PR #100 deja el anclaje WORM externo para una fase posterior; no se debe describir como inmutable frente a un administrador de plataforma.

Límite de integridad: la RPC comprueba formato y novedad de `source_commit` y `artifact_sha256`, pero no verifica por sí misma contra GitHub que el commit exista ni que el hash corresponda al artefacto descargado. La verificación de procedencia debe quedar en un workflow de release de confianza y la RPC debe recibir solo resultados firmados/verificados; el propietario puede registrar manualmente metadatos con formato correcto. La trazabilidad no equivale por sí sola a una atestación de build.

El registro y su función están en STAGING. No se encontró `engine-registry` en el inventario de funciones de producción. No se modificó el registro, el allowlist ni el historial, ni se desplegó la función en producción.



### 11.48 Revisión fina del orden de cuota en el asistente STAGING v8 / PR #120

La revisión de la fuente exacta de PR #120 identifica dos consideraciones adicionales que no invalidan la protección principal, pero conviene resolver o aceptar explícitamente antes de promoverla:
- La función consume la cuota compartida antes de leer y validar el JSON. Por tanto, cuerpos malformados, mensajes vacíos y consultas que terminan en respuesta local/human-review consumen también el bucket global de minuto y día. Un actor distribuido podría agotar las 40 solicitudes/minuto o las 500/día sin provocar llamadas OpenAI y bloquear temporalmente a usuarios legítimos.
- Si falta `cf-connecting-ip` o su formato no pasa la validación, la identidad de cuota se convierte en el valor común `unavailable`. Es un comportamiento fail-closed (no permite eludir el límite), pero agrupa a todos los usuarios sin cabecera fiable en un único bucket de 8/minuto, pudiendo provocar throttling general si el proxy no entrega esa cabecera.

La protección no queda anulada: el límite global sigue actuando aunque falte la IP y el HMAC no almacena IP en claro. Para mejorar disponibilidad, se recomienda separar una cuota ligera de intentos por IP antes de parsear, validar el cuerpo antes de consumir el presupuesto global, y reservar la cuota global para solicitudes válidas que puedan generar una respuesta/coste. También debe verificarse en una prueba de staging que Supabase siempre suministra `cf-connecting-ip` al runtime real, o documentar el fallback compartido como decisión intencional.

No se invocó el endpoint ni OpenAI, no se cambió la función y no se alteraron los límites.



### 11.49 Límites de la automatización SemVer del registro ERSC

La función `engine_registry_mutate` incrementa correctamente la versión SemVer y `release_number` cuando el propietario ejecuta explícitamente la acción `bump` (major/minor/patch). La operación exige commit y hash con formato válido, bloquea el valor idéntico al commit/hash actualmente registrado y el trigger impide bajar de versión o cambiar artefacto sin incrementar SemVer.

No se encontró un disparador automático que observe cada commit del repositorio y ejecute por sí mismo el bump. La automatización actual es asistida por el panel/operación del propietario: el número se incrementa automáticamente dentro de la transacción después de solicitar el tipo de bump, pero no se incrementa solo por modificar un archivo o fusionar una PR. Si el requisito es «cada actualización de código cambia automáticamente la versión», falta conectar un workflow de release fiable que detecte cambios por motor y solicite el bump adecuado.

Además, la RPC solo compara el commit/hash propuesto con los valores actuales de la fila. No consulta el historial para impedir reutilizar un commit o artefacto antiguo ya registrado en una release anterior. Los índices de `release_history` observados no imponen unicidad global de `source_commit` ni `artifact_sha256`. Esto permite al propietario registrar un artefacto antiguo bajo una versión nueva si lo introduce manualmente. Se recomienda:
- imponer unicidad de commit/hash por motor o comprobar el historial antes de aceptar una release;
- verificar que el commit existe en el repositorio y que el hash se calcula sobre el artefacto generado por CI, no confiar solo en formato y entrada del panel;
- definir política de bump por tipo de cambio (patch/minor/major) en un workflow, con revisión humana para releases de riesgo.

No se modificaron las RPC, los triggers, el historial ni la numeración.



### 11.50 Punto de control de alcance — fase estática/configuración

Para medir el avance sin confundir auditoría estática con certificación de seguridad, se divide el trabajo en diez líneas:
1. Inventario de Supabase, roles, RLS, ACL, SECURITY DEFINER y privilegios por defecto — **completado en revisión estática**.
2. Storage privado, políticas, MIME y límites — **completado en revisión estática**; faltan pruebas cruzadas.
3. Inventario y revisión estática de Edge Functions, JWT/MFA, cuotas y divergencia Git/deploy — **completado en gran parte**; quedan funciones sin fuente versionada y pruebas dinámicas.
4. Frontend, CSP, scripts y sinks DOM/XSS — **completado en revisión estática**; faltan cabeceras reales del hosting y SRI.
5. CI, workflows y PR correctivas — **revisado**; faltan las alertas CodeQL altas de PR #106 y protección de ramas.
6. Registro ERSC de motores en STAGING — **revisado en DB y Edge Function**; faltan pruebas de flujo de release y atestación externa.
7. Formularios públicos y superficies de abuso — **revisado estáticamente**; faltan aplicar y probar cuotas atómicas en producción.
8. Pruebas dinámicas de aislamiento de roles y expedientes — **pendiente**; no se han creado identidades sintéticas ni usado cuentas reales.
9. Pruebas de aislamiento Storage entre dos identidades — **pendiente**; STAGING no tiene buckets y no se han creado buckets de prueba.
10. Verificación de PostgREST expuesto, Auth settings, cabeceras HTTP, secret scanning e infraestructura GitHub — **parcial/pendiente** por falta de herramientas de lectura específicas.

El checkpoint indica que la **primera fase estática y de configuración ha superado el 50% del alcance de auditoría**. No significa que la web esté certificada, que la auditoría dinámica esté terminada ni que los hallazgos estén corregidos en producción. La fase siguiente debe centrarse en las pruebas dinámicas controladas y en resolver los hallazgos críticos antes de cualquier promoción.



### 11.51 Estado de integración del informe

El HEAD actual de PR #75 es `ffde54ed3d9e4aee48ed5812b513c39f4fe2f53d`. La consulta de workflows para ese commit no devolvió ejecuciones asociadas. En el HEAD anterior `1e5cae72e5880e9436260b74543984cc57486fec`, Security audit terminó SUCCESS y CodeQL figuraba PENDING. No se afirma que CodeQL haya terminado en el HEAD actual.

La PR #75 continúa OPEN y DRAFT, pero GitHub ahora devuelve `mergeable=false`, debido a cambios concurrentes en la base `main`. No se ha intentado rebase, resolución de conflictos ni merge. Antes de integrar el informe habrá que reconciliarlo manualmente con el nuevo main preservando todas las ramas y commits concurrentes.
