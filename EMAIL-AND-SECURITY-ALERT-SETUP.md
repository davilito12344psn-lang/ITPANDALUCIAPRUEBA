# Configuración de correo y alertas de seguridad

Esta configuración separa el correo de consultas de los avisos de auditoría. Ningún secreto debe guardarse en GitHub como texto, en HTML ni en JavaScript público.

## 1. Crear y verificar el remitente en Resend
1. Crear una cuenta en [Resend](https://resend.com/).
2. Añadir un dominio propio que controles y publicar los registros DNS SPF, DKIM y DMARC que indique Resend.
3. Verificar el dominio.
4. Crear una API key con permisos de envío.
5. Elegir un remitente del dominio verificado, por ejemplo `avisos@TU-DOMINIO`. No usar Gmail como remitente si Resend no lo ha verificado.

## 2. Configurar Supabase Edge Function Secrets
En Supabase Dashboard → Project Settings → Edge Functions → Secrets, añadir:
- `RESEND_API_KEY`: API key de Resend.
- `RESEND_FROM_EMAIL`: remitente verificado, por ejemplo `ITPRF Andalucía <avisos@TU-DOMINIO>`.

La función `notify-owner` enviará consultas autenticadas a `davilito12344psn@gmail.com`, identificando el rango y usando el correo verificado del usuario como dirección de respuesta.

## 3. Activar alertas automáticas de GitHub
En GitHub → Repository → Settings → Secrets and variables → Actions → New repository secret, crear `RESEND_API_KEY` y `RESEND_FROM_EMAIL`.
El workflow `.github/workflows/security-alert-email.yml` enviará un correo al propietario cuando falle el workflow de auditoría de seguridad en la rama principal. Una auditoría fallida es una señal para revisar, no una prueba automática de intrusión.

## 4. Alcance de las alertas
- Cubierto al configurar los secretos: fallo de las pruebas automáticas de seguridad en GitHub.
- Cubierto al configurar los secretos de Supabase: consultas enviadas desde el formulario autenticado.
- No cubierto automáticamente: cualquier ataque o anomalía en todo el tráfico de Supabase. Para eso hay que conectar un sistema de monitorización que consuma los logs y genere alertas.
- No se envían correos mientras falten los secretos y el dominio remitente no esté verificado.

## 5. Protección de contraseñas filtradas
En Supabase Dashboard → Authentication → Settings → Password Security, activar **Leaked password protection** y establecer longitud mínima de 12 caracteres. La protección contra contraseñas filtradas requiere un plan Supabase Pro o superior según la documentación actual. La auditoría debe quedar sin esta advertencia antes de producción.

Documentación: [Supabase password security](https://supabase.com/docs/guides/auth/password-security), [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Resend domains](https://resend.com/docs/dashboard/domains/introduction).
