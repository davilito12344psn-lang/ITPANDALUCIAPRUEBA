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
    "Access-Control-Allow-Headers": "apikey, content-type",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  }});
}
function madridDate() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin !== SITE_ORIGIN) return reply({ error: "Origen no permitido." }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "apikey, content-type",
    "Vary": "Origin",
  }});
  if (req.method !== "POST") return reply({ error: "Método no permitido." }, 405);
  if (!SUPABASE_URL || !PUBLIC_KEY || !SERVICE_KEY) return reply({ error: "Servicio no configurado." }, 503);
  if (!req.headers.get("apikey")) return reply({ error: "Clave pública requerida." }, 401);

  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? "";
  if (!ip || ip.length > 100) return reply({ error: "No se pudo validar el origen de la visita." }, 503);
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const ipHash = await sha256("itprf-site-visitor:" + ip);
  const { data: ipAllowed, error: ipRateError } = await admin.rpc("consume_site_assistant_rate_limit", {
    p_ip_hash: ipHash, p_limit: 30, p_window_seconds: 30,
  });
  if (ipRateError || ipAllowed !== true) {
    console.error("site visitor rate limiter unavailable or request limited.");
    await admin.rpc("record_security_incident", {
      p_event_type: ipRateError ? "monitor_failure" : "rate_limit_block",
      p_severity: ipRateError ? "high" : "medium",
      p_source: "site-visitor",
      p_ip_hash: ipHash,
      p_user_id: null,
      p_details: { limit: 30, window_seconds: 30 },
    });
    return reply({ error: ipRateError ? "Servicio temporalmente no disponible." : "Límite temporal de visitas alcanzado." }, ipRateError ? 503 : 429);
  }

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 2000) return reply({ error: "Solicitud demasiado grande." }, 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply({ error: "Solicitud no válida." }, 400);
    body = parsed as Record<string, unknown>;
  } catch { return reply({ error: "Solicitud no válida." }, 400); }

  const visitorId = typeof body.visitorId === "string" ? body.visitorId : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitorId)) {
    return reply({ error: "Identificador de sesión no válido." }, 400);
  }
  const visitorHash = await sha256(visitorId);
  const { error } = await admin.rpc("record_site_visitor", { p_visit_date: madridDate(), p_visitor_hash: visitorHash });
  if (error) {
    console.error("site visitor record failed:", error.message);
    return reply({ error: "No se pudo registrar la visita." }, 500);
  }
  return reply({ success: true });
});