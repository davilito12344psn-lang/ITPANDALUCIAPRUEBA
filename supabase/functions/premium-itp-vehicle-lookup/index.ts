import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const MAX_BODY_BYTES = 4096;
const SELECT_FIELDS = "id,brand,model_type,commercial_start,commercial_end,engine_cc,cylinders,engine_type,power_kw,cvf,power_cv,value_eur,source_reference";

function reply(body: unknown, status = 200) {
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
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return reply({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: {
      "Access-Control-Allow-Origin": SITE_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "authorization, apikey, content-type",
      "Access-Control-Max-Age": "600",
      "Vary": "Origin",
    }});
  }
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  if (!SUPABASE_URL || !SUPABASE_PUBLIC_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    return reply({ error: "Backend configuration unavailable" }, 503);
  }
  const length = Number(req.headers.get("content-length") ?? "0");
  if (length > MAX_BODY_BYTES) return reply({ error: "Request too large" }, 413);
  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return reply({ error: "Authentication required" }, 401);

  const token = authorization.slice(7);
  const authClient = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userResult, error: authError } = await authClient.auth.getUser(token);
  if (authError || !userResult.user) return reply({ error: "Invalid session" }, 401);

  const { data: profile, error: profileError } = await authClient
    .from("perfiles").select("nivel, es_admin").eq("id", userResult.user.id).maybeSingle();
  if (profileError || !profile) return reply({ error: "Entitlement unavailable" }, 403);
  if(profile.es_admin===true){const {data:assurance,error}=await authClient.auth.mfa.getAuthenticatorAssuranceLevel(token);if(error||assurance?.currentLevel!=="aal2")return reply({error:"Administrator MFA required",mfa_required:true},403);}
  const { data: moduleAllowed, error: moduleAccessError } = await authClient.rpc("puede_usar_modulo", { p_module_key: "itp_vehiculos" });
  if (moduleAccessError) return reply({ error: "Module authorization unavailable", code: "ACCESS_CHECK_FAILED" }, 503);
  if (moduleAllowed !== true) return reply({ error: "This module requires an active plan or a verified one-time purchase.", code: "MODULE_ACCESS_REQUIRED", module: "itp_vehiculos" }, 403);

  let input: Record<string, unknown>;
  try {
    const reader = req.body?.getReader();
    if (!reader) return reply({ error: "Request body required" }, 400);
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) { await reader.cancel(); return reply({ error: "Request too large" }, 413); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply({ error: "Invalid request" }, 400);
    input = parsed as Record<string, unknown>;
  } catch {
    return reply({ error: "Invalid JSON request" }, 400);
  }

  const brand = typeof input.brand === "string" ? input.brand.trim() : "";
  const model = typeof input.model === "string" ? input.model.trim() : "";
  if (!brand || !model || brand.length > 100 || model.length > 140) {
    return reply({ error: "Selecciona una marca y un modelo válidos." }, 400);
  }
  const numericFilter = (value: unknown, max: number, field: string): number | null => {
    if (value === undefined || value === null || value === "" || value === 0) return null;
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > max) throw new Error("Filtro técnico no válido: " + field);
    return value;
  };
  let engineCc: number | null, engineKw: number | null, cvf: number | null;
  try {
    engineCc = numericFilter(input.engineCc, 20000, "cilindrada");
    engineKw = numericFilter(input.engineKw, 2000, "potencia kW");
    cvf = numericFilter(input.cvf, 200, "CVF");
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Filtro técnico no válido" }, 400);
  }

  const service = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  let query = service.from("vehicle_price_tables_2026")
    .select(SELECT_FIELDS, { count: "exact" })
    .eq("brand", brand.toUpperCase())
    .ilike("model_type", "%" + model.replace(/[,%_]/g, " ").trim() + "%");
  if (engineCc !== null) query = query.eq("engine_cc", engineCc);
  if (engineKw !== null) query = query.eq("power_kw", engineKw);
  if (cvf !== null) query = query.eq("cvf", cvf);

  const { data, error, count } = await query.order("model_type", { ascending: true }).limit(50);
  if (error) return reply({ error: "No se pudo consultar el catálogo oficial.", detail: error.message }, 500);

  const results = (data ?? []).map((row: Record<string, unknown>) => ({
    id: row.id,
    brand: row.brand,
    modelType: row.model_type,
    commercialStart: row.commercial_start,
    commercialEnd: row.commercial_end,
    engineCc: row.engine_cc,
    cylinders: row.cylinders,
    engineType: row.engine_type,
    powerKw: row.power_kw,
    cvf: row.cvf,
    powerCv: row.power_cv,
    value2026: row.value_eur,
    sourceReference: row.source_reference,
  }));
  return reply({
    status: "ok",
    source: "Orden HAC/1501/2025 · BOE-A-2025-26357 · Anexo I",
    sourceUrl: "https://www.boe.es/eli/es/o/2025/12/17/hac1501/dof/spa/html",
    total: count ?? results.length,
    limited: (count ?? 0) > results.length,
    results,
  });
});