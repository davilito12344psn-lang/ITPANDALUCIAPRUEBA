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
