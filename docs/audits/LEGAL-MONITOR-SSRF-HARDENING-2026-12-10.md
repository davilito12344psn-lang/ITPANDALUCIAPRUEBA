# Hardening SSRF y abuso de recursos — legal-normative-monitor

Fecha: 10-12-2026  
Proyecto desplegado: STAGING `yfshrpzfvmrrpwscjhjz`  
Función: `legal-normative-monitor`  
Versión desplegada: **v3 ACTIVE** (`verify_jwt=false`, autenticación propia por token secreto)  
Producción: sin cambios.

## Riesgo identificado

La función leía `source_url` desde `legal_normative_sources` y la pasaba directamente a `fetch()`. Aunque la tabla está restringida al backend, un valor malicioso introducido por una cuenta privilegiada, una importación comprometida o una futura vulnerabilidad de escritura podía convertir el monitor en un vector SSRF. Además, los redireccionamientos automáticos podían llevar la petición a un destino distinto del inicialmente revisado.

La versión anterior también consumía la cuota por IP antes de validar el token del monitor, permitiendo que peticiones sin credencial consumieran el presupuesto de solicitudes. El cuerpo JSON no tenía límite propio.

## Controles implementados

1. **Allowlist exacta de siete hosts oficiales** observados en las fuentes activas de producción: BOE, AEAT, Araba, Bizkaia, Gipuzkoa y Ministerio de Inclusión.
2. **Solo HTTPS**, sin credenciales embebidas, sin puertos no estándar y con longitud máxima de URL.
3. **Redirecciones manuales**, máximo tres saltos. Cada destino de redirección vuelve a pasar por la allowlist antes de realizar otra petición.
4. **Tamaño máximo de respuesta de fuente: 12 MiB**, evitando descargas ilimitadas.
5. **Tamaño máximo de cuerpo de petición: 2 KiB**, con lectura limitada del stream y rechazo de JSON inválido o excesivo.
6. **Token validado antes del rate limit**, con longitud máxima de 512 caracteres y timeout de 5 segundos en la validación.
7. Se conserva el rate limit persistente por IP, con HMAC calculado usando el secreto de servicio del entorno.
8. Se incorporó `source-security.ts` y pruebas Deno para URLs oficiales, destinos arbitrarios, IP privadas/metadatos, HTTP, credenciales y puertos no estándar.
9. El workflow de verificación ahora incluye comprobación de tipos y pruebas del helper para esta función.

## Verificación realizada

- La herramienta de despliegue devolvió `status=ACTIVE`, `version=2`, `verify_jwt=false`.
- Lectura posterior del código desplegado confirmó:
  - allowlist activa;
  - validación del token antes de consumir cuota;
  - redirecciones en modo manual;
  - límite de cuerpo y respuesta.
- Prueba local con Node 22.16 y `--experimental-strip-types` ejecutada sobre el archivo TypeScript real `source-security.ts`: **7 hosts oficiales aceptados y 8 formas de URL insegura rechazadas**.
- No se ejecutó todavía el test runner Deno ni se obtuvo una ejecución de GitHub Actions en esta sesión; el workflow queda preparado para ello.
- No se pudo hacer una ejecución autenticada de extremo a extremo porque STAGING no tiene las tablas y funciones RPC del monitor ni una credencial de monitor de prueba.

## Limitaciones y siguientes pasos

- El BOE diario se consulta mediante una URL fija oficial, no controlada por la tabla; también pasa por la misma validación de host, redirecciones manuales y límite de respuesta.
- Si una fuente oficial cambia de dominio, el monitor la rechazará de forma segura hasta revisar y ampliar la allowlist.
- La ausencia de una prueba autenticada no permite declarar funcionalidad integral verificada.
- Repetir las pruebas de integración cuando se complete el esquema de STAGING y se disponga de un token de pruebas no productivo.

## Reversión

La versión anterior del monitor era v1. La versión v3 puede revertirse desde el historial de despliegues de Edge Functions si una fuente oficial legítima deja de funcionar. No se modificaron tablas, registros, secretos ni funciones de producción.
