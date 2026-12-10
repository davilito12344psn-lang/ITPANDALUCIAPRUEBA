# Control de acceso por roles y planes

Fecha de implementación: 10/12/2026.

## Principio

El rol de cuenta y el plan contratado son atributos independientes:
- El rol determina las funciones administrativas y de gestión.
- El plan activo determina las herramientas y contenidos de pago.
- Cambiar el rango o aprobar una solicitud no activa por sí mismo una suscripción.
- Propietario y Administrador no reciben acceso automático a las herramientas de pago por su rango.
- Un plan solo concede permisos si está activo, su fecha de inicio ha llegado y no ha vencido ni está suspendido.

## Roles

Jerarquía de gestión: Propietario > Administrador > Profesional > Premium > Usuario > No registrado. El rol Cliente se conserva como categoría de cuenta/cliente. La cuenta Propietario está protegida y no se puede asignar desde el selector de miembros.

## Matriz de planes

| Plan | Prestaciones habilitadas |
|---|---|
| Gratuito / sin plan | Guías, noticias, normativa pública, calculadoras básicas y contenido público. |
| Particular | Herramientas para asuntos propios y seguimiento de expedientes propios (personal_tools). |
| Premium | Particular + calculadoras avanzadas, IRPF avanzado y atención prioritaria. |
| Autónomo | Premium + herramientas de actividad autónoma, Modelo 130, Modelo 303 y módulos. |
| Profesional | Autónomo + herramientas profesionales, Impuesto sobre Sociedades, Modelo 202, informes y expedientes asignados. |
| Gestoría | Profesional + gestión de clientes, equipo y expedientes multi-cliente. |

Las funciones de cada plan están registradas en private.plan_entitlements. La herencia es acumulativa: los planes superiores incluyen las prestaciones de los niveles anteriores.

## Activación y gestión

1. La persona envía una solicitud de plan.
2. El propietario revisa y puede aprobar o rechazar la solicitud.
3. La aprobación no concede acceso.
4. En Mi cuenta > Control del propietario, el propietario asigna por separado el rol y el plan.
5. Para poner un plan en estado Activo, la interfaz exige marcar que el pago se ha verificado. El servidor vuelve a validar esa condición.
6. Se puede retirar un plan seleccionando Gratuito o suspender/cancelar/caducar una asignación.

No hay pasarela de pago conectada ni activación automática de cobros. La casilla de verificación registra una decisión manual del propietario; no constituye una comprobación bancaria automática.

## Controles técnicos

- Asignaciones en private.user_plan_assignments, con RLS y sin acceso directo para anon ni authenticated.
- Matriz de prestaciones en private.plan_entitlements, sin lectura directa pública.
- Comprobación individual mediante public.has_plan_entitlement(feature).
- Lectura del plan propio mediante public.get_my_plan_access().
- Las RPC de asignación/gestión solo pueden ejecutarse con service_role; las invoca owner-manage-member tras validar sesión, MFA AAL2, titularidad y cuenta de destino.
- premium-access devuelve el plan y las prestaciones efectivas. La interfaz utiliza esa respuesta para mostrar u ocultar herramientas.
- Los motores de cálculo verifican el permiso en servidor; ocultar un botón en el navegador no es el control de seguridad.
- Las políticas de documentos Premium utilizan el mismo control de suscripción activa.

## Motores protegidos

- premium-irpf-calculate → advanced_irpf
- premium-itp-calculate, premium-itp-housing-calculate, premium-isd-calculate, premium-itp-vehicle-lookup → premium_calculators
- premium-modelo130-calculate → modelo130
- premium-modelo303-calculate → modelo303
- premium-modulos-calculate → modulos
- premium-sociedades-calculate → sociedades
- premium-modelo202-calculate → modelo202
- extranjeria-premium, extract-premium-document y map-premium-document-fields → prestación Premium activa.

## Estado y límites de verificación

- Migraciones de base de datos aplicadas.
- Edge Functions de permisos y motores protegidos desplegadas y activas.
- Auditoría crítica de Supabase posterior a los cambios: sin incidencias críticas.
- Permisos de asignación: anon y authenticated no pueden ejecutar la RPC; service_role sí.
- No se han activado suscripciones de usuarios existentes ni se ha supuesto que un rango antiguo equivalga a un pago verificado. En la comprobación realizada no había asignaciones de pago activas.
- No se ha realizado un pago real ni una prueba HTTP autenticada con cada plan. La comprobación de extremo a extremo con cuentas de prueba de cada nivel queda pendiente.
- Las funciones de Gestión de clientes, equipo y multi-cliente están definidas como prestaciones de Gestoría; el desarrollo de nuevas pantallas o flujos que las consuman debe aplicar esos mismos códigos de prestación antes de habilitarse.
- La publicación pública de GitHub Pages continúa siendo una verificación independiente.