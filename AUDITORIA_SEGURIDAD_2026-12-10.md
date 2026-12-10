# Auditoría técnica y cambios de seguridad — 10/12/2026

## Alcance
Revisión sin contratar servicios, ampliar el plan de Supabase ni habilitar pagos. No se modificaron datos de clientes ni se asignaron rangos a cuentas reales.

## Cambios aplicados

### Jerarquía y acceso Profesional
- Se amplió `owner-manage-member` para que el propietario pueda asignar el rango `profesional`.
- La asignación de Profesional mantiene `nivel=premium` para compatibilidad con los permisos heredados y guarda `rango=profesional`. No se permite asignar el rango propietario desde el selector; la titularidad sigue dependiendo de `owner_registry`.
- Se incorporó Profesional en el selector de `cuenta.html`, por encima de Premium.
- Se añadieron etiquetas y colores visuales diferenciados para visitante/no registrado, usuario, cliente, Premium, Profesional, Administrador y Propietario.
- Se amplió el control de acceso de servidor para reconocer el rango Profesional, sin sustituir la comprobación de MFA para administración.

### Edge Functions desplegadas
- `premium-access` v11
- `owner-manage-member` v7
- `premium-irpf-calculate` v8
- `premium-itp-calculate` v53
- `premium-itp-housing-calculate` v202
- `premium-sociedades-calculate` v13
- `premium-modelo130-calculate` v8
- `premium-modelo202-calculate` v9
- `premium-modelo303-calculate` v10
- `premium-modulos-calculate` v8
- `premium-isd-calculate` v13
- `extranjeria-premium` v34
- `premium-itp-vehicle-lookup` v3
- `map-premium-document-fields` v8

Todas conservan la exigencia de JWT que tenían. Las operaciones administrativas siguen exigiendo MFA AAL2.

### Frontend
- Se añadió el rango Profesional al panel de gestión de cuentas.
- Se actualizó la presentación de rangos y distintivos.
- Se renovaron los parámetros de caché de `app.js` y `styles.css` en `cuenta.html`.

## Comprobaciones de seguridad

- El análisis de seguridad de Supabase no muestra hallazgos críticos.
- Las tablas privadas y las tablas públicas señaladas por el linter mantienen RLS activo. Se verificó que `anon` y `authenticated` no tienen privilegios directos de SELECT/INSERT sobre las tablas sin políticas revisadas; permanecen cerradas por defecto.
- Las tres funciones `SECURITY DEFINER` señaladas no son ejecutables por `anon`. Los accesos de usuario autenticado tienen controles internos de autorización y MFA; no se revocaron permisos porque se romperían flujos de asignación, estados y restauración.
- Los registros recientes muestran numerosas peticiones 401 sin cabecera de autenticación a endpoints protegidos. Es compatible con sondeos automatizados; esas peticiones fueron rechazadas. No se ha encontrado evidencia en esa muestra de acceso concedido por esas peticiones.
- El monitor normativo registró seis respuestas 546 por límite de recursos al procesar un documento oficial muy extenso. Hay ejecuciones posteriores correctas; queda pendiente optimizar ese caso y revisar dos fuentes oficiales que devolvieron 404.

## Limitaciones pendientes

1. La protección de contraseñas filtradas de Supabase no está disponible en el plan gratuito actual; no se ha contratado ni actualizado el plan.
2. El bundle de `extract-premium-document` no pudo recuperarse desde la herramienta de gestión durante esta revisión; queda pendiente verificar su autorización de rango Profesional.
3. No se han probado flujos autenticados de extremo a extremo con una cuenta de prueba Profesional; no se han alterado cuentas reales para simularlo.
4. La publicación efectiva de GitHub Pages no se ha podido confirmar desde el entorno de revisión. Los cambios de frontend sí están guardados en la rama `main`.
5. La recepción pública de solicitudes de planes, el envío de correo y la pasarela de pago siguen desactivados. No se han expuesto datos bancarios ni se ha habilitado cobro.

## Resultado
Cambios de backend y frontend guardados; permisos revisados sin abrir tablas ni relajar RLS. No se ha realizado ninguna operación de pago ni se ha modificado la configuración de facturación.


## Ampliación de auditoría — continuidad del 10/12/2026

### Corrección del rango Profesional
- Detectado un trigger `private.sync_member_rank()` que sobrescribía `rango='profesional'` con `premium` cuando `nivel='premium'`.
- Corregido mediante migración `preserve_professional_member_rank`: conserva Profesional si el rango solicitado es Profesional y el nivel sigue siendo Premium; propietario y administrador mantienen prioridad jerárquica.
- Prueba aislada con tabla temporal y transacción revertida: `nivel=premium`, `rango=profesional`, `es_admin=false` se conserva correctamente.
- Verificado que el propietario registrado en `private.propietarios` coincide con `public.owner_registry` (un registro en cada tabla, coincidencia total).

### Endpoints adicionales
- `extract-premium-document` desplegada como v8: ahora lee `rango` y autoriza Profesional además de Premium y administrador. Conserva JWT, control de propiedad de la ruta, límites de tamaño y verificación MFA para administradores.
- `owner-manage-member` desplegada como v8: además de exigir propietario autenticado con MFA AAL2, bloquea expresamente cualquier modificación de una cuenta que figure en `owner_registry`.
- Verificado que `authenticated` no puede actualizar directamente las columnas `rango` ni `es_admin` de `perfiles`; la política de UPDATE exige administrador verificado. La columna `nivel` tiene privilegio SQL, pero la política RLS también exige administrador AAL2, por lo que un usuario ordinario no puede autoasignarse Premium.

### Revisión de RLS y almacenamiento
- Las tablas expuestas revisadas tienen RLS activado. No se encontraron tablas públicas sin RLS con privilegios de lectura/escritura para `anon` o `authenticated`.
- No hay vistas en el esquema `public` que estén eludiendo RLS.
- Los buckets `immigration-case-documents` y `premium-calculator-documents` son privados, con límite de 10 MiB y lista de tipos MIME permitidos.
- Las políticas del módulo de extranjería limitan las sesiones y documentos a su usuario propietario con Premium; las operaciones administrativas requieren MFA AAL2. Los eventos y catálogos de control quedan reservados a administración.

### Monitor normativo
- Las últimas dos ejecuciones registradas (04:56 y 08:00 UTC) finalizaron en estado `ok`, sin errores.
- La fuente de 2.219 páginas que provocaba HTTP 546 está desactivada temporalmente; su seguimiento de novedades se mantiene mediante el sumario diario oficial del BOE. El catálogo de precios medios 2026 permanece importado/versionado.
- No se ha modificado la programación ni se ha aumentado la frecuencia de consultas.

### Avisos que permanecen
- Supabase sigue notificando tres funciones `SECURITY DEFINER` públicas ejecutables por `authenticated`. Se mantienen porque son operaciones deliberadas y sus cuerpos exigen administración MFA o asignación Profesional autenticada; no se han abierto a `anon`.
- La protección de contraseñas filtradas continúa deshabilitada por limitación del plan actual.
- No se han ejecutado pruebas de cambio de rango contra cuentas reales; la prueba del trigger fue aislada y revertida.


### Verificación final de versiones
Comprobación posterior al despliegue: las funciones siguientes aparecen activas y con `verify_jwt=true`:
- `premium-access` v11
- `owner-manage-member` v8
- `extract-premium-document` v8
- `premium-irpf-calculate` v8
- `premium-itp-calculate` v53
- `premium-itp-housing-calculate` v203
- `premium-sociedades-calculate` v13
- `premium-modelo130-calculate` v8
- `premium-modelo202-calculate` v9
- `premium-modelo303-calculate` v10
- `premium-modulos-calculate` v8
- `premium-isd-calculate` v13
- `extranjeria-premium` v34
- `premium-itp-vehicle-lookup` v3
- `map-premium-document-fields` v8

La migración `preserve_professional_member_rank` figura aplicada y el análisis de incidencias críticas continúa devolviendo cero resultados.


Prueba adicional de jerarquía (tabla temporal y transacción revertida): se comprobaron seis escenarios —propietario, administrador, Profesional, Premium, cliente y usuario registrado—. El trigger conserva la jerarquía prevista en los seis casos; los datos de prueba se revirtieron y no se modificaron cuentas reales.


### Protección del asistente público
- Se añadió un limitador persistente para solicitudes de IA: máximo 8 consultas no-FAQ por IP hash en una ventana de 60 segundos, compartido entre instancias de Edge Functions.
- La IP se transforma mediante SHA-256 antes de guardarse; no se almacena la IP en claro. Los registros caducados se purgan tras 24 horas.
- La tabla vive en el esquema privado, con RLS y sin lectura para `anon` ni `authenticated`. La función RPC solo puede ejecutarse con `service_role`.
- La Edge Function `itprf-site-assistant` v10 aplica el límite antes de llamar a la API de IA. Si el limitador no está disponible, bloquea la llamada de IA de pago y ofrece la respuesta alternativa sin coste.
- Prueba del limitador en transacción revertida: las dos primeras peticiones de prueba se admiten y la tercera se rechaza; no quedan filas de prueba persistidas.


## Extranjería — endurecimiento adicional aplicado

### Función desplegada
- `extranjeria-premium` v37, activa y con `verify_jwt=true`.
- La vista previa de borradores se autoriza exclusivamente a administradores con MFA AAL2. El control se ejecuta en servidor antes de consultar los borradores; la protección del cliente no se considera suficiente.
- Se exige `Content-Type: application/json` en operaciones POST. Tipos no admitidos reciben HTTP 415; cuerpos excesivos siguen limitados a 24 KiB.
- Se aplica limitación de frecuencia por usuario y categoría: lectura 30/minuto, escritura de expediente 5/minuto, acciones documentales 12/minuto y vista previa administrativa 10/minuto.
- El limitador utiliza un cliente de servicio únicamente dentro de la Edge Function. La clave de servicio no se envía al navegador.
- La RPC `consume_extranjeria_rate_limit(uuid,text)` solo es ejecutable por `service_role`; ni `anon` ni `authenticated` pueden ejecutarla ni leer su tabla privada.
- Si falta la configuración del limitador o falla la RPC, la función responde de forma cerrada y no continúa la operación.

### Acceso y documentos
- `private.ext_is_premium()` reconoce `nivel=premium` o `rango=profesional`, y rechaza cuentas suspendidas.
- `private.tiene_acceso_documentos_premium()` reconoce Premium, Profesional y administradores con MFA AAL2; también rechaza cuentas suspendidas.
- Las políticas de Storage para leer y eliminar documentos propios impiden el acceso a cuentas suspendidas. Se mantiene la separación por carpeta de usuario.
- La subida privada exige la función de entitlement anterior.
- Se han confirmado las restricciones de la tabla `ext_document_status`: ruta bajo carpeta del usuario, tamaño máximo 10 MiB, MIME permitido, estado enumerado y notas limitadas a 1.000 caracteres.

### Rendimiento de Extranjería
Se han creado índices para las claves foráneas que el asesor de rendimiento señalaba en el módulo:
- `ext_citations(reviewed_by)`
- `ext_citations(source_id)`
- `ext_document_status(document_id)`
- `ext_documents(reviewed_by)`
- `ext_legal_events(source_id)`
- `ext_procedures(legal_reviewed_by)`
- `ext_sessions(procedure_id)`

El asesor posterior ya no señala claves foráneas sin índice en las tablas `ext_*`; los avisos restantes corresponden a otros módulos. Los índices nuevos aparecen aún sin uso en estadísticas porque el módulo tiene poco tráfico, lo cual no es un error.

### Pruebas posteriores
- Prueba del limitador en transacción revertida: 30 solicitudes de lectura admitidas y la número 31 rechazada; no se conservan datos de prueba.
- Verificado que la RPC de limitación no es ejecutable por `anon` ni `authenticated`; solo por `service_role`.
- Función `extranjeria-premium` v37 confirmada activa, con JWT obligatorio, control de vista previa, limitación de frecuencia y validación de Content-Type.
- El análisis de seguridad continúa con cero hallazgos críticos.
- Se mantienen tres avisos previos sobre funciones administrativas `SECURITY DEFINER` públicas para usuarios autenticados; sus controles internos no se han retirado. La protección de contraseñas filtradas sigue limitada por el plan gratuito.
- La página pública de GitHub Pages no pudo verificarse desde el entorno de revisión; el despliegue web no se declara confirmado.


## Cierre y verificación de repositorio — 10/12/2026

- Informe de auditoría incorporado a la rama `main`; no se dejó únicamente en el entorno de trabajo.
- En la revisión del historial, el commit más reciente observado antes de este cierre fue `1efaf37f7bb3462cfed10c74122437d5c17aa9f8` (integración de Castilla-La Mancha). Los cambios de auditoría permanecen en el historial de la rama.
- En ese último commit se completaron correctamente los workflows de GitHub Actions:
  - **Security audit**: resultado `success`; pasaron los chequeos estáticos, la verificación de la política JWT de Edge Functions y la prueba de rechazo de llamadas no autenticadas.
  - **CodeQL security analysis**: resultado `success`; análisis JavaScript/TypeScript completado.
  - También finalizaron correctamente las validaciones de vivienda de Aragón, Baleares y Castilla-La Mancha.
- Supabase se mantiene `ACTIVE_HEALTHY`; `extranjeria-premium` permanece en versión 37, activa y con JWT obligatorio.
- El análisis de seguridad de Supabase devuelve cero hallazgos críticos.
- El bucket `immigration-case-documents` se confirmó privado, con máximo 10 MiB y lista explícita de tipos MIME.
- No se encontraron filas persistentes en el limitador de Extranjería después de las pruebas revertidas.
- La consulta de logs de Extranjería no devolvió eventos con el filtro consultado; esto no se interpreta como prueba de ausencia total de errores ni de tráfico.
- **Límite de publicación**: GitHub Pages no pudo abrirse desde el entorno de verificación. Por tanto, este cierre confirma la subida a GitHub `main` y el éxito de los workflows citados, pero no certifica que el sitio público esté sirviendo ya la última versión.
- No se habilitaron pagos, solicitudes públicas ni secretos de correo; no se modificaron cuentas ni expedientes de usuarios reales.

## Panel privado del CREADOR: usuarios y visitas diarias (10-12-2026)

- Se añadió un apartado en `administracion.html`, visible solo si la autorización de servidor confirma `owner_registry` para la cuenta CREADOR.
- Endpoint `owner-dashboard` activo v5; verifica JWT, identidad, MFA AAL2, registro de titularidad y ausencia de suspensión en cada petición.
- Lista paginada de cuentas Auth con correo, fecha de alta, último acceso, rango y nivel/plan asignado. La etiqueta de plan se deriva de `perfiles.rango`, `perfiles.nivel` y `es_admin`; no se presenta una solicitud aprobada como suscripción pagada.
- Métricas agregadas de rangos y gráfico de sesiones diarias estimadas durante 30 días, con zona horaria Europe/Madrid.
- `site-visitor` activo v2. El navegador genera un UUID temporal en `sessionStorage`; el servidor almacena solo SHA-256 por día, sin IP ni ruta anónima. Se respeta Do Not Track y se eliminan registros con más de 90 días.
- Tabla `public.site_visitor_sessions` con RLS habilitado; anon/authenticated no tienen SELECT. RPC de registro y consulta ejecutables únicamente por `service_role`.
- Prueba SQL transaccional del RPC completada y revertida; se confirmó que no quedaron filas de prueba. Verificación de privilegios: anon/authenticated no pueden leer la tabla ni ejecutar las RPC; service_role sí.
- Security issues críticos: cero en el chequeo posterior a los cambios.
- Las métricas empiezan desde la activación del contador y no reconstruyen visitas anteriores. Se contabilizan sesiones estimadas de navegador, no personas únicas verificadas.
- Archivos fuente de Edge Functions y migración documentados en el repositorio. La disponibilidad pública de GitHub Pages sigue pendiente de verificación independiente.

## Control de acceso por roles y planes — 10/12/2026

- Migración aplicada y versionada: 20261210111109_align_role_plan_access_and_guest_permissions.
- La resolución de rol utiliza el plan activo; un rango Premium/Profesional sin suscripción activa no concede herramientas de pago.
- No registrados y registrados mantienen acceso a guías y calculadoras básicas; las prestaciones de pago quedan denegadas sin plan activo.
- Propietario con MFA AAL2 y Administrador conservan acceso completo a herramientas y administración.
- Se permite ejecutar la comprobación de servicios a anon, pero el catálogo solo autoriza servicios públicos para el rol no_registrado.
- Asignación de rangos y planes: únicamente mediante Edge Function protegida y RPC disponible solo para service_role.
- Pruebas transaccionales con rollback: Particular, Premium, Autónomo, Profesional, Gestoría, anónimo, registrado gratuito, Propietario y Administrador. Sin cambios persistentes de cuentas ni asignaciones.
- Resultado de privilegios: anon y authenticated no pueden asignar planes; service_role sí.
- Asignaciones de pago activas en el momento de la auditoría: 0. No se inventaron pagos ni se habilitaron suscripciones a usuarios existentes.
- Edge Functions activas: owner-manage-member v14, owner-dashboard v11, premium-access v14.
- Issues críticos de Supabase: 0.
- Pendiente de verificación independiente: prueba HTTP real de sesión para cada nivel y publicación pública de GitHub Pages.
- Actualización posterior: premium-access v15 devuelve todas las prestaciones del catálogo a Propietario/Administrador únicamente con MFA AAL2, para que el frontend refleje el acceso administrativo completo.
- owner-dashboard v12 distingue el acceso administrativo del plan comercial y muestra estados de suscripción con fechas.
- La pantalla de cuenta muestra Administración como acceso separado del plan de pago; cache busting actualizado a plan-entitlements-20261210-5.
- Rango Cliente incorporado al selector del propietario y validado en el servidor; su acceso a herramientas personales requiere Particular activo.
- Panel del propietario actualizado: al cambiar el rango propone Cliente→Particular, Premium→Premium, Profesional→Profesional y Usuario/Registrado/Administrador→Gratuito; Autónomo y Gestoría siguen disponibles como selección manual.
- Al seleccionar una cuenta existente, el formulario carga su rango actual y conserva el plan con la opción No modificar; no cambia de rango por defecto.
- Se excluye la cuenta propietaria del selector de cuentas modificables.
- premium-access actualizado a v17: consulta las prestaciones desde el esquema private y solo entrega el catálogo completo a Propietario/Administrador con MFA AAL2; sin MFA no expone prestaciones administrativas.
- Código fuente de premium-access v17, owner-dashboard v12 y owner-manage-member v14 sincronizado en supabase/functions del repositorio.
- Nueva migración 20261210112029_restrict_service_access_rpc_to_authenticated_only: se revocó la ejecución anónima de public.puede_usar_servicio. Las páginas públicas y calculadoras gratuitas siguen siendo accesibles sin registro; el RPC detallado solo está disponible para sesiones autenticadas y service_role.
- El aviso de Supabase sobre SECURITY DEFINER ejecutable por anon queda corregido para puede_usar_servicio. Permanecen avisos de funciones autenticadas que solo devuelven el plan/prestaciones del propio usuario o un booleano de autorización.