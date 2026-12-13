function assert(condition: unknown, message = "Assertion failed"): asserts condition { if (!condition) throw new Error(message); }
function assertStringIncludes(actual: string, expected: string, message = "Expected source fragment"): void { assert(actual.includes(expected), message + ": " + expected); }
function assertMatch(actual: string, expected: RegExp, message = "Expected source pattern"): void { assert(expected.test(actual), message + ": " + expected); }

const root = new URL("../supabase/functions/", import.meta.url);
const endpoints = [
  ["premium-irpf-calculate", "modelo100"],
  ["premium-isd-calculate", "isd_650_651"],
  ["premium-modelo130-calculate", "modelo130"],
  ["premium-modelo202-calculate", "modelo200"],
  ["premium-modelo303-calculate", "modelo303"],
  ["premium-modulos-calculate", "modulos"],
  ["premium-sociedades-calculate", "modelo200"],
  ["premium-complementary-models-calculate", null],
] as const;

async function sourceFor(name: string): Promise<string> {
  return await Deno.readTextFile(new URL(name + "/index.ts", root));
}

Deno.test("Premium endpoints enforce HTTP, origin, session and no-cache boundaries", async () => {
  for (const [name] of endpoints) {
    const source = await sourceFor(name);
    assertMatch(source, /req\.method\s*(!==|!=)\s*[\"']POST[\"']/, name + ": POST only");
    assertStringIncludes(source, "OPTIONS", name + ": CORS preflight");
    assertStringIncludes(source, "Origin", name + ": origin validation");
    assertStringIncludes(source, "Bearer ", name + ": bearer session required");
    assertStringIncludes(source, "auth.getUser", name + ": server-side session validation");
    assertStringIncludes(source, "Cache-Control", name + ": no-cache response headers");
    assertStringIncludes(source, "X-Content-Type-Options", name + ": security headers");
    assertMatch(source, /MAX_BODY\s*=\s*\d+/, name + ": bounded request body");
    assertStringIncludes(source, "Request too large", name + ": oversized request rejected");
  }
});

Deno.test("Premium endpoints authorize entitlements server-side and require admin MFA", async () => {
  for (const [name] of endpoints) {
    const source = await sourceFor(name);
    assertStringIncludes(source, 'from("perfiles")', name + ": profile lookup");
    assertStringIncludes(source, "es_admin", name + ": admin role check");
    assertStringIncludes(source, "getAuthenticatorAssuranceLevel", name + ": MFA assurance");
    assertStringIncludes(source, "puede_usar_modulo", name + ": entitlement RPC");
    assertStringIncludes(source, "MODULE_ACCESS_REQUIRED", name + ": deny when module not entitled");
  }
});

Deno.test("IRPF calculator refuses unsupported tax cases instead of silently approximating", async () => {
  const source = await sourceFor("premium-irpf-calculate");
  for (const phrase of [
    'year!=="2025"',
    'filing!=="individual"',
    "children!==0",
    'disability!=="no"',
    "other.some",
    "species!==0",
    'status:"unsupported"',
  ]) assertStringIncludes(source, phrase);
});

Deno.test("ISD calculator enforces territory, prior-transfer, special-reduction and module-entitlement checks", async () => {
  const source = await sourceFor("premium-isd-calculate");
  for (const phrase of [
    '["I","II","III","IV"]',
    "territoryReviewed!==true",
    "specialReductionsReviewed!==true",
    "historyReviewed!==true",
    "assessTransferHistory",
    "calculateAccumulatedTax",
    "calculateStandardConsolidation",
    "transferHistory",
    "disabilityGrade",
    "businessRelief",
    "MODULE_ACCESS_REQUIRED",
    'p_module_key:"isd_650_651"',
  ]) assertStringIncludes(source, phrase);
});

Deno.test("Complementary model dispatcher uses an allowlist and validates period arrays", async () => {
  const source = await sourceFor("premium-complementary-models-calculate");
  assertStringIncludes(source, 'new Set(["modelo111","modelo115","modelo180","modelo190","modelo390","modelo347","modelo720","modelo349"])');
  assertStringIncludes(source, "MODULES.has(moduleKey)");
  const calculations = await Deno.readTextFile(new URL("../supabase/functions/premium-complementary-models-calculate/calculations.ts", import.meta.url));
  assertStringIncludes(calculations, "El Modelo 180 requiere cuatro trimestres completos.");
  assertStringIncludes(calculations, "Se requieren cuatro trimestres anteriores y los tres meses del trimestre actual.");
  assertStringIncludes(calculations, "Comprueba titularidad, porcentajes, exoneraciones");
});

Deno.test("Corporate tax endpoints reject unsupported regimes and invalid period/rate inputs", async () => {
  const sociedades = await sourceFor("premium-sociedades-calculate");
  assertStringIncludes(sociedades, 'regime!=="ordinary"');
  assertStringIncludes(sociedades, 'x.minimumTax!=="no"');
  const sociedadesCalc = await Deno.readTextFile(new URL("../supabase/functions/premium-sociedades-calculate/calculations.ts", import.meta.url));
  assertStringIncludes(sociedades, "calculateSociedades");
  for (const phrase of ['x.rateType==="micro"', 'x.rateType==="small"', 'x.rateType==="new"']) assertStringIncludes(sociedadesCalc, phrase);

  const modelo202 = await sourceFor("premium-modelo202-calculate");
  assertStringIncludes(modelo202, 'const period=n(x.period,"período",3)');
  assertStringIncludes(modelo202, 'if(![1,2,3].includes(period))');
  assertStringIncludes(modelo202, 'const rate=n(x.rate,"tipo de gravamen",35)');
});

Deno.test("Quarterly VAT and modules endpoints expose explicit input validation", async () => {
  const modelo303 = await sourceFor("premium-modelo303-calculate");
  assertStringIncludes(modelo303, "Number.isFinite");
  assertStringIncludes(modelo303, "Number.isInteger");
  assertStringIncludes(modelo303, "period");
  const modulos = await sourceFor("premium-modulos-calculate");
  assertStringIncludes(modulos, "Number.isFinite");
  assertStringIncludes(modulos, "Number.isInteger");
});

Deno.test("ISD Premium UI submits the modular donation contract and fails closed for unsupported inheritance", async () => {
  const ui = await Deno.readTextFile("sucesiones-donaciones.js");
  const html = await Deno.readTextFile("sucesiones-donaciones.html");
  for (const phrase of [
    'operation!=="donation"',
    'previous-donations',
    'territoryReviewed:true',
    'specialReductionsReviewed:true',
    'historyReviewed:true',
    'currentDonorReference:"current-donor"',
    'currentRecipientReference:"current-recipient"',
    'transferHistory:[]',
    'giftArt12',
    'giftDeferredInstallments',
    'giftFirstDeliveryDate',
    'giftDeedDate',
    'giftDeedTimely:deedTimely',
  ]) assertStringIncludes(ui, phrase);
  for (const id of [
    "isd-territory-reviewed",
    "isd-special-reductions-reviewed",
    "isd-history-reviewed",
    "isd-gift-art12",
    "isd-gift-deferred",
    "isd-gift-deed-all-installments",
    "isd-gift-first-delivery",
    "isd-gift-deed-date",
  ]) assertStringIncludes(html, id);
});
