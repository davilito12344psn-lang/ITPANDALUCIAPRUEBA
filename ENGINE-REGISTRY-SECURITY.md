# ENGINE REGISTRY & SECURITY CONTROL (ERSC)

## Estado real de implantación
- Repositorio: `davilito12344psn-lang/ITPANDALUCIAPRUEBA`.
- Rama aislada: `feature/engine-registry-security-20261210`.
- Supabase STAGING: `ITP-ANDALUCIA-STAGING-ISD` (`yfshrpzfvmrrpwscjhjz`).
- Supabase PRODUCCIÓN: `ITP ANDALUCIA` (`mlfdqdroqtzptfjbgbjt`).
- Producción no ha recibido migraciones, funciones, cambios de interfaz ni despliegues de esta tarea.
- La interfaz y los archivos SQL están en la rama de trabajo, no en `main`.

## Componentes desplegados en STAGING
1. Esquema dedicado `engine_control`, fuera de los esquemas expuestos de la API.
2. Tablas `registry`, `release_history`, `owner_allowlist` y `request_events`.
3. RLS habilitado en las cuatro tablas, sin políticas cliente.
4. Privilegios revocados a `PUBLIC`, `anon` y `authenticated`; acceso operativo reservado a `service_role`.
5. RPC públicas con `SECURITY DEFINER`, `search_path = ''` y ejecución concedida exclusivamente a `service_role`.
6. Edge Function `engine-registry`, versión 4, activa en STAGING.
9. La Edge Function valida explícitamente la sesión contra el Auth de PRODUCCIÓN, verifica MFA AAL2 y compara el UUID autenticado con la allowlist privada de STAGING. Se desactiva la verificación JWT del gateway STAGING únicamente porque el token pertenece al proyecto Auth de PRODUCCIÓN; la función realiza su propia validación criptográfica/servidor mediante `auth.getUser(token)` y comprueba AAL2 antes de cualquier operación.
10. La allowlist de STAGING se ha inicializado a partir de la identidad protegida del propietario de PRODUCCIÓN. Ninguna otra cuenta queda autorizada.
11. CORS limitado al origen GitHub Pages del sitio, respuestas `no-store`, límites de cuerpo, validación de entradas y respuestas de error sin detalles internos.
12. Límite persistente de 30 operaciones por propietario en cinco minutos.
13. La interfaz del panel de administración solo muestra ERSC al CREADOR con MFA verificado y llama exclusivamente a la Edge Function de STAGING.

## Integridad y versionado
- Formato semántico MAJOR.MINOR.PATCH.
- El workflow `automatic-versioning.yml` incrementa automáticamente la versión del sitio y de cada Edge Function modificada al integrar cambios en `main`.
- Clasificación automática: `fix` y cambios ordinarios incrementan PATCH; `feat` incrementa MINOR; `!` o `BREAKING CHANGE` incrementa MAJOR.
- El workflow calcula SHA-256 determinista del conjunto de archivos del motor o del sitio, registra commit, fecha y contador de release, y actualiza `versions/manifest.json`.
- El panel del propietario consulta ese manifiesto y muestra la versión de código; se han eliminado los prompts de incremento manual.
- La versión SemVer del manifiesto es el registro de código. El número de despliegue de Supabase se conserva separado como `platform_version`.
- El contador de release se incrementa automáticamente cuando cambia la versión.
- Se rechazan retrocesos de versión.
- Cada incremento de versión exige un commit nuevo y un SHA-256 de artefacto nuevo; se rechazan los valores ausentes, repetidos o mal formados.
- Cambiar commit o SHA-256 sin incrementar versión es rechazado.
- Cada alta, versión, cambio de estado o metadatos genera un evento de historial.
- El historial es append-only: UPDATE y DELETE están bloqueados por trigger.
- Cada evento contiene un SHA-256 y el hash del evento anterior; el bloqueo transaccional serializa el encadenamiento.
- No se permite borrar motores: deben marcarse como obsoletos o deshabilitados.
- El estado `stable` está bloqueado hasta disponer de un flujo de release verificable; no se puede declarar estable desde el panel actual.
- Los motores nuevos comienzan en `0.0.0` y `inventory_pending`. No se inventan versiones históricas.

## Pruebas ejecutadas
- Inserción y actualización de prueba en una transacción revertida: creó versión `0.0.0`, la elevó a `0.0.1`, incrementó release de 1 a 2 y generó hashes SHA-256 de 64 caracteres enlazados correctamente. La transacción se revirtió: no quedaron registros ficticios.
- Verificación de permisos: las cuatro tablas tienen RLS activo; `anon` y `authenticated` carecen de SELECT; `service_role` tiene los permisos de servidor necesarios.
- Verificación de funciones: `anon` y `authenticated` no pueden ejecutar las RPC administrativas; `service_role` sí.
- Supabase Security/Health/Performance checks completados. No hay hallazgos de severidad warning/critical en el último chequeo. Permanecen avisos informativos de RLS sin políticas (intencional: no hay acceso cliente) y algún índice sin uso inicial.
- La Edge Function `engine-registry` está activa en versión de despliegue 4 en STAGING. No se ha realizado aún una prueba de navegador autenticada extremo a extremo.
- El generador de versiones incluye pruebas de SemVer, clasificación automática y recuperación de fuentes sin incremento ficticio; se ejecuta en el workflow de auditoría.
- Limitador persistente del asistente: prueba transaccional 8 permitidas y la 9.ª bloqueada; RLS activo, `anon` y `authenticated` sin permisos y RPC solo para `service_role`.
- Limitador del formulario: prueba transaccional 5 permitidas y la 6.ª bloqueada; RLS activo, `anon` y `authenticated` sin permisos y RPC solo para `service_role`.
- Auditoría de las seis funciones con `verify_jwt=false`: cinco endpoints productivos tienen justificación funcional; los monitores usan un token de 64 caracteres verificado contra Vault mediante RPC no ejecutable por `anon` ni `authenticated`; el asistente y el formulario son públicos por diseño y se han endurecido únicamente en STAGING.
- `plan-requests-admin` mantiene `verify_jwt=true`, valida sesión, MFA AAL2 y pertenencia a `owner_registry`.

## Pendiente antes de promocionar
1. Probar el panel en navegador con la sesión real del propietario y MFA AAL2.
2. Reconciliar las 5 funciones desplegadas que no tienen carpeta fuente en el repositorio principal.
3. Auditar el código de las 26 entradas y confirmar commits, huellas y resultados de pruebas. Las 25 funciones productivas parten de `0.0.0` y `inventory_pending`; la API ERSC de STAGING registra `0.0.1` tras su primer cambio comprobado. No se declaran estables hasta completar la auditoría.
4. Completar la prueba autenticada de navegador y comprobar las seis rutas sin JWT tras la promoción controlada. Los monitores BOE/tributarios ya verifican un secreto de 64 caracteres contra Vault y la RPC no permite ejecución a roles cliente.
5. Aplicar las migraciones de limitación persistente a PRODUCCIÓN y desplegar las versiones endurecidas de los monitores, asistente y formulario solo después de comprobar el secreto de Vault y configurar `OWNER_NOTIFICATION_EMAIL`. La verificación Vault de PRODUCCIÓN debe mantenerse intacta; el stub de denegación total existe únicamente en STAGING y no debe promocionarse.
6. Conectar el manifiesto automático de versiones con los releases reales de Supabase: el workflow registra cambios de código, pero no despliega funciones ni modifica por sí solo el inventario privado de la base de datos. Para sincronizarlo hace falta un secreto de despliegue limitado y un pipeline de release autenticado.
7. Añadir un workflow de release que ejecute pruebas, calcule hashes desde artefactos reales y permita marcar `stable` solo tras aprobación.
8. Anclar periódicamente el último hash en almacenamiento externo inmutable/WORM con credenciales separadas.
9. Revisar las alertas de GitHub CodeQL y ejecutar pruebas autenticadas de autorización, CORS, abuso de límites y regresión.
10. Preparar una promoción separada a producción, revisar el diff completo y no fusionar/desplegar sin una aprobación explícita posterior.

## Límites importantes
La cadena SHA-256 dentro de la misma base de datos detecta alteraciones de filas y cambios de secuencia, pero no protege frente a un administrador de base de datos con privilegios suficientes que reescriba datos, funciones y hashes. El anclaje externo WORM es necesario para una evidencia resistente a un administrador comprometido.
