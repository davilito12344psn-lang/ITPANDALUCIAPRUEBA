import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";

function respond(body: unknown, status = 200) {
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

async function readBoundedJson(req: Request, maxBytes = 40000): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Invalid JSON");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("Request too large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid JSON");
  return parsed as Record<string, unknown>;
}

function normalizeText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function parseSpanishNumber(raw: string): number | null {
  let value = raw.replace(/[^0-9,.-]/g, "").trim();
  if (!value) return null;
  if (value.includes(",") && value.includes(".")) {
    value = value.lastIndexOf(",") > value.lastIndexOf(".")
      ? value.replace(/\./g, "").replace(",", ".")
      : value.replace(/,/g, "");
  } else if (value.includes(",")) {
    value = value.replace(/\./g, "").replace(",", ".");
  } else if (value.includes(".") && !/\.\d{1,2}$/.test(value)) {
    value = value.replace(/\./g, "");
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 && parsed <= 1000000000 ? parsed : null;
}

type MappedField = { fieldId: string; label: string; value: string; confidence: number; evidence: string };

function extractFields(text: string): MappedField[] {
  const fields: MappedField[] = [];
  const addAmount = (fieldId: string, label: string, pattern: RegExp, confidence = 0.96) => {
    const match = pattern.exec(text);
    if (!match?.[1]) return;
    const value = parseSpanishNumber(match[1]);
    if (value === null) return;
    fields.push({ fieldId, label, value: String(value), confidence, evidence: match[0].trim().slice(0, 220) });
  };
  addAmount("house-premium-declared-value", "Valor declarado en escritura", /valor\s+(?:total\s+)?declarado(?:\s+(?:de\s+la\s+vivienda|de\s+la\s+participacion))?[^\d\n]{0,45}([\d][\d., \t]*\d|\d)\s*(?:€|eur)?/i);
  addAmount("house-premium-price", "Precio de compraventa", /precio\s+(?:total\s+)?(?:de\s+compraventa|pactado|de\s+adquisicion|de\s+compra)[^\d\n]{0,45}([\d][\d., \t]*\d|\d)\s*(?:€|eur)?/i);
  addAmount("house-premium-market-value", "Valor de mercado", /valor\s+de\s+mercado[^\d\n]{0,45}([\d][\d., \t]*\d|\d)\s*(?:€|eur)?/i);
  addAmount("house-premium-reference", "Valor de referencia proporcional", /valor\s+de\s+referencia\s+proporcional(?:\s+a\s+la\s+participacion)?[^\d\n]{0,45}([\d][\d., \t]*\d|\d)\s*(?:€|eur)?/i);
  addAmount("house-premium-appraisal", "Valor de tasación hipotecaria", /(?:valor\s+de\s+)?tasacion\s+hipotecaria[^\d\n]{0,45}([\d][\d., \t]*\d|\d)\s*(?:€|eur)?/i);
  addAmount("house-premium-property-value", "Valor fiscal total del inmueble", /valor\s+fiscal\s+total\s+(?:del\s+)?(?:100\s*%\s+)?inmueble[^\d\n]{0,45}([\d][\d., \t]*\d|\d)\s*(?:€|eur)?/i);
  addAmount("house-premium-area", "Superficie construida (m²)", /superficie\s+construida[^\d\n]{0,35}([\d][\d., \t]*\d|\d)\s*(?:m2|m²)/i);
  addAmount("house-premium-plot", "Superficie de parcela (m²)", /superficie\s+(?:de\s+)?parcela[^\d\n]{0,35}([\d][\d., \t]*\d|\d)\s*(?:m2|m²)/i);

  const dateMatch = /fecha\s+(?:de\s+)?(?:otorgamiento|escritura|compraventa|adquisicion)[^\d\n]{0,35}(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{4})/i.exec(text);
  if (dateMatch) {
    const parts = dateMatch[1].split(/[\/.-]/);
    const iso = `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
    const parsed = new Date(iso + "T12:00:00Z");
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso) {
      fields.push({ fieldId: "house-premium-date", label: "Fecha de escritura o compraventa", value: iso, confidence: 0.96, evidence: dateMatch[0].trim().slice(0, 220) });
    }
  }

  const municipalityMatch = /(?:municipio(?:\s+de\s+la\s+vivienda)?|t[eé]rmino\s+municipal)\s*[:\-]\s*([^\n\r,;]{3,70})/i.exec(text);
  if (municipalityMatch) {
    const municipality = municipalityMatch[1].trim().replace(/\s{2,}/g, " ");
    if (municipality.length >= 3 && municipality.length <= 70) {
      fields.push({ fieldId: "house-premium-municipality", label: "Municipio de la vivienda", value: municipality, confidence: 0.91, evidence: municipalityMatch[0].trim().slice(0, 220) });
    }
  }

  const normalized = normalizeText(text);
  const typeMatch = /(?:tipo de vivienda|clase de inmueble)\s*[:\-]\s*(vivienda\s+unifamiliar|casa\s+unifamiliar|unifamiliar|piso|vivienda\s+en\s+edificio)\b/i.exec(normalized);
  if (typeMatch) {
    const isHouse = /unifamiliar/.test(typeMatch[1]);
    fields.push({ fieldId: "house-premium-type", label: "Tipo de vivienda", value: isHouse ? "unifamiliar" : "piso", confidence: 0.94, evidence: typeMatch[0].trim().slice(0, 220) });
  }

  const annexMatch = /\b(una?|dos|tres|[0-9]{1,2})\s+(?:plazas?\s+de\s+garaje|anejos?\s+(?:inseparables|vinculados|anexos)?)/i.exec(normalized);
  if (annexMatch) {
    const word = annexMatch[1];
    const count = word === "una" || word === "un" || word === "1" ? 1 : word === "dos" || word === "2" ? 2 : word === "tres" || word === "3" ? 3 : Number(word);
    const value = count > 2 ? "more" : String(count);
    fields.push({ fieldId: "house-premium-andalucia-annex-count", label: "Número de garajes o anejos", value, confidence: 0.90, evidence: annexMatch[0] });
  }

  // Los documentos personales nunca activan automáticamente requisitos o beneficios fiscales.


  // Aragón: importes y datos objetivos propios de la bonificación por familia numerosa.
  // Los documentos nunca activan por sí solos títulos, discapacidad, violencia de género,
  // vivienda habitual ni compromisos de residencia.
  addAmount("house-premium-aragon-family-income", "Renta familiar computable para Aragón", /renta\s+familiar\s+computable[^\d\n]{0,55}([\d][\d., \t]*\d|\d)\s*(?:€|eur)?/i, 0.94);
  addAmount("house-premium-aragon-family-extra", "Hijos que exceden el mínimo legal de familia numerosa", /hijos?\s+(?:que\s+)?exceden?\s+(?:del\s+)?(?:mínimo|minimo)\s+(?:legal|exigido)[^\d\n]{0,25}(\d{1,2})/i, 0.92);
  addAmount("house-premium-aragon-new-useful-area", "Superficie útil de la nueva vivienda (m²)", /superficie\s+útil\s+(?:de\s+)?(?:la\s+)?(?:nueva\s+)?vivienda[^\d\n]{0,35}([\d][\d., \t]*\d|\d)\s*(?:m2|m²)/i, 0.94);
  addAmount("house-premium-aragon-prior-surface", "Superficie útil de la vivienda habitual anterior (m²)", /superficie\s+útil\s+(?:de\s+)?(?:la\s+)?(?:vivienda|casa)\s+(?:habitual\s+)?anterior[^\d\n]{0,35}([\d][\d., \t]*\d|\d)\s*(?:m2|m²)/i, 0.94);

  const priorSaleMatch = /fecha\s+(?:de\s+)?venta\s+(?:de\s+)?(?:la\s+)?vivienda\s+(?:habitual\s+)?anterior[^\d\n]{0,25}(\d{4}-\d{2}-\d{2}|\d{1,2}[\/.-]\d{1,2}[\/.-]\d{4})/i.exec(text);
  if (priorSaleMatch) {
    const rawDate = priorSaleMatch[1];
    const parts = rawDate.split(/[\/.-]/);
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
    const parsed = new Date(iso + "T12:00:00Z");
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso) {
      fields.push({ fieldId: "house-premium-aragon-prior-home-sale-date", label: "Fecha de venta de la vivienda habitual anterior", value: iso, confidence: 0.94, evidence: priorSaleMatch[0].trim().slice(0, 220) });
    }
  }

  const complexAnnexMatch = /(?:más\s+de\s+dos|mas\s+de\s+dos|3|tres)\s+(?:plazas?\s+de\s+garaje|garajes?)(?:[^\n]{0,80}(?:separad[oa]s?|no\s+se\s+adquieren\s+conjuntamente|edificios?\s+distintos))?/i.exec(text);
  if (complexAnnexMatch) {
    fields.push({ fieldId: "house-premium-aragon-complex-annexes", label: "Anejos complejos que requieren desglose", value: "true", confidence: 0.90, evidence: complexAnnexMatch[0].trim().slice(0, 220) });
  }

  const unique = new Map<string, MappedField>();
  for (const field of fields) {
    const current = unique.get(field.fieldId);
    if (!current || field.confidence > current.confidence) unique.set(field.fieldId, field);
  }
  return [...unique.values()];
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return respond({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
  }});
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  if (!SUPABASE_URL || !SUPABASE_PUBLIC_KEY) return respond({ error: "Backend configuration unavailable" }, 503);

  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return respond({ error: "Authentication required" }, 401);
  const token = authorization.slice(7);
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userResult, error: authError } = await supabase.auth.getUser(token);
  if (authError || !userResult.user) return respond({ error: "Invalid session" }, 401);

  // Authorize with the server-side module entitlement, not editable profile labels.
  // This check also denies suspended accounts and requires AAL2 for admin/owner access.
  const { data: moduleAllowed, error: moduleAccessError } = await supabase.rpc("puede_usar_modulo", {
    p_module_key: "itp_vivienda",
  });
  if (moduleAccessError || moduleAllowed !== true) {
    return respond({ error: "Se requiere acceso vigente a ITP vivienda o autorización administrativa reforzada." }, 403);
  }

  let body: Record<string, unknown>;
  try { body = await readBoundedJson(req); } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON";
    return respond({ error: message }, message === "Request too large" ? 413 : 400);
  }
  if (body.form !== "itp-vivienda-andalucia" && body.form !== "itp-vivienda-aragon") return respond({ error: "Unsupported document form" }, 400);
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text || text.length > 30000) return respond({ error: "Document text is empty or exceeds 30,000 characters" }, 400);

  const fields = extractFields(text);
  return respond({
    success: true,
    form: body.form,
    fields,
    appliedAutomatically: false,
    message: fields.length
      ? "Se han identificado datos con etiquetas documentales explícitas. Revisa los valores antes de calcular."
      : "No se han encontrado campos con etiquetas suficientemente claras. No se han inventado ni supuesto datos.",
    reviewRequired: true,
  });
});