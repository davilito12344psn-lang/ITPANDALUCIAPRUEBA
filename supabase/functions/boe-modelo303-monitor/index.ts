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
        throw new Error("Respuesta BOE supera el límite seguro de tamaño");
      }
      chunks.push(decoder.decode(part.value, { stream: true }));
    }
    chunks.push(decoder.decode());
    return chunks.join("");
  } finally {
    try { reader.releaseLock(); } catch {}
  }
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
  const response = await fetch(`https://www.boe.es/datosabiertos/api/boe/sumario/${apiDate}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 404) return { publicationDate, items: [], missing: true };
  if (!response.ok) throw new Error(`BOE sumario ${apiDate}: HTTP ${response.status}`);
  const json = JSON.parse(await readLimitedText(response, 2 * 1024 * 1024));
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
  const response = await fetch(xmlUrl, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`BOE XML ${item.identificador}: HTTP ${response.status}`);
  const raw = await readLimitedText(response, 2 * 1024 * 1024);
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

    const checkedAt = new Date();
    const dates = [dateOffset(0), dateOffset(1)];
    const dailyResults = await Promise.all(dates.map(fetchBoeDay));
    const allItems = dailyResults.flatMap((day) => day.items);
    const uniqueItems = [...new Map(allItems.map((item) => [item.identificador, item])).values()];
    const candidates = uniqueItems
      .filter((item) => patterns.some(([_, regex]) => regex.test(item.titulo)))
      .slice(0, 40);
    const failures: string[] = [];
    const inspected = await mapLimit(candidates, 4, async (item) => {
      try {
        return await inspectItem(item);
      } catch (error) {
        failures.push(item.identificador + ": " + (error instanceof Error ? error.message : "Error al revisar documento"));
        return null;
      }
    });
    const events = inspected.filter((item): item is NonNullable<typeof item> => item !== null);
    const runStatus = failures.length === 0 ? "ok" : events.length > 0 ? "partial" : "error";
    await rpc("record_boe_modelo303_monitor_scan", {
      p_run: {
        checked_dates: dailyResults.map((day) => day.publicationDate),
        status: runStatus,
        documents_scanned: candidates.length,
        error_message: failures.length ? failures.join("; ").slice(0, 1500) : null,
      },
      p_events: events,
    });

    return new Response(JSON.stringify({
      status: runStatus,
      checked_at: checkedAt.toISOString(),
      checked_dates: dailyResults.map((day) => day.publicationDate),
      documents_discovered: allItems.length,
      documents_reviewed: candidates.length,
      events_found: events.length,
      failures,
      note: "Monitor BOE de normativa tributaria. Los documentos detectados quedan registrados para revisión humana; nunca se modifican automáticamente las reglas de cálculo."
    }), { status: runStatus === "ok" ? 200 : 207, headers: cors });
  } catch (error) {
    console.error("BOE monitor error", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Monitor error" }), { status: 500, headers: cors });
  }
});
