import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";

function response(body: unknown, status = 200, origin = SITE_ORIGIN) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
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

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return response({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": SITE_ORIGIN,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "authorization, apikey, content-type",
      "Access-Control-Max-Age": "600",
      "Vary": "Origin",
    },
  });
  if (req.method !== "GET") return response({ error: "Method not allowed" }, 405);
  if (!SUPABASE_URL || !SUPABASE_PUBLIC_KEY) return response({ error: "Backend configuration unavailable" }, 503);
  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return response({ error: "Authentication required" }, 401);

  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });

  const { data: userResult, error: authError } = await supabase.auth.getUser(authorization.slice(7));
  if (authError || !userResult.user) return response({ error: "Invalid session" }, 401);

  // RLS restricts this lookup to the authenticated user's own profile.
  const { data: profile, error: profileError } = await supabase
    .from("perfiles")
    .select("nivel, es_admin, rango")
    .eq("id", userResult.user.id)
    .maybeSingle();

  if (profileError || !profile) return response({ error: "Entitlement unavailable" }, 403);
  let adminMfaVerified = false;
  if (profile.es_admin === true) {
    const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));
    adminMfaVerified = !assuranceError && assurance?.currentLevel === "aal2";
  }
  return response({
    authenticated: true,
    user_id: userResult.user.id,
    premium: profile.nivel === "premium" || profile.rango === "profesional",
    admin: profile.es_admin === true && adminMfaVerified,
    admin_mfa_required: profile.es_admin === true && !adminMfaVerified,
  });
});