# Activar el correo de bienvenida de ITPRF ANDALUCÍA

## Estado
- La Edge Function `auth-welcome-email` está desplegada en el proyecto Supabase de producción.
- La función valida la firma del Auth Send Email Hook con `SEND_EMAIL_HOOK_SECRET`.
- Envía el correo mediante Resend y contempla registro, recuperación, invitación, magic link, cambio de correo y reautenticación.
- El correo de registro incorpora el agradecimiento, confirmación de dirección y el resumen de planes publicado en `planes.html`.
- **El envío no queda activo hasta completar los secretos y activar el Auth Hook en Supabase.**

## 1. Preparar el remitente
1. Crear/acceder a una cuenta en Resend.
2. Añadir y verificar un dominio que controle ITPRF ANDALUCÍA.
3. Crear una API key con permiso de envío.
4. Definir un remitente del dominio verificado, por ejemplo `ITPRF ANDALUCÍA <cuenta@TU-DOMINIO>`. No utilizar un dominio de ejemplo ni una dirección que no se controle.

## 2. Configurar secretos en Supabase
En Supabase Dashboard → Edge Functions → Secrets, añadir:
- `RESEND_API_KEY`: API key de Resend.
- `RESEND_FROM_EMAIL`: remitente exacto verificado en Resend.
- `SEND_EMAIL_HOOK_SECRET`: secreto generado en el paso 3, con el formato completo `v1,whsec_...`.

No guardar estos valores en GitHub, HTML, JavaScript del navegador ni documentación pública.

## 3. Activar el Auth Hook
1. Abrir Supabase Dashboard → Authentication → Hooks.
2. Crear un **Send Email Hook** de tipo HTTPS.
3. URL: `https://mlfdqdroqtzptfjbgbjt.supabase.co/functions/v1/auth-welcome-email`.
4. Generar el secreto del hook y copiarlo completo.
5. Guardar ese secreto como `SEND_EMAIL_HOOK_SECRET` en Edge Functions → Secrets.
6. Activar y guardar el hook.

Este hook sustituye el envío de correos de Auth de Supabase. La función contiene plantillas para los flujos habituales de registro, recuperación, invitación, enlace de acceso, cambio de correo y reautenticación; no activar el hook hasta que el remitente y los tres secretos estén configurados.

## 4. Prueba de aceptación
- Crear una cuenta de prueba con un correo controlado.
- Confirmar que llega el mensaje de registro y que el enlace verifica la cuenta y devuelve a la web.
- Solicitar recuperación de contraseña y comprobar que el enlace sigue funcionando.
- Comprobar invitación, enlace de acceso, cambio de correo y reautenticación según estén habilitados.
- Revisar entregabilidad, spam y eventos en Resend.
- No utilizar cuentas reales de clientes para la primera prueba.

## Planes incluidos en el correo
Los nombres, precios y descripciones se mantienen alineados con `planes.html`: acceso gratuito, Particular, Premium, Autónomo, Profesional y Gestoría. Se explica también que las compras individuales requieren verificación manual y que no existe pasarela de pago automática confirmada.

## Referencias oficiales
- Supabase Send Email Hook: https://supabase.com/docs/guides/auth/auth-hooks/send-email-hook
- Ejemplo oficial Supabase + Resend: https://supabase.com/docs/guides/functions/examples/auth-send-email-hook-react-email-resend
- Resend: https://resend.com/docs
