# Auditoría integral inicial — ITPRF Andalucía
**Fecha:** 13 de diciembre de 2026  
**Estado:** diagnóstico inicial y primera tanda de correcciones aisladas. Sin despliegue a producción.

## Alcance
- Repositorio GitHub: `davilito12344psn-lang/ITPANDALUCIAPRUEBA`.
- Proyecto Supabase: `mlfdqdroqtzptfjbgbjt`.
- Inventario: 315 rutas/archivos en el repositorio y 31 Edge Functions activas.
- `premium-itp-housing-calculate`: versión desplegada 255, `verify_jwt=true`.
- Almacenamiento: tres buckets revisados; los tres son privados. El bucket de informes de Autonomous Guard limita el contenido a PDF y 5 MiB.

## Hallazgos confirmados

### P1 — historial de migraciones no reproducible
La carpeta SQL versionada contiene 76 archivos, mientras que Supabase registra 135 migraciones aplicadas. Tras normalizar prefijos temporales repetidos, solo 67 nombres coinciden; 68 registros aplicados no tienen archivo coincidente exacto y 8 archivos no tienen registro aplicado coincidente. Esto puede deberse a migraciones aplicadas directamente, renombradas o consolidadas; no implica automáticamente un esquema incorrecto, pero impide considerar el historial reproducible. Se ha creado `MIGRATION_HISTORY_DRIFT_2026-12-13.md`. No se debe ejecutar `db push` ni reaplicar/eliminar migraciones hasta reconciliarlo.
### Errores de ejecución y validación
1. **Autonomous Guard devolvió HTTP 500** al sincronizar incidencias el 13-12-2026. El registro de función indica PostgreSQL `23502`: una versión anterior intentó insertar `NULL` en la columna obligatoria `cause` de `public.autonomous_guard_incidents`. La versión 4 de la función se desplegó después del error (04:46:32 UTC) y registró una respuesta HTTP 200 a las 04:46:44; no se encontraron nuevos HTTP 500 de esa función después de la actualización en los registros consultados. La versión 4 ya asigna `cause` y `correction` en sus tres fuentes actuales. La rama añade una normalización defensiva adicional justo antes del upsert y una prueba unitaria para `null`, cadenas vacías y datos válidos; queda pendiente confirmar el comportamiento en una sincronización programada normal.
2. **Suite territorial de ITP vivienda:** la ejecución registrada terminó con 131 pruebas correctas y una fallida. No fue un fallo de la regla balear: una prueba de Cataluña intentó consultar Datos Abiertos de la Generalitat y Deno bloqueó el acceso porque el workflow no concedía permiso de red. La configuración actual había añadido `--allow-net`; la corrección propuesta elimina esa dependencia externa de la prueba con un catálogo simulado determinista, y permite retirar el permiso de red del workflow.
3. **Security audit:** se detectaron comprobaciones textuales demasiado rígidas para el plazo legal de dos años. La rama de auditoría ajusta la prueba para comprobar la existencia del plazo sin depender de una frase exacta.

### Configuración de seguridad pendiente
- Supabase informa de **protección de contraseñas filtradas desactivada**. Debe habilitarse si el plan/configuración del proyecto lo permite; no se ha cambiado sin comprobar la disponibilidad.
- Supabase informa de una función `SECURITY DEFINER` ejecutable por usuarios anónimos: `public.modelo303_normative_status()`. Su definición actual devuelve únicamente metadatos agregados del monitor (última revisión, estado, documentos revisados, avisos pendientes y fecha de publicación); no se ha detectado exposición de expedientes o datos personales. Se mantiene como endpoint público intencional, sujeto a prueba de regresión.
- Supabase informa de siete funciones `SECURITY DEFINER` ejecutables por usuarios autenticados. Las definiciones revisadas incluyen comprobaciones de sesión/propiedad o devuelven catálogo de módulos; queda pendiente completar la revisión individual de argumentos, privilegios y comportamiento.
- Siete Edge Functions están configuradas con `verify_jwt=false`. Se han identificado controles alternativos en varias (token de monitor, secreto de webhook, comprobación de origen o token de cron), pero debe completarse una matriz individual de autenticación y pruebas negativas para las siete.
- Veintiuna tablas tienen RLS habilitado sin políticas. En la consulta de privilegios no se encontraron permisos de SELECT/INSERT para `anon` ni `authenticated` en esas tablas. Esto parece un diseño de denegación por defecto para tablas privadas/servidor; no se considera por sí mismo una vulnerabilidad. Queda por comprobar UPDATE/DELETE y las rutas de acceso mediante Edge Functions.
- Avisos informativos de rendimiento: 15 claves foráneas sin índice de cobertura y 35 índices marcados como no usados. No se eliminarán índices ni se crearán índices a ciegas: requieren revisar consultas, planes y carga real.
- El análisis de Supabase no devolvió hallazgos de severidad crítica en la consulta realizada.

## Correcciones preparadas en rama aislada
- Normalización defensiva de `cause` y `correction` en Autonomous Guard antes de escribir en la tabla de incidencias.
- Prueba unitaria para valores nulos, vacíos y válidos.
- Prueba de Cataluña desacoplada de red externa.
- Workflow de vivienda renombrado para reflejar que ejecuta la suite territorial completa y ejecutarla sin acceso a red.
- Informe inicial de hallazgos y tareas pendientes.
- La rama no modifica por sí misma el sitio publicado ni el backend desplegado.

## Fuentes normativas oficiales revisadas para los mensajes andaluces que ya están en la rama principal
- Decreto-ley 1/2026, de 25 de febrero, BOJA núm. 38 C2, artículos 2, 3, 8 y 9: https://www.juntadeandalucia.es/boja/2026/38/c02/1
- Ley 8/2025, de 22 de diciembre, BOJA núm. 251, de 31-12-2025, modificación del artículo 44 de la Ley 5/2021: https://www.juntadeandalucia.es/boja/2025/251/2

### P1 — cobertura insuficiente de pruebas de modelos fiscales
Solo se localizaron seis archivos de prueba de cálculo, concentrados en ITP vehículos y vivienda. IRPF, ISD, Modelo 130, 202, 303, módulos, Sociedades y modelos complementarios no tienen pruebas específicas de cálculo localizadas. El inventario y los límites observados se detallan en `CALCULATOR_COVERAGE_GAPS_2026-12-13.md`.

## Pendiente antes de considerar saneamiento completado
1. Obtener CI verde en todos los workflows afectados y revisar los registros de cada ejecución.
2. Verificar el origen histórico del `NULL` de Autonomous Guard y confirmar que la nueva normalización elimina el HTTP 500.
3. Auditar los 31 Edge Functions, especialmente los siete sin JWT automático.
4. Revisar todas las calculadoras y motores gratuitos/Premium con pruebas de límites, fechas de devengo, cotitulares, base imponible y regresiones.
5. Completar auditoría normativa por comunidad y ejercicio; ninguna regla se da por validada solo porque pase un test de código.
6. Auditar autenticación, roles, RLS, Storage, secretos, cabeceras, monitorización y copias de seguridad.
7. Desplegar únicamente tras validar la rama; comprobar después la versión realmente activa y los registros de producción.

**Criterio de cierre:** ningún cambio se marcará como corregido hasta que exista prueba reproducible y verificación posterior. La ausencia de avisos del linter no equivale a certificación de seguridad ni a validación fiscal.
