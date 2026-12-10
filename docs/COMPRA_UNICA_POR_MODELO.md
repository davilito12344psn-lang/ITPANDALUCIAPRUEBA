# Compra única por módulo

**Estado:** catálogo y control de acceso desplegados; cobro automático no conectado.  
**Modelo comercial:** pago único por módulo, sin renovación, con acceso permanente ligado a la cuenta.

## Catálogo inicial

Los importes son valores iniciales editables desde `private.module_catalog.price_cents`. Antes de comercializar, confirmar tratamiento de IVA, precio final y condiciones de contratación.

| Código | Módulo | Precio inicial |
|---|---|---:|
| `modelo100` | IRPF anual / Modelo 100 avanzado | 4,99 € |
| `modelo130` | Modelo 130 | 3,99 € |
| `modelo303` | Modelo 303 | 4,99 € |
| `modelo111` | Modelo 111 · Retenciones | 2,99 € |
| `modelo115` | Modelo 115 · Alquileres | 2,99 € |
| `modelo180` | Modelo 180 · Resumen anual | 2,99 € |
| `modelo190` | Modelo 190 · Resumen anual | 3,99 € |
| `modelo390` | Modelo 390 · Resumen anual IVA | 3,99 € |
| `modelo347` | Modelo 347 · Terceros | 3,99 € |
| `modelo720` | Modelo 720 · Bienes en el extranjero | 4,99 € |
| `modelo349` | Modelo 349 · Intracomunitarias | 3,99 € |
| `modelo202` | Modelo 202 | 4,99 € |
| `modulos131` | Estimación objetiva / Modelo 131 | 4,99 € |
| `modelo200` | Impuesto sobre Sociedades / Modelo 200 | 9,99 € |
| `itp_vehiculos` | ITP de vehículos | 4,99 € |
| `itp_vivienda` | ITP de vivienda | 6,99 € |
| `isd_650_651` | Sucesiones y Donaciones / 650, 651 y 660 | 6,99 € |

## Planes que ya incluyen cada módulo

- Modelo 100: Premium, Autónomo, Profesional y Gestoría.
- Modelo 130, Modelo 131, Modelo 303, 111, 115, 180, 190, 347, 349 y 390: Autónomo, Profesional y Gestoría.
- Modelo 720: Premium, Autónomo, Profesional y Gestoría.
- Modelo 202 y Modelo 200: Profesional y Gestoría.
- ITP vehículos, ITP vivienda y Sucesiones/Donaciones: Premium, Autónomo, Profesional y Gestoría.

La compra individual solo es necesaria si el usuario no tiene un plan vigente con el feature correspondiente. No concede otros modelos ni un plan superior.

## Arquitectura

- `private.module_catalog`: catálogo, precio en céntimos, moneda EUR, vigencia y feature code.
- `private.module_purchase_requests`: solicitudes, importe congelado al solicitar, estado, referencia y trazabilidad de verificación.
- `public.listar_modulos_compra()`: lectura pública del catálogo activo; no revela datos de compradores.
- `public.crear_solicitud_compra_modulo()`: crea solicitud para el usuario autenticado; no activa el acceso.
- `public.mis_solicitudes_compra_modulo()`: devuelve solo solicitudes de la cuenta autenticada.
- `public.puede_usar_modulo(module_key)`: permiso común de servidor: plan vigente o compra pagada, usuario no suspendido y MFA AAL2 para cuentas administrativas.
- `private.revisar_compra_modulo()`: revisión de pago, solo ejecutable por `service_role`.
- `module-purchase-admin`: endpoint con JWT, MFA AAL2 y validación de `owner_registry`; solo el propietario puede revisar compras.

## Endpoints que comprueban el permiso

| Edge Function | Módulo |
|---|---|
| `premium-irpf-calculate` | `modelo100` |
| `premium-modelo130-calculate` | `modelo130` |
| `premium-modelo303-calculate` | `modelo303` |
| `premium-modelo202-calculate` | `modelo202` |
| `premium-modulos-calculate` | `modulos131` |
| `premium-sociedades-calculate` | `modelo200` |
| `premium-itp-calculate` y `premium-itp-vehicle-lookup` | `itp_vehiculos` |
| `premium-itp-housing-calculate` | `itp_vivienda` |
| `premium-isd-calculate` | `isd_650_651` |
| `premium-complementary-models-calculate` | `modelo111`, `modelo115`, `modelo180`, `modelo190`, `modelo390`, `modelo347`, `modelo720`, `modelo349` |

Cada endpoint exige autenticación y comprueba el permiso en backend. La interfaz no es una frontera de seguridad.

## Estados y reglas

- `pending`: solicitud registrada; sin acceso.
- `paid`: pago verificado por el propietario; acceso permanente al módulo.
- `rejected`: solicitud rechazada; sin acceso.
- `refunded`: reembolso confirmado; el acceso se revoca.
- `cancelled`: solicitud cancelada, incluida la prevención de una segunda compra pagada del mismo módulo.

Índices únicos evitan dos solicitudes pendientes o dos compras pagadas simultáneas para la misma cuenta y módulo. Si el usuario ya tiene el módulo por plan o compra pagada, no se permite duplicar la solicitud.

## Límites actuales

- No existe integración con Stripe, Redsys, PayPal, Bizum ni tarjeta.
- No se almacenan datos de tarjeta ni credenciales bancarias.
- El usuario puede registrar una solicitud; el propietario verifica el pago fuera de la web y deja nota de auditoría.
- No se concede acceso automáticamente al recibir el formulario.
- Los precios son configurables y aún deben confirmarse fiscal y comercialmente.
- La revisión de compra no ha sido probada con una cuenta real de propietario ni con un ingreso real. La verificación de MFA y owner_registry está implementada en servidor, pero falta la prueba E2E operativa.

## Comprobaciones técnicas realizadas

- Catálogo y tablas privadas creados con RLS habilitado.
- Acceso directo de `anon` y `authenticated` a tablas privadas revocado.
- RPC de solicitud solo ejecutable por usuarios autenticados.
- RPC de autorización no ejecutable por `anon`.
- Los diez endpoints de cálculo (incluido el endpoint común de modelos complementarios) y la consulta auxiliar de vehículos fueron actualizados para comprobar su módulo específico.
- La función de revisión exige JWT, MFA AAL2 y propietario registrado.

## Modelos complementarios incorporados al catálogo individual

Los modelos 111, 115, 180, 190, 390, 347, 720 y 349 se procesan en un endpoint de servidor común, con clave individual y comprobación de permisos antes del cálculo. Están incluidos en los planes correspondientes o se pueden adquirir por separado con pago único. El catálogo contiene diecisiete módulos protegidos.

Los formularios oficiales o checklists informativos de modelos como 600/621 y las gestiones no calculadoras no se cobran como si fueran un simulador independiente. Las herramientas de ITP de vehículos y vivienda y de Sucesiones/Donaciones son las unidades funcionales de compra existentes.
