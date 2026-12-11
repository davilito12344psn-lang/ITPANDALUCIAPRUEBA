import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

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
  if (!SUPABASE_URL || !SUPABASE_PUBLIC_KEY || !SUPABASE_SERVICE_KEY) return response({ error: "Backend configuration unavailable" }, 503);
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
  const service = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: owner, error: ownerError } = await service.from("owner_registry")
    .select("user_id").eq("user_id", userResult.user.id).maybeSingle();
  if (ownerError) return response({ error: "Administrative entitlement unavailable" }, 503);
  const isCreator = !!owner;
  const isAdminAccount = isCreator || profile.es_admin === true;
  let adminMfaVerified = false;
  if (isAdminAccount) {
    const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));
    adminMfaVerified = !assuranceError && assurance?.currentLevel === "aal2";
  }
  const { data: suspensions, error: suspensionError } = await service.from("admin_user_suspensions")
    .select("suspension_type,ends_at").eq("user_id", userResult.user.id).is("lifted_at", null);
  if (suspensionError) return response({ error: "Account status unavailable" }, 503);
  const suspended = (suspensions ?? []).some((s) =>
    s.suspension_type === "permanent" || (s.ends_at && new Date(s.ends_at).getTime() > Date.now())
  );
  const { data: planAccess, error: planAccessError } = await supabase.rpc("get_my_plan_access");
  if (planAccessError || !planAccess) return response({ error: "Plan access unavailable" }, 503);
  let features = suspended || (isAdminAccount && !adminMfaVerified) || !Array.isArray(planAccess.features) ? [] : planAccess.features;
  if (isAdminAccount && adminMfaVerified && !suspended) {
    const { data: allFeatures, error: featuresError } = await service.schema("private").from("plan_entitlements").select("feature_code");
    if (featuresError) return response({ error: "Administrative feature access unavailable" }, 503);
    features = [...new Set((allFeatures ?? []).map((item) => item.feature_code).filter((value): value is string => typeof value === "string"))];
  }
  const moduleKeys = ["itp_vehiculos","itp_vivienda","modelo100","modelo130","modelo303","modulos131","modelo200","modelo202","isd_650_651","modelo111","modelo115","modelo180","modelo190","modelo347","modelo390"];
  const moduleChecks = await Promise.all(moduleKeys.map(async (moduleKey) => {
    const { data, error } = await supabase.rpc("puede_usar_modulo", { p_module_key: moduleKey });
    return { moduleKey, allowed: !error && data === true, failed: !!error };
  }));
  if (moduleChecks.some((item) => item.failed)) return response({ error: "Module access unavailable" }, 503);
  const moduleAccess = Object.fromEntries(moduleChecks.map((item) => [item.moduleKey, item.allowed]));

  const checkService = async (serviceKey: string, action = "view") => {
    const { data, error } = await supabase.rpc("puede_usar_servicio", {
      p_service_key: serviceKey,
      p_action: action,
    });
    return !error && data === true && !suspended && (!isAdminAccount || adminMfaVerified);
  };
  const [premium, autonomo, professional, gestoria, particular, immigration, inheritance, itp, agrarian, priority] = await Promise.all([
    checkService("advanced_irpf"),
    checkService("autonomo_tax_models"),
    checkService("corporate_tax_tools"),
    checkService("client_case_management"),
    checkService("personal_tax_tools"),
    checkService("immigration_casework"),
    checkService("inheritance_tools"),
    checkService("itp_tools"),
    checkService("agrarian_tools"),
    checkService("priority_support"),
  ]);
  return response({
    authenticated: true,
    user_id: userResult.user.id,
    plan: suspended ? "free" : String(planAccess.plan || "free"),
    plan_status: suspended ? "suspended" : String(planAccess.status || "free"),
    features,
    module_access: moduleAccess,
    premium,
    autonomo,
    professional,
    gestoria,
    particular,
    services: { autonomo_tax_models: autonomo, corporate_tax_tools: professional, advanced_irpf: premium, agrarian_tools: agrarian, immigration_casework: immigration, inheritance_tools: inheritance, itp_tools: itp, priority_support: priority, client_case_management: gestoria },
    admin: isAdminAccount && adminMfaVerified && !suspended,
    creator: isCreator,
    suspended,
    admin_mfa_required: isAdminAccount && !adminMfaVerified && !suspended,
  });
});