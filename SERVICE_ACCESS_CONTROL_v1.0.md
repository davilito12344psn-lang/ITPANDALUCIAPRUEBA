# Control central de servicios y permisos — v1.4

## Estado

- Base de datos de producción: migraciones aplicadas al proyecto ITP ANDALUCÍA.
- Interfaz del centro de control: añadida en la rama `feature/service-access-control`; pendiente de revisión y despliegue web.
- La matriz no sustituye las políticas RLS específicas de expedientes, documentos ni datos personales.

## Roles efectivos

| Clave | Significado | Condición |
|---|---|---|
| no_registrado | Visitante | Sin sesión |
| registrado | Cuenta sin plan activo | Sesión, sin suscripción particular/premium vigente |
| usuario | Particular de pago | Suscripción `particular` activa |
| premium | Premium | Nivel Premium o suscripción Premium activa |
| autonomo | Autónomo (entitlement comercial) | Suscripción `autonomo` activa; no modifica el rango del perfil |
| profesional | Profesional | Rango aprobado `profesional` |
| gestoria | Gestoría | Propietario o miembro activo de cuenta Gestoría activa |
| administrador | Administrador | Rango/flag administrativo y MFA AAL2 |
| propietario | Propietario | Registro de titularidad y MFA AAL2 |

Gestoría es una autorización empresarial adicional, no altera la jerarquía global. Un profesional que también pertenezca a una Gestoría conserva ambos conjuntos de permisos.

## Catálogo inicial

- Guías generales, avisos y calculadoras básicas.
- Herramientas fiscales personales, IRPF, ITP, Sucesiones y Sociedades.
- Guías y expedientes de extranjería.
- Herramientas agrarias.
- Biblioteca normativa.
- Análisis profesional e informes.
- Plantillas, archivo personal y documentación.
- Expedientes y directorio de clientes.
- Atención prioritaria y gestión de equipos.
- Centro de control de plataforma.

## Alcances de datos

- `public`: contenido público.
- `own`: datos y expedientes propios.
- `assigned`: expedientes expresamente asignados al profesional.
- `business`: datos aislados dentro de la cuenta empresarial.
- `all`: administración global.
- `none`: sin acceso.

## Tablas y funciones

- `service_catalog`: catálogo y estado activo/inactivo de cada servicio.
- `role_permissions`: permisos por servicio y rol.
- `user_subscriptions`: suscripciones y vigencia.
- `professional_applications`: solicitudes de rango Profesional.
- `business_accounts` y `business_members`: cuentas Gestoría y empleados.
- `user_service_overrides`: excepciones individuales con motivo, otorgante y caducidad.
- `service_access_audit`: trazabilidad de cambios administrativos.
- `public.puede_usar_servicio(service_key, action)`: comprobación central de permiso.

Todas las tablas anteriores tienen RLS habilitado. Las funciones centrales se ejecutan con `SECURITY DEFINER` y `search_path` fijado; el RPC de comprobación solo está disponible para usuarios autenticados. Las calculadoras públicas gratuitas no dependen de ese RPC. La asignación de rangos del propietario se ejecuta mediante una Edge Function con MFA AAL2 y un RPC interno reservado a `service_role`.

## Reglas comerciales y de seguridad

1. Visitantes sin cuenta y cuentas registradas gratuitas tienen acceso a todos los servicios clasificados como públicos: guías generales, avisos, calculadoras básicas (incluido su uso/ejecución), biblioteca normativa y guías de extranjería. No se exige registro ni pago para el visitante.
2. Particular obtiene herramientas personales con una suscripción Particular activa.
3. Premium amplía prestaciones personales; no concede por sí mismo rango Profesional.
4. Profesional requiere solicitud y aprobación administrativa; los expedientes de terceros deben estar asignados.
5. Gestoría puede contratarse individualmente o como empresa. La empresa parte de cinco puestos; la individual, uno. El propietario cuenta dentro del límite.
6. Las cuentas Gestoría nuevas quedan pendientes hasta aprobación administrativa.
7. La caducidad o cancelación de un plan no borra los datos del usuario.
8. Ninguna autorización del catálogo evita la comprobación de RLS de la tabla de datos correspondiente.
9. El panel administrativo permite editar la matriz y activar/desactivar servicios; los cambios se registran en auditoría.
10. No se debe activar una suscripción por aprobar una solicitud o por un pago meramente informativo. La confirmación de pago debe proceder de una integración de pagos verificada.

## Comparativa de planes y acceso gratuito

La interfaz administrativa incluye una matriz comparativa de los servicios visibles por categoría: No registrado, Registrado gratis, Particular, Premium, Profesional y Gestoría. La ejecución de calculadoras básicas permanece disponible sin registro y se realiza en su versión pública sin invocar el RPC privado de permisos; las herramientas de pago permanecen bloqueadas hasta disponer de una suscripción o autorización válida. Particular conserva acceso al catálogo público además de sus herramientas personales contratadas. Premium añade IRPF avanzado, simuladores autonómicos, informes personales y asistente fiscal; Autónomo añade modelos fiscales, calendario, control de obligaciones, historial de ejercicios y herramientas agrarias; Profesional añade modelos 200/202 y 650/660/651, análisis e informes profesionales y expedientes asignados; Gestoría añade directorio, expedientes compartidos y gestión de equipo dentro de su cuenta empresarial.

## Implementado en esta fase

- El panel del propietario incluye comparativa de servicios y controles para asignar rangos.
- Profesional exige una solicitud; la aprobación y la asignación del rango se ejecutan de forma atómica y protegida.
- El directorio del propietario muestra el rango, la suscripción personal o la cuenta Gestoría activa.
- Las páginas de Modelo 130, 303, 131/módulos, Sociedades, IRPF avanzado, Modelo 202, Sucesiones, ITP, Extranjería y herramientas agrarias llevan claves de servicio.
- Los motores de cálculo y extracción documental principales consultan `puede_usar_servicio` en servidor. Las funciones Edge actualizadas se han desplegado en Supabase con verificación JWT.
- Se retiró el permiso `anon` para ejecutar el RPC de permisos; el acceso público a las calculadoras básicas no depende de ese RPC.
- Se comprobó que el propietario sin AAL2 queda como `registrado` para el motor de permisos y no puede usar servicios de pago; con AAL2 recupera los permisos de propietario.
- Las funciones de administración y restauración sensibles exigen AAL2; el RPC de asignación de rangos solo admite `service_role`.

## Pendiente antes de publicación web

- La rama de interfaz está 71 commits por detrás de `main`; hay que reconciliarla con los cambios recientes antes de fusionar, para no sobrescribir trabajo posterior.
- Revisar las políticas RLS específicas de cada módulo y ejecutar pruebas con cuentas reales de cada plan.
- Conectar la activación y caducidad de suscripciones a una pasarela de pago real y verificada.
- Completar los flujos de aprobación de cuentas Gestoría y probar límites de puestos.
- Activar la protección de contraseñas filtradas en la configuración Auth de Supabase.
