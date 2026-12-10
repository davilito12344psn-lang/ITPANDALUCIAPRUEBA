import { createClient } from "npm:@supabase/supabase-js@2.120.0";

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
    "Access-Control-Max-Age": "600", "Vary": "Origin",
    "Cache-Control": "no-store, max-age=0", "Pragma": "no-cache",
    "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'"
  }});
}
async function readBody(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) throw new Error("Request body required");
  const chunks: Uint8Array[] = []; let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY) { await reader.cancel(); throw new Error("Request too large"); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid request");
  return data as Record<string, unknown>;
}
function amount(value: unknown, name: string, min = 0, max = 1000000000) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) throw new Error("Importe no válido: " + name);
  return Math.sign(value) * Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;
}
const flag = (value: unknown) => value === true;

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== SITE_ORIGIN) return reply({ error: "Origin not allowed" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: {
    "Access-Control-Allow-Origin": SITE_ORIGIN, "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Max-Age": "600", "Vary": "Origin"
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
  const { data: profile, error: profileError } = await supabase.from("perfiles").select("nivel,es_admin").eq("id", userResult.user.id).maybeSingle();
  if (profileError || !profile) return reply({ error: "Entitlement unavailable" }, 403);
  if(profile.es_admin===true){const {data:assurance,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));if(error||assurance?.currentLevel!=="aal2")return reply({error:"Administrator MFA required",mfa_required:true},403);}
  const { data: moduleAllowed, error: moduleAccessError } = await supabase.rpc("puede_usar_modulo", { p_module_key: "modelo303" });
  if (moduleAccessError) return reply({ error: "Module authorization unavailable", code: "ACCESS_CHECK_FAILED" }, 503);
  if (moduleAllowed !== true) return reply({ error: "This module requires an active plan or a verified one-time purchase.", code: "MODULE_ACCESS_REQUIRED", module: "modelo303" }, 403);let x: Record<string, unknown>;
  try { x = await readBody(req); }
  catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return reply({ error: message }, message === "Request too large" ? 413 : 400);
  }
  try {
    const mode = String(x.mode);
    if (mode === "general") {
      const regime = String(x.regime);
      if (regime !== "general") return reply({ status: "unsupported_regime", message: "Esta función solo calcula el régimen general. Para módulos, REDA u otros regímenes utiliza su apartado específico." });
      if (flag(x.rectifying)) return reply({ status: "unsupported_rectification", message: "No se calcula una autoliquidación rectificativa o complementaria: requiere analizar el período, las casillas y el formulario oficial." });
      const round2 = (value: number) => Math.sign(value) * Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;
      const output0Base = amount(x.output0Base ?? 0, "base al 0 %");
      const output165Base = amount(x.output165Base ?? 0, "base casillas 165-167");
      const output165Rate = amount(x.output165Rate ?? 0, "tipo casillas 165-167", 0, 100);
      const output165 = round2(output165Base * output165Rate / 100);
      const output153Base = amount(x.output153Base ?? 0, "base casillas 153-155");
      const output153Rate = amount(x.output153Rate ?? 0, "tipo casillas 153-155", 0, 100);
      const output153 = round2(output153Base * output153Rate / 100);
      const euBase = amount(x.euBase ?? 0, "base intracomunitaria devengada");
      const reverseBase = amount(x.reverseBase ?? 0, "base por inversión del sujeto pasivo");
      const reverseOutput = amount(x.reverseOutput ?? 0, "cuota por inversión del sujeto pasivo");
      const modBase = amount(x.modBase ?? 0, "modificación de bases devengadas", -1000000000);
      const modQuota = amount(x.modQuota ?? 0, "modificación de cuotas devengadas", -1000000000);
      const output21 = round2(amount(x.output21, "base repercutida al 21 %") * 0.21);
      const output10 = round2(amount(x.output10, "base repercutida al 10 %") * 0.10);
      const output4 = round2(amount(x.output4, "base repercutida al 4 %") * 0.04);
      const otherOutput = amount(x.otherOutput ?? 0, "otras cuotas devengadas", -1000000000);
      const euOutput = amount(x.euOutput, "cuotas devengadas intracomunitarias");
      const recargo05 = round2(amount(x.recargo05Base ?? 0, "base recargo 0,50 %") * 0.005);
      const recargo14 = round2(amount(x.recargo14Base ?? 0, "base recargo 1,40 %") * 0.014);
      const recargo52 = round2(amount(x.recargo52Base ?? 0, "base recargo 5,20 %") * 0.052);
      const recargo175 = round2(amount(x.recargo175Base ?? 0, "base recargo 1,75 %") * 0.0175);
      const recargo16Base = amount(x.recargo16Base ?? 0, "base recargo casillas 16-18");
      const recargo16Rate = amount(x.recargo16Rate ?? 0, "tipo recargo casillas 16-18", 0, 100);
      const recargo16 = round2(recargo16Base * recargo16Rate / 100);
      const recargoModBase = amount(x.recargoModBase ?? 0, "modificación base recargo", -1000000000);
      const recargoModQuota = amount(x.recargoModQuota ?? 0, "modificación cuota recargo", -1000000000);
      const deductiblePercent = amount(x.deductiblePercent ?? 100, "porcentaje de deducción provisional", 0, 100);
      const input21Base = amount(x.input21, "base deducible al 21 %");
      const input10Base = amount(x.input10, "base deducible al 10 %");
      const input4Base = amount(x.input4, "base deducible al 4 %");
      const input21 = round2(input21Base * 0.21 * deductiblePercent / 100);
      const input10 = round2(input10Base * 0.10 * deductiblePercent / 100);
      const input4 = round2(input4Base * 0.04 * deductiblePercent / 100);
      const investmentInputBase = amount(x.investmentInputBase ?? 0, "base bienes de inversión interiores");
      const investmentInputQuota = amount(x.investmentInputQuota ?? 0, "cuota bienes de inversión interiores");
      const importsBase = amount(x.importsBase ?? 0, "base importaciones corrientes");
      const imports = amount(x.imports, "IVA deducible de importaciones");
      const importsInvestmentBase = amount(x.importsInvestmentBase ?? 0, "base importaciones bienes de inversión");
      const importsInvestmentQuota = amount(x.importsInvestmentQuota ?? 0, "cuota importaciones bienes de inversión");
      const euInputBase = amount(x.euInputBase ?? 0, "base intracomunitaria corriente deducible");
      const euInput = amount(x.euInput, "IVA deducible intracomunitario");
      const euInvestmentBase = amount(x.euInvestmentBase ?? 0, "base intracomunitaria bienes de inversión");
      const euInvestmentQuota = amount(x.euInvestmentQuota ?? 0, "cuota intracomunitaria bienes de inversión");
      const dedCorrectionBase = amount(x.dedCorrectionBase ?? 0, "base rectificación deducciones", -1000000000);
      const dedCorrectionQuota = amount(x.dedCorrectionQuota ?? 0, "cuota rectificación deducciones", -1000000000);
      const agriCompensation = amount(x.agriCompensation ?? 0, "compensaciones régimen agrario");
      const investmentRegularization = amount(x.investmentRegularization ?? 0, "regularización bienes de inversión", -1000000000);
      const prorataRegularization = amount(x.prorataRegularization ?? 0, "regularización prorrata", -1000000000);
      const otherInput = amount(x.otherInput ?? 0, "otras cuotas deducibles", -1000000000);
      const regularization = amount(x.regularization ?? 0, "otros ajustes deducibles", -1000000000);
      const year = amount(x.year, "ejercicio", 2026, 2027);
      if (!Number.isInteger(year)) throw new Error("Ejercicio no válido.");
      const period = String(x.period);
      if (!["1T","2T","3T","4T","M01","M02","M03","M04","M05","M06","M07","M08","M09","M10","M11","M12"].includes(period)) throw new Error("Período no válido.");
      const territoryPercent = amount(x.territoryPercent, "porcentaje de territorio común", 0, 100);
      const jointTerritory = flag(x.jointTerritory);
      if (territoryPercent < 100 && !jointTerritory) throw new Error("Si el porcentaje de la casilla 65 es inferior al 100 %, confirma que tributas conjuntamente con una Hacienda Foral.");
      if (territoryPercent === 0) throw new Error("Si tributas exclusivamente en territorio foral, debes utilizar el formulario de la Hacienda Foral correspondiente; este simulador es para territorio común o tributación conjunta.");
      const carry = amount(x.carry, "cuotas pendientes de compensar");
      const importPending = amount(x.importPending ?? 0, "IVA a la importación pendiente de ingreso");
      const importPendingEligible = flag(x.importPendingEligible);
      if (importPending > 0 && !importPendingEligible) throw new Error("Para aplicar la casilla 77 debes confirmar que cumples los requisitos del artículo 74.1 del Reglamento del IVA.");
      const art80Adjustment = amount(x.art80Adjustment ?? 0, "regularización artículo 80.Cinco.5.ª", -1000000000);
      const annualAdjustment = amount(x.annualAdjustment ?? 0, "regularización anual", -1000000000);
      const fuelAdvance = amount(x.fuelAdvance ?? 0, "pago a cuenta modelo 319");
      const fuelAdvanceEligible = flag(x.fuelAdvanceEligible);
      if (fuelAdvance > 0 && !fuelAdvanceEligible) throw new Error("Para consignar la casilla 112 debes confirmar que tienes derecho a deducir pagos a cuenta del modelo 319.");
      if (year === 2026 && fuelAdvance > 0 && (period === "1T" || period === "M01")) throw new Error("La casilla 112 se incorpora desde febrero o el segundo trimestre de 2026.");
      const lastPeriod = period === "4T" || period === "M12";
      if (annualAdjustment !== 0 && !lastPeriod) throw new Error("La casilla 68 solo puede cumplimentarse en el último período del ejercicio.");
      if (prorataRegularization !== 0 && !lastPeriod) throw new Error("La casilla 44 solo puede cumplimentarse en el último período del ejercicio en este simulador; el supuesto de cese de actividad no está habilitado.");
      
      if (annualAdjustment !== 0 && territoryPercent === 100) throw new Error("La casilla 68 corresponde a regularizaciones por tributación conjunta territorial; revisa el porcentaje de la casilla 65.");
      const outputTotal = round2(output165 + output153 + output21 + output10 + output4 + otherOutput + euOutput + reverseOutput + modQuota + recargo05 + recargo14 + recargo52 + recargo175 + recargo16 + recargoModQuota);
      const inputTotal = round2(input21 + input10 + input4 + investmentInputQuota + imports + importsInvestmentQuota + euInput + euInvestmentQuota + dedCorrectionQuota + agriCompensation + investmentRegularization + prorataRegularization + otherInput + regularization);
      const generalResult = round2(outputTotal - inputTotal);
      const total64 = round2(generalResult + art80Adjustment);
      const attributedResult = round2(total64 * territoryPercent / 100);
      const carryApplied = round2(Math.min(carry, Math.max(0, attributedResult + importPending)));
      const carryRemaining = round2(Math.max(0, carry - carryApplied));
      const result69 = round2(attributedResult + importPending - carryApplied + annualAdjustment);
      const result = result69;
      const sinActivity = flag(x.sinActivity);
      const activityValues = [output0Base, output165Base, output153Base, euBase, reverseBase, modBase, output21, output10, output4,
        otherOutput, euOutput, reverseOutput, modQuota, recargo05, recargo14, recargo52, recargo175, recargo16Base, recargo16, recargoModBase, recargoModQuota,
        input21Base, input10Base, input4Base, input21, input10, input4, investmentInputBase, investmentInputQuota, importsBase, imports, importsInvestmentBase, importsInvestmentQuota,
        euInputBase, euInput, euInvestmentBase, euInvestmentQuota, dedCorrectionBase, dedCorrectionQuota, agriCompensation,
        investmentRegularization, prorataRegularization, importPending, art80Adjustment, annualAdjustment, fuelAdvance];
      if (sinActivity && activityValues.some(value => value !== 0)) throw new Error("No marques «sin actividad» si has introducido bases, cuotas, importaciones, regularizaciones o pagos a cuenta.");
      return reply({
        status: "calculated", mode,
        output0Base, output165Base, output165Rate, output165, output153Base, output153Rate, output153, euBase, reverseBase, reverseOutput, modBase, modQuota, output21, output10, output4,
        recargo05, recargo14, recargo52, recargo175, recargo16Base, recargo16Rate, recargo16, recargoModBase, recargoModQuota,
        input21, input10, input4, investmentInputBase, importsBase, importsInvestmentBase, euInputBase, euInvestmentBase, dedCorrectionBase,
        outputTotal, inputTotal, generalResult, input21Base, input10Base, input4Base, deductiblePercent, art80Adjustment, total64, territoryPercent, jointTerritory, attributedResult, carry, carryApplied, carryRemaining, year, period, result69, fuelAdvance, fuelAdvanceEligible, sinActivity,
        importPending, importPendingEligible, annualAdjustment, result,
        message: sinActivity ? "Sin actividad: no se han devengado ni soportado cuotas durante el período."
          : result > 0 ? "Resultado aritmético positivo: previsiblemente a ingresar, sujeto a las reglas del modelo y del período."
          : result < 0 ? "Resultado aritmético negativo: podría quedar a compensar o, si se cumplen los requisitos del período, a devolver."
          : "Resultado aritmético cero.",
        note: "Estimación aritmética del régimen general. No presenta el Modelo 303 ni determina el porcentaje definitivo de prorrata, la prorrata especial, rectificaciones, sectores diferenciados ni regímenes especiales; aplica únicamente el porcentaje provisional introducido a las bases interiores de las casillas 28-29."
      });
    }
    if (mode === "reda") {
      const year = amount(x.year, "ejercicio REDA", 2027, 2027);
      if (year !== 2027) throw new Error("El REDA solo produce efectos desde el ejercicio 2027.");
      const volumeActual = amount(x.volume, "volumen de operaciones");
      const startedPrev = flag(x.startedPrev);
      const startedCurrent = flag(x.startedCurrent);
      if (startedPrev && startedCurrent) throw new Error("Elige solo una situación de inicio de actividad.");
      const annualizedVolume = amount(x.annualizedVolume, "volumen anualizado");
      const volume = startedPrev ? annualizedVolume : volumeActual;
      const volumeEligible = startedCurrent || volume <= 85000;
      const volumeUsed = startedCurrent ? 0 : volume;
      const holder = String(x.holder);
      if (!["person", "entity"].includes(holder)) throw new Error("Tipo de titular no válido.");
      const allNatural = flag(x.allNatural);
      const simplified = flag(x.simplified), group = flag(x.group), cash = flag(x.cash);
      const monthly = flag(x.monthly), redemeOnly = flag(x.redemeOnly), currentAccount = flag(x.currentAccount);
      const action = String(x.action);
      if (!["april", "july", "october", "annual"].includes(action)) throw new Error("Operación REDA no válida.");
      const eligible = volumeEligible && (holder !== "entity" || allNatural)
        && !simplified && !group && !cash && !(monthly && !redemeOnly) && !currentAccount;
      if (!eligible) return reply({ status: "ineligible", totalLabel: "No elegible",
        message: "Con los datos indicados no se cumplen los requisitos del régimen anual REDA. Comprueba el volumen de operaciones, la forma jurídica y las incompatibilidades del artículo 163 tricies de la Ley del IVA." });
      const previousRaw = amount(x.previousQuota, "cuota anual de referencia", -1000000000);
      const current = amount(x.currentAnnual, "resultado anual estimado", -1000000000);
      const payment = startedCurrent ? 0 : Math.max(0, previousRaw) / 4;
      const result = action === "annual" ? current - payment * 3 : payment;
      return reply({ status: "calculated", mode, action, year, volumeUsed, startedPrev, startedCurrent, payment: Math.round(payment * 100) / 100,
        result: Math.round(result * 100) / 100,
        message: action === "annual"
          ? "Cierre anual estimado: resultado anual actual menos los tres pagos a cuenta del ejercicio. Verifica las operaciones excluidas y los importes anuales."
          : "Pago a cuenta estimado: una cuarta parte de la cuota anual positiva de referencia del ejercicio anterior. Si la referencia no fue positiva o se inicia actividad en el ejercicio, el pago será cero.",
        note: "Simulación orientativa del régimen REDA para 2027. La opción censal, el plazo transitorio y la vigencia del RDL 43/2026 deben comprobarse antes de acogerse. Esta función no opta ni presenta declaraciones." });
    }
    throw new Error("Modo de cálculo no válido.");
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Invalid calculation input" }, 400);
  }
});
