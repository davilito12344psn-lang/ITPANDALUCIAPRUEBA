import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { fetchOfficialPage, readLimitedText, discardRequestLimited } from "./source-security.ts";

const ALLOWED_ORIGIN = "https://davilito12344psn-lang.github.io";
const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "content-type, x-boe-monitor-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
async function hashClientIp(value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(serviceKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function consumeMonitorLimit(req: Request, monitorKey: string): Promise<boolean> {
  const clientIp = (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "").trim();
  if (!clientIp || clientIp.length > 80) throw new Error("Client IP unavailable");
  const ipHash = await hashClientIp(clientIp);
  const response = await fetch(supabaseUrl + "/rest/v1/rpc/consume_monitor_rate_limit", {
    method: "POST",
    headers: { "apikey": serviceKey, "Authorization": "Bearer " + serviceKey, "Content-Type": "application/json" },
    body: JSON.stringify({ p_monitor_key: monitorKey, p_ip_hash: ipHash, p_limit: 30, p_window_seconds: 300 }),
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error("Monitor rate limit unavailable");
  return await response.json() === true;
}


async function rpc(name: string, args: Record<string, unknown>) {
  const response = await fetch(supabaseUrl + "/rest/v1/rpc/" + name, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: "Bearer " + serviceKey,
    },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(10000),
  });
  const body = await response.text();
  if (!response.ok) throw new Error("RPC " + name + " failed (" + response.status + "): " + body.slice(0, 400));
  try { return JSON.parse(body); } catch { return body; }
}

const pages = [
  { page_key: "aeat-novedades", page_title: "Agencia Tributaria · Todas las novedades", page_url: "https://sede.agenciatributaria.gob.es/Sede/todas-noticias.html" },
  { page_key: "aeat-calendario-contribuyente-2026", page_title: "Agencia Tributaria · Calendario del contribuyente 2026", page_url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026.html" },
  { page_key: "hacienda-portal", page_title: "Ministerio de Hacienda · Área de Impuestos y novedades tributarias", page_url: "https://www.hacienda.gob.es/es-es/areas%20tematicas/impuestos/paginas/default.aspx" },
];

function htmlToText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== ALLOWED_ORIGIN) return new Response(JSON.stringify({ error: "Origin not allowed" }), { status: 403, headers: cors });
  if (req.method === "OPTIONS") return new Response("ok", { status: 204, headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  try {
    const suppliedToken = (req.headers.get("x-boe-monitor-token") ?? "").trim();
    if (!suppliedToken || suppliedToken.length > 512) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });
    try { await discardRequestLimited(req); }
    catch { return new Response(JSON.stringify({ error: "Request body too large or invalid" }), { status: 413, headers: cors }); }
    const valid = await rpc("verify_boe_modelo303_monitor_token", { p_token: suppliedToken });
    if (valid !== true) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });

    let rateAllowed: boolean;
    try { rateAllowed = await consumeMonitorLimit(req, "official-tax-pages-monitor"); }
    catch { return new Response(JSON.stringify({ error: "Rate limit unavailable" }), { status: 503, headers: cors }); }
    if (!rateAllowed) return new Response(JSON.stringify({ error: "Rate limit exceeded" }), { status: 429, headers: cors });

    const checkedAt = new Date();
    const successful: string[] = [];
    const failures: string[] = [];
    const events: Record<string, unknown>[] = [];

    await Promise.all(pages.map(async page => {
      try {
        const response = await fetchOfficialPage(page.page_url);
        if (!response.ok) throw new Error("HTTP " + response.status);
        const html = await readLimitedText(response);
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const title = titleMatch ? htmlToText(titleMatch[1]).slice(0, 240) : page.page_title;
        const text = htmlToText(html);
        if (text.length < 250) throw new Error("La página no devolvió contenido suficiente");
        const contentHash = await sha256(text);
        const excerpt = text.slice(0, 1800);
        const changed = await rpc("record_official_tax_page_snapshot", {
          p_page: {
            page_key: page.page_key,
            page_url: page.page_url,
            page_title: title || page.page_title,
            content_hash: contentHash,
            content_excerpt: excerpt,
            http_status: response.status,
          },
        });
        successful.push(page.page_key);
        if (changed === true) {
          events.push({
            boe_id: "WEB-" + page.page_key.toUpperCase() + "-" + contentHash.slice(0, 24),
            publication_date: checkedAt.toISOString().slice(0, 10),
            title: "Cambio detectado en página oficial: " + (title || page.page_title),
            section_name: page.page_title,
            matched_terms: ["Cambio de contenido en página oficial", "Revisión humana necesaria"],
            html_url: page.page_url,
            pdf_url: null,
            xml_url: null,
            excerpt,
          });
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "error de consulta";
        failures.push(page.page_key + ": " + message);
        console.error("Official tax page scan failed", page.page_key, message);
      }
    }));

    const runStatus = failures.length === 0 ? "ok" : "error";
    await rpc("record_boe_modelo303_monitor_scan", {
      p_run: {
        checked_dates: [checkedAt.toISOString().slice(0, 10)],
        status: runStatus,
        documents_scanned: successful.length,
        error_message: failures.length ? failures.join("; ").slice(0, 1500) : null,
      },
      p_events: events,
    });

    return new Response(JSON.stringify({
      status: runStatus,
      checked_at: checkedAt.toISOString(),
      official_pages_checked: successful,
      pages_scanned: successful.length,
      pages_configured: pages.length,
      changed_pages_pending_review: events.length,
      failures,
      note: "Se revisan tres páginas oficiales de la Agencia Tributaria y del Ministerio de Hacienda. Los cambios se registran para revisión y nunca modifican automáticamente las reglas de cálculo.",
    }), { status: runStatus === "ok" ? 200 : 207, headers: cors });
  } catch (error) {
    console.error("Official tax page monitor error", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Monitor error" }), { status: 500, headers: cors });
  }
});
