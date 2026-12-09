import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const MAX_BODY_BYTES = 8192;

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

function finiteAmount(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100_000_000) {
    throw new Error(`Invalid ${field}`);
  }
  return value;
}

function parseDate(value: unknown, field: string): Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`Invalid ${field}`);
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error(`Invalid ${field}`);
  return date;
}

function ageInYears(firstRegistration: Date, purchase: Date): number {
  let years = purchase.getUTCFullYear() - firstRegistration.getUTCFullYear();
  const beforeAnniversary = purchase.getUTCMonth() < firstRegistration.getUTCMonth()
    || (purchase.getUTCMonth() === firstRegistration.getUTCMonth() && purchase.getUTCDate() < firstRegistration.getUTCDate());
  if (beforeAnniversary) years--;
  return Math.max(0, years);
}

function depreciation(firstRegistration: Date, purchase: Date): number {
  const factors = [1, 0.84, 0.67, 0.56, 0.47, 0.39, 0.34, 0.28, 0.24, 0.19, 0.17, 0.13, 0.10];
  for (let years = 1; years <= 12; years++) {
    const year = firstRegistration.getUTCFullYear() + years;
    const month = firstRegistration.getUTCMonth();
    const day = firstRegistration.getUTCDate();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const anniversary = new Date(Date.UTC(year, month, Math.min(day, lastDay)));
    if (purchase <= anniversary) return factors[years - 1];
  }
  return 0.10;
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
  const { data: userResult, error: authError } = await supabase.auth.getUser(authorization.slice(7));
  if (authError || !userResult.user) return reply({ error: "Invalid session" }, 401);

  const { data: profile, error: profileError } = await supabase
    .from("perfiles")
    .select("nivel, es_admin")
    .eq("id", userResult.user.id)
    .maybeSingle();
  if (profileError || !profile) return reply({ error: "Entitlement unavailable" }, 403);
  if (profile.nivel !== "premium" && profile.es_admin !== true) return reply({ error: "Premium subscription required" }, 403);
  if (profile.es_admin === true) {
    const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));
    const adminMfaVerified = !assuranceError && assurance?.currentLevel === "aal2";
    if (!adminMfaVerified) return reply({ error: "Administrator MFA required", mfa_required: true }, 403);
  }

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
      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        return reply({ error: "Request too large" }, 413);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const raw = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply({ error: "Invalid request" }, 400);
    input = parsed as Record<string, unknown>;
  } catch {
    return reply({ error: "Invalid JSON request" }, 400);
  }

  try {
    const purchase = parseDate(input.purchaseDate, "purchaseDate");
    const registration = parseDate(input.registrationDate, "registrationDate");
    if (!purchase) throw new Error("Purchase date is required");
    if (purchase.getUTCFullYear() !== 2026) return reply({ status: "review_required", message: "Las tablas fiscales integradas corresponden al ejercicio 2026. Para otra fecha de devengo hay que consultar las tablas oficiales de ese año; no se calculará con una tabla desactualizada." }, 422);
    if (registration && registration > purchase) throw new Error("Registration date cannot be after purchase date");

    const seller = input.seller;
    const operation = input.operation;
    const region = input.region;
    const vehicleClass = input.vehicleClass;
    if (seller !== "particular" || operation !== "compraventa" || region !== "andalucia") {
      return reply({
        status: "review_required",
        message: "Este endpoint solo calcula compraventas entre particulares con competencia tributaria de Andalucía. Revisa IVA, ISD u otra comunidad con un profesional.",
      }, 422);
    }
    if (!["turismo", "todoterreno", "motocicleta"].includes(String(vehicleClass))) {
      return reply({
        status: "review_required",
        message: "Esta clase de vehículo necesita una regla específica que no está configurada en este simulador. No se genera una cuota automática.",
      }, 422);
    }

    const price = finiteAmount(input.price, "price");
    const declared = finiteAmount(input.declared, "declared");
    const tableDirect = finiteAmount(input.tableDirect, "tableDirect");
    const tableInitial = finiteAmount(input.tableInitial, "tableInitial");
    const adminValue = finiteAmount(input.adminValue, "adminValue");
    const cvf = finiteAmount(input.cvf, "cvf");
    const environmental = input.environmental;
    if (!["particular", "taxi", "alquiler", "autoescuela", "industrial", "desconocido"].includes(String(input.previousUse))) throw new Error("Invalid previousUse");
    if (!["normal", "danos", "siniestro", "baja", "sinmatricula"].includes(String(input.vehicleCondition))) throw new Error("Invalid vehicleCondition");
    if (typeof input.tableConsulted !== "boolean" || typeof input.hasCharges !== "boolean" || typeof input.relatedParties !== "boolean" || typeof input.specialUseOver6Months !== "boolean") throw new Error("Invalid boolean input");
    if (!["sin", "b", "c", "eco", "cero"].includes(String(environmental))) throw new Error("Invalid environmental label");

    let age: number | null = null;
    let table = tableDirect;
    let appliedDepreciation: number | null = null;
    if (!table && tableInitial > 0 && registration) {
      age = ageInYears(registration, purchase);
      appliedDepreciation = depreciation(registration, purchase);
      const qualifyingUse = ["taxi", "alquiler", "autoescuela"].includes(String(input.previousUse)) && input.specialUseOver6Months === true;
      if (qualifyingUse) appliedDepreciation *= 0.70;
      table = Math.round(tableInitial * appliedDepreciation * 100) / 100;
    } else if (registration) {
      age = ageInYears(registration, purchase);
    }

    const candidates = [
      { name: "Precio real del contrato", value: price },
      { name: "Valor declarado en la autoliquidación", value: declared },
      { name: "Valor fiscal oficial de tablas / ATRIAN", value: table },
      { name: "Valor fiscal individual fijado por la Administración", value: adminValue },
    ].filter((candidate) => candidate.value > 0);
    if (!candidates.length) throw new Error("Introduce al menos un importe para calcular la base");
    const base = Math.max(...candidates.map((candidate) => candidate.value));
    const selected = candidates.filter((candidate) => candidate.value === base).map((candidate) => candidate.name);

    const zeroEmissionEligible = environmental === "cero" && ["turismo", "motocicleta"].includes(String(vehicleClass));
    const highPowerEligible = ["turismo", "todoterreno"].includes(String(vehicleClass)) && cvf > 15;
    const rate = zeroEmissionEligible ? 0.01 : highPowerEligible ? 0.08 : 0.04;
    const rateReason = zeroEmissionEligible
      ? "Tipo reducido del 1 %: vehículo de turismo, ciclomotor o motocicleta clasificado oficialmente 0 emisiones."
      : highPowerEligible
        ? "Tipo incrementado del 8 %: turismo o todoterreno con potencia fiscal superior a 15 CVF."
        : "Tipo general del 4 % para bienes muebles.";

    const warnings: string[] = [];
    if (!zeroEmissionEligible && ["turismo", "todoterreno"].includes(String(vehicleClass)) && cvf <= 0) warnings.push("Falta la potencia fiscal CVF: no se puede descartar el tipo incrementado del 8 % para turismos y todoterrenos que superen 15 CVF.");
    if (tableDirect > 0) warnings.push("El valor final de tablas/ATRIAN se ha introducido manualmente. El servidor no consulta ATRIAN ni verifica automáticamente que el importe corresponda a la versión exacta del vehículo.");
    else if (tableInitial > 0 && registration) warnings.push("El precio inicial de tablas se ha introducido manualmente. El servidor aplica la depreciación, pero no coteja automáticamente marca, modelo y versión con el anexo oficial.");
    if (adminValue > 0) warnings.push("La valoración administrativa individual se ha introducido manualmente; comprueba que corresponde a este vehículo y a la fecha de devengo.");
    if (!input.tableConsulted) warnings.push("No se ha confirmado la consulta de las tablas/valoración oficial. La base no queda validada.");
    if (!table && !adminValue) warnings.push("Falta el valor fiscal oficial de tablas/ATRIAN o una valoración administrativa individual.");
    if (!registration) warnings.push("Falta la fecha de primera matriculación; no se ha podido contrastar la antigüedad ni depreciar el valor inicial de tablas.");
    if (tableInitial > 0 && !tableDirect && !registration) warnings.push("Se ha recibido un precio inicial de tablas, pero no se ha aplicado depreciación por falta de fecha de matriculación.");
    if (input.previousUse !== "particular") warnings.push("El uso previo del vehículo puede modificar la valoración; comprueba las instrucciones y acredita el uso exclusivo si solicitas una reducción.");
    if (input.specialUseOver6Months === true && !["taxi", "alquiler", "autoescuela"].includes(String(input.previousUse))) warnings.push("La reducción adicional del 70 % solo se contempla para taxi/autotaxi, autoescuela o alquiler sin conductor, con dedicación exclusiva durante más de seis meses desde la primera matriculación.");
    if (input.specialUseOver6Months === true && tableDirect > 0) warnings.push("Se ha introducido un valor final de tablas/ATRIAN: no se aplica otra reducción del 70 % para evitar duplicar una depreciación que debe estar incorporada en el valor final.");
    if (["taxi", "alquiler", "autoescuela"].includes(String(input.previousUse)) && input.specialUseOver6Months !== true) warnings.push("No se ha aplicado el coeficiente adicional del 70 % porque no se ha confirmado la dedicación exclusiva durante más de seis meses desde la primera matriculación.");
    if (input.vehicleCondition !== "normal") warnings.push("El estado especial del vehículo exige revisar la valoración y aportar prueba técnica; no se ha aplicado una reducción automática.");
    if (input.hasCharges === true) warnings.push("Las deudas o financiación pendiente no se descuentan automáticamente de la base imponible.");
    if (input.relatedParties === true) warnings.push("La vinculación entre las partes requiere comprobar las reglas de valoración y la documentación.");

    const tax = Math.round(base * rate * 100) / 100;
    return reply({
      status: "calculated",
      base,
      tax,
      rate,
      ratePercent: rate * 100,
      rateReason,
      selected,
      tableValue: table,
      ageYears: age,
      depreciationFactor: appliedDepreciation,
      warnings,
      ruleset: "Andalucía · compraventa de determinados vehículos usados · comprobación obligatoria en ATRIAN",
    });
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Invalid calculation data" }, 400);
  }
});
