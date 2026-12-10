import { fetchOfficialText } from "../_shared/official-fetch.ts";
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
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
    body: JSON.stringify(args),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`RPC ${name} failed (${response.status}): ${body.slice(0, 500)}`);
  try { return JSON.parse(body); } catch { return body; }
}

function ymd(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}
function dateOffset(days: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d;
}
function asArray<T>(value: T | T[] | null | undefined): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}
function linkText(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "texto" in value) {
    const text = (value as { texto?: unknown }).texto;
    return typeof text === "string" ? text : null;
  }
  return null;
}

type BoeItem = {
  identificador: string;
  titulo: string;
  url_html?: unknown;
  url_xml?: unknown;
  url_pdf?: unknown;
  section_name: string;
  department_name: string;
  publication_date: string;
};

function collectItems(section: Record<string, unknown>, publicationDate: string): BoeItem[] {
  const found: BoeItem[] = [];
  const sectionName = String(section.nombre ?? "");
  const walk = (node: unknown, departmentName: string) => {
    if (Array.isArray(node)) {
      for (const child of node) walk(child, departmentName);
      return;
    }
    if (!node || typeof node !== "object") return;
    const obj = node as Record<string, unknown>;
    const dept = typeof obj.nombre === "string" && ("epigrafe" in obj || "item" in obj)
      ? obj.nombre
      : departmentName;
    if (typeof obj.identificador === "string" && obj.identificador.startsWith("BOE-A-") && typeof obj.titulo === "string") {
      found.push({
        identificador: obj.identificador,
        titulo: obj.titulo,
        url_html: obj.url_html,
        url_xml: obj.url_xml,
        url_pdf: obj.url_pdf,
        section_name: sectionName,
        department_name: dept,
        publication_date: publicationDate,
      });
    }
    for (const [key, value] of Object.entries(obj)) {
      if (key === "departamento" || key === "epigrafe" || key === "item") walk(value, dept);
    }
  };
  walk(section.departamento, "");
  return found;
}

const patterns: Array<[string, RegExp]> = [
  ["IVA · Ley 37/1992", /ley\s+37\s*\/\s*1992/i],
  ["IVA · Reglamento RD 1624/1992", /1624\s*\/\s*1992/i],
  ["IVA · Modelo 303", /modelo\s*303/i],
  ["IRPF · Ley 35/2006", /ley\s+35\s*\/\s*2006/i],
  ["IRPF · Reglamento RD 439/2007", /439\s*\/\s*2007/i],
  ["IRPF · Modelos 100, 130 y 131", /modelo\s*(100|130|131)\b/i],
  ["Sociedades · Ley 27/2014", /ley\s+27\s*\/\s*2014/i],
  ["Sociedades · Reglamento RD 634/2015", /634\s*\/\s*2015/i],
  ["Sociedades · Modelos 200 y 202", /modelo\s*(200|202)\b/i],
  ["ITP y AJD · RDL 1/1993", /real\s+decreto\s+legislativo\s+1\s*\/\s*1993/i],
  ["Sucesiones y Donaciones · Ley 29/1987", /ley\s+29\s*\/\s*1987/i],
  ["Tributos · Ley General Tributaria 58/2003", /ley\s+58\s*\/\s*2003/i],
  ["Impuesto sobre el Valor Añadido", /impuesto\s+sobre\s+el\s+valor\s+a[nñ]adido/i],
  ["autoliquidación tributaria", /autoliquidaci[oó]n/i],
];

function decodeText(xml: string) {
  return xml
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

async function fetchBoeDay(date: Date) {
  const publicationDate = `${date.toISOString().slice(0, 10)}`;
  const apiDate = ymd(date);
  const { response, text: responseText } = await fetchOfficialText(`https://www.boe.es/datosabiertos/api/boe/sumario/${apiDate}`, ["www.boe.es"], { maxBytes: 2 * 1024 * 1024, timeoutMs: 20000, allowedStatuses: [404], headers: { Accept: "application/json" } });
  if (response.status === 404) return { publicationDate, items: [], missing: true };
  const json = JSON.parse(responseText);
  if (String(json?.status?.code ?? "200") !== "200") {
    throw new Error(`BOE sumario ${apiDate}: ${json?.status?.text ?? "respuesta no válida"}`);
  }
  const diaries = asArray(json?.data?.sumario?.diario);
  const items: BoeItem[] = [];
  for (const diary of diaries) {
    for (const section of asArray(diary?.seccion)) {
      const name = String(section?.nombre ?? "");
      if (/^I\./i.test(name) || String(section?.codigo ?? "") === "1") {
        items.push(...collectItems(section, publicationDate));
      }
    }
  }
  return { publicationDate, items, missing: false };
}

async function inspectItem(item: BoeItem) {
  const xmlUrl = linkText(item.url_xml);
  const htmlUrl = linkText(item.url_html);
  const pdfUrl = linkText(item.url_pdf);
  if (!xmlUrl || !xmlUrl.startsWith("https://www.boe.es/")) return null;
  const { text: raw } = await fetchOfficialText(xmlUrl, ["www.boe.es"], { maxBytes: 3 * 1024 * 1024, timeoutMs: 20000, headers: { Accept: "application/xml,text/xml" } });
  const text = decodeText(raw);
  const matched = patterns.filter(([_, regex]) => regex.test(text)).map(([label]) => label);
  const strong = matched.some(x => ![
    "Impuesto sobre el Valor Añadido",
    "autoliquidación tributaria",
  ].includes(x));
  if (!strong) return null;
  const first = patterns.map(([_, regex]) => regex.exec(text)).find(Boolean);
  const index = first?.index ?? 0;
  const excerpt = text.slice(Math.max(0, index - 450), Math.min(text.length, index + 1250));
  return {
    boe_id: item.identificador,
    publication_date: item.publication_date,
    title: item.titulo,
    section_name: item.section_name + (item.department_name ? " · " + item.department_name : ""),
    matched_terms: matched,
    html_url: htmlUrl,
    pdf_url: pdfUrl,
    xml_url: xmlUrl,
    excerpt,
  };
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await fn(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  try {
    const suppliedToken = req.headers.get("x-boe-monitor-token") ?? "";
    if (!suppliedToken) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });
    const valid = await rpc("verify_boe_modelo303_monitor_token", { p_token: suppliedToken });
    if (valid !== true) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: cors });

    const pages = [
      { page_key: "aeat-novedades", page_title: "Agencia Tributaria · Todas las novedades", page_url: "https://sede.agenciatributaria.gob.es/Sede/todas-noticias.html" },
      { page_key: "aeat-calendario-contribuyente-2026", page_title: "Agencia Tributaria · Calendario del contribuyente 2026", page_url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2026.html" },
      { page_key: "hacienda-actualidad", page_title: "Ministerio de Hacienda · Portal institucional y noticias", page_url: "https://www.hacienda.gob.es/es-ES/Paginas/Home.aspx" },
    ];

    function htmlToText(html: string) {
      return html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<(nav|header|footer)[^>]*>[\s\S]*?<\/\1>/gi, " ")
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

    async function digest(text: string) {
      const bytes = new TextEncoder().encode(text);
      const hash = await crypto.subtle.digest("SHA-256", bytes);
      return [...new Uint8Array(hash)].map(x => x.toString(16).padStart(2, "0")).join("");
    }

    const checkedAt = new Date();
    const successful: string[] = [];
    const failures: string[] = [];
    const events: Record<string, unknown>[] = [];

    await Promise.all(pages.map(async page => {
      try {
        const response = await fetch(page.page_url, {
          headers: {
            "User-Agent": "ITPRF-Andalucia-NormativeMonitor/1.0",
            "Accept": "text/html,application/xhtml+xml",
            "Cache-Control": "no-cache",
          },
          signal: AbortSignal.timeout(60000),
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const html = await response.text();
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const title = titleMatch ? htmlToText(titleMatch[1]).slice(0, 240) : page.page_title;
        const text = htmlToText(html);
        if (text.length < 250) throw new Error("La página no devolvió contenido suficiente");
        const contentHash = await digest(text);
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
        failures.push(page.page_key + ": " + (error instanceof Error ? error.message : "error de consulta"));
        console.error("Official tax page scan failed", page.page_key, error);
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
      note: "Se revisan páginas oficiales de Agencia Tributaria y Ministerio de Hacienda. Los cambios se registran para revisión; nunca modifican automáticamente las reglas de cálculo.",
    }), { status: runStatus === "ok" ? 200 : 207, headers: cors });
  } catch (error) {
    console.error("BOE monitor error", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Monitor error" }), { status: 500, headers: cors });
  }
});
