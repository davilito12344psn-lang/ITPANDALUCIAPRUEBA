import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { qualifiesForRetentionExemption, qualifiesFor2027NoPayment } from "./retention-exemption.ts";
import { calculateModel130Result, roundModel130Money } from "./model130-result.ts";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const URL = Deno.env.get("SUPABASE_URL") ?? "";
const KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const MAX_BODY = 4096;

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: {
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
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'"
  }});
}
async function readBody(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Request body required");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY) { await reader.cancel(); throw new Error("Request too large"); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid request");
  return data as Record<string, unknown>;
}
function n(value: unknown, name: string, min = 0, max = 1000000000) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
    throw new Error("Importe no válido: " + name);
  }
  return Math.round(value * 100) / 100;
}
function flag(value: unknown) { return value === true; }

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return reply({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": SITE_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin"
  }});
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  if (!URL || !KEY) return reply({ error: "Backend configuration unavailable" }, 503);
  if (Number(req.headers.get("content-length") ?? "0") > MAX_BODY) return reply({ error: "Request too large" }, 413);
  const authorization = req.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return reply({ error: "Authentication required" }, 401);

  const supabase = createClient(URL, KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } }
  });
  const { data: userResult, error: authError } = await supabase.auth.getUser(authorization.slice(7));
  if (authError || !userResult.user) return reply({ error: "Invalid session" }, 401);
  const { data: profile, error: profileError } = await supabase
    .from("perfiles").select("nivel,es_admin").eq("id", userResult.user.id).maybeSingle();
  if (profileError || !profile) return reply({ error: "Entitlement unavailable" }, 403);
  if(profile.es_admin===true){const {data:assurance,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));if(error||assurance?.currentLevel!=="aal2")return reply({error:"Administrator MFA required",mfa_required:true},403);}
  const { data: moduleAllowed, error: moduleAccessError } = await supabase.rpc("puede_usar_modulo", { p_module_key: "modelo130" });
  if (moduleAccessError) return reply({ error: "Module authorization unavailable", code: "ACCESS_CHECK_FAILED" }, 503);
  if (moduleAllowed !== true) return reply({ error: "This module requires an active plan or a verified one-time purchase.", code: "MODULE_ACCESS_REQUIRED", module: "modelo130" }, 403);

  let x: Record<string, unknown>;
  try { x = await readBody(req); }
  catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return reply({ error: message }, message === "Request too large" ? 413 : 400);
  }

  try {
    const year = n(x.year, "ejercicio", 2026, 2027);
    const quarter = n(x.quarter, "trimestre", 1, 4);
    if (!Number.isInteger(year) || !Number.isInteger(quarter)) throw new Error("Ejercicio o trimestre no válido.");
    const activity = String(x.activity);
    if (flag(x.multipleActivities)) throw new Error("Este simulador no consolida varias actividades económicas en un mismo Modelo 130. No utilices el resultado para presentar si desarrollas más de una actividad.");
    const method = String(x.method);
    if (!["direct", "agri", "fishery"].includes(activity)) throw new Error("Tipo de actividad no válido.");
    if (!["simplified", "normal"].includes(method)) throw new Error("Modalidad de estimación no válida.");

    const income = n(x.income, "ingresos");
    const expenses = n(x.expenses, "gastos deducibles");
    const extra = n(x.extra, "amortizaciones y otros gastos");
    const agriIncome = n(x.agriIncome, "ingresos agrarios");
    const agriWithheld = n(x.agriWithheld, "retenciones agrarias");
    const withheldInput = n(x.withheld, "retenciones");
    const paid = n(x.paid, "pagos anteriores");
    const previous = n(x.previous, "autoliquidación anterior");
    const prevNet = n(x.prevNet, "rendimiento neto anterior");
    const prevNetProvided = flag(x.prevNetProvided);
    const turnover = n(x.turnover, "cifra de negocios anterior");
    const turnoverStartedPrev = flag(x.turnoverStartedPrev);
    const turnoverAnnualized = n(x.turnoverAnnualized, "cifra de negocios anualizada");
    const turnoverForThreshold = turnoverStartedPrev ? turnoverAnnualized : turnover;
    const retentionRate = n(x.retentionRate, "porcentaje de retenciones", 0, 100);
    const priorDifferential = n(x.priorDifferential, "cuota diferencial del ejercicio anterior", -1000000000, 0);
    const priorPaymentsTotal = n(x.priorPaymentsTotal, "pagos fraccionados del ejercicio anterior");
    const home = n(x.home, "minoración por vivienda");
    if (home > 0) throw new Error("La minoración por vivienda habitual no se aplica automáticamente: exige verificar el régimen transitorio, financiación, previsión de ingresos, exclusiones y límite anual de 660,14 €. El cálculo continúa sin esa minoración.");
    const prevNetAuto = n(x.prevNetAuto, "rendimiento neto de referencia");
    const avgRateAuto = n(x.avgRateAuto, "tipo medio estatal y autonómico", 0, 100);

    const professional = flag(x.professional);
    const ceuta = flag(x.ceuta);
    const palma = flag(x.palma);
    const priorDiffNegative = priorDifferential < 0 && priorPaymentsTotal > 0;
    const autoSystem = flag(x.autoSystem);
    const ceutaAuto = flag(x.ceutaAuto);

    const agri = activity !== "direct";
    const exemptionByRetention = qualifiesForRetentionExemption(activity, professional, retentionRate);
    const exemption2027 = year >= 2027 && !agri && qualifiesFor2027NoPayment(turnoverForThreshold, priorDifferential, priorPaymentsTotal);

    if (exemptionByRetention || exemption2027) {
      const message = exemption2027
        ? "Exoneración desde 2027: se cumplen los datos introducidos de cifra de negocios inferior a 85.000 €, cuota diferencial negativa y cuantía absoluta igual o superior a los pagos fraccionados del período de referencia. Conserva la documentación justificativa."
        : activity === "agri"
          ? "Posible exoneración en actividad agrícola, ganadera o forestal: al menos el 70 % de los ingresos del año anterior sometidos a retención o ingreso a cuenta, excluidas subvenciones e indemnizaciones."
          : "Posible exoneración en actividad profesional: al menos el 70 % de los ingresos del año anterior sometidos a retención o ingreso a cuenta.";
      return reply({ status: "exempt", totalLabel: "Posible exoneración", message, year, quarter });
    }

    if (year >= 2027 && !agri && autoSystem) {
      if (!(turnoverForThreshold < 250000 && priorDiffNegative && prevNetAuto > 0 && avgRateAuto > 0)) {
        return reply({ status: "requirements_not_met", totalLabel: "No se acreditan requisitos",
          message: "Para la opción se exige INCN inferior a 250.000 €, cuota diferencial negativa y pagos fraccionados en el ejercicio de referencia, además de opción censal válida. Comprueba los requisitos y la resolución de la AEAT." });
      }
      let amount = prevNetAuto * avgRateAuto / 100 * 0.25;
      if (ceutaAuto) amount *= 0.4;
      return reply({ status: "aeat_option", amount: Math.round(amount * 100) / 100, year, quarter,
        message: "Pago a cuenta estimado por el sistema alternativo: 25 % del rendimiento neto de referencia por el tipo medio estatal y autonómico. La AEAT determina y domicilia el importe; esta simulación no ejerce la opción ni presenta el Modelo 130." });
    }

    let gross = 0, net = 0, difficult = 0, rate = 0, installment = 0;
    const withheld = agri ? agriWithheld : withheldInput;
    if (agri) {
      // Casillas 08-11: ingresos y retenciones del trimestre, no acumulados del ejercicio.
      gross = agriIncome;
      net = gross;
      rate = 2;
      installment = gross * rate / 100;
    } else {
      gross = income;
      const preNet = gross - expenses - extra;
      if (method === "simplified" && preNet > 0) {
        const enhancedFourthQuarter2026 = year === 2026 && quarter === 4;
        const percentage = enhancedFourthQuarter2026 ? 0.10 : 0.05;
        const cap = enhancedFourthQuarter2026 ? 3000 : 2000;
        difficult = Math.min(preNet * percentage, cap);
      }
      net = preNet - difficult;
      rate = year >= 2027 ? (turnoverForThreshold === 0 || turnoverForThreshold < 250000 ? 19 : 20) : 20;
      installment = Math.max(0, net) * rate / 100;
    }

    const palmaEligible = year === 2026 && quarter >= 3 && palma;
    if (ceuta || palmaEligible) {
      installment *= 0.4;
      rate *= 0.4;
    }
    const lowIncomeReduction = prevNetProvided
      ? prevNet <= 9000 ? 100 : prevNet <= 10000 ? 75 : prevNet <= 11000 ? 50 : prevNet <= 12000 ? 25 : 0
      : 0;
    const paidApplied = agri ? 0 : paid;
    const calculation = calculateModel130Result({
      installment,
      withholding: withheld,
      priorPayments: paidApplied,
      lowIncomeReduction,
      previousNegative: previous,
    });
    const homeApplied = 0;
    const amount = calculation.amount;
    return reply({
      status: "calculated", amount: Math.round(amount * 100) / 100,
      gross: roundModel130Money(gross), net: roundModel130Money(net), rate,
      difficult: roundModel130Money(difficult),
      installment: calculation.installment,
      withheld, lowIncomeReduction, homeApplied, paid: paidApplied,
      previous: calculation.previousApplied,
      previousRemaining: calculation.previousRemaining,
      message: amount > 0 ? "Estimación positiva a ingresar." : amount < 0
        ? quarter === 4
          ? "Resultado negativo en el cuarto trimestre: autoliquidación negativa; el saldo no se traslada al ejercicio siguiente."
          : "Resultado negativo: podrá deducirse en cualquiera de los siguientes pagos fraccionados del mismo ejercicio cuyo importe positivo lo permita, con el límite de dicho importe."
        : "Resultado cero.",
      note: (year === 2027 ? "Reglas 2027 del RDL 43/2026: comprueba los requisitos y la vigencia antes de presentar. " : "") +
        "La minoración por vivienda habitual no se aplica automáticamente; requiere verificar la disposición transitoria 18.ª LIRPF y el límite anual de 660,14 €. " +
        (agri ? "En actividades agrícolas, ganaderas, forestales o pesqueras se usan ingresos y retenciones del trimestre; no se descuentan pagos positivos de trimestres anteriores en esta sección." : "Estimación orientativa. No presenta declaraciones.") +
        (quarter === 4 && calculation.previousRemaining > 0 ? " El saldo negativo no aplicado al cierre del ejercicio no se traslada al año siguiente." : ""),
      turnoverAnnualizedUsed: turnoverStartedPrev
    });
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Invalid calculation input" }, 400);
  }
});
