import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ALLOWED_BUCKETS = new Set(["immigration-case-documents", "premium-calculator-documents"]);
const PERMANENT_BAN_DURATION = "876000h"; // Auth requiere duración finita; la permanencia real la impone la tabla/RLS.

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": SITE_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "authorization, apikey, content-type",
      "Access-Control-Max-Age": "600",
      "Vary": "Origin",
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    },
  });
}
function validUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
async function readBody(req: Request): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Solicitud vacía.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 8192) {
      await reader.cancel();
      throw new Error("La solicitud supera el tamaño permitido.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Formato de solicitud no válido.");
  return parsed as Record<string, unknown>;
}
function safeStoragePath(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 512 &&
    !value.startsWith("/") && !value.includes("\\") &&
    value.split("/").every((part) => part.length > 0 && part !== "." && part !== "..");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return json({ error: "Origen no permitido." }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Vary": "Origin",
  }});
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);
  if (!SUPABASE_URL || !PUBLIC_KEY || !SERVICE_KEY) return json({ error: "Configuración del servidor incompleta." }, 503);

  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return json({ error: "Sesión requerida." }, 401);
  const jwt = authorization.slice(7);
  const caller = createClient(SUPABASE_URL, PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: authData, error: authError } = await caller.auth.getUser(jwt);
  const actor = authData?.user;
  if (authError || !actor) return json({ error: "Sesión no válida." }, 401);
  const { data: assurance, error: assuranceError } = await caller.auth.mfa.getAuthenticatorAssuranceLevel(jwt);
  if (assuranceError || assurance?.currentLevel !== "aal2") return json({ error: "Se requiere MFA (AAL2) para estas operaciones." }, 403);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: owner, error: ownerError } = await admin.from("owner_registry").select("user_id").eq("user_id", actor.id).maybeSingle();
  const isCreator = !ownerError && !!owner;
  const { data: profile, error: profileError } = await admin.from("perfiles").select("id,es_admin").eq("id", actor.id).maybeSingle();
  const isAdmin = !profileError && profile?.es_admin === true;
  if (!isCreator && !isAdmin) return json({ error: "Solo CREADOR o ADMINISTRADOR puede utilizar este módulo." }, 403);

  const { data: ownSuspensions, error: ownSuspensionError } = await admin.from("admin_user_suspensions")
    .select("id,suspension_type,ends_at").eq("user_id", actor.id).is("lifted_at", null);
  if (ownSuspensionError) return json({ error: "No se pudo verificar el estado de la cuenta." }, 503);
  const ownIsSuspended = (ownSuspensions ?? []).some((s) =>
    s.suspension_type === "permanent" || (s.ends_at && new Date(s.ends_at).getTime() > Date.now())
  );
  if (ownIsSuspended) return json({ error: "La cuenta administrativa está suspendida." }, 403);

  let input: Record<string, unknown>;
  try { input = await readBody(req); } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Solicitud no válida." }, 400);
  }
  const action = typeof input.action === "string" ? input.action : "";
  const audit = async (eventType: string, targetUserId: string | null, reason: string | null, details: Record<string, unknown> = {}) => {
    const { error } = await admin.from("admin_moderation_audit").insert({
      actor_user_id: actor.id, target_user_id: targetUserId, event_type: eventType,
      reason, details,
    });
    if (error) throw new Error("La operación se completó, pero no se pudo registrar la auditoría. Contacte con soporte.");
  };

  try {
    if (action === "get_storage_status") {
      const results = await Promise.all([...ALLOWED_BUCKETS].map(async (bucketId) => {
        const { data, error } = await admin.storage.getBucket(bucketId);
        return error || !data
          ? { bucket_id: bucketId, available: false, versioning_status: "UNKNOWN" }
          : { bucket_id: bucketId, available: true, versioning_status: data.versioning_status ?? data.versioningStatus ?? "DISABLED", public: data.public === true };
      }));
      return json({ success: true, buckets: results });
    }

    if (action === "list_audit") {
      const { data, error } = await admin.from("admin_moderation_audit")
        .select("id,actor_user_id,target_user_id,event_type,reason,details,created_at")
        .order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return json({ success: true, events: data ?? [] });
    }

    if (action === "list_users") {
      const page = Math.max(1, Math.min(1000, Number(input.page) || 1));
      const perPage = Math.max(1, Math.min(100, Number(input.perPage) || 50));
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
      if (error) throw error;
      const users = data.users ?? [];
      const ids = users.map((u) => u.id);
      const [{ data: profiles }, { data: owners }, { data: suspensions }, { data: subscriptions }, { data: ownedBusinesses }, { data: memberships }] = await Promise.all([
        admin.from("perfiles").select("id,es_admin,nivel,rango").in("id", ids),
        admin.from("owner_registry").select("user_id").in("user_id", ids),
        admin.from("admin_user_suspensions").select("user_id,suspension_type,reason,ends_at,created_at").in("user_id", ids).is("lifted_at", null),
        admin.from("user_subscriptions").select("user_id,plan_code,status,billing_period,starts_at,ends_at").in("user_id", ids).eq("status", "active"),
        admin.from("business_accounts").select("id,owner_user_id,plan_code,account_type,legal_name,status").in("owner_user_id", ids).eq("status", "active"),
        admin.from("business_members").select("user_id,business_id,member_role,status").in("user_id", ids).eq("status", "active"),
      ]);
      const memberBusinessIds = [...new Set((memberships ?? []).map((m) => m.business_id))];
      const { data: memberBusinesses } = memberBusinessIds.length
        ? await admin.from("business_accounts").select("id,plan_code,account_type,legal_name,status").in("id", memberBusinessIds).eq("status", "active")
        : { data: [] };
      const pMap = new Map((profiles ?? []).map((p) => [p.id, p]));
      const ownerSet = new Set((owners ?? []).map((o) => o.user_id));
      const sMap = new Map((suspensions ?? []).map((s) => [s.user_id, s]));
      const subscriptionMap = new Map((subscriptions ?? []).filter((s) => (!s.starts_at || new Date(s.starts_at).getTime() <= Date.now()) && (!s.ends_at || new Date(s.ends_at).getTime() > Date.now())).map((s) => [s.user_id, s]));
      const businessMap = new Map((ownedBusinesses ?? []).map((b) => [b.owner_user_id, b]));
      const memberBusinessMap = new Map((memberships ?? []).map((m) => [m.user_id, memberBusinesses?.find((b) => b.id === m.business_id)]).filter((entry) => entry[1]));
      return json({ success: true, users: users.map((u) => {
        const profile = pMap.get(u.id);
        const business = businessMap.get(u.id) ?? memberBusinessMap.get(u.id);
        const subscription = subscriptionMap.get(u.id);
        const rank = ownerSet.has(u.id) ? "propietario" : profile?.es_admin === true ? "administrador" : profile?.rango || (profile?.nivel === "premium" ? "premium" : "usuario");
        const plan = business ? "gestoria" : subscription?.plan_code || (profile?.nivel === "premium" ? "premium" : "sin_suscripcion");
        return {
          id: u.id, email: u.email ?? "", created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at ?? null, banned_until: u.banned_until ?? null,
          is_creator: ownerSet.has(u.id), is_admin: profile?.es_admin === true,
          level: profile?.nivel ?? "registrado", rank, plan,
          business_name: business?.legal_name ?? null, business_account_type: business?.account_type ?? null,
          billing_period: subscription?.billing_period ?? null, subscription_ends_at: subscription?.ends_at ?? null,
          suspension: sMap.get(u.id) ?? null,
        };
      }), next_page: users.length === perPage ? page + 1 : null });
    }

    if (action === "suspend_user") {
      const targetId = input.userId;
      const kind = input.kind;
      const reason = typeof input.reason === "string" ? input.reason.trim() : "";
      if (!validUuid(targetId) || targetId === actor.id) return json({ error: "Cuenta de destino no válida." }, 400);
      if (kind !== "temporary" && kind !== "permanent") return json({ error: "Tipo de suspensión no válido." }, 400);
      if (reason.length < 5 || reason.length > 1000) return json({ error: "Indique un motivo de entre 5 y 1.000 caracteres." }, 400);
      const { data: targetOwner, error: targetOwnerError } = await admin.from("owner_registry").select("user_id").eq("user_id", targetId).maybeSingle();
      if (targetOwnerError) throw targetOwnerError;
      if (targetOwner) return json({ error: "La cuenta CREADOR está protegida y no puede ser suspendida desde este panel." }, 403);
      const { data: targetUser, error: targetUserError } = await admin.auth.admin.getUserById(targetId);
      if (targetUserError || !targetUser?.user) return json({ error: "No se ha encontrado la cuenta de destino." }, 404);
      const durationHours = Number(input.durationHours);
      if (kind === "temporary" && (!Number.isInteger(durationHours) || durationHours < 1 || durationHours > 8760)) {
        return json({ error: "La suspensión temporal debe durar entre 1 hora y 365 días." }, 400);
      }
      const endsAt = kind === "temporary" ? new Date(Date.now() + durationHours * 3600000).toISOString() : null;
      await admin.from("admin_user_suspensions").update({ lifted_at: new Date().toISOString(), lifted_reason: "Cierre automático de suspensión anterior caducada." })
        .eq("user_id", targetId).is("lifted_at", null).lte("ends_at", new Date().toISOString());
      const { data: suspension, error: insertError } = await admin.from("admin_user_suspensions").insert({
        user_id: targetId, suspension_type: kind, reason, ends_at, created_by: actor.id,
      }).select("id").single();
      if (insertError) throw insertError;
      const { error: banError } = await admin.auth.admin.updateUserById(targetId, {
        ban_duration: kind === "permanent" ? PERMANENT_BAN_DURATION : `${durationHours}h`,
      });
      if (banError) {
        await admin.from("admin_user_suspensions").delete().eq("id", suspension.id);
        throw banError;
      }
      await audit(kind === "permanent" ? "user_suspended_permanent" : "user_suspended_temporary", targetId, reason, {
        suspension_id: suspension.id, duration_hours: kind === "temporary" ? durationHours : null,
        note: "Las sesiones JWT ya emitidas pueden seguir siendo válidas hasta expirar; el bloqueo RLS se aplica en cada consulta.",
      });
      return json({ success: true, suspension_id: suspension.id, ends_at: endsAt, kind });
    }

    if (action === "lift_suspension") {
      const targetId = input.userId;
      if (!validUuid(targetId)) return json({ error: "Cuenta de destino no válida." }, 400);
      const { data: targetOwner, error: targetOwnerError } = await admin.from("owner_registry").select("user_id").eq("user_id", targetId).maybeSingle();
      if (targetOwnerError) throw targetOwnerError;
      if (targetOwner) return json({ error: "La cuenta CREADOR no puede modificarse desde este módulo." }, 403);
      const { data: suspension, error: findError } = await admin.from("admin_user_suspensions")
        .select("id,reason").eq("user_id", targetId).is("lifted_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (findError) throw findError;
      if (!suspension) return json({ error: "No existe una suspensión activa para esa cuenta." }, 404);
      const { error: unbanError } = await admin.auth.admin.updateUserById(targetId, { ban_duration: "none" });
      if (unbanError) throw unbanError;
      const { error: updateError } = await admin.from("admin_user_suspensions").update({
        lifted_at: new Date().toISOString(), lifted_by: actor.id,
        lifted_reason: typeof input.reason === "string" ? input.reason.trim().slice(0, 1000) : "Suspensión levantada por administración.",
      }).eq("id", suspension.id);
      if (updateError) throw updateError;
      await audit("user_suspension_lifted", targetId, typeof input.reason === "string" ? input.reason.trim().slice(0, 1000) : null, { suspension_id: suspension.id });
      return json({ success: true });
    }

    if (action === "enable_versioning") {
      const bucketId = input.bucketId;
      if (typeof bucketId !== "string" || !ALLOWED_BUCKETS.has(bucketId)) return json({ error: "Almacén no autorizado." }, 400);
      const { data: bucket, error: bucketError } = await admin.storage.getBucket(bucketId);
      if (bucketError || !bucket) return json({ error: "No se ha encontrado el almacén." }, 404);
      const { error: updateError } = await admin.storage.updateBucket(bucketId, {
        public: bucket.public === true, versioningStatus: "ENABLED",
      });
      if (updateError) throw updateError;
      const { data: verifiedBucket, error: verifyError } = await admin.storage.getBucket(bucketId);
      const verifiedStatus = verifiedBucket?.versioning_status ?? verifiedBucket?.versioningStatus;
      if (verifyError || verifiedStatus !== "ENABLED") throw new Error("No se pudo verificar la activación del historial.");
      await audit("storage_versioning_enabled", null, "Activación del historial de versiones para proteger documentos futuros.", { bucket_id: bucketId });
      return json({ success: true, bucket_id: bucketId, versioning_status: "ENABLED", historical_limit: "Solo protege operaciones posteriores a su activación." });
    }

    if (action === "list_versions") {
      const bucketId = input.bucketId;
      const prefix = input.prefix === undefined ? "" : input.prefix;
      if (typeof bucketId !== "string" || !ALLOWED_BUCKETS.has(bucketId)) return json({ error: "Almacén no autorizado." }, 400);
      if (prefix !== "" && !safeStoragePath(prefix)) return json({ error: "Ruta de archivo no válida." }, 400);
      const { data: bucket, error: bucketError } = await admin.storage.getBucket(bucketId);
      if (bucketError || !bucket) return json({ error: "No se ha encontrado el almacén." }, 404);
      const versioningStatus = bucket.versioning_status ?? bucket.versioningStatus;
      if (versioningStatus !== "ENABLED") return json({ success: true, versioning_enabled: false, files: [] });
      const { data, error } = await admin.storage.from(bucketId).listV2({
        prefix: typeof prefix === "string" ? prefix : "",
        limit: 100, offset: 0, sortBy: { column: "created_at", order: "desc" },
        noncurrentVersions: "include", deleteMarkers: "include",
      });
      if (error) throw error;
      const files = (data ?? []).map((file) => ({
        name: file.name, version: file.version ?? null, archived_at: file.archived_at ?? null,
        is_delete_marker: file.is_delete_marker === true, is_versioned: file.is_versioned === true,
        created_at: file.created_at ?? null, updated_at: file.updated_at ?? null,
        metadata: file.metadata ? { size: file.metadata.size ?? null, mimetype: file.metadata.mimetype ?? null } : null,
      }));
      return json({ success: true, versioning_enabled: true, files, count: files.length, limit: 100 });
    }

    if (action === "restore_file") {
      const bucketId = input.bucketId, path = input.path, versionId = input.versionId;
      if (typeof bucketId !== "string" || !ALLOWED_BUCKETS.has(bucketId) || !safeStoragePath(path) ||
          typeof versionId !== "string" || versionId.length > 200) return json({ error: "Archivo o versión no válidos." }, 400);
      const { data: bucket, error: bucketError } = await admin.storage.getBucket(bucketId);
      const versioningStatus = bucket?.versioning_status ?? bucket?.versioningStatus;
      if (bucketError || !bucket || versioningStatus !== "ENABLED") return json({ error: "El historial de versiones no está activo para este almacén." }, 409);
      const { data: versions, error: listError } = await admin.storage.from(bucketId).listV2({
        prefix: path, exactMatch: true, limit: 100,
        noncurrentVersions: "include", deleteMarkers: "include",
      });
      if (listError) throw listError;
      const selected = (versions ?? []).find((v) => v.version === versionId);
      if (!selected) return json({ error: "La versión solicitada no existe o no está disponible." }, 404);
      if (selected.is_delete_marker !== true && !selected.archived_at) {
        return json({ error: "La versión seleccionada ya es la versión actual y no necesita restauración." }, 409);
      }
      if (selected.is_delete_marker === true) {
        const { error } = await admin.storage.from(bucketId).remove([{ path, versionId }]);
        if (error) throw error;
        await audit("storage_delete_marker_removed", null, null, { bucket_id: bucketId, path, version_id: versionId });
        return json({ success: true, restored: true, method: "delete_marker_removed" });
      }
      const { error } = await admin.storage.from(bucketId).move(path, path, { sourceVersionId: versionId });
      if (error) throw error;
      await audit("storage_file_restored", null, null, { bucket_id: bucketId, path, version_id: versionId });
      return json({ success: true, restored: true, method: "previous_version_promoted" });
    }

    return json({ error: "Operación no reconocida." }, 400);
  } catch (error) {
    console.error("admin-moderation error:", error instanceof Error ? error.message : "unknown");
    return json({ error: error instanceof Error ? error.message : "No se pudo completar la operación." }, 500);
  }
});
