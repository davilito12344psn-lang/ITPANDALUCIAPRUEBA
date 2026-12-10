import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const SITE_ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_PUBLIC_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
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

function isOlderThanYears(firstRegistration: Date, purchase: Date, years: number): boolean {
  const targetYear = firstRegistration.getUTCFullYear() + years;
  const month = firstRegistration.getUTCMonth();
  const day = firstRegistration.getUTCDate();
  const lastDay = new Date(Date.UTC(targetYear, month + 1, 0)).getUTCDate();
  const anniversary = new Date(Date.UTC(targetYear, month, Math.min(day, lastDay)));
  return purchase > anniversary;
}

function isAtLeastYears(firstRegistration: Date, purchase: Date, years: number): boolean {
  const targetYear = firstRegistration.getUTCFullYear() + years;
  const month = firstRegistration.getUTCMonth();
  const day = firstRegistration.getUTCDate();
  const lastDay = new Date(Date.UTC(targetYear, month + 1, 0)).getUTCDate();
  const anniversary = new Date(Date.UTC(targetYear, month, Math.min(day, lastDay)));
  return purchase >= anniversary;
}

function depreciation(firstRegistration: Date, purchase: Date, vehicleClass: string): number {
  // Orden HAC/1501/2025, Anexo IV: autocaravanas/campers tienen una escala propia.
  const camperFactors = [1, 0.87, 0.77, 0.71, 0.65, 0.59, 0.53, 0.48, 0.43, 0.38, 0.33, 0.29, 0.25, 0.22, 0.19, 0.16, 0.14, 0.12, 0.10];
  const standardFactors = [1, 0.84, 0.67, 0.56, 0.47, 0.39, 0.34, 0.28, 0.24, 0.19, 0.17, 0.13, 0.10];
  const factors = vehicleClass === "autocaravana" ? camperFactors : standardFactors;
  for (let years = 1; years <= factors.length; years++) {
    const year = firstRegistration.getUTCFullYear() + years;
    const month = firstRegistration.getUTCMonth();
    const day = firstRegistration.getUTCDate();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const anniversary = new Date(Date.UTC(year, month, Math.min(day, lastDay)));
    if (purchase <= anniversary) return factors[years - 1];
  }
  return factors[factors.length - 1];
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
  if (profile.es_admin === true) {
    const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));
    const adminMfaVerified = !assuranceError && assurance?.currentLevel === "aal2";
    if (!adminMfaVerified) return reply({ error: "Administrator MFA required", mfa_required: true }, 403);
  }
  const { data: moduleAllowed, error: moduleAccessError } = await supabase.rpc("puede_usar_modulo", { p_module_key: "itp_vehiculos" });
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
    const region = String(input.region ?? "");
    const foralTerritory = String(input.foralTerritory ?? "");
    const acquirerType = String(input.acquirerType ?? "persona-fisica");
    const buyerRevender = input.buyerRevender === true;
    const buyerForResale = input.buyerForResale === true;
    const buyerCannotApplyREBU = input.buyerCannotApplyREBU === true;
    const vehicleClass = String(input.vehicleClass ?? "");
    const allowedRegions = ["andalucia","aragon","asturias","baleares","canarias","cantabria","castilla-la-mancha","castilla-y-leon","cataluna","extremadura","galicia","la-rioja","madrid","murcia","navarra","pais-vasco","comunitat-valenciana","ceuta","melilla"];
    const allowedClasses = ["turismo","todoterreno","motocicleta","ciclomotor","mixto","comercial","camion","autocaravana","otro"];
    if (seller !== "particular" || operation !== "compraventa") {
      return reply({ status: "review_required", message: "Este motor Premium calcula únicamente compraventas onerosas entre particulares. Si el vendedor actúa como empresario, revisa IVA o el régimen especial aplicable; donaciones y herencias tributan por ISD." }, 422);
    }
    if (!allowedRegions.includes(region)) return reply({ status: "review_required", message: "No se ha identificado una jurisdicción fiscal válida. Selecciona la residencia habitual o domicilio fiscal correcto del adquirente." }, 422);
    if (!allowedClasses.includes(vehicleClass)) return reply({ status: "review_required", message: "La clase tributaria del vehículo no está reconocida por el motor. No se generará una cuota automática." }, 422);
    if (vehicleClass === "otro") return reply({status:"review_required",message:"La clase seleccionada es demasiado genérica para aplicar una regla autonómica segura. Identifica la categoría exacta del vehículo en la ficha técnica o solicita revisión."},422);
    if (!["persona-fisica","persona-juridica","no-residente"].includes(acquirerType)) throw new Error("Invalid acquirerType");
    if (acquirerType === "no-residente") return reply({status:"review_required",message:"Los adquirentes no residentes pueden quedar sujetos a reglas de competencia y presentación distintas. Este motor no aplicará automáticamente una comunidad autónoma sin verificar el punto de conexión internacional."},422);
    if (region === "pais-vasco" && !["alava","bizkaia","gipuzkoa"].includes(foralTerritory)) return reply({status:"review_required",message:"Selecciona el territorio histórico del País Vasco (Álava, Bizkaia o Gipuzkoa) para aplicar su norma foral."},422);
    

    const price = finiteAmount(input.price, "price");
    const declared = finiteAmount(input.declared, "declared");
    const tableDirect = finiteAmount(input.tableDirect, "tableDirect");
    let tableInitial = finiteAmount(input.tableInitial, "tableInitial");
    const adminValue = finiteAmount(input.adminValue, "adminValue");
    const cvf = finiteAmount(input.cvf, "cvf");
    const engineCc = finiteAmount(input.engineCc ?? 0, "engineCc");
    const engineKw = finiteAmount(input.engineKw ?? 0, "engineKw");
    const grossWeightKg = finiteAmount(input.grossWeightKg ?? 0, "grossWeightKg");
    const engineType = String(input.engineType ?? "otro");
    const isHistorical = input.isHistorical === true;
    const economicActivity = input.economicActivity === true;
    const endOfLife = input.endOfLife === true;
    const environmental = input.environmental;
    if (!["gasolina","diesel","hibrido","phev","electrico","glp","otro"].includes(engineType)) throw new Error("Invalid engineType");
    if (buyerForResale && (!buyerRevender || endOfLife || vehicleClass === "otro" || engineType === "otro")) return reply({status:"review_required",message:"La exención provisional exige un vehículo usado con motor mecánico para circular por carretera, adquirido por un empresario dedicado habitualmente a su compraventa para revenderlo y no destinado al achatarramiento. Si el tipo de motor está clasificado como otro, se requiere revisión manual antes de aplicar la exención."},422);
    
    if (!["particular", "taxi", "alquiler", "autoescuela", "industrial", "desconocido"].includes(String(input.previousUse))) throw new Error("Invalid previousUse");
    if (!["normal", "danos", "siniestro", "baja", "sinmatricula"].includes(String(input.vehicleCondition))) throw new Error("Invalid vehicleCondition");
    if (typeof input.tableConsulted !== "boolean" || typeof input.hasCharges !== "boolean" || typeof input.relatedParties !== "boolean" || typeof input.specialUseOver6Months !== "boolean") throw new Error("Invalid boolean input");
    if (!["sin", "b", "c", "eco", "cero"].includes(String(environmental))) throw new Error("Invalid environmental label");

    let verifiedBoeSelection = false;
    let verifiedBoeVehicle: Record<string, unknown> | null = null;
    if (input.vehicleTableId !== undefined && input.vehicleTableId !== null && input.vehicleTableId !== "") {
      const id = typeof input.vehicleTableId === "number" ? input.vehicleTableId : Number(input.vehicleTableId);
      if (!Number.isSafeInteger(id) || id <= 0) throw new Error("La selección del vehículo del BOE no es válida. Vuelve a buscar el modelo.");
      if (!SUPABASE_SERVICE_ROLE_KEY) return reply({status:"review_required",message:"La verificación segura de la selección BOE no está disponible. Introduce el valor fiscal manualmente o inténtalo más tarde."},503);
      const service = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
      const {data: boeRow, error: boeError} = await service.from("vehicle_price_tables_2026")
        .select("id,brand,model_type,commercial_start,commercial_end,engine_cc,cylinders,engine_type,power_kw,cvf,power_cv,value_eur,source_reference,source_annex")
        .eq("id", id).maybeSingle();
      if (boeError || !boeRow || boeRow.source_reference !== "BOE-A-2025-26357" || boeRow.source_annex !== "I") {
        return reply({status:"review_required",message:"No se ha podido verificar la versión seleccionada contra el catálogo oficial del BOE. Vuelve a realizar la búsqueda."},422);
      }
      const expectedFuel: Record<string, string> = {
        G: "gasolina", D: "diesel", M: "otro", S: "glp", Elc: "electrico",
        H: "otro", PHEV: "phev", GyE: "hibrido", DyE: "hibrido", SyE: "glp"
      };
      const mismatches = [
        [engineCc, boeRow.engine_cc, "cilindrada"],
        [engineKw, boeRow.power_kw === null ? 0 : Number(boeRow.power_kw), "potencia kW"],
        [cvf, boeRow.cvf === null ? 0 : Number(boeRow.cvf), "potencia fiscal CVF"]
      ].filter(([provided, official]) => Number(provided) > 0 && Number(official) > 0 && Number(provided) !== Number(official));
      if (expectedFuel[String(boeRow.engine_type)] && engineType !== expectedFuel[String(boeRow.engine_type)]) {
        mismatches.push([engineType, expectedFuel[String(boeRow.engine_type)], "combustible/tecnología"]);
      }
      if (mismatches.length) return reply({status:"review_required",message:"Los datos técnicos introducidos no coinciden con la versión oficial seleccionada (" + mismatches.map(x => x[2]).join(", ") + "). Comprueba la ficha técnica y selecciona la versión correcta."},422);
      verifiedBoeSelection = true;
      verifiedBoeVehicle = {id:boeRow.id,brand:boeRow.brand,modelType:boeRow.model_type,value2026:boeRow.value_eur};
      if (!tableDirect) tableInitial = Number(boeRow.value_eur);
    }

    if (!tableDirect && tableInitial > 0 && !registration) {
      return reply({ status: "review_required", message: "La fecha de primera matriculación es obligatoria cuando utilizas el precio medio inicial del BOE, porque el Anexo IV exige aplicar la depreciación por años de uso. Introduce esa fecha o aporta un valor final ya depreciado." }, 422);
    }

    let age: number | null = null;
    let table = tableDirect;
    let appliedDepreciation: number | null = null;
    if (!table && tableInitial > 0 && registration) {
      age = ageInYears(registration, purchase);
      appliedDepreciation = depreciation(registration, purchase, vehicleClass);
      const qualifyingUse = ["taxi", "alquiler", "autoescuela"].includes(String(input.previousUse)) && input.specialUseOver6Months === true;
      if (qualifyingUse) appliedDepreciation *= 0.70;
      table = Math.round(tableInitial * appliedDepreciation * 100) / 100;
    } else if (registration) {
      age = ageInYears(registration, purchase);
    }

    const candidates = [
      { name: "Precio real del contrato", value: price },
      { name: "Valor declarado en la autoliquidación", value: declared },
      { name: "Valor fiscal oficial de tablas / valoración autonómica", value: table },
      { name: "Valor fiscal individual fijado por la Administración", value: adminValue },
    ].filter((candidate) => candidate.value > 0);
    if (!candidates.length) throw new Error("Introduce al menos un importe para calcular la base");
    const base = Math.max(...candidates.map((candidate) => candidate.value));
    const selected = candidates.filter((candidate) => candidate.value === base).map((candidate) => candidate.name);

    const generalRates: Record<string, number> = {
      "andalucia":0.04,"aragon":0.04,"asturias":0.04,"baleares":0.04,"canarias":0.055,
      "cantabria":0.06,"castilla-la-mancha":0.06,"castilla-y-leon":0.05,"cataluna":0.05,
      "extremadura":0.06,"galicia":0.03,"la-rioja":0.04,"madrid":0.04,"murcia":0.04,
      "navarra":0.04,"pais-vasco":0.04,"comunitat-valenciana":0.06,"ceuta":0.04,"melilla":0.04
    };
    const legal: Record<string, {basis:string; url:string; name:string}> = {
      "andalucia":{basis:"Ley 5/2021, arts. 46 y 47",url:"https://www.boe.es/buscar/act.php?id=BOE-A-2021-17915",name:"Andalucía"},
      "aragon":{basis:"Decreto Legislativo 1/2005, art. 121-6",url:"https://www.boe.es/buscar/act.php?id=BOA-d-2005-90006",name:"Aragón"},
      "asturias":{basis:"Decreto Legislativo 2/2014, art. 32 (texto consolidado)",url:"https://www.boe.es/buscar/act.php?id=BOE-A-2015-945&p=20251231&tn=1",name:"Principado de Asturias"},
      "baleares":{basis:"Decreto Legislativo 1/2014, art. 14 (texto consolidado)",url:"https://www.boe.es/buscar/act.php?id=BOE-A-2014-6925&p=20260613&tn=1",name:"Illes Balears"},
      "canarias":{basis:"Decreto Legislativo 1/2009, art. 38-ter y tipo general de bienes muebles",url:"https://www.boe.es/buscar/act.php?id=BOC-j-2009-90008",name:"Canarias"},
      "cantabria":{basis:"Decreto Legislativo 62/2008, art. 11, redacción Ley 3/2024",url:"https://www.boe.es/buscar/act.php?id=BOCT-c-2008-90028",name:"Cantabria"},
      "castilla-la-mancha":{basis:"Ley 8/2013, art. 20",url:"https://www.boe.es/eli/es-cm/l/2013/11/21/8/con/20210512",name:"Castilla-La Mancha"},
      "castilla-y-leon":{basis:"Decreto Legislativo 1/2013, arts. 24 y 25",url:"https://www.boe.es/buscar/act.php?id=BOCL-h-2013-90254",name:"Castilla y León"},
      "cataluna":{basis:"Decreto Legislativo 1/2024, arts. 641-1 y 683-6 (texto consolidado)",url:"https://www.boe.es/buscar/act.php?id=BOE-A-2024-6951",name:"Cataluña"},
      "extremadura":{basis:"Decreto Legislativo 1/2018, arts. 37 y 45",url:"https://www.boe.es/buscar/act.php?id=BOE-A-2018-8159&p=20260804&tn=1",name:"Extremadura"},
      "galicia":{basis:"Decreto Legislativo 1/2011, art. 14, Uno.2 y Seis",url:"https://www.boe.es/buscar/act.php?id=BOE-A-2011-18161",name:"Galicia"},
      "la-rioja":{basis:"Ley 10/2017, art. 44.2",url:"https://www.boe.es/buscar/act.php?id=BOE-A-2017-13750&p=20261029&tn=1",name:"La Rioja"},
      "madrid":{basis:"Real Decreto Legislativo 1/1993, art. 11.1 (tipo estatal supletorio para bienes muebles)",url:"https://www.boe.es/buscar/act.php?id=BOE-A-1993-25359",name:"Comunidad de Madrid"},
      "murcia":{basis:"Decreto Legislativo 1/2010, art. 6.10",url:"https://www.boe.es/buscar/act.php?id=BOE-A-2011-10542",name:"Región de Murcia"},
      "navarra":{basis:"Decreto Foral Legislativo 129/1999, tipo de bienes muebles y exención 23",url:"https://www.boe.es/buscar/act.php?id=BON-n-1999-90001&p=20260420&tn=0",name:"Comunidad Foral de Navarra"},
      "comunitat-valenciana":{basis:"Ley 13/1997, art. 13.Tres.3, texto consolidado 10-08-2026",url:"https://www.boe.es/eli/es-vc/l/1997/12/23/13/con/20260810",name:"Comunitat Valenciana"},
      "ceuta":{basis:"Real Decreto Legislativo 1/1993, art. 11.1",url:"https://www.boe.es/buscar/act.php?id=BOE-A-1993-25359",name:"Ceuta"},
      "melilla":{basis:"Real Decreto Legislativo 1/1993, art. 11.1",url:"https://www.boe.es/buscar/act.php?id=BOE-A-1993-25359",name:"Melilla"}
    };
    const foralLegal: Record<string, {basis:string; url:string; name:string}> = {
      "alava":{basis:"Norma Foral 11/2003, art. 43 y FAQ oficial de Hacienda de Álava (tipo 4 % para vehículos usados)",url:"https://web.araba.eus/es/hacienda/impuestos/preguntas-frecuentes-impuesto-transmisiones-y-actos-juridicos-documentados",name:"Álava"},
      "bizkaia":{basis:"Norma Foral 1/2011, art. 13.d (tipo general 4 % para bienes muebles)",url:"https://www.bizkaia.eus/documents/880307/15187815/ca_1_2011.pdf",name:"Bizkaia"},
      "gipuzkoa":{basis:"Norma Foral 18/1987, art. 11.1.d (tipo general 4 % para bienes muebles)",url:"https://www.gipuzkoa.eus/es/web/ogasuna/impuestos/modelo/620",name:"Gipuzkoa"}
    };
    const legalInfo = region === "pais-vasco" ? foralLegal[foralTerritory] : legal[region];
    let legalBasis = legalInfo.basis;
    let sourceUrl = legalInfo.url;
    let rate = generalRates[region];
    let fixed: number | null = null;
    let minimum: number | null = null;
    let ruleId = "GENERAL";
    let rateReason = "Tipo general de transmisión de bienes muebles de la jurisdicción seleccionada.";
    let filingExempt = false;
    const needsAge = ["aragon","canarias","cantabria","cataluna","galicia","murcia","navarra","comunitat-valenciana"].includes(region);
    if (needsAge && age === null) return reply({status:"review_required",message:"Esta comunidad tiene reglas especiales por antigüedad. Introduce la fecha de primera matriculación para descartar o aplicar correctamente esas reglas."},422);
    const isCar = ["turismo","todoterreno"].includes(vehicleClass);
    const isMotorcycle = ["motocicleta","ciclomotor"].includes(vehicleClass);
    const isTransport = ["turismo","todoterreno","motocicleta","ciclomotor","mixto","comercial","camion","autocaravana"].includes(vehicleClass);
    const requireCc = (message:string) => engineCc > 0 ? null : reply({status:"review_required",message},422);

    if (region === "andalucia") {
      if (environmental === "cero" && ["turismo","motocicleta","ciclomotor"].includes(vehicleClass)) {
        rate = 0.01; ruleId = "AN-ZERO-EMISIONES"; rateReason = "Tipo reducido del 1 % para turismo, ciclomotor o motocicleta con categoría ambiental oficial 0 emisiones.";
      } else if (isCar) {
        if (cvf <= 0) return reply({status:"review_required",message:"Falta la potencia fiscal CVF. No se puede descartar el tipo incrementado del 8 % para turismos y todoterrenos superiores a 15 CVF."},422);
        if (cvf > 15) { rate = 0.08; ruleId = "AN-CVF-OVER-15"; rateReason = "Tipo incrementado del 8 % para turismo o todoterreno con potencia fiscal superior a 15 CVF."; }
      }
    } else if (region === "aragon" && registration !== null && isOlderThanYears(registration, purchase, 10) && isTransport) {
      const missing = requireCc("Aragón aplica cuotas específicas a determinados vehículos de más de 10 años. Introduce la cilindrada exacta.");
      if (missing) return missing;
      if (engineCc <= 1000) { fixed = 0; ruleId = "AR-OLD-1000"; rateReason = "Cuota fija de 0 € para vehículo de más de 10 años y hasta 1.000 cc (art. 121-6)."; }
      else if (engineCc <= 1500) { fixed = 20; ruleId = "AR-OLD-1500"; rateReason = "Cuota fija de 20 € para vehículo de más de 10 años y hasta 1.500 cc."; }
      else if (engineCc <= 2000) { fixed = 30; ruleId = "AR-OLD-2000"; rateReason = "Cuota fija de 30 € para vehículo de más de 10 años y hasta 2.000 cc."; }
    } else if (region === "asturias" && isCar) {
      if (cvf <= 0) return reply({status:"review_required",message:"Falta la potencia fiscal CVF, necesaria para descartar el tipo incrementado asturiano del 8 %."},422);
      if (cvf > 15) { rate = 0.08; ruleId = "AS-CVF-OVER-15"; rateReason = "Tipo incrementado del 8 % para turismos y todoterrenos superiores a 15 CVF."; }
    } else if (region === "baleares") {
      if (vehicleClass === "ciclomotor") { filingExempt = true; rate = 0; ruleId = "IB-CICLOMOTOR-NO-RETURN"; rateReason = "Tipo del 0 % para ciclomotores; la norma también exime de presentar autoliquidación."; }
      else if (environmental === "cero") { rate = 0; ruleId = "IB-ZERO-EMISSION"; rateReason = "Tipo específico del 0 % para vehículos con distintivo ambiental DGT 0 emisiones."; }
      else if (environmental === "eco" && isCar && cvf <= 0) return reply({status:"review_required",message:"Falta la potencia fiscal CVF. En Illes Balears debe comprobarse si el vehículo ECO también supera 15 CVF y queda afectado por el tipo incrementado del 8 %."},422);
      else if (environmental === "eco" && isCar && cvf > 15) return reply({status:"review_required",message:"El vehículo ECO supera 15 CVF y concurren dos tipos específicos en la norma balear (2 % ECO y 8 % por potencia). Se requiere verificar la aplicación preferente antes de calcular."},422);
      else if (environmental === "eco") { rate = 0.02; ruleId = "IB-ECO-2"; rateReason = "Tipo específico del 2 % para vehículos con distintivo ambiental DGT ECO."; }
      else if (isCar) {
        if (cvf <= 0) return reply({status:"review_required",message:"Falta la potencia fiscal CVF, necesaria para descartar el tipo incrementado balear del 8 %."},422);
        if (cvf > 15) { rate = 0.08; ruleId = "IB-CVF-OVER-15"; rateReason = "Tipo incrementado del 8 % para turismos y todoterrenos superiores a 15 CVF."; }
      }
    } else if (region === "canarias" && vehicleClass === "turismo" && registration !== null && isOlderThanYears(registration, purchase, 10) && !isHistorical) {
      const missing = requireCc("Canarias aplica cuotas fijas a turismos de más de 10 años. Introduce la cilindrada exacta.");
      if (missing) return missing;
      if (engineCc <= 1000) { fixed = 40; ruleId = "CN-OLD-1000"; rateReason = "Cuota fija de 40 € para turismo no histórico de más de 10 años y hasta 1.000 cc."; }
      else if (engineCc <= 1500) { fixed = 70; ruleId = "CN-OLD-1500"; rateReason = "Cuota fija de 70 € para turismo no histórico de más de 10 años y hasta 1.500 cc."; }
      else if (engineCc <= 2000) { fixed = 115; ruleId = "CN-OLD-2000"; rateReason = "Cuota fija de 115 € para turismo no histórico de más de 10 años y hasta 2.000 cc."; }
    } else if (region === "cantabria") {
      if (isCar && registration !== null && isOlderThanYears(registration, purchase, 10) && !isHistorical) {
        const missing = requireCc("Cantabria aplica cuotas mínimas a turismos/todoterrenos de más de 10 años. Introduce la cilindrada exacta.");
        if (missing) return missing;
        if (engineCc <= 999) minimum = 45;
        else if (engineCc <= 1499) minimum = 60;
        else if (engineCc <= 1999) minimum = 90;
        if (minimum !== null) { ruleId = "CB-CAR-MINIMUM"; rateReason = "Cuota mínima autonómica de Cantabria para turismo/todoterreno de más de 10 años; se compara con el 6 % de la base y se aplica el mayor importe."; }
      } else if (vehicleClass === "comercial" && registration !== null && isAtLeastYears(registration, purchase, 5)) {
        const missing = requireCc("Cantabria aplica cuotas mínimas a vehículos comerciales/industriales por antigüedad y cilindrada. Introduce la cilindrada exacta.");
        if (missing) return missing;
        if (isOlderThanYears(registration!, purchase, 12)) minimum = engineCc <= 1499 ? 50 : engineCc <= 1999 ? 60 : 100;
        else if (isAtLeastYears(registration!, purchase, 8)) minimum = engineCc <= 1499 ? 95 : engineCc <= 1999 ? 115 : 265;
        else minimum = engineCc <= 1499 ? 190 : engineCc <= 1999 ? 265 : 340;
        ruleId = "CB-COMMERCIAL-MINIMUM"; rateReason = "Cuota mínima autonómica para vehículo comercial/industrial (excepto camión); se aplica el mayor entre el mínimo legal y el 6 % de la base.";
      } else if (isMotorcycle && registration !== null && !isAtLeastYears(registration, purchase, 1)) {
        if (engineType === "electrico") {
          if (engineKw <= 0) return reply({status:"review_required",message:"Cantabria exige potencia en kW para ciclomotores/motocicletas eléctricos matriculados durante su primer año."},422);
          const bands = [[2,66],[4,90],[6,120],[9,150],[12,180],[15,210],[20,240],[25,270],[30,342],[40,510],[55,720],[75,870],[90,1107],[Infinity,1200]];
          minimum = bands.find(b => engineKw <= b[0])![1];
        } else if (engineType === "gasolina") {
          const missing = requireCc("Cantabria aplica cuotas mínimas a ciclomotores/motocicletas de gasolina durante el primer año. Introduce la cilindrada exacta.");
          if (missing) return missing;
          const bands = [[50,48],[75,60],[125,84],[150,90],[200,102],[250,120],[350,168],[450,210],[550,234],[750,384],[1000,576],[1200,726],[Infinity,918]];
          minimum = bands.find(b => engineCc <= b[0])![1];
        } else {
          return reply({status:"review_required",message:"La tabla específica de Cantabria para el primer año solo permite clasificar automáticamente motores de gasolina y eléctricos. Para diésel, híbridos, GLP u otras tecnologías se requiere revisión manual."},422);
        }
        ruleId = "CB-MOTO-FIRST-YEAR"; rateReason = "Cuota mínima del primer año para ciclomotores/motocicletas de gasolina o eléctricos según cilindrada o potencia; se compara con el 6 % de la base.";
      }
    } else if (region === "castilla-y-leon" && isCar) {
      if (cvf <= 0) return reply({status:"review_required",message:"Falta la potencia fiscal CVF, necesaria para descartar el tipo incrementado castellano-leonés del 8 %."},422);
      if (cvf > 15) { rate = 0.08; ruleId = "CL-CVF-OVER-15"; rateReason = "Tipo incrementado del 8 % para turismo o todoterreno con más de 15 CVF."; }
    } else if (region === "cataluna") {
      if (vehicleClass === "ciclomotor") { filingExempt = true; ruleId = "CT-MOPED-NO-RETURN"; rate = 0; rateReason = "Los ciclomotores no están obligados a presentar autoliquidación en Cataluña."; }
      else if (registration !== null && isAtLeastYears(registration, purchase, 10) && !isHistorical) {
        const preDepValue = tableInitial > 0 ? tableInitial : 0;
        if (preDepValue <= 0) return reply({status:"review_required",message:"Cataluña exime de presentar autoliquidación a vehículos de 10 o más años salvo históricos o valor sin depreciación igual o superior a 40.000 €. Introduce el precio medio oficial del primer año para comprobar ese umbral."},422);
        if (preDepValue < 40000) { filingExempt = true; rate = 0; ruleId = "CT-10Y-NO-RETURN"; rateReason = "Vehículo de 10 o más años y valor oficial sin depreciación inferior a 40.000 €: no existe obligación de presentar autoliquidación."; }
        else if (environmental === "cero") { rate = 0; ruleId = "CT-ZERO-EMISSION"; legalBasis = "Decreto-ley 5/2025, art. 5, que modifica el art. 641-1.4 del Decreto Legislativo 1/2024: tipo 0 % para vehículos con distintivo 0 emisiones; la autoliquidación sigue siendo obligatoria."; sourceUrl = "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-10270"; rateReason = "Tipo del 0 % para vehículo con distintivo DGT 0 emisiones; al no aplicarse la exención de presentación, debe autoliquidarse."; }
      } else if (environmental === "cero") { rate = 0; ruleId = "CT-ZERO-EMISSION"; legalBasis = "Decreto-ley 5/2025, art. 5, que modifica el art. 641-1.4 del Decreto Legislativo 1/2024: tipo 0 % para vehículos con distintivo 0 emisiones; la autoliquidación sigue siendo obligatoria."; sourceUrl = "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-10270"; rateReason = "Tipo del 0 % para vehículo con distintivo DGT 0 emisiones; debe presentarse la autoliquidación."; }
    } else if (region === "extremadura" && vehicleClass === "comercial" && economicActivity) {
      if (grossWeightKg <= 0) return reply({status:"review_required",message:"Para aplicar el 4 % de Extremadura es imprescindible acreditar que el vehículo comercial/industrial ligero no supera 3.500 kg de MMA."},422);
      if (grossWeightKg <= 3500) { rate = 0.04; ruleId = "EX-LIGHT-COMMERCIAL-ECONOMIC"; legalBasis = "Decreto Legislativo 1/2018, art. 45: tipo reducido del 4 % para vehículos comerciales e industriales ligeros usados de hasta 3.500 kg afectos a actividad económica."; rateReason = "Tipo reducido del 4 % para vehículo comercial/industrial ligero usado de hasta 3.500 kg, adquirido por contribuyente con actividad económica y afecto a ella."; }
    } else if (region === "galicia") {
      if (environmental === "cero") { rate = 0; ruleId = "GA-ZERO-EMISSION"; legalBasis = "Decreto Legislativo 1/2011, art. 14, apartado Seis: tipo 0 % para vehículos usados con distintivo ambiental 0 emisiones."; rateReason = "Tipo del 0 % para vehículo usado con categoría ambiental oficial 0 emisiones."; }
      else {
        rate = 0.03; ruleId = "GA-USED-LAND-TRANSPORT"; legalBasis = "Decreto Legislativo 1/2011, art. 14, apartado Seis: tipo específico del 3 % para medios de transporte terrestre usados."; rateReason = "Tipo específico del 3 % para medios de transporte terrestre usados en Galicia.";
        if (isCar && registration !== null && isAtLeastYears(registration, purchase, 15)) {
          const missing = requireCc("Galicia aplica cuota fija a turismos/todoterrenos con 15 o más años. Introduce la cilindrada exacta.");
          if (missing) return missing;
          if (engineCc <= 1199) { fixed = 22; ruleId = "GA-OLD-1199"; rateReason = "Cuota fija de 22 € para turismo/todoterreno con 15 o más años y hasta 1.199 cc."; }
          else if (engineCc <= 1599) { fixed = 38; ruleId = "GA-OLD-1599"; rateReason = "Cuota fija de 38 € para turismo/todoterreno con 15 o más años y cilindrada de 1.200 a 1.599 cc."; }
        }
      }
    } else if (region === "murcia" && registration !== null && isOlderThanYears(registration, purchase, 12) && isTransport) {
      const missing = requireCc("Murcia aplica cuotas especiales a vehículos de más de 12 años. Introduce la cilindrada exacta.");
      if (missing) return missing;
      if (engineCc <= 1000) { filingExempt = true; rate = 0; ruleId = "MU-OLD-1000-NO-RETURN"; rateReason = "Vehículo de más de 12 años y hasta 1.000 cc: cuota cero y no existe obligación de presentar autoliquidación."; }
      else if (engineCc <= 1500) { fixed = 30; ruleId = "MU-OLD-1500"; rateReason = "Cuota fija de 30 € para vehículo de más de 12 años y 1.001-1.500 cc."; }
      else if (engineCc <= 2000) { fixed = 50; ruleId = "MU-OLD-2000"; rateReason = "Cuota fija de 50 € para vehículo de más de 12 años y 1.501-2.000 cc."; }
      else { fixed = 75; ruleId = "MU-OLD-OVER-2000"; rateReason = "Cuota fija de 75 € para vehículo de más de 12 años y más de 2.000 cc."; }
    } else if (region === "navarra") {
      if (vehicleClass === "ciclomotor") { filingExempt = true; rate = 0; ruleId = "NA-MOPED-EXEMPT"; rateReason = "La transmisión de ciclomotores está exenta en Navarra."; }
      else if (["motocicleta","turismo","todoterreno"].includes(vehicleClass) && registration !== null && isAtLeastYears(registration, purchase, 10) && !isHistorical && base < 40000) { filingExempt = true; rate = 0; ruleId = "NA-10Y-EXEMPT"; rateReason = "Vehículo con 10 o más años, no histórico y base imponible inferior a 40.000 €: exención autonómica."; }
    } else if (region === "comunitat-valenciana") {
      if (endOfLife) { rate = 0.02; ruleId = "VC-END-OF-LIFE"; rateReason = "Tipo del 2 % para vehículo adquirido al final de su vida útil para valorización y eliminación conforme a la normativa de residuos."; }
      else if (isHistorical) return reply({status:"review_required",message:"La Comunitat Valenciana aplica el 8 % a los vehículos históricos que tengan la consideración de antigüedades conforme al artículo 19.Dos de la Ley 19/1991. El dato de vehículo histórico no permite determinar por sí solo esa condición; se requiere revisión documental antes de calcular."},422);
      else if (["turismo","todoterreno","mixto","motocicleta","ciclomotor"].includes(vehicleClass)) {
        if (registration !== null && !isOlderThanYears(registration, purchase, 5) && base < 20000 && engineCc <= 0 && engineType !== "electrico") return reply({status:"review_required",message:"La Comunitat Valenciana necesita la cilindrada para descartar el tipo incrementado del 8 % en vehículos de hasta 5 años. Introduce los cc de la ficha técnica."},422);
        const ageAtMostFiveYears = registration !== null && !isOlderThanYears(registration, purchase, 5);
        if (base >= 20000 || (ageAtMostFiveYears && engineCc > 2000)) { rate = 0.08; ruleId = "VC-HIGH-20K-OR-5Y-2000CC"; rateReason = "Tipo incrementado del 8 %: valor igual o superior a 20.000 € con independencia de la antigüedad, o antigüedad hasta 5 años y cilindrada superior a 2.000 cc."; }
        else if (registration !== null && !isHistorical && base < 20000 && isOlderThanYears(registration, purchase, 5)) {
          if (engineType === "electrico" || engineCc <= 0) return reply({status:"review_required",message:"La cuota fija valenciana para vehículos de más de 5 años y valor inferior a 20.000 € se determina por tramos de cilindrada. En vehículos eléctricos sin cilindrada térmica no debe asignarse automáticamente el tramo de hasta 1.500 cc; se requiere revisión de la clasificación aplicable."},422);
          const missing = requireCc("La Comunitat Valenciana aplica cuotas fijas a determinados vehículos de valor inferior a 20.000 € y más de 5 años. Introduce la cilindrada exacta.");
          if (missing) return missing;
          const older = isOlderThanYears(registration!, purchase, 12);
          if (["motocicleta","ciclomotor"].includes(vehicleClass)) {
            if (engineCc <= 250) fixed = older ? 10 : 30;
            else if (engineCc <= 550) fixed = older ? 20 : 60;
            else if (engineCc <= 750) fixed = older ? 35 : 90;
            else fixed = older ? 55 : 140;
          } else {
            if (engineCc <= 1500) fixed = older ? 40 : 120;
            else if (engineCc <= 2000) fixed = older ? 60 : 180;
            else fixed = older ? 140 : 280;
          }
          ruleId = older ? "VC-FIXED-OVER-12" : "VC-FIXED-5-12";
          rateReason = older ? "Cuota fija valenciana para vehículo no histórico, valor inferior a 20.000 € y antigüedad superior a 12 años." : "Cuota fija valenciana para vehículo no histórico, valor inferior a 20.000 € y antigüedad superior a 5 y hasta 12 años.";
        }
      }
    }

    if (region === "pais-vasco") {
      if (foralTerritory === "bizkaia" && buyerRevender && endOfLife && economicActivity) {
        if (!buyerCannotApplyREBU) return reply({status:"review_required",message:"Bizkaia contempla un tipo del 0 % para determinadas adquisiciones por revendedores destinadas al achatarramiento cuando no puede aplicarse REBU. Confirma documentalmente que no procede REBU o solicita revisión."},422);
        rate = 0; ruleId = "BI-VEHICLE-SCRAP-RESELLER-0"; legalBasis = "Norma Foral 1/2011, art. 13.f: tipo 0 % para transmisiones de particulares a revendedores de vehículos destinados al achatarramiento cuando se adquieren en el ejercicio de su actividad y no pueden aplicar REBU."; rateReason = "Tipo del 0 % de Bizkaia para la adquisición por empresario revendedor de vehículos destinados al achatarramiento, si se cumplen todos los requisitos de la Norma Foral.";
      } else {
        rate = 0.04; ruleId = "FORAL-MOVABLE-GENERAL-4"; rateReason = "Tipo foral general del 4 % para transmisión de bienes muebles en " + legalInfo.name + ".";
      }
    }
    if (region === "ceuta" || region === "melilla") {
      rate = 0.02;
      ruleId = "CE-ME-50-RESIDENCY-BONUS";
      legalBasis = "Real Decreto Legislativo 1/1993, art. 57 bis.3.c: bonificación del 50 % de la cuota TPO por transmisión de bienes muebles cuando el adquirente persona física tiene residencia habitual, o la persona jurídica domicilio fiscal, en Ceuta o Melilla.";
      sourceUrl = "https://www.boe.es/buscar/act.php?id=BOE-A-1993-25359";
      rateReason = "Tipo estatal del 4 % con bonificación legal del 50 % por residencia habitual del adquirente en Ceuta o Melilla (tipo efectivo 2 %).";
    }
    if (!filingExempt && buyerRevender && buyerForResale && !endOfLife && vehicleClass !== "otro" && engineType !== "otro") {
      const resaleLegal = region === "pais-vasco" && foralTerritory === "alava"
        ? {basis:"Norma Foral 11/2003 de Álava, art. 69.Uno.B.18.",url:"https://www.araba.eus/botha/Boletines/2003/043/2003_043_02488.pdf"}
        : region === "pais-vasco" && foralTerritory === "bizkaia"
          ? {basis:"Norma Foral 1/2011 de Bizkaia, art. 58.21",url:"https://www.bizkaia.eus/documents/880307/15187815/ca_1_2011.pdf?idioma=CA"}
          : region === "pais-vasco" && foralTerritory === "gipuzkoa"
            ? {basis:"Norma Foral 18/1987 de Gipuzkoa, art. 41.I.B.19.",url:"https://www.gipuzkoa.eus/documents/2456431/2854433/NF+18-1987+(2025).pdf/fd85880e-c8c0-641d-eead-3869889f88ad?t=1747374492563"}
            : region === "navarra"
              ? {basis:"Decreto Foral Legislativo 129/1999 de Navarra, art. 35.I.B.17.",url:"https://www.boe.es/buscar/act.php?id=BON-n-1999-90001"}
              : {basis:"Real Decreto Legislativo 1/1993, art. 45.I.B.17.",url:"https://www.boe.es/buscar/act.php?id=BOE-A-1993-25359"};
      rate = 0;
      ruleId = "USED-VEHICLE-RESELLER-RESALE-1Y";
      legalBasis = resaleLegal.basis + " Exención provisional para vehículos usados con motor mecánico adquiridos por empresarios dedicados habitualmente a su compraventa para revenderlos; debe justificarse la reventa dentro del año siguiente a la adquisición.";
      sourceUrl = resaleLegal.url;
      rateReason = "Exención provisional de ITP para adquisición por revendedor habitual con destino efectivo a reventa. Debe acreditarse la venta del vehículo dentro del año siguiente; si no se cumple, habrá que presentar la autoliquidación e ingresar la cuota e intereses de demora.";
    }
    if (ruleId === "USED-VEHICLE-RESELLER-RESALE-1Y") {
      return reply({status:"calculated",message:rateReason,rate:0,tax:0,base,ruleId,legalBasis,sourceUrl,jurisdiction:legalInfo.name,rateReason,filingExempt:false,filingRequired:true,provisionalExemption:true,resaleDeadlineMonths:12,selected:["Exención provisional para reventa"],warnings:["La cuota de ITP es cero por exención provisional, pero no debes interpretar esto como ausencia automática de trámite: presenta el modelo o documento de exención con cuota cero que exija la Hacienda competente para realizar el cambio de titularidad. En Cataluña, la Agencia Tributaria exige presentar el modelo 620 con cuota cero.","Debes acreditar la reventa dentro del año siguiente a la adquisición. Si no se acredita, presenta la autoliquidación complementaria e ingresa la cuota con los intereses de demora."]});
    }
    if (filingExempt) {
      return reply({status:"exempt",message:rateReason,legalBasis,sourceUrl,ruleId,jurisdiction:legalInfo.name,filingExempt:true,base});
    }
    const warnings: string[] = [];
    if (tableDirect > 0) warnings.push("El valor final de tablas oficiales se ha introducido manualmente. El servidor no consulta automáticamente el catálogo de valoración de cada administración ni verifica que el importe corresponda a la versión exacta del vehículo.");
    else if (tableInitial > 0 && registration && !verifiedBoeSelection) warnings.push("El precio inicial de tablas se ha introducido manualmente. El servidor aplica la depreciación, pero no coteja automáticamente marca, modelo y versión con el anexo oficial.");
    if (adminValue > 0) warnings.push("La valoración administrativa individual se ha introducido manualmente; comprueba que corresponde a este vehículo y a la fecha de devengo.");
    if (!input.tableConsulted) warnings.push("No se ha confirmado la consulta de las tablas/valoración oficial. La base no queda validada.");
    if (!table && !adminValue) warnings.push("Falta el valor fiscal oficial de tablas o una valoración administrativa individual de la comunidad competente.");
    if (!registration) warnings.push("Falta la fecha de primera matriculación; no se ha podido contrastar la antigüedad ni depreciar el valor inicial de tablas.");
    if (tableInitial > 0 && !tableDirect && !registration) warnings.push("Se ha recibido un precio inicial de tablas, pero no se ha aplicado depreciación por falta de fecha de matriculación.");
    if (input.previousUse !== "particular") warnings.push("El uso previo del vehículo puede modificar la valoración; comprueba las instrucciones y acredita el uso exclusivo si solicitas una reducción.");
    if (input.specialUseOver6Months === true && !["taxi", "alquiler", "autoescuela"].includes(String(input.previousUse))) warnings.push("La reducción adicional del 70 % solo se contempla para taxi/autotaxi, autoescuela o alquiler sin conductor, con dedicación exclusiva durante más de seis meses desde la primera matriculación.");
    if (input.specialUseOver6Months === true && tableDirect > 0) warnings.push("Se ha introducido un valor final de tablas oficiales: no se aplica otra reducción del 70 % para evitar duplicar una depreciación que debe estar incorporada en el valor final.");
    if (["taxi", "alquiler", "autoescuela"].includes(String(input.previousUse)) && input.specialUseOver6Months !== true) warnings.push("No se ha aplicado el coeficiente adicional del 70 % porque no se ha confirmado la dedicación exclusiva durante más de seis meses desde la primera matriculación.");
    if (input.vehicleCondition !== "normal") warnings.push("El estado especial del vehículo exige revisar la valoración y aportar prueba técnica; no se ha aplicado una reducción automática.");
    if (input.hasCharges === true) warnings.push("Las deudas o financiación pendiente no se descuentan automáticamente de la base imponible.");
    if (input.relatedParties === true) warnings.push("La vinculación entre las partes requiere comprobar las reglas de valoración y la documentación.");

    const proportionalTax = base * rate;
    const tax = Math.round((fixed !== null ? fixed : minimum !== null ? Math.max(proportionalTax, minimum) : proportionalTax) * 100) / 100;
    return reply({
      status: "calculated",
      base,
      tax,
      rate,
      ratePercent: rate * 100,
      fixedFee: fixed,
      minimumFee: minimum,
      rateReason,
      ruleId,
      legalBasis,
      sourceUrl,
      jurisdiction: legalInfo.name,
      selected,
      tableValue: table,
      boeSelectionVerified: verifiedBoeSelection,
      boeVehicle: verifiedBoeVehicle,
      ageYears: age,
      depreciationFactor: appliedDepreciation,
      warnings,
      ruleset: "ES-ITP-VEHICULOS-2026-12-10",
    });
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Invalid calculation data" }, 400);
  }
});
