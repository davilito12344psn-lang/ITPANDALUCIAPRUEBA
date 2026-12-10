# Preparación de pasarela de pagos Cajasur — v1.5

**Fecha de revisión:** 10/12/2026  
**Estado:** PREPARACIÓN TÉCNICA · SIN COBROS REALES · SIN DESPLIEGUE DE PAGOS  
**Configuración aprobada por el titular:** Cajasur/Kutxabank · activación automática tras confirmación bancaria · actividad económica todavía no iniciada.

> Este documento no activa pagos ni sustituye el alta censal, el alta en Seguridad Social cuando proceda, la contratación bancaria o el asesoramiento fiscal/jurídico. No introducir credenciales bancarias en el repositorio.

## 1. Decisión funcional

- Banco preferido: Cajasur (grupo Kutxabank).
- Proveedor técnico previsto: TPV Virtual de Kutxabank, operado mediante Redsys, sujeto a contratación, aprobación y documentación técnica entregada al comercio.
- Medios objetivo: tarjeta y, si el banco lo habilita para el comercio, Bizum de comercio dentro del TPV.
- Activación Premium: automática únicamente después de verificar en servidor una notificación auténtica del proveedor y comprobar que el pedido corresponde al usuario, importe, moneda y estado esperados.
- Transferencia ordinaria: no se considerará automáticamente pagada por una captura, justificante aportado por el cliente o retorno a una URL. Sin API/confirmación bancaria verificable, permanecerá pendiente de conciliación manual.
- Estado actual: la tienda de `premium.html` indica 40 €/mes y avisa expresamente de que la pasarela está próximamente. El carrito es demostrativo y no cobra ni activa Premium.

## 2. Auditoría técnica inicial

Comprobaciones realizadas en el repositorio y Supabase:

- `premium.html`: muestra 40 €/mes, indica Bizum como método previsto y declara que no se puede completar el pago. El checkout es de demostración.
- `condiciones-premium.html`: borrador no publicable como definitivo; contiene campos pendientes de identidad del prestador, fiscalidad del precio, renovación, desistimiento, contacto y reclamaciones.
- `aviso-legal.html`: identidad del titular, NIF y domicilio pendientes.
- Supabase: no se encontraron tablas de pagos, pedidos ni suscripciones en el esquema público revisado.
- Edge Functions: no se identificó ninguna función de cobro, creación de pedido o webhook bancario.
- Por tanto, no hay integración bancaria ni activación automática de Premium implementada en este momento.

## 3. Arquitectura técnica objetivo

1. El usuario autenticado selecciona la suscripción y acepta las condiciones vigentes.
2. El frontend llama a una Edge Function autenticada `create-payment`. El cliente nunca decide el precio ni el nivel Premium.
3. La función obtiene el precio y plan desde configuración del servidor, crea un pedido con identificador único e importe en céntimos, y genera la petición Redsys con los parámetros y firma exigidos por la versión contratada.
4. El navegador se redirige al entorno alojado por el TPV. Los datos de tarjeta se introducen en el entorno bancario; ITP Andalucía no almacena PAN, CVV ni credenciales de tarjeta.
5. Redsys envía la notificación servidor-a-servidor al webhook `payment-webhook`.
6. El webhook valida la firma con el secreto oficial, el entorno, el identificador de comercio, pedido, importe, divisa, respuesta y estado. Debe ser idempotente y registrar eventos duplicados sin duplicar la concesión.
7. Solo tras validación completa se registra el pago confirmado y se activa/renueva la suscripción del usuario. La URL de retorno del navegador es informativa y nunca constituye prueba de pago.
8. Se envía confirmación durable al cliente y se deja trazabilidad auditable de pedido, evento, activación, renovación, devolución y cancelación.

### Tablas previstas (NO CREADAS)

- `payment_orders`: pedido, usuario, plan, importe en céntimos, moneda, proveedor, estado, referencia externa, fechas y metadatos mínimos.
- `payment_events`: eventos de proveedor, identificador externo único, hash/correlación, resultado de validación y fecha de recepción. No guardar secretos ni datos completos de tarjeta.
- `subscriptions`: usuario, plan, estado, inicio, fin del período, renovación/cancelación y pedido de origen.
- Índices únicos para referencia del pedido y evento del proveedor; restricciones de estados e importes positivos.

### Funciones previstas (NO CREADAS NI DESPLEGADAS)

- `create-payment`: autenticación obligatoria, cálculo de importe en servidor, control de abuso y creación del pedido pendiente.
- `payment-webhook`: endpoint externo sin JWT de Supabase solo si se verifica criptográficamente la firma de Redsys antes de cualquier operación privilegiada.
- `payment-status`: consulta autenticada y limitada al propietario del pedido.
- Opcional `reconcile-payments`: conciliación periódica con el panel/API oficial, si el contrato y el proveedor ofrecen esa capacidad.

## 4. Controles de seguridad obligatorios

- Secretos Redsys solo en Supabase Secrets: claves de firma, identificador de comercio/terminal y URLs de entorno. Nunca en HTML, JavaScript público, GitHub, logs o mensajes.
- Separación estricta de pruebas y producción; no usar claves reales en staging.
- Validar firma sobre el contenido exacto conforme a la guía Redsys de la versión contratada.
- Comparar importe, moneda EUR, referencia, comercio, terminal, pedido y estado; rechazar discrepancias.
- Idempotencia por referencia/evento y transacciones atómicas para evitar doble activación.
- RLS en todas las tablas expuestas. El usuario solo podrá consultar sus pedidos/suscripciones; nunca escribir el estado pagado ni modificar su nivel.
- Solo una función de servidor privilegiada podrá confirmar el pago y conceder acceso, con privilegios mínimos y auditoría.
- No confiar en `user_metadata`, parámetros del navegador ni campos modificables por el cliente para asignar Premium.
- Rate limiting, validación de entradas, límites de tamaño, CORS restrictivo donde corresponda, logs sin datos sensibles y alertas de errores.
- Devolución/cancelación: revocar o ajustar el período conforme a la política contractual, sin borrar el historial contable/auditable.
- No guardar datos completos de tarjetas ni CVV. El cumplimiento PCI debe quedar en el ámbito del TPV alojado/proveedor conforme al contrato.

## 5. Requisitos legales antes de aceptar dinero

### 5.1 Titular y actividad

La web debe identificar de forma permanente al prestador real: nombre o razón social, NIF, domicilio, correo y demás datos exigibles. No publicar datos ficticios ni usar solo el nombre comercial como identidad jurídica.

Antes de comenzar una actividad económica debe revisarse con asesoría fiscal:
- Alta censal mediante modelo 036 antes del inicio de la actividad y definición correcta de actividad/epígrafe.
- Obligaciones de IVA e IRPF, facturación, libros y declaraciones periódicas, según la actividad y circunstancias reales.
- Encuadramiento en RETA si la actividad se desarrolla de forma habitual, personal, directa y lucrativa. La valoración depende de los hechos; no asumir que facturar poco o estar por debajo del SMI excluye automáticamente el alta.
- La fecha de inicio debe coordinarse con AEAT y TGSS; no aceptar pedidos pagados antes de tener resuelta la situación.

### 5.2 Comercio electrónico y consumidores

Antes del botón final de compra deben aparecer de forma clara:
- Identidad y contacto del prestador.
- Características y alcance real del servicio digital.
- Precio total, impuestos incluidos o desglose aplicable, periodicidad y duración.
- Si existe renovación automática, cuándo se cobra, cómo cancelar y qué ocurre al terminar el período.
- Medios de pago, requisitos técnicos, pasos de contratación, corrección de errores y lengua del contrato.
- Botón inequívoco de obligación de pago y confirmación de contratación en soporte duradero.
- Procedimiento accesible de atención, desistimiento, cancelación, reembolso y reclamaciones.

El plazo general de desistimiento para consumidores en contratación a distancia es de 14 días naturales, salvo excepción legal. Para iniciar inmediatamente el suministro de contenido digital y aplicar la excepción correspondiente se necesitan las casillas/consentimientos separados y expresos previstos por el art. 103.m TRLGDCU, el reconocimiento de la pérdida del derecho y la confirmación contractual exigida. No basta una cláusula genérica preseleccionada.

### 5.3 Privacidad y datos

- Completar la política de privacidad con responsable, finalidades, bases jurídicas, destinatarios/encargados, transferencias, conservación y derechos.
- Formalizar contratos de encargado de tratamiento con proveedores que accedan a datos.
- Minimizar los datos enviados a Redsys y a registros de auditoría.
- Definir conservación de facturas, contratos y evidencias conforme a obligaciones legales.
- Establecer procedimiento de brechas de seguridad y notificación a la autoridad de control cuando proceda.

### 5.4 Facturación e impuestos

Definir con asesoría la tributación correcta del servicio digital y el tratamiento del IVA antes de publicar el precio final. El precio visible de 40 €/mes no debe mantenerse como precio cobrable hasta aclarar si incluye impuestos y qué importe total pagará el consumidor. Emitir factura/justificante conforme a las obligaciones aplicables y conservar la evidencia de aceptación.

## 6. Documentación que debe solicitarse a Cajasur

En oficina o canal oficial de Kutxabank, solicitar:
- Alta de TPV Virtual para comercio electrónico y confirmación de elegibilidad del titular/actividad.
- Confirmación expresa de que admite suscripciones/membresías y si permite cobros recurrentes o solo pagos iniciados por el cliente.
- Activación de Bizum comercio en el TPV, si se desea ofrecerlo.
- Manual de integración Redsys correspondiente al producto contratado, entorno de pruebas, identificador de comercio/terminal y proceso de obtención/rotación de claves.
- URLs oficiales de notificación y retorno, requisitos de firma, operaciones de devolución y consulta/conciliación.
- Tarifas, comisión por operación, mantenimiento, plazos de liquidación, reservas y procedimiento de disputa/chargeback.
- Requisitos documentales y de identificación del titular que exige el banco.

La información pública de Kutxabank describe el TPV Virtual y contempla servicios para particulares y personas jurídicas residentes en España con capacidad para contratar, web, pedidos, precio total y atención al cliente; la aceptación concreta y el producto aplicable deben confirmarse con el banco. Redsys indica que la contratación se formaliza a través de la entidad financiera.

## 7. Plan de ejecución por fases

| Fase | Trabajo | Condición de salida |
|---|---|---|
| 0 | Mantener tienda sin cobro real y completar inventario | Checkout claramente inactivo |
| 1 | Regularización fiscal/legal y documentación del titular | Modelo 036/RETA cuando proceda y revisión profesional |
| 2 | Contratación TPV Cajasur y recepción de manual/credenciales de pruebas | Contrato y entorno sandbox habilitados |
| 3 | Diseñar migración SQL, RLS y Edge Functions | Revisión de seguridad y pruebas automatizadas |
| 4 | Integración sandbox: aprobados, denegados, duplicados, firma incorrecta, importe manipulado, timeout, devolución | Todas las pruebas críticas superadas |
| 5 | Revisión legal final de textos, checkout, emails y facturas | Aprobación del titular/asesoría |
| 6 | Activación de producción controlada | Aprobación bancaria y autorización expresa del titular |

## 8. Bloqueos actuales

- [ ] Titular legal y NIF verificados para publicación.
- [ ] Domicilio y contacto de atención al cliente.
- [ ] Confirmación de alta censal y encuadramiento en Seguridad Social cuando proceda.
- [ ] Criterio fiscal del precio de 40 €/mes e impuestos.
- [ ] Condiciones definitivas: renovación, desistimiento, acceso inmediato, cancelación y reembolso.
- [ ] Contrato TPV Virtual Cajasur/Kutxabank.
- [ ] Confirmación de pagos recurrentes y Bizum comercio.
- [ ] Credenciales y manual oficial Redsys de sandbox.
- [ ] Revisión de privacidad, contratos de encargados y conservación.
- [ ] Pruebas y revisión de seguridad completas.

**Regla de bloqueo:** mientras haya casillas pendientes, el frontend debe seguir indicando «Pagos próximamente» y no debe crear pedidos cobrables, aceptar transferencias como pago de suscripción ni conceder Premium por una acción del usuario.

## 9. Fuentes oficiales de referencia

- Kutxabank — TPV Virtual: https://portal.kutxabank.es/cs/Satellite/kb/es/empresas/ampliacion-de-informacion-sobre-tpv-virtual/generico
- Kutxabank — TPV y medios de pago: https://clientes.kutxabank.es/es/negocios/para-tu-negocio/tpv.html
- Redsys — documentación operativa de autorización: https://pagosonline.redsys.es/desarrolladores-inicio/documentacion-operativa/autorizacion/
- Redsys — contratación a través de entidades financieras: https://redsys.es/contacto
- AEAT — Modelo 036: https://sede.agenciatributaria.gob.es/Sede/ayuda/modelos-036-037.html
- LSSI-CE, Ley 34/2002: https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758
- TRLGDCU, Real Decreto Legislativo 1/2007: https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555
- Seguridad Social — definición de actividad por cuenta propia: https://www.seg-social.es/wps/portal/wss/internet/FAQ/48414

---
**Control de versión:** v1.5. Actualizar a v2.0 o siguiente revisión .5 según el protocolo de versiones del proyecto; no sobrescribir una revisión publicada sin incrementar versión.
