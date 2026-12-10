import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const STAGING_SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const AUTH_PROJECT_URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
const AUTH_PUBLIC_KEY = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Max-Age": "600",
  "Vary": "Origin",
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
};
function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: HEADERS });
}
async function readJson(req: Request, maxBytes = 8192): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Solicitud vacía.");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("Solicitud demasiado grande.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Formato JSON no válido.");
  return parsed as Record<string, unknown>;
}
function validUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin !== SITE_ORIGIN) return reply({ error: "Origen no autorizado." }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: HEADERS });
  if (req.method !== "GET" && req.method !== "POST") return reply({ error: "Método no permitido." }, 405);
  if (!STAGING_SUPABASE_URL || !AUTH_PROJECT_URL || !AUTH_PUBLIC_KEY || !SERVICE_KEY) return reply({ error: "Servicio no configurado." }, 503);

  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ") || authorization.length > 8192) return reply({ error: "Sesión requerida." }, 401);
  const token = authorization.slice(7);
  const caller = createClient(AUTH_PROJECT_URL, AUTH_PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userData, error: userError } = await caller.auth.getUser(token);
  const user = userData?.user;
  if (userError || !user || !validUuid(user.id)) return reply({ error: "Sesión no válida." }, 401);

  const { data: assurance, error: assuranceError } = await caller.auth.mfa.getAuthenticatorAssuranceLevel(token);
  if (assuranceError || assurance?.currentLevel !== "aal2") return reply({ error: "Se requiere autenticación multifactor AAL2." }, 403);

  const service = createClient(STAGING_SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data: rateAllowed, error: rateError } = await service.rpc("engine_registry_rate_limit", { p_actor: user.id });
  if (rateError) return reply({ error: "No se pudo verificar el límite de seguridad." }, 503);
  if (rateAllowed !== true) return reply({ error: "Límite de operaciones alcanzado. Espera cinco minutos." }, 429);

  if (req.method === "GET") {
    const view = new URL(req.url).searchParams.get("view") ?? "registry";
    if (view === "registry") {
      const { data, error } = await service.rpc("engine_registry_list", { p_actor: user.id });
      if (error) return reply({ error: error.code === "42501" ? "Solo el propietario puede acceder al registro." : "No se pudo consultar el registro." }, error.code === "42501" ? 403 : 500);
      return reply({ engines: data ?? [] });
    }
    if (view === "history") {
      const { data, error } = await service.rpc("engine_registry_history", { p_actor: user.id, p_limit: 100 });
      if (error) return reply({ error: error.code === "42501" ? "Solo el propietario puede consultar el historial." : "No se pudo consultar el historial." }, error.code === "42501" ? 403 : 500);
      return reply({ history: data ?? [] });
    }
    return reply({ error: "Vista no válida." }, 400);
  }

  let input: Record<string, unknown>;
  try { input = await readJson(req); }
  catch (error) { return reply({ error: error instanceof Error ? error.message : "Solicitud no válida." }, 400); }
  const action = typeof input.action === "string" ? input.action : "";
  const payload = input.payload && typeof input.payload === "object" && !Array.isArray(input.payload)
    ? input.payload as Record<string, unknown> : {};
  if (!["create", "bump", "status"].includes(action)) return reply({ error: "Operación no permitida." }, 400);

  if (action === "create") {
    if (typeof payload.engine_key !== "string" || !/^[a-z][a-z0-9-]{2,63}$/.test(payload.engine_key)) return reply({ error: "Identificador de motor no válido." }, 400);
    if (typeof payload.display_name !== "string" || payload.display_name.trim().length < 3 || payload.display_name.length > 120) return reply({ error: "Nombre no válido." }, 400);
  }
  if (action === "bump") {
    if (typeof payload.engine_key !== "string" || !/^[a-z][a-z0-9-]{2,63}$/.test(payload.engine_key)) return reply({ error: "Identificador de motor no válido." }, 400);
    if (!["major", "minor", "patch"].includes(String(payload.bump))) return reply({ error: "Tipo de actualización no válido." }, 400);
    if (payload.source_commit !== undefined && (typeof payload.source_commit !== "string" || !/^[0-9a-f]{7,64}$/.test(payload.source_commit))) return reply({ error: "Commit no válido." }, 400);
    if (payload.artifact_sha256 !== undefined && (typeof payload.artifact_sha256 !== "string" || !/^[0-9a-f]{64}$/.test(payload.artifact_sha256))) return reply({ error: "SHA-256 no válido." }, 400);
  }
  if (action === "status") {
    if (typeof payload.engine_key !== "string" || !/^[a-z][a-z0-9-]{2,63}$/.test(payload.engine_key)) return reply({ error: "Identificador de motor no válido." }, 400);
    if (!["inventory_pending", "development", "testing", "maintenance", "deprecated", "disabled", "incident"].includes(String(payload.status))) return reply({ error: "Estado no válido." }, 400);
  }

  const { data, error } = await service.rpc("engine_registry_mutate", {
    p_actor: user.id, p_action: action, p_payload: payload,
  });
  if (error) {
    if (error.code === "42501") return reply({ error: "Operación reservada al propietario." }, 403);
    if (error.code === "23505") return reply({ error: "Ya existe un motor con ese identificador." }, 409);
    if (error.code === "P0002") return reply({ error: "Motor no encontrado." }, 404);
    if (error.code === "22023") return reply({ error: "Los datos de la operación no son válidos." }, 400);
    return reply({ error: "No se pudo completar la operación." }, 500);
  }
  return reply({ success: true, engine: data });
});
