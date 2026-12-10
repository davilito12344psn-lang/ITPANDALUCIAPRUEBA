import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-boe-monitor-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

async function rpc(name: string, args: Record<string, unknown>) {
  const response = await fetch(supabaseUrl + "/rest/v1/rpc/" + name, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: "Bearer " + serviceKey,
    },
    body: JSON.stringify(args),
  });
  const body = await response.text();
  if (!response.ok) throw new Error("RPC " + name + " failed (" + response.status + "): " + body.slice(0, 400));
  try { return JSON.parse(body); } catch { return body; }
}

const pages = [
  { page_key: "aeat-novedades", page_title: "Agencia Tributaria · Todas las novedades", page_url: "https://sede.agenciatributaria.gob.es/Sede/todas-noticias.html" },
  { page_key: "aeat-calendario-contribuyente-2026", page_title: "Agencia Tributaria · Calendario del contribuyente 2026", page_url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026.html" },
  { page_key: "hacienda-portal", page_title: "Ministerio de Hacienda · RSS oficial de notas de prensa", page_url: "https://www.hacienda.gob.es/_layouts/15/rssnotasprensa.aspx?hiloid=1", fallback_urls: ["https://www.hacienda.gob.es/es-ES/Prensa/paginas/notasprensahome.aspx", "https://www.hacienda.gob.es/es-ES/Paginas/Home.aspx"] },
];

async function readLimitedText(response: Response, maxBytes: number): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Respuesta sin cuerpo");
  const decoder = new TextDecoder();
  const chunks: string[] = [];
  let total = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      total += part.value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("La página oficial supera el tamaño máximo permitido");
      }
      chunks.push(decoder.decode(part.value, { stream: true }));
    }
    chunks.push(decoder.decode());
    return chunks.join("");
  } finally {
    try { reader.releaseLock(); } catch {}
  }
}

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
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  try {
    const suppliedToken = req.headers.get("x-boe-monitor-token") ?? "";
    if (!suppliedToken) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });
    const valid = await rpc("verify_boe_modelo303_monitor_token", { p_token: suppliedToken });
    if (valid !== true) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });

    const checkedAt = new Date();
    const successful: string[] = [];
    const failures: string[] = [];
    const events: Record<string, unknown>[] = [];

    await Promise.all(pages.map(async page => {
      try {
        const candidates = [page.page_url, ...((page as any).fallback_urls ?? [])];
        let response: Response | null = null;
        let html = "";
        let text = "";
        let selectedUrl = page.page_url;
        let lastFetchError = "La página no devolvió contenido suficiente";
        for (const candidate of candidates) {
          try {
            const candidateResponse = await fetch(candidate, {
              headers: {
                "User-Agent": "Mozilla/5.0 (compatible; ITPRF-Andalucia-OfficialTaxMonitor/1.1; +https://davilito12344psn-lang.github.io/)",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "es-ES,es;q=0.9",
                "Cache-Control": "no-cache",
              },
              signal: AbortSignal.timeout(20000),
            });
            if (!candidateResponse.ok) throw new Error("HTTP " + candidateResponse.status);
            const candidateHtml = await readLimitedText(candidateResponse, 2 * 1024 * 1024);
            const candidateText = htmlToText(candidateHtml);
            if (candidateText.length < 250) throw new Error("La página no devolvió contenido suficiente");
            response = candidateResponse;
            html = candidateHtml;
            text = candidateText;
            selectedUrl = candidate;
            break;
          } catch (candidateError) {
            lastFetchError = candidateError instanceof Error ? candidateError.message : "Error de descarga";
          }
        }
        if (!response) throw new Error(lastFetchError);
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const title = titleMatch ? htmlToText(titleMatch[1]).slice(0, 240) : page.page_title;
        const contentHash = await sha256(text);
        const excerpt = text.slice(0, 1800);
        const changed = await rpc("record_official_tax_page_snapshot", {
          p_page: {
            page_key: page.page_key,
            page_url: selectedUrl,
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
            html_url: selectedUrl,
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

    const runStatus = failures.length === 0 ? "ok" : successful.length > 0 ? "partial" : "error";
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
