# ENGINE REGISTRY & SECURITY CONTROL (ERSC)

## Estado de implantación
- Proyecto aislado: `ITP-ANDALUCIA-STAGING-ISD` (`yfshrpzfvmrrpwscjhjz`).
- Repositorio: `davilito12344psn-lang/ITPANDALUCIAPRUEBA`.
- Rama de trabajo: `feature/engine-registry-security-20261210`.
- Producción (`mlfdqdroqtzptfjbgbjt`) no se ha modificado.
- La rama se creó desde `main`; no se ha desplegado ni fusionado a producción.

## Modelo de seguridad aplicado en staging
1. Esquema dedicado `engine_control`, fuera del esquema expuesto de la API.
2. RLS habilitado en las tres tablas y sin políticas para usuarios finales.
3. Privilegios revocados a `PUBLIC`, `anon` y `authenticated`; acceso de datos limitado a `service_role`.
4. Lista de propietarios separada y no accesible desde el navegador.
5. Registro de motores con versión semántica numérica, estado, commit y SHA-256 del artefacto.
6. Número de release incrementado automáticamente cuando cambia la versión.
7. Bloqueo de retrocesos de versión y de cambios de artefacto sin nueva versión.
8. Historial append-only: bloquea UPDATE y DELETE.
9. Cadena SHA-256 enlazada por hash previo, con bloqueo transaccional para serializar eventos.
10. No se permite borrar motores: deben marcarse como deprecated/disabled.
11. Funciones internas con `search_path = ''` y sin EXECUTE para roles cliente.

## Versionado
Formato: MAJOR.MINOR.PATCH.
- MAJOR: cambio incompatible.
- MINOR: funcionalidad compatible nueva.
- PATCH: corrección compatible.
El registro inicial debe quedar en estado `inventory_pending` y versión `0.0.0` hasta que una auditoría de código determine una versión real. No se inventan versiones retrospectivas.

## Tablas
- `engine_control.registry`: catálogo y estado de los motores.
- `engine_control.release_history`: historial encadenado e inmutable.
- `engine_control.owner_allowlist`: identidad del propietario autorizada para operaciones del registro.

## Prueba realizada
Inserción de prueba dentro de una transacción revertida: trigger generó release `1`, evento `created`, versión `0.1.0` de prueba y hash SHA-256 de 64 caracteres. La transacción se revirtió, por lo que no quedó ningún motor ficticio en el catálogo.

Comprobación de permisos: las tres tablas tienen RLS activo; `anon` y `authenticated` carecen de SELECT; `service_role` dispone de acceso de servidor.

## Pendiente antes de habilitar el panel
- Crear y probar una cuenta Auth de staging con MFA AAL2.
- Incorporar su UUID verificado a `engine_control.owner_allowlist` desde un canal administrativo seguro.
- Implementar Edge Function con JWT obligatorio, validación explícita de sesión, AAL2, comprobación de allowlist y validación de entradas.
- Conectar la interfaz al proyecto staging y ejecutar pruebas autenticadas.
- Inventariar cada motor real y calcular SHA-256 desde los artefactos revisados.
- Ejecutar pruebas de regresión, auditoría de permisos y revisión independiente antes de cualquier PR de promoción.

## Límites
Una cadena hash dentro de la misma base de datos detecta alteraciones de filas y cambios de secuencia, pero no protege frente a un administrador de base de datos con privilegios suficientes que reescriba datos, funciones y hashes. Para resistencia superior se debe exportar periódicamente el último hash a un almacenamiento externo inmutable/WORM con credenciales separadas y alertas independientes.
