# Control central de servicios y permisos — v1.2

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
| premium | Premium | Nivel Premium o suscripción Premium activa |\n| autonomo | Autónomo (entitlement comercial) | Suscripción `autonomo` activa; no modifica el rango del perfil |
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

Todas las tablas anteriores tienen RLS habilitado. Los cambios administrativos se protegen mediante la función de autorización administrativa, que exige MFA AAL2.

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

## Comparativa de planes y acceso gratuito\n\nLa interfaz administrativa incluye una matriz comparativa de los servicios visibles por categoría: No registrado, Registrado gratis, Particular, Premium, Profesional y Gestoría. La ejecución de calculadoras básicas está autorizada también para usuarios anónimos; las herramientas de pago permanecen bloqueadas hasta disponer de una suscripción o autorización válida. Particular conserva acceso al catálogo público además de sus herramientas personales contratadas. Premium añade IRPF avanzado, simuladores autonómicos, informes personales y asistente fiscal; Autónomo añade modelos fiscales, calendario, control de obligaciones, historial de ejercicios y herramientas agrarias; Profesional añade modelos 200/202 y 650/660/651, análisis e informes profesionales y expedientes asignados; Gestoría añade directorio, expedientes compartidos y gestión de equipo dentro de su cuenta empresarial.\n\n## Pendiente antes de publicación web

- Revisar y desplegar la rama con el panel de matriz.
- Conectar cada enlace, tarjeta, calculadora y acción de la web a la comprobación central del servicio.
- Revisar las políticas RLS de cada módulo y ejecutar pruebas por rol (anónimo, registrado, particular, Premium, Profesional, Gestoría, administrador y propietario).
- Conectar la activación/caducidad de suscripciones a la pasarela real cuando exista.
- Completar los flujos administrativos de aprobación Profesional y activación de cuentas Gestoría.
