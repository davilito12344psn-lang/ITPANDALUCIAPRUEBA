import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { calculateCantabriaAjd, type CantabriaAjdInput } from "../premium-itp-calculate/cantabria-ajd-rules.ts";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const MAX_BODY_BYTES = 8192;

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Max-Age": "600", "Vary": "Origin",
    "Cache-Control": "no-store, max-age=0", "Pragma": "no-cache",
    "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  }});
}
function amount(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100_000_000) {
    throw new Error("Importe no válido: " + field);
  }
  return Math.round(value * 100) / 100;
}
function optionalAmount(value: unknown, field: string): number | undefined {
  return value === undefined || value === null || value === "" ? undefined : amount(value, field);
}
function optionalBoolean(value: unknown): boolean | undefined {
  return value === true ? true : value === false ? false : undefined;
}
function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || value.length > 180) throw new Error("Dato no válido: " + field);
  return value;
}
async function readBody(req: Request): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Request body required");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) { await reader.cancel(); throw new Error("Request too large"); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid request");
  return parsed as Record<string, unknown>;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return reply({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": SITE_ORIGIN, "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Max-Age": "600", "Vary": "Origin",
  }});
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  if (!SUPABASE_URL || !SUPABASE_PUBLIC_KEY) return reply({ error: "Backend configuration unavailable" }, 503);
  if (Number(req.headers.get("content-length") ?? "0") > MAX_BODY_BYTES) return reply({ error: "Request too large" }, 413);
  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return reply({ error: "Authentication required" }, 401);

  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data: userResult, error: authError } = await supabase.auth.getUser(authorization.slice(7));
  if (authError || !userResult.user) return reply({ error: "Invalid session" }, 401);
  const { data: profile, error: profileError } = await supabase.from("perfiles")
    .select("nivel, es_admin").eq("id", userResult.user.id).maybeSingle();
  if (profileError || !profile) return reply({ error: "Entitlement unavailable" }, 403);
  if (profile.nivel !== "premium" && profile.es_admin !== true) return reply({ error: "Premium subscription required" }, 403);
  if (profile.es_admin === true) {
    const { data: assurance, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));
    if (error || assurance?.currentLevel !== "aal2") return reply({ error: "Administrator MFA required", mfa_required: true }, 403);
  }

  try {
    const x = await readBody(req);
    if (x.region !== "cantabria") throw new Error("Este endpoint solo admite la jurisdicción de Cantabria.");
    const document = String(x.document);
    const homeBenefit = x.homeBenefit === undefined ? undefined : String(x.homeBenefit);
    const guaranteeEntityType = x.guaranteeEntityType === undefined ? undefined : String(x.guaranteeEntityType);
    const input: CantabriaAjdInput = {
      document: document as CantabriaAjdInput["document"],
      taxableBase: amount(x.taxableBase, "base imponible AJD"),
      qualifiesForVariableNotarialAjd: optionalBoolean(x.qualifiesForVariableNotarialAjd),
      propertyValue: optionalAmount(x.propertyValue, "valor total del inmueble"),
      municipality: optionalString(x.municipality, "municipio"),
      devengoDate: optionalString(x.devengoDate, "fecha de devengo"),
      homeBenefit: homeBenefit as CantabriaAjdInput["homeBenefit"],
      habitualResidence: optionalBoolean(x.habitualResidence),
      protectedHousingNotExempt: optionalBoolean(x.protectedHousingNotExempt),
      eligibilityCertified: optionalBoolean(x.eligibilityCertified),
      coOwnership: optionalBoolean(x.coOwnership),
      coOwnershipShareRuleSatisfied: optionalBoolean(x.coOwnershipShareRuleSatisfied),
      allBuyersEligible: optionalBoolean(x.allBuyersEligible),
      eligibleBuyerSharePercent: optionalAmount(x.eligibleBuyerSharePercent, "porcentaje comprador elegible"),
      reducedRateRequestedInDeed: optionalBoolean(x.reducedRateRequestedInDeed),
      mortgageTaxpayer: x.mortgageTaxpayer as CantabriaAjdInput["mortgageTaxpayer"],
      allCompanyShareholdersUnder36: optionalBoolean(x.allCompanyShareholdersUnder36),
      companyFiscalDomicileCantabria: optionalBoolean(x.companyFiscalDomicileCantabria),
      companyUseOfProperty: x.companyUseOfProperty as CantabriaAjdInput["companyUseOfProperty"],
      fiveYearCompanyCommitment: optionalBoolean(x.fiveYearCompanyCommitment),
      companyFormActivityMajorityAndShareholderDomicileMaintained: optionalBoolean(x.companyFormActivityMajorityAndShareholderDomicileMaintained),
      deedIdentifiesShareholdersAgesSharesAndPurpose: optionalBoolean(x.deedIdentifiesShareholdersAgesSharesAndPurpose),
      qualifyingIndustrialPark: optionalBoolean(x.qualifyingIndustrialPark),
      companyEstablishedInPark: optionalBoolean(x.companyEstablishedInPark),
      productiveUseAndFiscalDomicileOrWorkplace: optionalBoolean(x.productiveUseAndFiscalDomicileOrWorkplace),
      activityStartedWithinLegalWindow: optionalBoolean(x.activityStartedWithinLegalWindow),
      employmentIncreasePercent: optionalAmount(x.employmentIncreasePercent, "incremento de empleo"),
      newlyCreatedCompany: optionalBoolean(x.newlyCreatedCompany),
      newCompanyNetEmploymentIncrease: optionalBoolean(x.newCompanyNetEmploymentIncrease),
      directJobsExpectedWithinTwoYears: optionalAmount(x.directJobsExpectedWithinTwoYears, "empleos directos"),
      swornStatementForMoreThan100Jobs: optionalBoolean(x.swornStatementForMoreThan100Jobs),
      vatExemptionWaiverInDeed: optionalBoolean(x.vatExemptionWaiverInDeed),
      guaranteeEntityType: guaranteeEntityType as CantabriaAjdInput["guaranteeEntityType"],
      cantabriaPublicOwnershipPercent: optionalAmount(x.cantabriaPublicOwnershipPercent, "participación pública"),
      qualifyingGuaranteeRightOperation: optionalBoolean(x.qualifyingGuaranteeRightOperation),
      priorValuationFeeAmount: optionalAmount(x.priorValuationFeeAmount, "tasa de valoración previa"),
      priorValuationFeePaid: optionalBoolean(x.priorValuationFeePaid),
      priorValuationFeeRefundDue: optionalBoolean(x.priorValuationFeeRefundDue),
      sameTaxpayerForFeeAndCurrentTax: optionalBoolean(x.sameTaxpayerForFeeAndCurrentTax),
      declaredValueAtLeastAdminValuation: optionalBoolean(x.declaredValueAtLeastAdminValuation),
      cantabriaManagesAndReceivesCurrentTax: optionalBoolean(x.cantabriaManagesAndReceivesCurrentTax),
      operationDeclaredAndPaidWithinValuationValidity: optionalBoolean(x.operationDeclaredAndPaidWithinValuationValidity),
      specialOrExemptOperation: optionalBoolean(x.specialOrExemptOperation),
    };
    return reply({ status: "calculated", ...calculateCantabriaAjd(input) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid calculation data";
    return reply({ error: message }, message === "Request too large" ? 413 : 400);
  }
});
