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
