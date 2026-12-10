# Revisión de registros de seguridad — últimas 24 horas

Fecha de consulta: 10-12-2026  
Proyecto: producción `mlfdqdroqtzptfjbgbjt`  
Consulta exclusivamente de lectura.

## Edge Functions

En varias rutas se observaron peticiones sin autenticación que recibieron HTTP 401. La fuente de red aparece como redes cloud de Microsoft; no se atribuye identidad ni intención al origen, porque ese dato por sí solo no permite distinguir monitorización automatizada, pruebas o actividad maliciosa. No se bloquearon rangos de IP.

En el grupo de peticiones no autenticadas consultado no se observaron respuestas 2xx. El endpoint público del asistente registró respuestas 400 por solicitudes inválidas y 413 por solicitudes demasiado grandes, compatibles con sus validaciones de entrada.

El monitor normativo registró respuestas 200 de su proceso programado y seis respuestas 546 con `WORKER_RESOURCE_LIMIT`, asociadas a llamadas de cron/pg_net. Esto no demuestra intrusión; sí identifica un problema de consumo de recursos y fiabilidad que debe optimizarse antes de promover una versión endurecida a producción.

También apareció un único HTTP 520 en un cálculo Premium, sin repetición suficiente para clasificarlo como incidente. Se mantiene como observación.

## Auth

En el agregado de auditoría de Auth de las últimas 24 horas se observaron eventos de inicio de sesión, renovación y revocación de tokens, además de desafíos MFA. No apareció un evento de inicio de sesión fallido en el agregado consultado. No se incluyen correos, identificadores, direcciones IP ni datos personales de las cuentas.

## Conclusión

- Se observan intentos sin autenticación y las rutas protegidas consultadas responden 401.
- No hay evidencia en este muestreo de acceso no autenticado exitoso.
- No se puede afirmar que no haya habido intrusión: los registros consultados son una ventana limitada y no sustituyen análisis forense.
- Prioridad de fiabilidad/seguridad: reducir el trabajo por invocación de `legal-normative-monitor` y corregir los seis eventos `WORKER_RESOURCE_LIMIT`.
- No se bloquearon redes cloud ni se alteraron datos, sesiones o configuración de producción.
