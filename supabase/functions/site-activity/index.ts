import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const TRACKABLE_EVENTS = new Set(["page_view", "login_success", "signup_success", "logout", "interaction", "form_submit", "data_change"]);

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
      "Pragma": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    },
  });
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function cleanLabel(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return clean ? clean.slice(0, 120) : null;
}

function safePath(value: unknown): string {
  if (typeof value !== "string") return "/";
  try {
    const url = new URL(value, SITE_ORIGIN);
    if (url.origin !== SITE_ORIGIN) return "/";
    const path = url.pathname.replace(/\/{2,}/g, "/");
    if (path.includes("..") || path.length > 160) return "/";
    return path || "/";
  } catch {
    return "/";
  }
}

async function readBody(req: Request): Promise<Record<string, unknown>> {
  const raw = await req.text();
  if (raw.length > 12000) throw new Error("Solicitud demasiado grande.");
  const value = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Solicitud no válida.");
  return value as Record<string, unknown>;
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

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  // Límite persistente por IP seudonimizada; la IP original no se almacena.
  const sourceIp = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? "";
  if (!sourceIp || sourceIp.length > 100) return json({ error: "No se pudo validar el origen de la solicitud." }, 503);
  const sourceIpHash = await sha256("itprf-site-activity:" + sourceIp);
  const { data: ipAllowed, error: ipRateError } = await admin.rpc("consume_site_assistant_rate_limit", {
    p_ip_hash: sourceIpHash, p_limit: 30, p_window_seconds: 60,
  });
  if (ipRateError || ipAllowed !== true) {
    console.error("site activity IP rate limiter unavailable or request limited.");
    await admin.rpc("record_security_incident", {
      p_event_type: ipRateError ? "monitor_failure" : "rate_limit_block",
      p_severity: ipRateError ? "high" : "medium",
      p_source: "site-activity",
      p_ip_hash: sourceIpHash,
      p_user_id: actor.id,
      p_details: { limit: 30, window_seconds: 60 },
    });
    return json({ error: ipRateError ? "Servicio temporalmente no disponible." : "Límite temporal de actividad alcanzado." }, ipRateError ? 503 : 429);
  }
  let input: Record<string, unknown>;
  try { input = await readBody(req); } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Solicitud no válida." }, 400);
  }
  const action = typeof input.action === "string" ? input.action : "";

  if (action === "track") {
    const eventType = typeof input.eventType === "string" ? input.eventType : "";
    if (!TRACKABLE_EVENTS.has(eventType)) return json({ error: "Tipo de evento no permitido." }, 400);

    const { count, error: rateError } = await admin.from("site_activity_events")
      .select("id", { count: "exact", head: true })
      .eq("user_id", actor.id)
      .gte("created_at", new Date(Date.now() - 60000).toISOString());
    if (rateError) return json({ error: "No se pudo validar el registro de actividad." }, 503);
    if ((count ?? 0) >= 120) return json({ error: "Límite de actividad alcanzado." }, 429);

    const pagePath = safePath(input.pagePath);
    const actionLabel = cleanLabel(input.actionLabel);
    const targetPath = input.targetUrl ? safePath(input.targetUrl) : null;
    const { error } = await admin.from("site_activity_events").insert({
      user_id: actor.id,
      event_type: eventType,
      page_path: pagePath,
      action_label: actionLabel,
      target_path: targetPath,
    });
    if (error) {
      console.error("site-activity insert failed:", error.message);
      return json({ error: "No se pudo guardar el evento." }, 500);
    }
    return json({ success: true });
  }

  if (action !== "list") return json({ error: "Operación no reconocida." }, 400);
  const { data: assurance, error: assuranceError } = await caller.auth.mfa.getAuthenticatorAssuranceLevel(jwt);
  if (assuranceError || assurance?.currentLevel !== "aal2") return json({ error: "Se requiere MFA (AAL2)." }, 403);

  const [{ data: owner, error: ownerError }, { data: profile, error: profileError }] = await Promise.all([
    admin.from("owner_registry").select("user_id").eq("user_id", actor.id).maybeSingle(),
    admin.from("perfiles").select("id,es_admin").eq("id", actor.id).maybeSingle(),
  ]);
  if (ownerError || profileError) return json({ error: "No se pudo verificar el permiso administrativo." }, 503);
  const isCreator = !!owner;
  if (!isCreator && profile?.es_admin !== true) return json({ error: "Solo CREADOR o ADMINISTRADOR puede consultar esta actividad." }, 403);

  const { data: suspensions, error: suspensionError } = await admin.from("admin_user_suspensions")
    .select("suspension_type,ends_at").eq("user_id", actor.id).is("lifted_at", null);
  if (suspensionError) return json({ error: "No se pudo verificar el estado de la cuenta." }, 503);
  const suspended = (suspensions ?? []).some((s) =>
    s.suspension_type === "permanent" || (s.ends_at && new Date(s.ends_at).getTime() > Date.now())
  );
  if (suspended) return json({ error: "La cuenta administrativa está suspendida." }, 403);

  const days = Math.max(1, Math.min(90, Number(input.days) || 7));
  const limit = Math.max(1, Math.min(200, Number(input.limit) || 100));
  const offset = Math.max(0, Math.min(10000, Number(input.offset) || 0));
  const eventType = typeof input.eventType === "string" && TRACKABLE_EVENTS.has(input.eventType) ? input.eventType : null;
  const since = new Date(Date.now() - days * 86400000).toISOString();
  let query = admin.from("site_activity_events")
    .select("id,user_id,event_type,page_path,action_label,target_path,created_at", { count: "exact" })
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (eventType) query = query.eq("event_type", eventType);
  const { data: events, error: eventsError, count: total } = await query;
  if (eventsError) return json({ error: "No se pudo consultar el registro de actividad." }, 500);

  const userIds = [...new Set((events ?? []).map((e) => e.user_id).filter((id): id is string => !!id))];
  const [{ data: profiles }, { data: owners }] = await Promise.all([
    userIds.length ? admin.from("perfiles").select("id,email,es_admin,rango").in("id", userIds) : Promise.resolve({ data: [] }),
    userIds.length ? admin.from("owner_registry").select("user_id").in("user_id", userIds) : Promise.resolve({ data: [] }),
  ]);
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  const ownerSet = new Set((owners ?? []).map((o) => o.user_id));
  const enriched = (events ?? []).map((event) => {
    const p = profileMap.get(event.user_id);
    const role = ownerSet.has(event.user_id) ? "CREADOR" : p?.es_admin === true ? "ADMINISTRADOR" :
      p?.rango === "profesional" ? "PROFESIONAL" : p?.rango === "premium" ? "CLIENTE PREMIUM" : "CLIENTE";
    return { ...event, user_email: p?.email ?? "Cuenta no disponible", user_role: role };
  });

  const dayStart = new Date(Date.now() - 86400000).toISOString();
  const [total24, logins24, pageviews24, activeRows] = await Promise.all([
    admin.from("site_activity_events").select("id", { count: "exact", head: true }).gte("created_at", dayStart),
    admin.from("site_activity_events").select("id", { count: "exact", head: true }).eq("event_type", "login_success").gte("created_at", dayStart),
    admin.from("site_activity_events").select("id", { count: "exact", head: true }).eq("event_type", "page_view").gte("created_at", dayStart),
    admin.from("site_activity_events").select("user_id").gte("created_at", dayStart).limit(5000),
  ]);
  const activeUsers = new Set((activeRows.data ?? []).map((e) => e.user_id).filter(Boolean)).size;
  return json({
    success: true, events: enriched, total: total ?? 0, offset, limit, days,
    summary: {
      events_24h: total24.count ?? 0,
      logins_24h: logins24.count ?? 0,
      pageviews_24h: pageviews24.count ?? 0,
      active_users_24h: activeUsers,
    },
  });
});