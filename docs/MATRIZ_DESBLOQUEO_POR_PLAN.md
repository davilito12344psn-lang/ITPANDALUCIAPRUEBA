# Matriz de desbloqueo por rol y plan

Fecha de comprobación: 10/12/2026.
Fuente de verdad: `private.plan_entitlements`, `public.service_catalog`, `public.role_permissions`, `private.mi_rol_plataforma()` y `private.user_meets_service_access_class(text,text)`.

## Regla de acceso

El rango identifica el tipo de cuenta y sus responsabilidades. El plan comercial activo, vigente y no suspendido habilita las prestaciones de pago. Tener escrito el rango «Premium», «Profesional» o «Gestoría» en el perfil no basta para desbloquearlas.

Los planes son acumulativos: cada plan superior incluye las prestaciones de los anteriores. La comprobación se hace en servidor.

## Matriz resumida

| Cuenta / plan activo | Contenido desbloqueado |
|---|---|
| Visitante no registrado | Guías generales, guías de extranjería, biblioteca normativa, avisos/novedades y calculadoras básicas. |
| Registrado gratuito / Usuario sin plan activo | El mismo contenido público gratuito. Las opciones de cuenta no conceden por sí solas prestaciones de pago. |
| Cliente con Particular activo | Prestaciones personales: herramientas fiscales personales, archivo personal, plantillas/modelos y funciones personales asociadas. No incluye calculadoras Premium, ITP avanzado, sucesiones ni expedientes avanzados de extranjería. |
| Premium activo | Todo Particular + IRPF avanzado, calculadoras Premium, simuladores autonómicos, asistente fiscal, herramientas ITP, Modelo 720, sucesiones/donaciones, expedientes de extranjería avanzados y atención prioritaria. |
| Autónomo activo | Todo Premium + herramientas de autónomos, modelos 130, 131, 303, 111, 115, 180, 190, 347, 349 y 390; módulos, calendario fiscal, control de obligaciones, historial de ejercicios y herramientas agrarias. |
| Profesional activo | Todo Autónomo + Impuesto sobre Sociedades, Modelo 202, análisis técnico profesional, informes profesionales y prestaciones profesionales de la matriz. No incluye el directorio general de clientes ni la gestión de equipo de una gestoría. |
| Gestoría activa | Todo Profesional + gestión multi-cliente, gestión de clientes y equipo. Requiere además una cuenta empresarial Gestoría activa y que el usuario sea titular o miembro autorizado. |
| Administrador | Acceso a todas las prestaciones de la plataforma, con MFA AAL2. Las operaciones reservadas al propietario siguen siendo exclusivas del propietario. |
| Propietario | Acceso completo y control de la plataforma. Las acciones sensibles requieren MFA AAL2. |

## Desglose de prestaciones comerciales

### Particular
- `personal_tools`: herramientas fiscales personales, archivo personal y plantillas/modelos.
- No incluye `premium_calculators`, `advanced_irpf`, `self_employed_tools`, `professional_tools` ni funciones de Gestoría.

### Premium
- Hereda Particular.
- `advanced_irpf`: IRPF avanzado.
- `premium_calculators`: calculadoras avanzadas, simuladores autonómicos, ITP, Modelo 720, sucesiones y herramientas avanzadas de extranjería.
- `priority_support`: atención prioritaria.

### Autónomo
- Hereda Premium.
- `self_employed_tools`: modelos 130/131/303, 111/115/180/190, 347/349/390, módulos, calendario, obligaciones, historial y herramientas agrarias.

### Profesional
- Hereda Autónomo.
- `modelo202` y `sociedades`: Modelo 202 e Impuesto sobre Sociedades.
- `professional_tools`: análisis técnico profesional.
- `reports`: informes profesionales.
- `case_assignment`: prestación registrada para trabajo asignado. La entrada de servicio `client_case_management` sigue exigiendo actualmente `client_management` y una cuenta empresarial Gestoría activa; por tanto, no debe confundirse el permiso de trabajar en asuntos asignados con el directorio o la gestión multi-cliente. Esta correspondencia requiere revisión funcional específica antes de prometer acceso general a expedientes de clientes para Profesional.

### Gestoría
- Hereda Profesional.
- `client_management` y `multi_client_cases`: gestión multi-cliente.
- `team_management`: gestión de equipo.
- Para directorio, equipo y expedientes de clientes se exige cuenta empresarial activa con plan Gestoría y titularidad o membresía válida. La suscripción individual, por sí sola, no crea una empresa ni añade miembros.

## Acciones administrativas y límites

- Administrador y Propietario reciben acceso de herramientas con MFA AAL2.
- Solo el Propietario puede realizar las operaciones que el backend reserva a `owner_registry`, como la asignación de rangos/planes y la gestión de titularidad.
- Los permisos de ver, crear, actualizar, descargar y administrar se controlan por separado en `role_permissions`.
- El alcance `own` limita a datos propios; `assigned` limita a asuntos asignados; `business` exige pertenencia a una cuenta empresarial.
- Visitantes y registrados gratuitos mantienen el acceso a la parte pública sin iniciar sesión ni pagar.
- Una solicitud pendiente, un rango manual o una aprobación administrativa no sustituyen una suscripción activa ni una verificación de pago.
- No se asignaron planes de pago a cuentas existentes sin evidencia de pago.

## Verificación realizada

- La migración de permisos y las funciones de autorización están desplegadas en Supabase.
- La comprobación de permisos detallada no es ejecutable por `anon`; requiere sesión autenticada. El contenido público sigue accesible.
- La RPC de asignación de planes no es ejecutable por `anon` ni `authenticated`; solo por `service_role` desde la función de servidor protegida.
- Edge Functions: `owner-manage-member` v14, `owner-dashboard` v12, `premium-access` v17.
- Pruebas de roles y planes realizadas en transacciones revertidas; no modificaron cuentas reales.
- No hay asignaciones de pago activas verificadas en la base de datos en el momento de la consulta.
- La publicación de GitHub Pages se realizó correctamente mediante GitHub Actions; el workflow de despliegue y la auditoría de seguridad finalizaron con éxito.


## Compra individual de módulos (pago único)

Además de los planes, existe un catálogo independiente de 9 módulos adquiribles por una sola vez. La compra se vincula a la cuenta autenticada y concede acceso permanente únicamente tras la verificación manual del pago por el propietario con MFA AAL2. Una solicitud pendiente no desbloquea nada. Los módulos y precios configurables están documentados en [COMPRAS_UNICAS_POR_MODELO.md](COMPRAS_UNICAS_POR_MODELO.md).

- Usuarios gratuitos registrados y clientes particulares: pueden comprar módulos individuales sin contratar plan.
- Visitantes no registrados: conservan el acceso gratuito público; deben registrarse para solicitar una compra.
- Un plan activo que ya incluye el módulo evita una compra duplicada.
- El acceso se verifica en cada motor de cálculo del servidor.
- Reembolso confirmado revoca el acceso individual.
- No hay pasarela de cobro ni cargo automático habilitados en esta fase.

## Acceso individual por compra única

Además de los planes recurrentes, existe un catálogo independiente de compra por módulo. Cada compra:
- Es un pago único, sin renovación ni suscripción recurrente.
- Se vincula a la cuenta autenticada que la solicita y concede acceso permanente mientras la plataforma mantenga disponible el módulo.
- No se activa al enviar la solicitud. El propietario debe comprobar el ingreso y marcarlo como pagado desde su panel con MFA AAL2.
- No se puede aprobar desde el navegador del usuario ni desde una cuenta Administrador; la revisión está reservada al propietario.
- No sustituye un plan completo ni concede acceso a otros modelos.
- Si el usuario ya tiene el módulo por un plan activo, la compra se bloquea como duplicada.
- Los precios están almacenados en `private.module_catalog` y pueden modificarse sin cambiar el código. Los importes iniciales son orientativos y requieren confirmación fiscal/comercial antes de cobrar.

| Módulo | Precio único inicial | Incluido en planes activos |
|---|---:|---|
| Modelo 100 / IRPF avanzado | 4,99 € | Premium, Autónomo, Profesional, Gestoría |
| Modelo 130 | 3,99 € | Autónomo, Profesional, Gestoría |
| Modelo 303 | 4,99 € | Autónomo, Profesional, Gestoría |
| Modelo 111 | 2,99 € | Autónomo, Profesional, Gestoría |
| Modelo 115 | 2,99 € | Autónomo, Profesional, Gestoría |
| Modelo 180 | 2,99 € | Autónomo, Profesional, Gestoría |
| Modelo 190 | 3,99 € | Autónomo, Profesional, Gestoría |
| Modelo 390 | 3,99 € | Autónomo, Profesional, Gestoría |
| Modelo 347 | 3,99 € | Autónomo, Profesional, Gestoría |
| Modelo 720 | 4,99 € | Premium, Autónomo, Profesional, Gestoría |
| Modelo 349 | 3,99 € | Autónomo, Profesional, Gestoría |
| Modelo 202 | 4,99 € | Profesional, Gestoría |
| Módulos / Modelo 131 | 4,99 € | Autónomo, Profesional, Gestoría |
| Modelo 200 / Sociedades | 9,99 € | Profesional, Gestoría |
| ITP de vehículos | 4,99 € | Premium, Autónomo, Profesional, Gestoría |
| ITP de vivienda | 6,99 € | Premium, Autónomo, Profesional, Gestoría |
| Sucesiones y Donaciones / 650-651-660 | 6,99 € | Premium, Autónomo, Profesional, Gestoría |

Las funciones de cálculo comprueban `public.puede_usar_modulo(module_key)` en servidor antes de procesar los datos. Los diecisiete módulos de IRPF, modelos 130/131/303/200/202, retenciones y resúmenes (111/115/180/190/390), declaraciones informativas (347/349/720), ITP y Sucesiones/Donaciones están asociados a permisos de módulo en servidor. Los ocho modelos complementarios usan un endpoint común que valida la clave individual antes de calcular. La consulta auxiliar de vehículos ITP también exige el permiso del módulo de vehículos.

### Flujo de compra y verificación

1. El usuario inicia sesión y solicita un módulo.
2. `public.crear_solicitud_compra_modulo` crea una solicitud pendiente con el precio vigente en ese momento.
3. El propietario revisa el justificante/ingreso fuera de la plataforma.
4. La función `module-purchase-admin` exige sesión válida, MFA AAL2 y pertenencia a `owner_registry`.
5. Solo tras la revisión positiva se registra `status='paid'` y el permiso queda activo de forma permanente.
6. Reembolso revoca el acceso; rechazo no concede permisos.

**Estado comercial:** no hay pasarela automática ni cobro con tarjeta conectado. La interfaz registra solicitudes y permite revisión manual. No se debe anunciar que se ha cobrado ni enviar datos bancarios desde esta pantalla.
