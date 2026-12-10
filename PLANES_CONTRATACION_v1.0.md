# Planes y solicitudes de contratación · v1.0

## Publicación web
- Página comercial: `planes.html`
- Antigua ruta Premium: `premium.html` redirige a `planes.html`
- Formulario: `planes.js`
- Condiciones: `condiciones-premium.html`
- Aviso de privacidad: `privacidad.html`
- Panel propietario: `cuenta.html` + `app.js`

## Supabase
Proyecto: `mlfdqdroqtzptfjbgbjt`

Tabla: `public.plan_requests`
- RLS activado.
- Acceso directo de anon y authenticated revocado y bloqueado mediante política denegatoria.
- Lectura y escritura exclusivamente desde Edge Functions con service_role.
- Estado inicial: `pendiente`; resoluciones: `aprobada` o `rechazada`.

Funciones:
- `plan-requests-submit`: valida y registra solicitudes; intenta notificar al propietario por Resend.
- `plan-requests-admin`: exige sesión válida, MFA AAL2 y pertenencia a `owner_registry`; permite listar y resolver solicitudes.

Destinatario de avisos: `franciscodavidloresnevado1999@gmail.com`.

## Bloqueo de recepción pública
La función `plan-requests-submit` exige la variable de entorno `PLAN_REQUESTS_ENABLED=true`. No se ha habilitado porque faltan los datos legales completos del responsable y la validación definitiva de la política de privacidad. Mantenerla desactivada hasta completar esos datos.

Para notificación por correo se requieren también `RESEND_API_KEY` y `RESEND_FROM_EMAIL` válidos en los secretos de Edge Functions. La solicitud se almacena antes de intentar enviar el correo; el correo no sustituye al registro en el panel.

## Pagos
- Transferencia bancaria manual: pendiente de incorporar los datos bancarios verificados del titular.
- Bizum profesional: próximamente; no se utiliza Bizum personal.
- Tarjeta: en desarrollo.
- No hay cobro automático ni activación automática de planes.
- La aprobación de una solicitud no cambia por sí sola el rango del usuario.

## Pendiente antes de abrir contratación
1. Identidad legal del titular (nombre/razón social), NIF y domicilio.
2. Confirmación fiscal de precios y desglose de impuestos.
3. Completar y validar privacidad, canal de derechos y conservación.
4. Definir límites de usuarios/clientes del plan Gestoría.
5. Incorporar cuenta bancaria de titularidad verificada.
6. Verificar secretos y dominio remitente de Resend.
7. Probar envío real, recepción de correo, revisión desde cuenta propietaria y trazabilidad de estados.
