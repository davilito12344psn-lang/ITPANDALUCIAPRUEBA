# Activación final del asistente IA

La interfaz, la Edge Function y la búsqueda web están desplegadas. La función necesita una clave privada de OpenAI en el entorno de Supabase para poder generar respuestas. **No se debe poner esa clave en HTML, JavaScript, GitHub ni en mensajes públicos.**

## Paso pendiente de configuración

1. Crear una clave de API para un proyecto de OpenAI desde [API keys de OpenAI](https://platform.openai.com/api-keys). Conviene usar un proyecto y una clave separados para esta web y establecer límites de gasto/alertas en OpenAI.
2. Abrir [Supabase → Edge Function Secrets](https://supabase.com/dashboard/project/mlfdqdroqtzptfjbgbjt/functions/secrets).
3. Añadir exactamente:
   - **Name:** `OPENAI_API_KEY`
   - **Value:** la clave privada recién creada
4. Guardar el secreto. No es necesario volver a desplegar la función tras guardar el secreto.
5. Abrir la web publicada y probar el botón «¿Necesitas ayuda?» con estas consultas:
   - «No encuentro la calculadora de ITP de vivienda».
   - «Explícame qué datos necesito para el Modelo 303 del cuarto trimestre de 2026».
   - «¿Qué documentación necesito para una ayuda de incorporación de jóvenes agricultores?».
   - «La calculadora Premium no me deja entrar; ¿qué compruebo?».
6. Comprobar que las respuestas incluyen pasos y fuentes oficiales cuando la consulta trate normativa vigente. Revisar los registros de la función si aparece un error 401, 429, 502 o 503.

## Cómo funciona y medidas incorporadas

- El navegador llama a `itprf-site-assistant`; la clave privada de OpenAI solo se lee en el servidor.
- La función valida el origen de GitHub Pages y exige la clave pública de Supabase en la cabecera `apikey`. La función está desplegada con `verify_jwt = false` porque la clave pública moderna de Supabase no es un JWT; la comprobación propia se realiza dentro de la función.
- Límite inicial: 8 consultas por minuto y dirección detectada por instancia, 2.000 caracteres por consulta, historial acotado y respuesta limitada. Es una protección básica; para uso público con tráfico alto conviene añadir CAPTCHA y rate limiting persistente.
- Para cuestiones tributarias actuales utiliza búsqueda web y se le instruye que priorice AEAT, BOE, Junta de Andalucía y otras sedes oficiales, cite fuentes y no invente datos.
- No se debe introducir en el chat DNI/NIE, contraseñas, códigos de verificación, cuentas bancarias ni documentos.
- La política de privacidad incluye el tratamiento del texto de la consulta, mensajes recientes y contexto de la página. Antes de explotación comercial debe revisarse la base jurídica, los encargos de tratamiento, transferencias y conservación aplicables.

## Estado

- Interfaz compartida: integrada mediante `app.js` en las páginas principales.
- Edge Function `itprf-site-assistant`: desplegada, versión 4.
- Búsqueda web: configurada con `gpt-5-search-api`.
- Auditoría estática y prueba de rechazo de llamadas sin clave: superadas en GitHub Actions.
- Pendiente para declarar el agente plenamente operativo: configurar `OPENAI_API_KEY` y completar una prueba real de conversación en la web publicada.
