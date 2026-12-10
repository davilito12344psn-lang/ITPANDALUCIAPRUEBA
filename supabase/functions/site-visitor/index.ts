const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const PUBLIC_KEYS = [
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY"),
  Deno.env.get("SUPABASE_ANON_KEY"),
  "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL"
].filter((value): value is string => Boolean(value));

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
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  }});
}
function madridDate() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
async function hmacSha256Hex(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function consumeSiteVisitorQuota(ipHash: string): Promise<boolean> {
  const response = await fetch(SUPABASE_URL + "/rest/v1/rpc/consume_site_visitor_quota", {
    method: "POST",
    headers: { "apikey": SERVICE_KEY, "Authorization": "Bearer " + SERVICE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_ip_hash: ipHash }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Visitor quota service unavailable.");
  return await response.json() === true;
}
async function readJson(req: Request, maxBytes = 2000): Promise<Record<string, unknown>> {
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
  if (!SUPABASE_URL || !SERVICE_KEY || PUBLIC_KEYS.length === 0) return reply({ error: "Servicio no configurado." }, 503);
  const apiKey = req.headers.get("apikey") ?? "";
  if (!PUBLIC_KEYS.includes(apiKey)) return reply({ error: "Clave pública no válida." }, 401);

  const clientIp = (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "unavailable").trim();
  if (clientIp.length > 80) return reply({ error: "Origen no válido." }, 400);
  try {
    const allowed = await consumeSiteVisitorQuota(await hmacSha256Hex(SERVICE_KEY, clientIp));
    if (!allowed) return reply({ error: "Límite de visitas alcanzado." }, 429);
  } catch {
    return reply({ error: "No se pudo verificar el límite de seguridad." }, 503);
  }

  let body: Record<string, unknown>;
  try { body = await readJson(req); }
  catch (error) {
    const message = error instanceof Error ? error.message : "Solicitud no válida.";
    return reply({ error: message }, message === "Request too large." ? 413 : 400);
  }

  const visitorId = typeof body.visitorId === "string" ? body.visitorId : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitorId)) {
    return reply({ error: "Identificador de sesión no válido." }, 400);
  }
  const visitorHash = await hmacSha256Hex(SERVICE_KEY, "visitor:" + visitorId);
  const response = await fetch(SUPABASE_URL + "/rest/v1/rpc/record_site_visitor", {
    method: "POST",
    headers: { "apikey": SERVICE_KEY, "Authorization": "Bearer " + SERVICE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_visit_date: madridDate(), p_visitor_hash: visitorHash }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    return reply({ error: "No se pudo registrar la visita." }, 500);
  }
  if (await response.json() !== true) return reply({ error: "Datos de visita no válidos." }, 400);
  return reply({ success: true });
});
