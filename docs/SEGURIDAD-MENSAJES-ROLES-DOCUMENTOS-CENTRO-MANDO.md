# Seguridad reforzada: mensajes, documentos, roles y Centro de Mando

**Proyecto:** ITPRF ANDALUCÍA. **Alcance:** exclusivamente seguridad. Estado basado en las políticas y funciones consultadas en Supabase; no equivale a una certificación ni a una prueba de penetración.

## 1. Reglas base

- Denegación por defecto y mínimo privilegio.
- El navegador no acredita roles, planes, titularidad ni permisos.
- Toda operación sensible se autoriza en servidor/base de datos.
- Rol y plan comercial permanecen separados.
- Administración y titularidad requieren MFA AAL2.
- Las claves de servicio solo se usan en Edge Functions y nunca se publican en el frontend.

## 2. Mensajes y conversaciones

Tablas: `mensajes_cliente`, `expediente_mensajes`, `priority_conversations`, `priority_messages` y `notificaciones_cliente`.

Controles activos:
- RLS y políticas de participantes.
- Mensajes de expediente condicionados a poder ver el expediente y ser titular o profesional/administrador autorizado.
- Remitente de mensajes de expediente y canal prioritario vinculado a `auth.uid()`.
- Bloqueo restrictivo de cuentas suspendidas en los canales protegidos.
- Triggers de inmutabilidad: no se pueden alterar cuerpo, autor, destinatario ni expediente después del envío; solo campos de lectura previstos.
- Permisos SQL por columnas: `mensajes_cliente` permite insertar remitente, destinatario, asunto y cuerpo, y actualizar solo `leido_en`; los mensajes de expediente solo permiten insertar expediente, remitente y cuerpo; el canal prioritario solo permite insertar solicitante/asunto/categoría y conversación/remitente/cuerpo. El cliente no puede fijar IDs, fechas, estados ni asignaciones.
- Límite compartido transaccional de 20 mensajes por cuenta en 10 minutos para los tres canales.
- Contadores de límites almacenados en esquema privado, sin acceso de cliente.

## 3. Documentación

Buckets: `premium-calculator-documents` e `immigration-case-documents`.

Controles activos:
- Buckets privados, sin lectura pública.
- Carpetas asociadas al ID del usuario autenticado.
- Prestación Premium comprobada en servidor y vuelta a comprobar por las políticas de Storage; no se confía en `perfiles.nivel`.
- El extractor exige `has_plan_entitlement('premium_calculators')`; Storage aplica además titularidad y bloqueo de suspensión.
- PDF/TXT/CSV/DOCX/XLSX, límite 10 MB y límites internos de páginas, texto y expansión Office.
- Archivo temporal eliminado tras extracción, también ante error.
- El mapeador ITP vivienda exige `puede_usar_modulo('itp_vivienda')`, que aplica entitlement, suspensión y MFA AAL2 para administración.
- Cuerpo JSON del mapeador limitado a 40 KB y texto a 30.000 caracteres.

El versionado de Storage protege cambios posteriores a su activación; no recupera eliminaciones anteriores.

## 4. Roles y permisos

- `owner-manage-member` valida JWT, MFA AAL2, propietario registrado, suspensión, cuenta destino y reglas de asignación.
- Los flujos privilegiados de gestión de roles, compras de módulos y solicitudes de planes verifican también que el propietario no tenga una suspensión activa antes de operar.
- `owner_assign_member_access` solo es ejecutable por `service_role`; no por `anon` ni `authenticated`.
- El propietario no puede asignarse un rol a sí mismo desde el flujo normal ni modificar la cuenta propietaria de destino.
- La activación de un plan de pago requiere verificación explícita del pago.
- Cambios de rango y plan quedan en `private.role_change_audit`, privada y protegida contra modificación/borrado por el rol de servicio.
- Lectura del historial de roles limitada al propietario.
- Nuevo trigger `prevent_profile_role_escalation`: una sesión autenticada no puede modificar `es_admin`, `rango` o `nivel`, salvo el propietario con AAL2.
- Acceso directo cliente a `role_permissions` revocado; se eliminaron sus políticas administrativas directas. El motor de autorización lee la matriz desde funciones protegidas.
- Escritura directa cliente en `perfiles` revocada.

## 5. Centro de Mando

### Propietario
`owner-dashboard` exige sesión válida, MFA AAL2, registro de propietario y ausencia de suspensión. Las consultas privilegiadas se realizan en servidor con la clave de servicio, nunca desde el navegador. Se concedió a `service_role` SELECT por columnas concretas sobre perfiles, planes, gestorías, catálogo de servicios, expedientes y monitorización; no se otorgó SELECT de tabla completa ni permisos de escritura. El historial de roles usa RPC restringida al propietario y las respuestas sensibles usan `Cache-Control: no-store`.

### Administración
`admin-moderation` verifica JWT con `auth.getUser`, exige MFA AAL2, comprueba CREADOR/ADMINISTRADOR y que el actor no esté suspendido. Valida UUID, duración, motivo, bucket y ruta de archivo. Protege la cuenta CREADOR y registra las operaciones de moderación/recuperación.
- Un ADMINISTRADOR solo ve sus propias entradas de auditoría y no puede enumerar cuentas CREADOR ni otras cuentas administrativas.
- Solo CREADOR puede activar versionado, listar versiones o restaurar archivos de cualquier usuario; un administrador no puede suspender ni reactivar otra cuenta administrativa.

La gestión de roles y la titularidad siguen reservadas al flujo del propietario.

## 6. Auditoría automatizada

El workflow de seguridad comprueba la migración de protección de roles, la existencia de los controles de mensajes, los permisos de la matriz, la autorización documental vigente, los límites de entrada y los controles MFA/propietario de los paneles. Tras cada cambio deben revisarse RLS, GRANT/REVOKE efectivos, funciones SECURITY DEFINER, `search_path`, permisos EXECUTE, Storage y secretos de Edge Functions.

## 7. Pendientes externos

- Supabase Free mantiene desactivada la protección frente a contraseñas filtradas; requiere cambio de plan y activación en Auth.
- Protección de rama de GitHub pendiente de configuración desde Settings; la integración disponible no tuvo permisos administrativos.
- Alertas de correo requieren secretos de Resend configurados en GitHub Actions.
- GitHub Pages no permite todos los encabezados HTTP; para `frame-ancestors` y otros encabezados completos se necesita CDN/proxy.
- Mantener MFA inscrito y verificado para todas las cuentas administrativas.

## 8. Límites

Estos controles reducen riesgos concretos, pero no garantizan invulnerabilidad. CodeQL, Gitleaks y auditoría estática no sustituyen pruebas negativas autenticadas para cada rol ni una prueba de penetración independiente. No se deben conceder permisos amplios para silenciar avisos.
