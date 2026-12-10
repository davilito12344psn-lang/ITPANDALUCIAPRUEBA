# Control de acceso por roles y planes

Actualización: 10/12/2026 · Migración 20261210111109_align_role_plan_access_and_guest_permissions.

## Regla principal

El rol identifica el tipo de cuenta y sus funciones de administración; el plan activo determina las herramientas de pago. Ningún rango Premium o Profesional, por sí solo, activa una suscripción. Los permisos se comprueban en el servidor, no solo ocultando botones.

## Matriz funcional

| Rol / condición | Acceso |
|---|---|
| No registrado | Guías, biblioteca pública, avisos y calculadoras básicas. Sin herramientas privadas ni de pago. |
| Usuario / Registrado | Contenido gratuito y funciones básicas de su cuenta. |
| Cliente | Cuenta de cliente; con plan Particular activo dispone de herramientas personales. Sin plan activo conserva únicamente el acceso gratuito. |
| Particular activo | Herramientas personales y expedientes propios. |
| Premium activo | Particular + calculadoras avanzadas, IRPF avanzado y atención prioritaria. |
| Autónomo activo | Premium + Modelo 130, Modelo 303, módulos y herramientas fiscales de autónomos. |
| Profesional activo | Autónomo + Sociedades, Modelo 202, informes y análisis profesional. La aprobación profesional se mantiene como requisito independiente. |
| Gestoría activa | Profesional + funciones de gestión de clientes y equipo. Estas funciones requieren además una cuenta empresarial activa y pertenencia válida a ella. |
| Administrador | Acceso completo de administración y a las herramientas de la plataforma, con los controles de autenticación reforzada. |
| Propietario | Control completo de la plataforma; las acciones sensibles requieren MFA AAL2. |

Los planes superiores heredan las prestaciones de los anteriores. La matriz exacta de prestaciones se mantiene en private.plan_entitlements; la matriz de acciones por rol y servicio está en public.role_permissions y public.service_catalog.

## Asignación y cobro

- El panel Mi cuenta → Control del propietario permite seleccionar cuenta, rango, plan y estado. Al cambiar el rango, propone automáticamente el plan coherente: Cliente → Particular; Premium → Premium; Profesional → Profesional; Usuario/Registrado y Administrador → Gratuito. El propietario puede seleccionar Autónomo o Gestoría cuando corresponda.
- Pendiente no concede prestaciones de pago.
- Para activar un plan el propietario debe marcar que ha verificado el pago; la función de servidor vuelve a validar esa condición.
- Aprobar una solicitud no activa automáticamente el plan.
- Seleccionar Gratuito retira la asignación de pago.
- La cuenta propietaria está protegida y no puede modificarse desde el selector.
- La pasarela real no está conectada: la verificación actual es manual y no consulta automáticamente al banco.
- No se asignaron planes de pago a cuentas existentes sin evidencia de pago.

## Controles de servidor

- private.mi_rol_plataforma() resuelve el nivel a partir de la suscripción activa, no de un rango Premium/Profesional aislado.
- private.user_meets_service_access_class() exige la prestación correspondiente; Propietario y Administrador mantienen el acceso completo según sus permisos administrativos.
- public.puede_usar_servicio() aplica el catálogo, las acciones permitidas y las excepciones individuales vigentes.
- Las páginas públicas y calculadoras gratuitas están disponibles sin registro. La RPC detallada de comprobación de permisos no se expone a anon; solo la usan sesiones autenticadas y el servidor.
- La asignación de rango/plan se ejecuta en owner-manage-member tras comprobar JWT, MFA AAL2, registro de propietario y cuenta de destino. La RPC de asignación solo admite ejecución de service_role.
- Los motores fiscales y de expedientes mantienen sus propias comprobaciones server-side de prestaciones.

## Pruebas ejecutadas

Pruebas transaccionales con rollback; no se modificaron cuentas ni asignaciones reales:

- Anónimo: guías y calculadoras básicas permitidas; herramientas personales de pago y panel de administración denegados.
- Usuario registrado gratuito: guías y calculadoras básicas permitidas; herramientas de pago y panel administrativo denegados.
- Particular: herramientas personales permitidas; herramientas Premium, autónomo y profesional denegadas.
- Premium: herramientas personales y Premium permitidas; herramientas de autónomo y profesional denegadas.
- Autónomo: prestaciones anteriores y herramientas de autónomo permitidas; Sociedades y análisis profesional denegados.
- Profesional: prestaciones anteriores, análisis profesional e Impuesto sobre Sociedades permitidos.
- Gestoría: nivel resuelto correctamente; directorio de clientes bloqueado si no existe cuenta empresarial activa y membresía válida.
- Propietario con AAL2 y Administrador: herramientas personales, profesionales y panel de administración permitidos.
- anon y authenticated no pueden ejecutar la RPC de asignación; service_role sí.
- Tras las pruebas: cero asignaciones de pago activas; las operaciones de simulación se revirtieron.
- Auditoría de incidencias críticas Supabase: cero incidencias críticas.

## Estado y límites

- Migración registrada en Supabase y SQL versionado en supabase/migrations/20261210111109_align_role_plan_access_and_guest_permissions.sql.
- owner-manage-member v14 ACTIVE.
- owner-dashboard v12 ACTIVE.
- premium-access v17 ACTIVE.
- No se realizó una prueba HTTP autenticada desde navegador para cada plan.
- La publicación pública de GitHub Pages debe verificarse por separado.