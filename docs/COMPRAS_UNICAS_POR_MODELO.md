# Compras únicas por modelo

## Funcionamiento

La compra individual es independiente de las suscripciones. Un usuario registrado puede solicitar un módulo concreto y, una vez verificado manualmente el pago, obtiene acceso permanente a ese módulo. No hay renovación automática ni vencimiento del acceso adquirido.

- El catálogo y el precio se leen desde `private.module_catalog`; no se confía en precios enviados por el navegador.
- La solicitud se crea mediante `public.crear_solicitud_compra_modulo`.
- El estado inicial es `pending`; nunca concede acceso.
- El propietario revisa las solicitudes desde la sección de compras, con sesión válida, MFA AAL2 y comprobación de `owner_registry`.
- Solo una revisión verificada pasa a `paid`; el control `public.puede_usar_modulo` concede acceso permanente.
- Los reembolsos revocan el acceso al pasar a `refunded`.
- RLS está habilitado y las tablas privadas no son accesibles directamente por `anon` ni `authenticated`.
- El acceso se comprueba dentro de cada Edge Function, no solo en la interfaz.

## Catálogo inicial y precios propuestos

| Módulo | Código | Precio único |
|---|---|---:|
| IRPF anual · Modelo 100 avanzado | `modelo100` | 4,99 € |
| Modelo 130 | `modelo130` | 3,99 € |
| Modelo 303 | `modelo303` | 4,99 € |
| Modelo 202 | `modelo202` | 4,99 € |
| Módulos · Modelo 131 | `modulos131` | 4,99 € |
| Impuesto sobre Sociedades · Modelo 200 | `modelo200` | 9,99 € |
| ITP · Vehículos | `itp_vehiculos` | 4,99 € |
| ITP · Vivienda | `itp_vivienda` | 6,99 € |
| Sucesiones y Donaciones · 650/651/660 | `isd_650_651` | 6,99 € |

Los modelos complementarios gratuitos 111, 115, 180, 190, 347, 349, 390 y 720 permanecen fuera del catálogo de pago y conservan su acceso público. No se cobra por ellos en esta fase.\n\nSon importes iniciales configurables, no una confirmación de precio fiscal definitivo. Antes de activar cobros reales se debe cerrar la fiscalidad aplicable, información precontractual, factura/recibo, desistimiento cuando corresponda y política de reembolsos. No se habilita tarjeta, Bizum personal ni transferencia a una cuenta no verificada.

## Acceso heredado de los planes

| Módulo | Planes con acceso incluido |
|---|---|
| Modelo 100 avanzado | Premium, Autónomo, Profesional, Gestoría |
| Modelo 130 | Autónomo, Profesional, Gestoría |
| Modelo 303 | Autónomo, Profesional, Gestoría |
| Modelo 202 | Profesional, Gestoría |
| Modelo 131 / módulos | Autónomo, Profesional, Gestoría |
| Modelo 200 / Sociedades | Profesional, Gestoría |
| ITP vehículos y vivienda | Premium, Autónomo, Profesional, Gestoría |
| Sucesiones y Donaciones | Premium, Autónomo, Profesional, Gestoría |

El plan activo y sus entitlements se comprueban con `private.user_has_plan_entitlement`. El rango por sí solo no activa una prestación. Un particular o usuario gratuito registrado puede comprar un módulo individual; un visitante sin cuenta conserva únicamente el acceso público gratuito y no puede comprar hasta registrarse.

## Funciones y controles de servidor

| Edge Function | Módulo | Versión desplegada |
|---|---|---:|
| `premium-irpf-calculate` | `modelo100` | 12 |
| `premium-modelo130-calculate` | `modelo130` | 12 |
| `premium-modelo303-calculate` | `modelo303` | 14 |
| `premium-modelo202-calculate` | `modelo202` | 12 |
| `premium-modulos-calculate` | `modulos131` | 12 |
| `premium-sociedades-calculate` | `modelo200` | 17 |
| `premium-itp-calculate` | `itp_vehiculos` | 57 |
| `premium-itp-housing-calculate` | `itp_vivienda` | 209 |
| `premium-isd-calculate` | `isd_650_651` | 16 |

Todas exigen JWT. La autorización del módulo se consulta en servidor con `puede_usar_modulo`; un error de comprobación bloquea el cálculo (fail closed). Las cuentas de administración deben superar MFA AAL2. Los módulos gratuitos que no usan estos endpoints no se bloquean por esta implantación.

## Límites verificados y tareas antes de cobro público

- Catálogo SQL: 9 módulos.
- Tablas de compra y catálogo en esquema privado, RLS activado.
- Funciones de lectura pública del catálogo y lectura privada del historial separadas.
- Solicitud de compra no implica pago ni acceso.
- Revisión administrativa protegida por propietario + MFA AAL2.
- Los precios son configurables en base de datos.
- La pasarela real y la verificación automática de pagos no están habilitadas.
- Falta una prueba end-to-end con una cuenta de prueba, un pago de prueba y un recorrido real de usuario/propietario. No se debe declarar la venta online completamente operativa hasta completar esa prueba.
