import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const errors = [];
const warnings = [];
const read = (path) => readFileSync(join(root, path), "utf8");
const files = (dir) => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? files(path) : [path];
});
const htmlFiles = files(".").filter((path) => path.endsWith(".html") && !path.endsWith("google5ddf3f84245667d3.html"));
const codeFiles = files(".").filter((path) => /\.(?:html|js|mjs|ts|json|ya?ml|toml|sql)$/i.test(path));
const fail = (message) => errors.push(message);

for (const path of htmlFiles) {
  const html = read(path);
  if (!["documentos.html", "itp.html", "tramite.html"].includes(path) && !html.includes("app.js")) fail(`${path}: shared site assistant script not loaded`);
  const meta = html.match(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/i)?.[0];
  if (!meta) { fail(`${path}: missing CSP meta policy`); continue; }
  const content = meta.match(/content="([^"]*)"/i)?.[1] ?? "";
  const scriptSrc = content.match(/(?:^|;)\s*script-src\s+([^;]+)/i)?.[1] ?? "";
  if (!scriptSrc) fail(`${path}: missing script-src directive`);
  if (/'unsafe-inline'|'unsafe-eval'/.test(scriptSrc)) fail(`${path}: unsafe script-src allowance`);
  for (const directive of ["default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'"]) {
    if (!content.includes(directive)) fail(`${path}: missing ${directive}`);
  }
  if (/\son[a-z][\w:-]*\s*=/i.test(html)) fail(`${path}: inline event handler found`);

  const inlineScripts = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script\s*>/gi)].map((match) => match[1]);
  for (const source of inlineScripts) {
    const hash = createHash("sha256").update(source, "utf8").digest("base64");
    if (!scriptSrc.includes(`'sha256-${hash}'`)) fail(`${path}: inline script SHA-256 missing from CSP`);
    if (/\beval\s*\(|\bnew\s+Function\s*\(|document\.write\s*\(/.test(source)) fail(`${path}: unsafe dynamic code execution`);
    try { new Function(source); } catch (error) { fail(`${path}: inline JavaScript syntax error: ${error.message}`); }
  }

  for (const match of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
    const src = match[1];
    if (/^http:/i.test(src)) fail(`${path}: insecure HTTP script source ${src}`);
    if (/^https?:\/\//i.test(src)) {
      const origin = new URL(src).origin;
      if (origin !== "https://davilito12344psn-lang.github.io" && !scriptSrc.includes(origin)) {
        fail(`${path}: external script origin absent from CSP: ${origin}`);
      }
    } else if (!src.startsWith("//")) {
      const localPath = src.split(/[?#]/)[0].replace(/^\/+/, "");
      try { new Function(read(localPath)); } catch (error) { fail(`${path}: external JavaScript syntax error in ${localPath}: ${error.message}`); }
    }
  }
}

for (const path of codeFiles) {
  const source = read(path);
  if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(source)) fail(`${path}: private key material detected`);
  if (/\bsb_secret_[A-Za-z0-9_-]{12,}/.test(source)) fail(`${path}: Supabase secret key detected`);
  if (/\bsk_live_[A-Za-z0-9]{12,}|\bwhsec_[A-Za-z0-9]{12,}/.test(source)) fail(`${path}: payment provider secret detected`);
  if (/SUPABASE_SERVICE_ROLE_KEY\s*[:=]\s*["'][^"']{12,}["']/.test(source)) fail(`${path}: hard-coded service-role key detected`);
}

const app = read("app.js");
if (!app.includes("/functions/v1/premium-access") || !app.includes("verifiedAccess?.premium === true")) {
  fail("app.js: Premium access is not tied to server verification");
}
if (!app.includes("currentProfile?.id !== profile.id")) fail("app.js: stale-session guard missing");

const edgePath = "supabase/functions/premium-access/index.ts";
try {
  const edge = read(edgePath);
  for (const required of ["supabase.auth.getUser(authorization.slice(7))", '.from("perfiles")', '.eq("id", userResult.user.id)']) {
    if (!edge.includes(required)) fail(`${edgePath}: missing authenticated profile check ${required}`);
  }
} catch { fail(`${edgePath}: missing server-side Premium verification function`); }


const premiumCalcPath = "supabase/functions/premium-itp-calculate/index.ts";
try {
  const premiumCalc = read(premiumCalcPath);
  for (const required of ["auth.getUser(", '.from("perfiles")', '.eq("id", userResult.user.id)', 'p_module_key: "itp_vehiculos"', 'MODULE_ACCESS_REQUIRED', "reader.cancel()", "const proportionalTax = base * rate", "const tax = Math.round((fixed !== null ? fixed : minimum !== null ? Math.max(proportionalTax, minimum) : proportionalTax) * 100) / 100"]) {
    if (!premiumCalc.includes(required)) fail(`${premiumCalcPath}: missing server-side guard or calculation ${required}`);
  }
  if (!/if\s*\(profile\.es_admin\s*===\s*true\)\s*\{/.test(premiumCalc)) fail(`${premiumCalcPath}: administrators must always enter the AAL2 MFA branch, even when they also have Premium level`);
  for (const required of ["purchase.getUTCFullYear() !== 2026", "depreciation(firstRegistration: Date, purchase: Date, vehicleClass: string)", "input.specialUseOver6Months === true", "appliedDepreciation *= 0.70"]) { if (!premiumCalc.includes(required)) fail(`${premiumCalcPath}: missing 2026 date, anniversary depreciation or qualifying-use adjustment ${required}`); }
  if (!premiumCalc.toLowerCase().includes("no se puede descartar el tipo incrementado del 8 %")) fail(`${premiumCalcPath}: missing fail-closed CVF guard for regional high-rate rules`);
  const vehiclePage = read("calculadora.html");
  if (!vehiclePage.includes("itp-vehiculos-gratis.js") || vehiclePage.includes("free-rate")) fail("calculadora.html: free vehicle calculator must select the legal rate automatically, not ask the user for a percentage");
  if (!premiumCalc.includes("El valor final de tablas oficiales se ha introducido manualmente") || !premiumCalc.includes("no consulta automáticamente el catálogo de valoración")) fail(`${premiumCalcPath}: manually supplied official valuation values must be clearly disclosed as unverified`);
  const freeVehicle = read("itp-vehiculos-gratis.js");
  if (!freeVehicle.includes("const rate = zeroEmission ? 0.01 : highPower ? 0.08 : 0.04")) fail("itp-vehiculos-gratis.js: automatic 1/4/8 percent rate selection is missing");
  const clientCalc = read("calculadora-premium.js");
  if (!clientCalc.includes("/functions/v1/premium-itp-calculate")) fail("calculadora-premium.js: missing server calculation call");
  if (/let rate\s*=|const tax\s*=\s*base\s*\*/.test(clientCalc)) fail("calculadora-premium.js: client-side tax formula found");
} catch { fail(`${premiumCalcPath}: missing server-side Premium calculation`); }

  const vehicleLookupPath = "supabase/functions/premium-itp-vehicle-lookup/index.ts";
  try {
    const vehicleLookup = read(vehicleLookupPath);
    for (const required of ["auth.getUser(token)", '.from("perfiles")', 'p_module_key: "itp_vehiculos"', "MODULE_ACCESS_REQUIRED", "SUPABASE_SERVICE_ROLE_KEY", 'from("vehicle_price_tables_2026")']) {
      if (!vehicleLookup.includes(required)) fail(`${vehicleLookupPath}: missing Premium-protected private BOE lookup guard ${required}`);
    }
    if (!/if\s*\(profile\.es_admin\s*===\s*true\)\s*\{/.test(vehicleLookup)) fail(`${vehicleLookupPath}: administrator MFA branch missing`);
  } catch { fail(`${vehicleLookupPath}: missing Premium BOE lookup function`); }

const societyCalcPath = "supabase/functions/premium-sociedades-calculate/index.ts";
try {
  const societyCalc = read(societyCalcPath);
  for (const required of ["auth.getUser(", '.from("perfiles")', '.eq("id",userResult.user.id)', 'p_module_key: "modelo200"', "MODULE_ACCESS_REQUIRED", "reader.cancel()", "calculateSociedades"]) {
    if (!societyCalc.includes(required)) fail(`${societyCalcPath}: missing server-side guard or calculation ${required}`);
  }
  if (!/if\s*\(profile\.es_admin\s*===\s*true\)\s*\{/.test(societyCalc)) fail(`${societyCalcPath}: administrators must always enter the AAL2 MFA branch`);
  const societyRules = read("supabase/functions/premium-sociedades-calculate/calculations.ts");
  for (const required of ['x.rateType==="micro"', 'grossRaw=Math.min(taxableBase,50000)*.19+Math.max(0,taxableBase-50000)*.21', 'x.rateType==="small"', 'x.rateType==="new"']) {
    if (!societyRules.includes(required)) fail("premium-sociedades-calculate/calculations.ts: missing tax calculation rule " + required);
  }
  const clientSoc = read("calculadora-sociedades-premium.js");
  if (!clientSoc.includes("/functions/v1/premium-sociedades-calculate")) fail("calculadora-sociedades-premium.js: missing server calculation call");
  if (/case\s*["']micro["']|\*\s*0\.19|\*\s*0\.21|\*\s*0\.23|\*\s*0\.15|\*\s*0\.25/.test(clientSoc)) fail("calculadora-sociedades-premium.js: client-side tax rates found");
} catch { fail(`${societyCalcPath}: missing server-side Corporation Tax calculation`); }

const assistantPath = "supabase/functions/itprf-site-assistant/index.ts";
try {
  const assistant = read(assistantPath);
  for (const required of ["req.headers.get(\"apikey\") !== PUBLISHABLE_KEY", 'Deno.env.get("OPENAI_API_KEY")', 'model: "gpt-5-search-api"', "web_search_options", "Access-Control-Allow-Origin"]) {
    if (!assistant.includes(required)) fail(`${assistantPath}: missing assistant security or current-source search control ${required}`);
  }
  if (/SUPABASE_SERVICE_ROLE_KEY\s*[:=]\s*["'][^"']{12,}["']/.test(assistant) || /sk-[A-Za-z0-9]{20,}/.test(assistant)) fail(assistantPath + ": private credentials must not be committed");
  if (!assistant.includes('Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")')) fail(assistantPath + ": service role key must be read from server-side environment");
  const assistantConfig = read("supabase/config.toml");
  if (!assistantConfig.includes("[functions.itprf-site-assistant]\nverify_jwt = false")) fail("supabase/config.toml: assistant must use its in-function publishable-key validation");
  const assistantClient = read("asistente-ia.js");
  try { new Function(assistantClient); } catch (error) { fail(`asistente-ia.js: JavaScript syntax error: ${error.message}`); }
  const siteApp = read("app.js");
  if (!siteApp.includes("asistente-ia.js?v=9") || !siteApp.includes("asistente-ia.css?v=6")) fail("app.js: assistant assets are not loaded at the current version");
  for (const required of ["/functions/v1/itprf-site-assistant", "visibleContent", "noopener noreferrer"]) {
    if (!assistantClient.includes(required)) fail(`asistente-ia.js: missing contextual assistant feature ${required}`);
  }
} catch { fail(`${assistantPath}: missing version-controlled AI assistant function`); }

const adminMfaMigration = read("supabase/migrations/20261208120000_require_mfa_aal2_for_admin_rls.sql");
if (!adminMfaMigration.includes("auth.jwt() ->> 'aal'") || !adminMfaMigration.includes("= 'aal2'")) fail("Admin RLS migration: MFA AAL2 requirement missing");
for (const path of ["supabase/functions/premium-access/index.ts", premiumCalcPath, "supabase/functions/premium-itp-vehicle-lookup/index.ts", societyCalcPath, "supabase/functions/premium-modelo130-calculate/index.ts", "supabase/functions/premium-modelo303-calculate/index.ts", "supabase/functions/premium-itp-housing-calculate/index.ts", "supabase/functions/premium-modulos-calculate/index.ts", "supabase/functions/premium-irpf-calculate/index.ts", "supabase/functions/premium-isd-calculate/index.ts", "supabase/functions/premium-complementary-models-calculate/index.ts"]) {
  const source = read(path);
  if (!source.includes("getAuthenticatorAssuranceLevel") || !(source.includes('currentLevel === "aal2"') || source.includes('currentLevel==="aal2"') || source.includes('currentLevel !== "aal2"') || source.includes('assurance?.currentLevel'))) fail(`${path}: administrator MFA verification missing`);
}
const config = read("supabase/config.toml");
for (const name of ["premium-access", "premium-itp-calculate", "premium-itp-vehicle-lookup", "premium-sociedades-calculate", "premium-modelo130-calculate", "premium-modelo303-calculate", "premium-itp-housing-calculate", "premium-modulos-calculate", "premium-irpf-calculate", "premium-isd-calculate", "premium-modelo202-calculate", "module-purchase-admin", "premium-complementary-models-calculate", "owner-dashboard", "plan-requests-admin", "notify-owner", "extract-premium-document", "owner-manage-member"]) {
  if (!config.includes(`[functions.${name}]
verify_jwt = true`)) fail(`supabase/config.toml: JWT verification missing for ${name}`);
}



for (const name of ["site-visitor", "plan-requests-submit"]) {
  if (!config.includes(`[functions.${name}]\nverify_jwt = false`)) fail(`supabase/config.toml: reviewed public endpoint JWT mode missing for ${name}`);
}


const moduleKeys = {
  "premium-irpf-calculate": "modelo100",
  "premium-modelo130-calculate": "modelo130",
  "premium-modelo303-calculate": "modelo303",
  "premium-modelo202-calculate": "modelo202",
  "premium-modulos-calculate": "modulos131",
  "premium-sociedades-calculate": "modelo200",
  "premium-itp-calculate": "itp_vehiculos",
  "premium-itp-vehicle-lookup": "itp_vehiculos",
  "premium-itp-vehicle-lookup": "itp_vehiculos",
  "premium-itp-housing-calculate": "itp_vivienda",
  "premium-isd-calculate": "isd_650_651"
};
for (const [slug, key] of Object.entries(moduleKeys)) {
  const path = `supabase/functions/${slug}/index.ts`;
  const source = read(path);
  if (!source.includes("puede_usar_modulo") || !source.includes(key) || !source.includes("MODULE_ACCESS_REQUIRED")) {
    fail(`${path}: missing module-specific server-side entitlement ${key}`);
  }
}
const moduleStore = read("module-store.js");
for (const required of ["listar_modulos_compra", "crear_solicitud_compra_modulo", "mis_compras_modulos", "/functions/v1/module-purchase-admin", "MODULE_ALREADY_UNLOCKED"]) {
  if (!moduleStore.includes(required)) fail(`module-store.js: missing one-time purchase workflow ${required}`);
}
const hardenedModuleMigration = read("supabase/migrations/20261210174500_harden_module_purchase_review.sql");
for (const required of ["PAYMENT_METHOD_NOT_ALLOWED", "PAYMENT_VERIFICATION_NOTE_REQUIRED", "private.user_has_plan_entitlement", "status='cancelled'"]) {
  if (!hardenedModuleMigration.includes(required)) fail(`One-time module hardening migration: missing ${required}`);
}
const moduleAdmin = read("supabase/functions/module-purchase-admin/index.ts");
for (const required of ["auth.getUser(token)", "getAuthenticatorAssuranceLevel", 'aal?.currentLevel', "owner_registry", "revisar_compra_modulo"]) {
  if (!moduleAdmin.includes(required)) fail(`module-purchase-admin: missing owner/MFA review control ${required}`);
}
const moduleMigration = read("supabase/migrations/20261210173000_one_time_module_access.sql");
for (const required of ["private.module_catalog", "private.module_purchase_requests", "enable row level security", "public.puede_usar_modulo", "access_term='lifetime'", "status='paid'"]) {
  if (!moduleMigration.includes(required)) fail(`One-time module migration: missing secure purchase control ${required}`);
}


const complementaryPath = "supabase/functions/premium-complementary-models-calculate/index.ts";
try {
  const complementary = read(complementaryPath);
  for (const required of ["auth.getUser(", "getAuthenticatorAssuranceLevel", "puede_usar_modulo", "MODULE_ACCESS_REQUIRED", "modelo111", "modelo115", "modelo180", "modelo190", "modelo390", "modelo347", "modelo720", "modelo349"]) {
    if (!complementary.includes(required)) fail(`${complementaryPath}: missing per-model server authorization or calculation ${required}`);
  }
  const complementaryClient = read("modelos-complementarios.js");
  if (!complementaryClient.includes("/functions/v1/premium-complementary-models-calculate") || complementaryClient.includes("const base=val(") || complementaryClient.includes("const gross=exempt?0:base*rate/100")) fail("modelos-complementarios.js: complementary calculations must use the protected server endpoint, not client-side formulas");
} catch { fail(`${complementaryPath}: missing protected complementary models endpoint`); }
const complementaryMigration = read("supabase/migrations/20261210115553_secure_complementary_tax_models_and_individual_prices.sql");
for (const required of ["modelo111", "modelo115", "modelo180", "modelo190", "modelo390", "modelo347", "modelo720", "modelo349", "plan_entitlements"]) {
  if (!complementaryMigration.includes(required)) fail(`Complementary models migration: missing catalog or plan entitlement ${required}`);
}


const incidentMigration = read("supabase/migrations/20261210234500_security_incident_event_ledger.sql");
for (const required of ["private.security_incident_events", "ENABLE ROW LEVEL SECURITY", "REVOKE ALL ON TABLE", "record_security_incident", "GRANT EXECUTE ON FUNCTION public.record_security_incident", "p_ip_hash"]) {
  if (!incidentMigration.includes(required)) fail(`Security incident migration: missing ${required}`);
}
const incidentReadMigration = read("supabase/migrations/20261210234812_owner_security_incident_read_rpc.sql");
for (const required of ["public.list_security_incidents", "private.security_incident_events", "REVOKE ALL ON FUNCTION", "TO service_role"]) {
  if (!incidentReadMigration.includes(required)) fail(`Security incident read migration: missing ${required}`);
}
const incidentFunctions = [
  ["supabase/functions/itprf-site-assistant/index.ts", "recordSecurityIncident"],
  ["supabase/functions/plan-requests-submit/index.ts", "record_security_incident"],
  ["supabase/functions/site-visitor/index.ts", "record_security_incident"],
  ["supabase/functions/site-activity/index.ts", "record_security_incident"]
];
for (const [path, required] of incidentFunctions) {
  if (!read(path).includes(required)) fail(`${path}: security incident logging integration missing`);
}
const ownerDashboard = read("supabase/functions/owner-dashboard/index.ts");
if (!ownerDashboard.includes('action === "security_incidents"') || !ownerDashboard.includes('admin.rpc("list_security_incidents"') || !ownerDashboard.includes('action === "official_tax_events"') || !ownerDashboard.includes('admin.rpc("list_official_tax_page_events"')) {
  fail("owner-dashboard: MFA-protected incident register action missing");
}
if (!ownerDashboard.includes('action === "website_changes"') || !ownerDashboard.includes('site_activity_events') || !ownerDashboard.includes('api.github.com/repos/davilito12344psn-lang/ITPANDALUCIAPRUEBA/commits')) {
  fail("owner-dashboard: owner-only website change history missing");
}
if (!ownerDashboard.includes('action === "business_overview"') || !ownerDashboard.includes('plan_requests') || !ownerDashboard.includes('service_catalog') || !ownerDashboard.includes('expediente_mensajes')) {
  fail("owner-dashboard: business overview and operations data missing");
}
if (!ownerDashboard.includes('action === "monitoring"') || !ownerDashboard.includes('list_security_incidents') || !ownerDashboard.includes('list_official_tax_page_events')) {
  fail("owner-dashboard: security and official tax monitoring missing");
}
if (!ownerDashboard.includes('unique_visitors_total') || !ownerDashboard.includes('unique_visitors_30d') || !ownerDashboard.includes('site_visitor_sessions')) {
  fail("owner-dashboard: owner-only visitor metrics missing");
}




const legalMonitor = read("supabase/functions/legal-normative-monitor/index.ts");
for (const required of ["readLimitedBytes", "shaBytes(binary)", 'fmt=isPdf?"pdf_binary"']) {
  if (!legalMonitor.includes(required)) fail("legal-normative-monitor: PDF sources must be size-limited and hashed as binary");
}

const officialTaxMigration = read("supabase/migrations/20261210235418_official_tax_monitor_events_and_runs.sql");
for (const required of ["private.official_tax_monitor_runs", "private.official_tax_page_events", "ENABLE ROW LEVEL SECURITY", "record_official_tax_pages_scan", "list_official_tax_page_events", "TO service_role"]) {
  if (!officialTaxMigration.includes(required)) fail(`Official tax monitor migration: missing ${required}`);
}

const mfaUi = read("admin-mfa-setup.js");
if (!mfaUi.includes("auth.mfa.enroll") || !mfaUi.includes("auth.mfa.challenge") || !mfaUi.includes("auth.mfa.verify")) fail("admin-mfa-setup.js: administrator MFA enrollment and verification incomplete");
const accountHtml = read("cuenta.html");
if (!accountHtml.includes("admin-mfa-setup.js") || !accountHtml.includes('id="admin-mfa-setup"')) fail("cuenta.html: administrator MFA setup interface missing");

const smoke = read("scripts/security-runtime-smoke.mjs");
for (const name of ["premium-access", "premium-itp-calculate", "premium-sociedades-calculate", "premium-modelo130-calculate", "premium-modelo303-calculate", "premium-itp-housing-calculate", "premium-modulos-calculate", "premium-irpf-calculate", "premium-complementary-models-calculate", "owner-dashboard", "plan-requests-admin", "site-activity", "site-visitor", "plan-requests-submit"]) {
  if (!smoke.includes(name)) fail(`scripts/security-runtime-smoke.mjs: missing unauthenticated smoke test for ${name}`);
}



const modelo130Path = "supabase/functions/premium-modelo130-calculate/index.ts";
try {
  const modelo130 = read(modelo130Path);
  for (const required of ["auth.getUser(", '.from("perfiles")', "getAuthenticatorAssuranceLevel", 'assurance?.currentLevel', "calculateModel130Core", 'p_module_key: "modelo130"', "MODULE_ACCESS_REQUIRED", "turnoverForThreshold = turnoverStartedPrev ? turnoverAnnualized : turnover"]) {
    if (!modelo130.includes(required)) fail(`${modelo130Path}: missing server-side access or tax rule ${required}`);
  }
  const modelo130Rules = read("supabase/functions/premium-modelo130-calculate/calculations.ts");
  if (!modelo130Rules.includes("x.year===2026&&x.quarter===4")) fail("premium-modelo130-calculate/calculations.ts: 2026 fourth-quarter rule missing");
  const modelo130Page = read("calculadora-130.html");
  if (!modelo130Page.includes('id="calc130" type="button" disabled') || !modelo130Page.includes("calculadora-130-server.js") || !modelo130Page.includes("turnoverStartedPrev130") || !modelo130Page.includes("turnoverAnnualized130") || !modelo130Page.includes('id="turnoverAnnualized130" type="number" min="0" step=".01" required')) fail("calculadora-130.html: calculation must fail closed and use the server client");
  const modelo130Client = read("calculadora-130-server.js");
  for (const required of ["/functions/v1/premium-modelo130-calculate", "stopImmediatePropagation()", "auth.getSession()", "turnoverStartedPrev: checked(\"turnoverStartedPrev130\")", "turnoverAnnualized: number(\"turnoverAnnualized130\")"]) {
    if (!modelo130Client.includes(required)) fail(`calculadora-130-server.js: missing secure server integration ${required}`);
  }
} catch { fail(`${modelo130Path}: missing protected Model 130 calculation`); }


const modelo303Path = "supabase/functions/premium-modelo303-calculate/index.ts";
try {
  const modelo303 = read(modelo303Path);
  for (const required of ["auth.getUser(", '.from("perfiles")', "getAuthenticatorAssuranceLevel", 'assurance?.currentLevel', 'mode === "general"', 'mode === "reda"', "volume <= 85000", "const volume = startedPrev ? annualizedVolume : volumeActual;"]) {
    if (!modelo303.includes(required)) fail(`${modelo303Path}: missing server-side access or calculation rule ${required}`);
  }
  const modelo303Page = read("calculadora-303.html");
  if (!modelo303Page.includes('id="calc303" type="button" disabled') || !modelo303Page.includes('id="calcReda" type="button" disabled') || !modelo303Page.includes("calculadora-303-server.js") || !modelo303Page.includes("redaStartedPrev") || !modelo303Page.includes("redaAnnualizedVolume") || !modelo303Page.includes('id="redaAnnualizedVolume" type="number" min="0" step=".01" required')) fail("calculadora-303.html: standard and REDA calculations must fail closed and use server client");
  const modelo303Client = read("calculadora-303-server.js");
  for (const required of ["/functions/v1/premium-modelo303-calculate", "stopImmediatePropagation()", "auth.getSession()", 'mode: "reda"', 'annualizedVolume: n("redaAnnualizedVolume")']) {
    if (!modelo303Client.includes(required)) fail(`calculadora-303-server.js: missing secure server integration ${required}`);
  }
} catch { fail(`${modelo303Path}: missing protected Model 303/REDA calculation`); }


const housingFreeEnginePath = "itp-vivienda-territorios.js";
try {
  const freeHousing = read(housingFreeEnginePath);
  const housingPage = read("calculadora-itp-viviendas.html");
  const premiumHousing = read("supabase/functions/premium-itp-housing-calculate/index.ts");
  if (!freeHousing.includes("ANDALUSIA_RURAL_2026") || !freeHousing.includes("ANDALUSIA_RURAL_2026.has(normalizeMunicipality(municipality))") || !freeHousing.includes('/^2026-/.test(date)')) fail(`${housingFreeEnginePath}: Andalucía rural 3.5% must validate the official BOJA 2026 municipality list and devengo`);
  if (freeHousing.includes('["disability","disability33to65","disability65"].includes(profile)')) fail(`${housingFreeEnginePath}: Andalusian disability reduction must require at least 33% disability`);
  if (!freeHousing.includes("house-andalucia-eligible-share-free") || !freeHousing.includes("house-andalucia-married-free")) fail(`${housingFreeEnginePath}: missing Andalusian multiple-buyer allocation and marriage exception inputs`);
  if (!freeHousing.includes("declaredPropertyValue>0?declaredPropertyValue") || !freeHousing.includes("married&&shareRaw<=0") || !freeHousing.includes("base*reducedRate*eligibleShare+base*.07*(1-eligibleShare)")) fail(`${housingFreeEnginePath}: Andalucía must use full-property value for thresholds, reject marriage exception without an eligible buyer, and prorate reduced/general tax correctly`);
  if (!freeHousing.includes('region==="andalucia"&&declaredPropertyValue<=0') || !premiumHousing.includes('region==="andalucia"&&(!Number.isFinite(propertyValue)||propertyValue<=0')) fail("Andalucía: both free and Premium engines must require the full-property value for threshold checks");
    if (!freeHousing.includes("Esta calculadora no aplica ese régimen profesional") || !premiumHousing.includes("Esta calculadora no aplica ese régimen profesional") || !freeHousing.includes("dentro de dos años") || !premiumHousing.includes("dentro de dos años")) fail("Andalucía: professional 2% reseller regime must be clearly disclosed as not calculated");
  if (!premiumHousing.includes("que en el documento público conste que el adquirente ha solicitado al órgano municipal competente") || !premiumHousing.includes("también debe identificarse el inmueble dañado y constar la solicitud municipal en el documento público")) fail("Andalucía: Premium server note must state municipal request for both storm replacement rates");
if (!freeHousing.includes("house-andalucia-storm-replacement-free") || !premiumHousing.includes("andaluciaStormReplacement") || !housingPage.includes("house-premium-andalucia-storm-note") || !housingPage.includes("no superior a 250.000 €") || (!housingPage.includes("También exige que el documento público haga constar") || !housingPage.includes("el beneficio se aplica provisionalmente y queda condicionado a resolución municipal favorable") || !freeHousing.includes("este beneficio del 0 % se aplica provisionalmente") || !premiumHousing.includes("este beneficio del 0 % se aplica provisionalmente") || !freeHousing.includes("que en el documento público conste que el adquirente ha solicitado al órgano municipal competente"))) fail("Andalucía: extraordinary storm replacement conditions must be accurately disclosed and fail closed");
  const premiumHousingClient=read("calculadora-itp-viviendas-server.js");
  if (!premiumHousingClient.includes("refreshAndaluciaFields") || !premiumHousingClient.includes("house-premium-andalucia-storm-wrap") || !premiumHousingClient.includes('familyTitle.hidden=!(show&&$("house-premium-profile")?.value==="family")')) fail("Premium housing client must show Andalusia-only controls only for Andalusia");
  if (!freeHousing.includes('profile==="family"&&$("house-andalucia-family-title-free")?.checked===true&&propertyValue<=250000') || !freeHousing.includes('"house-andalucia-family-title-free"')) fail("Andalucía: free family rate must require and reset official family title declaration");
  if (!housingPage.includes("house-andalucia-family-title-free") || !housingPage.includes("house-premium-andalucia-family-title") || !premiumHousingClient.includes("andaluciaFamilyNumerosaTitle: $(\"house-premium-andalucia-family-title\").checked === true") || !premiumHousing.includes("andaluciaFamilyNumerosaTitle&&propertyValue>0&&propertyValue<=250000")) fail("Andalucía: the 3.5% large-family rate must require an official family title in free and Premium tools");
  if (!premiumHousing.includes("propertyValue+0.01<base")) fail("Andalucía: Premium must reject a full-property value below the taxable base of the acquired share");
  if (!housingPage.includes('id="house-free-full-ownership"') || !freeHousing.includes('if(["navarra","pais-vasco"].includes(selectedRegion))') || !freeHousing.includes("const propertyValue=declaredPropertyValue>0?declaredPropertyValue:base;") || !premiumHousing.includes("propertyValue+0.01<base")) fail("Andalucía: basic calculator must restrict itself to full-property purchases and foral cases, while Premium validates the acquired-share base against the full-property threshold value");
  if (!freeHousing.includes('const astFields=$("house-asturias-free-fields"),canaryFields=$("house-canarias-free-fields"),andaluciaFields=$("house-andalucia-free-fields")') || !freeHousing.includes('if(andaluciaFields)andaluciaFields.hidden=region.value!=="andalucia"')) fail("Andalucía: free special fields must only display for the Andalusia region");
  if (!housingPage.includes("Menor de 35 años (Andalucía y otros territorios)")) fail("Andalucía: under-35 profile label must identify the applicable territory");
  if (!freeHousing.includes('profile==="under35"&&andaluciaAge>0&&andaluciaAge<35') || !housingPage.includes('id="house-andalucia-free-age"') || !freeHousing.includes('profile.addEventListener("change",sync)')) fail("Andalucía: free 3.5% under-35 benefit must require and collect age below 35");
  if (!freeHousing.includes('const date=$("m600-date")?.value||""') || !freeHousing.includes("Indica la fecha real de devengo") || !freeHousing.includes("accrualDate.value=")) fail(`${housingFreeEnginePath}: free calculator must require and default the actual accrual date, not use a hardcoded date`);
  if (!freeHousing.includes("devengos del 23-01-2026 al 31-12-2026") || !freeHousing.includes("0 % TPO para vivienda habitual") || !freeHousing.includes("que en el documento público conste que el adquirente ha solicitado al órgano municipal competente") || !freeHousing.includes("este beneficio es provisional hasta resolución administrativa favorable") || !freeHousing.includes("hay que regularizar")) fail(`${housingFreeEnginePath}: Andalusia storm relief must distinguish both municipal-request requirements and the provisional non-habitual benefit`);
} catch { fail(`${housingFreeEnginePath}: missing free housing territorial engine`); }

const housingPath = "supabase/functions/premium-itp-housing-calculate/index.ts";
try {
  const housing = read(housingPath);
  for (const required of ["auth.getUser(", '.from("perfiles")', "supabase.auth.mfa.getAuthenticatorAssuranceLevel", 'assurance?.currentLevel==="aal2"', 'profile==="rural"', "propertyValue<=250000", 'andaluciaMarriedOrRegistered&&eligibleBuyerShare<=0', 'const andaluciaShare=andaluciaMarriedOrRegistered?1:eligibleBuyerShare', 'date=String(x.date??"")', 'if(!date.startsWith("2026-"))']) {
    if (!housing.includes(required)) fail(`${housingPath}: missing server-side access or rate rule ${required}`);
  }
  if (!housing.includes('if(province==="alava"){tax=base*.04') || !housing.includes('province!=="alava"&&(homesRaw.trim()===""||!Number.isInteger(homes)||homes<0)')) fail(`${housingPath}: Álava 4% housing rule must not inherit Bizkaia/Gipuzkoa five-home declaration requirement`);
  if (!housing.includes("ANDALUSIA_RURAL_2026") || !housing.includes("ANDALUSIA_RURAL_2026.has(normalizeMunicipality(municipality))") || !housing.includes("municipality=String(x.municipality")) fail(`${housingPath}: Andalucía rural reduction must validate municipality against BOJA 2026 allowlist`);
  if (!housing.includes("NAVARRA_RISK_2026") || !housing.includes("NAVARRA_RISK_2026.has(normalizeMunicipality(municipality))") || !housing.includes("date<\"2026-01-01\"")) fail(`${housingPath}: Navarra rural reduction must validate municipality and 2026 date against Order 8/2023 categories 1–5`);
  if (housing.includes("ALAVA_RISK_NUCLEI_2026") || housing.includes("tax=base*.015") || housing.includes("alavaRuralZone&&")) fail(`${housingPath}: unsupported Álava 1.5% rural TPO branch must remain removed`);
  const housingPage = read("calculadora-itp-viviendas.html");
  if (!housingPage.includes('id="house-premium-calc" type="button" disabled') || !housingPage.includes('id="house-free-calc"') || !housingPage.includes("calculadora-itp-viviendas-server.js")) fail("calculadora-itp-viviendas.html: calculation must fail closed and use server client");
  const housingClient = read("calculadora-itp-viviendas-server.js");
  if (!housingClient.includes("house-premium-municipality")) fail(`${housingPath}: Premium client must send the municipality to the server`);
  if (housingClient.includes("alavaZoneName:") || housingClient.includes("house-premium-alava-zone-name")) fail(`${housingPath}: obsolete Álava rural ITP payload must remain removed`);
  for (const required of ["/functions/v1/premium-itp-housing-calculate", "stopImmediatePropagation()", "auth.getSession()"]) {
    if (!housingClient.includes(required)) fail(`calculadora-itp-viviendas-server.js: missing secure server integration ${required}`);
  }
} catch { fail(`${housingPath}: missing protected housing ITP calculation`); }


const irpfPath = "supabase/functions/premium-irpf-calculate/index.ts";
try {
  const irpf = read(irpfPath);
  for (const required of ["auth.getUser(", '.from("perfiles")', "getAuthenticatorAssuranceLevel", 'assurance?.currentLevel', "regionalMinimum", "hasOwnProperty.call(regionalMinimum,community)", "workReduction(rnt)", 'year!=="2025"']) {
    if (!irpf.includes(required)) fail(`${irpfPath}: missing server-side guard or supported-scope rule ${required}`);
  }
  const irpfPage = read("irpf-premium.html");
  if (!irpfPage.includes("irpf-modelo100-server.js") || !irpfPage.includes('type="submit" disabled') || irpfPage.includes('src="irpf-modelo100.js"')) fail("irpf-premium.html: IRPF calculation must fail closed and use server client");
  const irpfLanding = read("irpf.html");
  if (!irpfLanding.includes("free-irpf-calc") || !irpfLanding.includes("irpf-premium.html")) fail("irpf.html: public IRPF landing must offer free and Premium calculators");
  const irpfClient = read("irpf-modelo100-server.js");
  for (const required of ["/functions/v1/premium-irpf-calculate", "auth.getSession()", "form.addEventListener(\"submit\""]) {
    if (!irpfClient.includes(required)) fail(`irpf-modelo100-server.js: missing secure server integration ${required}`);
  }
} catch { fail(`${irpfPath}: missing protected IRPF calculation`); }


const isdPath = "supabase/functions/premium-isd-calculate/index.ts";
try {
  const isd = read(isdPath);
  for (const required of [
    "auth.getUser(", '.from("perfiles")', "getAuthenticatorAssuranceLevel", 'assurance?.currentLevel',
    'String(x.operation)==="consolidation"', '["inheritance","donation"].includes(operation)',
    "territoryReviewed!==true", "specialReductionsReviewed!==true", "historyReviewed!==true",
    "assessTransferHistory", "calculateAccumulatedTax", "calculateStandardConsolidation",
    'p_module_key:"isd_650_651"', "MODULE_ACCESS_REQUIRED"
  ]) {
    if (!isd.includes(required)) fail(`${isdPath}: missing authorization or modular ISD control ${required}`);
  }
  const isdRules = read("supabase/functions/premium-isd-calculate/money.ts");
  for (const required of ["export function n(", "export function divRound", "export function asEuros", "export function tariff(base:bigint)"]) {
    if (!isdRules.includes(required)) fail("premium-isd-calculate/money.ts: missing integer-cent monetary and tariff rule " + required);
  }
  const isdModules = {
    "donation-rules.ts": ["donationBonusEligible", "calculateDonationForHabitualHomePurchase", "calculateDonationOfHabitualHome", "calculateDonationForBusinessCreationExpansion", "calculateDonationOfIndividualBusiness", "calculateDonationOfEntityParticipation"],
    "inheritance-rules.ts": ["calculateEstateInventory", "calculateInheritance", "allocateAssetValueByBeneficiary", "calculateInheritanceDistribution"],
    "business-inheritance.ts": ["validateEstateBusinessRelief"],
    "transfer-history.ts": ["assessTransferHistory"],
    "accumulation.ts": ["calculateAccumulatedTax"],
    "consolidation.ts": ["calculateStandardConsolidation"],
    "usufruct-valuation.ts": ["calculateUsufructValuation"]
  };
  for (const [file, requiredItems] of Object.entries(isdModules)) {
    const moduleSource = read(`supabase/functions/premium-isd-calculate/${file}`);
    for (const required of requiredItems) if (!moduleSource.includes(required)) fail(`premium-isd-calculate/${file}: missing ${required}`);
  }
  for (const testFile of ["money_test.ts", "accumulation_test.ts", "donation-rules_test.ts", "inheritance-rules_test.ts", "usufruct-valuation_test.ts", "consolidation_test.ts", "transfer-history_test.ts"]) {
    read(`supabase/functions/premium-isd-calculate/${testFile}`);
  }
  const isdPage = read("sucesiones-donaciones.html");
  if (!isdPage.includes("isd-free-calc") || !isdPage.includes("isd-premium-calc") || !isdPage.includes("650") || !isdPage.includes("660") || !isdPage.includes("651")) fail("sucesiones-donaciones.html: missing model simulator choices");
  const isdClient = read("sucesiones-donaciones.js");
  if (!isdClient.includes("/functions/v1/premium-isd-calculate") || !isdClient.includes("auth.getSession()")) fail("sucesiones-donaciones.js: missing protected Premium calculation call");
} catch { fail(`${isdPath}: missing protected inheritance and gift calculation`); }


const modelo202Path = "supabase/functions/premium-modelo202-calculate/index.ts";
try {
  const modelo202 = read(modelo202Path);
  for (const required of ["auth.getUser(", '.from("perfiles")', "getAuthenticatorAssuranceLevel", 'assurance?.currentLevel', 'String(x.mode)!=="40.3"', "calculateModel202", "x.noncalendar===true", "x.foral===true", "x.opted403!==true"]) {
    if (!modelo202.includes(required)) fail(`${modelo202Path}: missing authorization or Modelo 202 rule ${required}`);
  }
  const modelo202Rules = read("supabase/functions/premium-modelo202-calculate/calculations.ts");
  for (const required of ["Math.floor(x.rate*5/7)", "Math.ceil(x.rate*19/20)", "x.accounting*.23", "afterBonifications-x.prior"]) if (!modelo202Rules.includes(required)) fail("premium-modelo202-calculate/calculations.ts: missing calculation rule " + required);
  const modelo202Page = read("calculadora-202.html");
  if (!modelo202Page.includes("m202-free-calc") || !modelo202Page.includes("m202-premium-calc") || !modelo202Page.includes("data-premium-area")) fail("calculadora-202.html: missing free and Premium Model 202 calculators");
  const modelo202Client = read("calculadora-202.js");
  if (!modelo202Client.includes("/functions/v1/premium-modelo202-calculate") || !modelo202Client.includes("auth.getSession()")) fail("calculadora-202.js: missing protected Model 202 integration");
} catch { fail(`${modelo202Path}: missing protected Model 202 calculation`); }

const documentPath = "supabase/functions/extract-premium-document/index.ts";
try {
  const extractor = read(documentPath);
  for (const required of ["auth.getUser(", 'rpc("puede_usar_servicio"', 'p_service_key:"regional_simulators"', 'p_action:"view"', "storage.from(BUCKET).download(path)", "storage.from(BUCKET).remove([path])", "MAX_BYTES=10*1024*1024", "extractPdf", "extractDocx", "extractXlsx"]) {
    if (!extractor.includes(required)) fail(`${documentPath}: missing secure extraction control ${required}`);
  }
  if (/profile\.nivel\s*===\s*["']premium["']/.test(extractor) || /profile\.es_admin\s*===\s*true/.test(extractor)) fail(`${documentPath}: document extraction must not trust editable profile role labels`);
  const mapperPath = "supabase/functions/map-premium-document-fields/index.ts";
  const mapper = read(mapperPath);
  for (const required of ['rpc("puede_usar_modulo"', 'p_module_key: "itp_vivienda"', "readBoundedJson", "maxBytes = 40000", "text.length > 30000"]) {
    if (!mapper.includes(required)) fail(`${mapperPath}: missing live entitlement, suspension/MFA or request-size guard ${required}`);
  }
  const uploader = read("premium-document-upload.js");
  for (const required of ["/functions/v1/premium-access", "/functions/v1/extract-premium-document", "admin_mfa_required", "storage.from(BUCKET).upload"]) {
    if (!uploader.includes(required)) fail(`premium-document-upload.js: missing upload access control ${required}`);
  }
  const storageMigration = read("supabase/migrations/20261208120000_private_premium_document_upload_storage.sql");
  for (const required of ["public=false", "premium_docs_read_own", "premium_docs_upload_own", "premium_docs_delete_own", "tiene_acceso_documentos_premium"]) {
    if (!storageMigration.includes(required)) fail(`Storage migration: missing private bucket control ${required}`);
  }
} catch { fail(`${documentPath}: missing document extraction security function`); }

const modulesPath = "supabase/functions/premium-modulos-calculate/index.ts";
try {
  const modules = read(modulesPath);
  for (const required of ["auth.getUser(", '.from("perfiles")', "getAuthenticatorAssuranceLevel", 'assurance?.currentLevel', 'mode==="m131"', 'mode==="s303"', 'mode==="annual"', "calculateModuleAnnual"]) {
    if (!modules.includes(required)) fail(`${modulesPath}: missing server-side access or calculation rule ${required}`);
  }
  const modulesPage = read("calculadora-modulos.html");
  for (const required of ['id="calc131" type="button" disabled', 'id="calcS303" type="button" disabled', 'id="calcAnnualModules" type="button" disabled', "m131homePrior", "calculadora-modulos-server.js"]) {
    if (!modulesPage.includes(required)) fail(`calculadora-modulos.html: missing protected calculator control ${required}`);
  }
  const modulesClient = read("calculadora-modulos-server.js");
  for (const required of ["/functions/v1/premium-modulos-calculate", "stopImmediatePropagation()", "auth.getSession()", 'mode: "annual"', 'mode: "m131"', 'mode: "s303"']) {
    if (!modulesClient.includes(required)) fail(`calculadora-modulos-server.js: missing secure server integration ${required}`);
  }
} catch { fail(`${modulesPath}: missing protected modules calculation`); }

const notifyPath = "supabase/functions/notify-owner/index.ts";
try {
  const notify = read(notifyPath);
  for (const required of ["auth.getUser(", "mi_rango", "email_rate_events", "RESEND_API_KEY", "RESEND_FROM_EMAIL"]) {
    if (!notify.includes(required)) fail(`${notifyPath}: missing authenticated email control ${required}`);
  }
} catch { fail(`${notifyPath}: missing owner notification function`); }


const ownerFunctionPath = "supabase/functions/owner-manage-member/index.ts";
try {
  const ownerFn = read(ownerFunctionPath);
  for (const required of ["auth.getUser(", "getAuthenticatorAssuranceLevel", 'assurance?.currentLevel', '.from("owner_registry")', "SUPABASE_SERVICE_ROLE_KEY", '.rpc("owner_assign_member_access"', "paymentVerified", "p_payment_verified"]) {
    if (!ownerFn.includes(required)) fail(`${ownerFunctionPath}: missing owner authorization control ${required}`);
  }
} catch { fail(`${ownerFunctionPath}: missing owner management function`); }


const immigrationApiPath = "supabase/functions/extranjeria-premium/index.ts";
try {
  const immigrationApi = read(immigrationApiPath);
  for (const required of ["auth.getUser(token)", '.from("perfiles")', "getAuthenticatorAssuranceLevel", 'currentLevel==="aal2"', '.from("ext_sessions")', '.from("ext_document_status")', 'disclaimer_acknowledged:true']) {
    if (!immigrationApi.includes(required)) fail(`${immigrationApiPath}: missing authenticated case-file control ${required}`);
  }
  for (const required of ["attach_document", "delete_document_file", "storage.download(path)", "10*1024*1024"]) { if (!immigrationApi.includes(required)) fail(`${immigrationApiPath}: missing private attachment control ${required}`); }
  if (immigrationApi.includes("SUPABASE_SERVICE_ROLE_KEY")) fail(`${immigrationApiPath}: user-scoped RLS client required; service role must not bypass ownership`);
} catch { fail(`${immigrationApiPath}: missing Premium immigration API`); }

const legalAdminPath = "supabase/functions/legal-review-admin/index.ts";
try {
  const legalAdmin = read(legalAdminPath);
  for (const required of ["getAuthenticatorAssuranceLevel", 'aal?.currentLevel', 'action==="run_monitor"', 'action==="verify_citation"', "verified_source_hash", "crypto.subtle.digest", 'action==="review_procedure"']) {
    if (!legalAdmin.includes(required)) fail(`${legalAdminPath}: missing legal-review control ${required}`);
  }
} catch { fail(`${legalAdminPath}: missing MFA-protected legal review API`); }

const immigrationMigration = read("supabase/migrations/20261209150000_extranjeria_simulator_core.sql");
for (const required of ["ext_procedures", "ext_requirements", "ext_steps", "ext_documents", "ext_citations", "ext_sessions", "ext_document_status", "enable row level security", "ext_is_admin_aal2"]) {
  if (!immigrationMigration.includes(required)) fail(`Immigration migration: missing schema or RLS control ${required}`);
}
const attachmentMigration = read("supabase/migrations/20261209164000_extranjeria_private_storage_bucket.sql");
for (const required of ["immigration-case-documents", "public=false", "immigration_case_docs_read_own", "immigration_case_docs_upload_own", "immigration_case_docs_delete_own", "premium"]) { if (!attachmentMigration.includes(required)) fail(`Private immigration storage migration: missing control ${required}`); }
const immigrationPage = read("extranjeria.html");
if (!immigrationPage.includes('src="extranjeria-orientador.js?v=3"') || !/src="extranjeria-premium\.js\?v=\d+"/.test(immigrationPage)) fail("extranjeria.html: missing simulator scripts");
try { new Function(read("extranjeria-orientador.js")); } catch (error) { fail(`extranjeria-orientador.js: syntax error: ${error.message}`); }
try { new Function(read("legal-review.js")); } catch (error) { fail(`legal-review.js: syntax error: ${error.message}`); }
const legalPage = read("legal-review.html");
if (!legalPage.includes('id="legal-run-monitor"') || !/legal-review\.js\?v=\d+/.test(legalPage)) fail("legal-review.html: legal source monitor control missing");
for (const name of ["extranjeria-premium", "legal-review-admin"]) {
  const block = config.split(`[functions.${name}]`)[1] ?? "";
  if (!block.trimStart().startsWith("verify_jwt = true")) fail(`supabase/config.toml: JWT verification missing for ${name}`);
}

const privateMonitorMigration = "supabase/migrations/20261211030000_restrict_private_modelo303_monitor_status_function.sql";
try {
  const migration = read(privateMonitorMigration);
  if (!migration.includes("REVOKE EXECUTE ON FUNCTION private.modelo303_normative_status_data() FROM PUBLIC, anon, authenticated")) {
    fail("Private Modelo 303 monitor migration: client EXECUTE revocation missing");
  }
} catch {
  fail("Private Modelo 303 monitor migration: versioned hardening migration missing");
}

const publicMonitorWrapperMigration = "supabase/migrations/20261213053000_secure_public_modelo303_status_wrapper.sql";
try {
  const migration = read(publicMonitorWrapperMigration);
  for (const required of [
    "CREATE OR REPLACE FUNCTION public.modelo303_normative_status()",
    "SECURITY DEFINER",
    "SET search_path TO ''",
    "REVOKE ALL ON FUNCTION public.modelo303_normative_status() FROM PUBLIC",
    "GRANT EXECUTE ON FUNCTION public.modelo303_normative_status() TO anon, authenticated"
  ]) {
    if (!migration.includes(required)) fail("Public Modelo 303 status wrapper: missing safe aggregate endpoint control " + required);
  }
} catch {
  fail("Public Modelo 303 status wrapper: versioned least-privilege migration missing");
}

const roleMessageMigration = "supabase/migrations/20261211040000_harden_role_audit_and_message_immutability.sql";
try {
  const migration = read(roleMessageMigration);
  for (const required of [
    "private.role_change_audit",
    "ALTER TABLE private.role_change_audit ENABLE ROW LEVEL SECURITY",
    "REVOKE ALL ON TABLE private.role_change_audit FROM PUBLIC, anon, authenticated",
    "REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLE private.role_change_audit FROM service_role",
    "REVOKE ALL ON FUNCTION public.owner_assign_member_access",
    "TO service_role",
    "private.protect_message_integrity()",
    "protect_mensajes_cliente_integrity",
    "protect_notificaciones_cliente_integrity",
    "protect_expediente_mensajes_integrity",
    "protect_priority_messages_integrity"
  ]) {
    if (!migration.includes(required)) fail(`Role/message security migration: missing control ${required}`);
  }
} catch {
  fail(`Role/message security migration: versioned hardening migration missing`);
}
try {
  const ownerMember = read("supabase/functions/owner-manage-member/index.ts");
  for (const required of ['getAuthenticatorAssuranceLevel', '.from("owner_registry")', '.from("admin_user_suspensions")', 'suspensionError', '.rpc("owner_assign_member_access"']) {
    if (!ownerMember.includes(required)) fail(`owner-manage-member: missing owner/MFA/suspension guard ${required}`);
  }
} catch {
  fail("owner-manage-member: missing role-management endpoint");
}


const suspendedEntitlementMigration = "supabase/migrations/20261211065734_deny_service_entitlements_for_suspended_accounts.sql";
try {
  const migration = read(suspendedEntitlementMigration);
  for (const required of ["NOT private.mi_cuenta_suspendida()", "CREATE OR REPLACE FUNCTION public.has_plan_entitlement", "CREATE OR REPLACE FUNCTION private.user_meets_service_access_class"]) {
    if (!migration.includes(required)) fail("Suspended entitlement migration: missing control " + required);
  }
} catch {
  fail("Suspended entitlement migration: versioned suspension gate missing");
}
const ownerDashboardGrantsMigration = "supabase/migrations/20261211070318_owner_dashboard_minimal_service_read_grants.sql";
try {
  const migration = read(ownerDashboardGrantsMigration);
  for (const required of [
    "GRANT SELECT (id, email, nivel, rango, es_admin, creado_en)",
    "GRANT SELECT (id, user_id, plan_code, status, billing_period, starts_at, ends_at, created_at, updated_at)",
    "GRANT SELECT (id, owner_user_id, plan_code, account_type, legal_name, status)",
    "GRANT SELECT (user_id, business_id, status)",
    "GRANT SELECT (service_key, service_name, area, description, access_class, is_active, updated_at)",
    "GRANT SELECT (id, codigo, titulo, area, estado, fecha_apertura, fecha_actualizacion, deleted_at)",
    "GRANT SELECT (started_at, finished_at, status, sources_checked, sources_changed, errors)"
  ]) {
    if (!migration.includes(required)) fail("Owner dashboard least-privilege grant migration: missing " + required);
  }
} catch {
  fail("Owner dashboard least-privilege grant migration: missing server-only read permissions");
}
const roleEscalationMigration = "supabase/migrations/20261211065504_lock_role_configuration_and_profile_escalation.sql";
try {
  const migration = read(roleEscalationMigration);
  for (const required of ["private.prevent_profile_role_escalation()", "BEFORE UPDATE OF es_admin, rango, nivel", "private.es_propietario()", "aal2", "REVOKE ALL ON TABLE public.role_permissions FROM PUBLIC, anon, authenticated", "DROP POLICY IF EXISTS role_permissions_admin_update", "REVOKE INSERT, UPDATE, DELETE ON TABLE public.perfiles"]) {
    if (!migration.includes(required)) fail("Role escalation migration: missing control " + required);
  }
} catch {
  fail("Role escalation migration: versioned profile/permission hardening missing");
}
for (const path of [
  "supabase/functions/owner-manage-member/index.ts",
  "supabase/functions/module-purchase-admin/index.ts",
  "supabase/functions/plan-requests-admin/index.ts"
]) {
  const source = read(path);
  for (const required of ['.from("admin_user_suspensions")', "suspension_type", "starts_at", "ends_at", "if(suspended)"]) {
    if (!source.includes(required)) fail(path + ": missing active-owner suspension gate " + required);
  }
}
const ownerDashboardSecurity = read("supabase/functions/owner-dashboard/index.ts");
for (const required of ["getAuthenticatorAssuranceLevel", 'currentLevel !== "aal2"', '.from("owner_registry")', '.from("admin_user_suspensions")', 'Cache-Control": "no-store']) {
  if (!ownerDashboardSecurity.includes(required)) fail("owner-dashboard: missing owner/MFA/suspension protection " + required);
}
const moderationSecurity = read("supabase/functions/admin-moderation/index.ts");
for (const required of ["auth.getUser(jwt)", "getAuthenticatorAssuranceLevel", 'currentLevel !== "aal2"', '.from("owner_registry")', '.from("admin_user_suspensions")', "safeStoragePath", 'if (!isCreator) auditQuery = auditQuery.eq("actor_user_id", actor.id)', "visibleUsers = isCreator ? users : users.filter", "Solo CREADOR puede suspender otra cuenta administrativa", "Solo CREADOR puede reactivar otra cuenta administrativa", "Esta operación sobre documentos y almacenamiento está reservada al CREADOR"]) {
  if (!moderationSecurity.includes(required)) fail("admin-moderation: missing server-side role/MFA/suspension/path protection " + required);
}

const messageColumnMigration = "supabase/migrations/20261211070028_tighten_message_insert_column_privileges.sql";
try {
  const migration = read(messageColumnMigration);
  for (const required of [
    "REVOKE INSERT ON TABLE public.expediente_mensajes FROM PUBLIC, anon, authenticated",
    "GRANT INSERT (expediente_id, sender_id, cuerpo)",
    "GRANT INSERT (requester_id, subject, category)",
    "GRANT INSERT (conversation_id, sender_id, body)"
  ]) {
    if (!migration.includes(required)) fail("Message column privilege migration: missing least-privilege control " + required);
  }
} catch {
  fail("Message column privilege migration: versioned column-scoped writes missing");
}

const messageRateMigration = "supabase/migrations/20261211042000_rate_limit_user_messages.sql";
try {
  const migration = read(messageRateMigration);
  for (const required of ["private.message_send_limits", "ENABLE ROW LEVEL SECURITY", "private.enforce_message_send_rate_limit()", "v_count > 20", "rate_limit_mensajes_cliente", "rate_limit_expediente_mensajes", "rate_limit_priority_messages"]) {
    if (!migration.includes(required)) fail(`Message rate-limit migration: missing control ${required}`);
  }
} catch {
  fail("Message rate-limit migration: versioned cross-channel limit missing");
}
const roleAuditMigration = "supabase/migrations/20261211041000_owner_only_role_change_audit_read.sql";
try {
  const migration = read(roleAuditMigration);
  for (const required of ["public.owner_list_role_change_audit", "private.role_change_audit", "REVOKE ALL ON FUNCTION", "TO service_role"]) {
    if (!migration.includes(required)) fail(`Owner role audit migration: missing control ${required}`);
  }
} catch {
  fail("Owner role audit migration: versioned owner-only read function missing");
}
const ownerDashboardForRoleAudit = read("supabase/functions/owner-dashboard/index.ts");
if (!ownerDashboardForRoleAudit.includes('action === "role_audit"') || !ownerDashboardForRoleAudit.includes('admin.rpc("owner_list_role_change_audit"')) {
  fail("owner-dashboard: owner-only role audit action missing");
}
// Check both the owner-only audit view and the cache-busted client script reference.
const accountRoleAudit = read("cuenta.html");
const appRoleAudit = read("app.js");
if (!accountRoleAudit.includes('id="owner-role-audit-dropdown"') || !accountRoleAudit.includes('app.js?v=owner-role-audit-20261211-2') || !appRoleAudit.includes('request("role_audit")')) {
  fail("Owner role audit UI: secure audit panel or versioned script missing");
}

if (errors.length) {
  console.error("SECURITY AUDIT FAILED");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`SECURITY AUDIT PASSED: ${htmlFiles.length} HTML pages, CSP hashes, no inline handlers, and frontend secret scans.`);
}
