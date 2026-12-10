# Auditoría de Supabase Storage — 10-12-2026

Entorno de lectura: producción. No se modificaron buckets, objetos ni permisos de producción.

## Inventario

Producción tiene dos buckets y ambos son privados:
- `immigration-case-documents`
- `premium-calculator-documents`

Ambos limitan el tamaño máximo a 10 MiB y restringen MIME types a PDF, texto, CSV, DOCX y XLSX. No se encontró ningún bucket público.

## Políticas de acceso verificadas

La tabla `storage.objects` tiene RLS habilitado. Las políticas observadas son:
- Inmigración: lectura y borrado en carpeta propia; subida en carpeta propia y con acceso Premium a documentos.
- Documentación de calculadoras Premium: lectura y subida en carpeta propia y con entitlement Premium; borrado limitado a carpeta propia.
- Una política restrictiva adicional bloquea operaciones de Storage a cuentas suspendidas.

No hay políticas para el rol `anon`. La tabla `storage.buckets` también tiene RLS habilitado y no tiene políticas de cliente. La consulta de privilegios confirma que los roles de cliente tienen grants a nivel de tabla, pero el acceso anónimo efectivo queda bloqueado por RLS al no existir políticas anon y no existir buckets públicos.

## Endurecimiento adicional pendiente

Los ACL de `storage.objects` y `storage.buckets` conceden privilegios de tabla a `anon`; la seguridad actual depende de RLS y de que los buckets permanezcan privados. Se intentó preparar una revocación en STAGING, pero el propietario de esas tablas es `supabase_storage_admin` y el rol de auditoría disponible no tiene permisos de propietario para retirar esos grants. No se cambió la propiedad de tablas ni se intentó eludir esa limitación.

**Recomendación de cierre:** el propietario/administrador del proyecto debe revisar si Supabase Storage permite revocar esos grants a `anon` sin afectar el servicio, manteniendo las políticas de `authenticated`. Hasta entonces, esta capa se considera protegida por RLS, pero no endurecida al máximo a nivel ACL.

## Resultado

- Buckets públicos: ninguno.
- RLS en objetos y buckets: habilitado.
- Acceso por usuario: limitado por carpeta y políticas de entitlement.
- Acceso anónimo efectivo: bloqueado por RLS.
- Revocación ACL de anon: pendiente por permisos de propiedad; no se declara implementada.
- Producción: sin cambios.
