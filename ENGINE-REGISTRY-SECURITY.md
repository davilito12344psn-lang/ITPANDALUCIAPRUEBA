# ENGINE REGISTRY & SECURITY CONTROL (ERSC)

## Estado real de implantación

- Repositorio: `davilito12344psn-lang/ITPANDALUCIAPRUEBA`.
- Rama aislada: `feature/engine-registry-security-20261210`.
- Pull Request: #100, borrador, sin fusionar.
- Supabase STAGING: `ITP-ANDALUCIA-STAGING-ISD` (`yfshrpzfvmrrpwscjhjz`).
- Supabase PRODUCCIÓN: `ITP ANDALUCIA` (`mlfdqdroqtzptfjbgbjt`).
- **Producción no ha recibido migraciones, funciones, cambios de interfaz ni despliegues de esta tarea.**
- Los despliegues y cambios de base de datos descritos abajo se han hecho únicamente en STAGING.

## Registro de motores y fuentes

- Catálogo privado: 28 motores (27 funciones productivas y la API ERSC exclusiva de STAGING).
- Las 28 entradas tienen ahora una ruta de código localizada en el repositorio.
- Se recuperaron cinco fuentes que estaban desplegadas pero no versionadas en el repositorio: tres monitores tributarios y los dos endpoints de solicitudes de plan.
- Las fuentes recuperadas se contrastaron con el código desplegado. No se asignaron versiones históricas inventadas.
- Los números de despliegue de Supabase se guardan separados de las versiones semánticas MAJOR.MINOR.PATCH.
- Los motores aún pendientes de auditoría funcional conservan el estado `inventory_pending`; no se declaran estables por tener código localizado.

## Componentes desplegados en STAGING

1. Esquema privado `engine_control`, fuera de los esquemas expuestos de la API.
2. Existe además `premium-isd-calculate` en STAGING v5 con gateway JWT activo; su huella de artefacto está registrada, pero todavía no se ha vinculado a un commit de origen concreto.
3. Registro, historial append-only, allowlist privada del propietario y eventos de límite de solicitudes.
4. RLS habilitado; `anon` y `authenticated` sin acceso directo a las tablas privadas. La cuota del asistente usa un esquema `private` separado, sin permisos directos ni siquiera para `service_role`; solo la RPC `SECURITY DEFINER` puede modificar sus contadores.
5. RPC administrativas con `SECURITY DEFINER`, `search_path = ''` y ejecución concedida solo a `service_role`.
6. Las RPC de servidor ya no dependen de la claim heredada `request.jwt.claim.role`: la autorización se basa en los privilegios EXECUTE exclusivos de `service_role`, y las operaciones del registro exigen además el UUID del propietario en la allowlist.
7. Edge Function `engine-registry`: Supabase STAGING v4. Valida el JWT del proyecto Auth de PRODUCCIÓN, MFA AAL2 y allowlist privada de STAGING. El gateway JWT se desactiva en STAGING únicamente porque la función valida el token de PRODUCCIÓN internamente.
8. Edge Function `itprf-site-assistant`: STAGING v8. Límite compartido persistente de 8 solicitudes por IP/minuto, 40 globales/minuto y 500 globales/día; IP pseudonimizada mediante HMAC con clave de servidor, sin guardar la IP original; lectura JSON en streaming limitada a 16 KB; respuesta del proveedor limitada a 64 KB y timeout; origen exacto obligatorio; respuestas locales para preguntas frecuentes y derivación a revisión humana si no hay clave de IA. Se ignora `X-Forwarded-For`.
9. Edge Function `plan-requests-submit`: STAGING v4. Límite persistente de 5 intentos por IP y hora; HMAC de IP, origen exacto, honeypot, validación de aceptación de privacidad y cuerpo limitado. El correo de notificación se lee de `OWNER_NOTIFICATION_EMAIL`, no está escrito en el código. La función permanece deshabilitada si no se activa expresamente mediante su variable de entorno.
10. Copia STAGING de `admin-moderation`: v1, con gateway JWT activo, sesión, MFA AAL2, control de propietario/administrador, límite persistente de 60 acciones por actor cada cinco minutos y cuerpo limitado en streaming.
11. Copia STAGING de `site-activity`: v1, con gateway JWT activo y lectura del cuerpo en streaming limitada a 12 KB.
12. Copia STAGING de `site-visitor`: v1, sin JWT de gateway pero con origen exacto, clave pública permitida, cuota HMAC persistente por IP y global, cuerpo en streaming limitado a 2 KB y hash HMAC del identificador de visita.
13. Copia STAGING de `owner-dashboard`: v1, con validación interna de JWT, MFA AAL2, allowlist de propietario, suspensión y cuota HMAC persistente de 30 operaciones por propietario cada cinco minutos. La función vincula el registro al usuario autenticado y exige MFA AAL2 para consultar actividad administrativa.
12. Copias STAGING de `boe-modelo303-monitor`, `legal-normative-monitor` y `official-tax-pages-monitor`: v1 cada una. Límite persistente de 30 intentos por IP cada cinco minutos, con HMAC y sin confiar en `X-Forwarded-For`.
13. En STAGING, `verify_boe_modelo303_monitor_token` es un stub de denegación total: no acepta ningún token. No se ha copiado el secreto de producción. Ese stub se creó directamente en STAGING y **no forma parte de ninguna migración de producción**.
14. La interfaz del panel consulta el manifiesto de versiones y distingue versión SemVer de código, versión de despliegue Supabase y metadatos separados de PRODUCCIÓN/STAGING.

## Versionado automático

- Workflow: `.github/workflows/automatic-versioning.yml`.
- En cada PR hacia `main`, el workflow calcula una vista previa de los incrementos sin publicar ni modificar el manifiesto.
- Al integrar cambios en `main`, incrementa automáticamente la versión del sitio, de cada motor afectado, de la base de datos cuando cambia una migración SQL y de la plataforma cuando cambia `supabase/config.toml`.
- Clasificación: cambios ordinarios y `fix` incrementan PATCH; `feat` incrementa MINOR; `!` o `BREAKING CHANGE` incrementa MAJOR.
- Un cambio en varios archivos del mismo motor dentro de una misma integración genera un solo incremento de versión para ese motor.
- Calcula SHA-256 determinista del conjunto de archivos del motor, del sitio, de las migraciones SQL o de la configuración de plataforma; registra commit, fecha, número de release y tipo de incremento en `versions/manifest.json`.
- La recuperación de una fuente que faltaba, sin cambio funcional, se registra como línea base y no inventa un release. Si esa fuente también se endurece o modifica, sí se programa un incremento.
- El panel ya no solicita introducir manualmente versiones o hashes y muestra las versiones de web, plataforma y base de datos.
- **Límite importante:** el manifiesto versiona el código del repositorio. El workflow todavía no despliega funciones a Supabase ni sincroniza automáticamente el registro privado de STAGING/PRODUCCIÓN. Esa sincronización requiere un pipeline de despliegue con secreto limitado y controles de aprobación.

## Auditoría de endpoints sin JWT de gateway

Se han identificado siete endpoints productivos con `verify_jwt=false`, además de la API ERSC de STAGING:

- Los tres monitores tributarios exigen un token secreto de 64 caracteres verificado contra Vault mediante una RPC que no pueden ejecutar `anon` ni `authenticated`. En el código endurecido se añade limitación persistente por IP antes de verificar el token.
- `owner-dashboard` valida JWT, MFA AAL2 y titularidad del CREADOR dentro de la función; ahora añade cuota persistente por propietario.
- `site-visitor` es un endpoint de analítica pública con origen y clave pública permitidos, cuota HMAC persistente y cuerpo limitado.
- El asistente y el formulario de solicitudes son endpoints públicos por diseño. Sus versiones endurecidas se han desplegado solo en STAGING.
- `plan-requests-admin` y `site-activity` conservan `verify_jwt=true`, validación de sesión, MFA AAL2 para operaciones administrativas y comprobación de `owner_registry`.
- La configuración de producción no incluye la función `engine-registry`, que es exclusiva de STAGING.

## Pruebas y verificaciones

- Versionado: 18 comprobaciones unitarias de SemVer, clasificación y recuperación de línea base superadas.
- Sintaxis JavaScript de `administracion.js` y del generador de versiones validada en CI.
- Auditoría estática de seguridad superada en ejecuciones anteriores; se está repitiendo tras los últimos cambios.
- Asistente: cuotas compartidas verificadas en la función SQL; límites de 8 por IP/minuto, 40 globales/minuto y 500/día; RLS y permisos verificados. El helper HMAC y la lectura limitada en streaming están versionados junto al motor.
- Formulario: prueba SQL transaccional, 5 solicitudes permitidas y la 6.ª bloqueada; RLS y permisos verificados.
- Monitores: prueba SQL transaccional, 30 solicitudes permitidas y las siguientes bloqueadas, por separado para cada monitor.
- Moderación: prueba SQL transaccional, 60 operaciones permitidas y las siguientes bloqueadas; RLS activo y RPC solo ejecutable por `service_role`.
- Site visitor: prueba SQL transaccional, 60 solicitudes permitidas y la 61.ª bloqueada; límites globales de 1.000/minuto y 20.000/día.
- Owner dashboard: prueba SQL transaccional, 30 operaciones permitidas y la 31.ª bloqueada; RLS y RPC solo ejecutable por `service_role`.
- La primera prueba HTTP de los monitores detectó una incompatibilidad entre la claim JWT heredada y las nuevas claves secretas de Supabase. Se corrigieron las RPC para depender de los privilegios EXECUTE exclusivos de `service_role`. La prueba HTTP posterior pasó: 30 solicitudes sin token recibieron 401 y la número 31 recibió 429, para cada monitor.
- Las pruebas HTTP del asistente han confirmado rechazo de origen no autorizado (403) y clave de aplicación incorrecta (401).
- Las pruebas HTTP del formulario han confirmado rechazo de origen no autorizado (403) y fallo cerrado sin crear solicitudes (503 cuando el servicio permanece deshabilitado).
- La auditoría estática de seguridad y todas las pruebas HTTP de STAGING pasaron en CI en la revisión `0fe32b74e3b742812802b80fa0105b9b8f23ffdf`.
- CodeQL JavaScript/TypeScript también terminó correctamente en esa revisión.
- La vista previa del versionado automático pasó en CI: predice PATCH para los motores modificados y la web; `plan-requests-admin` se registra como línea base recuperada sin incremento ficticio. La vista previa no publica el manifiesto porque la PR aún no está fusionada.
- Las nuevas pruebas HTTP de site-visitor y owner-dashboard están añadidas al workflow de CI; queda pendiente la ejecución de la última revisión.
- La prueba de navegador con la sesión real del propietario y MFA AAL2 aún no se ha completado.
- La PR #100 sigue en borrador y GitHub informa conflictos de integración (`mergeable_state=dirty`); hay que reconciliar la rama con `main` antes de fusionar.

## Pendiente antes de promocionar

1. Resolver los conflictos de la PR #100 con `main` y revisar el diff completo.
2. Completar la prueba real de navegador con el propietario y MFA AAL2.
3. Configurar `OWNER_NOTIFICATION_EMAIL` como secreto de entorno antes de desplegar el formulario endurecido en PRODUCCIÓN.
4. Aplicar las migraciones de limitación persistente a PRODUCCIÓN y desplegar los monitores, asistente y formulario endurecidos, conservando intacta la verificación Vault real de PRODUCCIÓN. Nunca promover el stub de denegación de STAGING.
5. Conectar el manifiesto automático con los despliegues reales de Supabase mediante un pipeline autenticado, con secretos de alcance mínimo, pruebas y aprobación.
6. Anclar periódicamente el último hash fuera de Supabase en almacenamiento inmutable/WORM con credenciales separadas.
7. No fusionar ni desplegar a producción sin aprobación expresa.

## Límites de seguridad

La cadena SHA-256 dentro de la misma base de datos detecta alteraciones de filas y cambios de secuencia, pero no protege frente a un administrador de base de datos con privilegios suficientes que reescriba datos, funciones y hashes. El anclaje externo WORM es necesario para una evidencia resistente a un administrador comprometido.
