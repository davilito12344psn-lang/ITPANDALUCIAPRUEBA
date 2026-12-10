import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  }});
}
function madridDate(value: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(value);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
function validPage(value: unknown) {
  const page = Number(value);
  return Number.isInteger(page) ? Math.max(1, Math.min(10000, page)) : 1;
}
function planFor(profile: any, isOwner: boolean) {
  if (isOwner) return "Propietario · acceso de administración";
  if (profile?.es_admin === true) return "Administrador · acceso de administración";
  if (profile?.rango === "profesional") return "Profesional";
  if (profile?.rango === "premium" || profile?.nivel === "premium") return "Premium";
  if (profile?.nivel === "cliente") return "Cliente · sin suscripción identificada";
  return "Usuario · sin plan de pago asignado";
}

async function readJsonWithinLimit(req: Request, maxBytes = 4000): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Request body required.");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("Request too large.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid request.");
  return parsed as Record<string, unknown>;
}
async function hashActorId(value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(SERVICE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function consumeOwnerDashboardQuota(actorHash: string): Promise<boolean> {
  const response = await fetch(SUPABASE_URL + "/rest/v1/rpc/consume_owner_dashboard_quota", {
    method: "POST",
    headers: { "apikey": SERVICE_KEY, "Authorization": "Bearer " + SERVICE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_actor_hash: actorHash, p_limit: 30, p_window_seconds: 300 }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Owner dashboard quota service unavailable.");
  return await response.json() === true;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin !== SITE_ORIGIN) return reply({ error: "Origen no permitido." }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Vary": "Origin",
  }});
  if (req.method !== "POST") return reply({ error: "Método no permitido." }, 405);
  if (!SUPABASE_URL || !PUBLIC_KEY || !SERVICE_KEY) return reply({ error: "Servicio no configurado." }, 503);
  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return reply({ error: "Sesión requerida." }, 401);
  const jwt = authorization.slice(7);
  const caller = createClient(SUPABASE_URL, PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: authData, error: authError } = await caller.auth.getUser(jwt);
  const actor = authData?.user;
  if (authError || !actor) return reply({ error: "Sesión no válida." }, 401);
  const { data: assurance, error: assuranceError } = await caller.auth.mfa.getAuthenticatorAssuranceLevel(jwt);
  if (assuranceError || assurance?.currentLevel !== "aal2") return reply({ error: "Se requiere MFA (AAL2)." }, 403);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const [{ data: owner, error: ownerError }, { data: suspension, error: suspensionError }] = await Promise.all([
    admin.from("owner_registry").select("user_id").eq("user_id", actor.id).maybeSingle(),
    admin.from("admin_user_suspensions").select("suspension_type,ends_at").eq("user_id", actor.id).is("lifted_at", null),
  ]);
  if (ownerError || suspensionError) return reply({ error: "No se pudo verificar la titularidad." }, 503);
  if (!owner) return reply({ error: "Solo el CREADOR puede consultar este panel." }, 403);
  const isSuspended = (suspension ?? []).some((s) => s.suspension_type === "permanent" || (s.ends_at && new Date(s.ends_at).getTime() > Date.now()));
  if (isSuspended) return reply({ error: "La cuenta creadora está suspendida." }, 403);

  try {
    const allowed = await consumeOwnerDashboardQuota(await hashActorId(actor.id));
    if (!allowed) return reply({ error: "Se ha alcanzado el límite de operaciones del panel. Espera unos minutos." }, 429);
  } catch {
    return reply({ error: "No se pudo verificar el límite de seguridad." }, 503);
  }

  let body: Record<string, unknown>;
  try { body = await readJsonWithinLimit(req); }
  catch (error) {
    const message = error instanceof Error ? error.message : "Solicitud no válida.";
    return reply({ error: message }, message === "Request too large." ? 413 : 400);
  }
  const action = body.action;
  if (action === "overview") {
    const [{ count: totalUsers, error: countError }, { data: visits, error: visitError }] = await Promise.all([
      admin.from("perfiles").select("id", { count: "exact", head: true }),
      admin.rpc("get_site_visitor_counts", { p_since: new Date(Date.now() - 31 * 86400000).toISOString().slice(0, 10) }),
    ]);
    if (countError || visitError) return reply({ error: "No se pudieron cargar las estadísticas." }, 500);
    const profileRows: any[] = [];
    for (let offset = 0; offset < 10000; offset += 1000) {
      const { data: batch, error: batchError } = await admin.from("perfiles").select("id,nivel,rango,es_admin").range(offset, offset + 999);
      if (batchError) return reply({ error: "No se pudo calcular la distribución de usuarios." }, 500);
      profileRows.push(...(batch ?? []));
      if ((batch ?? []).length < 1000) break;
    }
    const counts = { propietario: 0, administrador: 0, profesional: 0, premium: 0, cliente: 0, usuario: 0 };
    const owners = await admin.from("owner_registry").select("user_id");
    if (owners.error) return reply({ error: "No se pudo consultar la titularidad." }, 500);
    const ownerIds = new Set((owners.data ?? []).map((x) => x.user_id));
    for (const p of profileRows ?? []) {
      if (ownerIds.has(p.id)) counts.propietario++;
      else if (p.es_admin === true) counts.administrador++;
      else if (p.rango === "profesional") counts.profesional++;
      else if (p.rango === "premium" || p.nivel === "premium") counts.premium++;
      else if (p.rango === "cliente" || p.nivel === "cliente") counts.cliente++;
      else counts.usuario++;
    }
    const daily = new Map<string, number>();
    for (const row of visits ?? []) daily.set(row.visit_date, Number(row.visitors) || 0);
    const series = Array.from({ length: 30 }, (_, index) => {
      const d = new Date(Date.now() - (29 - index) * 86400000);
      const key = madridDate(d);
      return { date: key, visitors: daily.get(key) ?? 0 };
    });
    return reply({ success: true, total_users: totalUsers ?? 0, rank_counts: counts, visitors_today: series[series.length - 1]?.visitors ?? 0, visitor_series: series });
  }
  if (action === "users") {
    const page = validPage(body.page);
    const perPage = Math.max(1, Math.min(100, Number(body.perPage) || 50));
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) return reply({ error: "No se pudo consultar la lista de usuarios." }, 500);
    const authUsers = data.users ?? [];
    const ids = authUsers.map((u) => u.id);
    const [{ data: profiles, error: profilesError }, { data: owners, error: ownersError }] = await Promise.all([
      ids.length ? admin.from("perfiles").select("id,email,nivel,rango,es_admin,creado_en").in("id", ids) : Promise.resolve({ data: [], error: null }),
      ids.length ? admin.from("owner_registry").select("user_id").in("user_id", ids) : Promise.resolve({ data: [], error: null }),
    ]);
    if (profilesError || ownersError) return reply({ error: "No se pudieron cargar los perfiles." }, 500);
    const pMap = new Map((profiles ?? []).map((p) => [p.id, p]));
    const ownerSet = new Set((owners ?? []).map((o) => o.user_id));
    return reply({ success: true, users: authUsers.map((u) => {
      const p = pMap.get(u.id);
      const isOwner = ownerSet.has(u.id);
      return {
        email: u.email ?? p?.email ?? "Correo no disponible",
        created_at: u.created_at ?? p?.creado_en ?? null,
        last_sign_in_at: u.last_sign_in_at ?? null,
        rank: isOwner ? "Propietario" : p?.es_admin === true ? "Administrador" : p?.rango === "profesional" ? "Profesional" : p?.rango === "premium" || p?.nivel === "premium" ? "Premium" : p?.rango === "cliente" || p?.nivel === "cliente" ? "Cliente" : "Usuario",
        plan: planFor(p, isOwner),
      };
    }), next_page: authUsers.length === perPage ? page + 1 : null });
  }
  return reply({ error: "Operación no reconocida." }, 400);
});