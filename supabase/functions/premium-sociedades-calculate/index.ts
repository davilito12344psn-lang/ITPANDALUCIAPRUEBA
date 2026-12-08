import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const MAX_BODY_BYTES = 4096;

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

async function readJsonBounded(req: Request): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Request body required");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error("Request too large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid request");
  return parsed as Record<string, unknown>;
}

function amount(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100_000_000) {
    throw new Error(`Invalid ${field}`);
  }
  return value;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return reply({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": SITE_ORIGIN,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "authorization, apikey, content-type",
        "Access-Control-Max-Age": "600",
        "Vary": "Origin",
      },
    });
  }
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  if (!SUPABASE_URL || !SUPABASE_PUBLIC_KEY) return reply({ error: "Backend configuration unavailable" }, 503);
  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) return reply({ error: "Request too large" }, 413);
  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return reply({ error: "Authentication required" }, 401);

  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userResult, error: authError } = await supabase.auth.getUser();
  if (authError || !userResult.user) return reply({ error: "Invalid session" }, 401);

  const { data: profile, error: profileError } = await supabase
    .from("perfiles")
    .select("nivel, es_admin")
    .eq("id", userResult.user.id)
    .maybeSingle();
  if (profileError || !profile) return reply({ error: "Entitlement unavailable" }, 403);
  if (profile.nivel !== "premium" && profile.es_admin !== true) return reply({ error: "Premium subscription required" }, 403);
  if (profile.es_admin === true && profile.nivel !== "premium") {
    const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));
    const adminMfaVerified = !assuranceError && assurance?.currentLevel === "aal2";
    if (!adminMfaVerified) return reply({ error: "Administrator MFA required", mfa_required: true }, 403);
  }

  let input: Record<string, unknown>;
  try {
    input = await readJsonBounded(req);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON request";
    return reply({ error: message }, message === "Request too large" ? 413 : 400);
  }

  try {
    const base = amount(input.base, "base");
    const prepaid = amount(input.prepaid, "prepaid");
    const type = input.rateType;
    if (!["general", "micro", "small", "new"].includes(String(type))) throw new Error("Invalid rateType");
    const grossRaw = type === "micro"
      ? Math.min(base, 50_000) * 0.19 + Math.max(0, base - 50_000) * 0.21
      : base * (type === "small" ? 0.23 : type === "new" ? 0.15 : 0.25);
    const gross = Math.round(grossRaw * 100) / 100;
    const balance = Math.round((gross - prepaid) * 100) / 100;
    const detail = type === "micro"
      ? {
          firstTranche: Math.round(Math.min(base, 50_000) * 0.19 * 100) / 100,
          secondTranche: Math.round(Math.max(0, base - 50_000) * 0.21 * 100) / 100,
          rateLabel: "Microempresa: 19 % hasta 50.000 € y 21 % sobre el exceso",
        }
      : {
          rateLabel: type === "small" ? "Entidad de reducida dimensión: 23 %" : type === "new" ? "Entidad de nueva creación: 15 %" : "Tipo general: 25 %",
        };
    return reply({
      status: "calculated",
      base,
      prepaid,
      gross,
      balance,
      rateType: type,
      ...detail,
      note: "Estimación simplificada. No calcula ajustes extracontables, compensación de BIN, deducciones, bonificaciones, tributación mínima ni regímenes especiales.",
    });
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Invalid calculation data" }, 400);
  }
});
