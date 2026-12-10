import { assertEquals, assertMatch, assert } from "jsr:@std/assert@1";

const sourceUrl = new URL("../index.ts", import.meta.url);
const source = await Deno.readTextFile(sourceUrl);
const root = new URL("../../../../", import.meta.url);
const html = await Deno.readTextFile(new URL("calculadora-itp-viviendas.html", root));
const client = await Deno.readTextFile(new URL("calculadora-itp-viviendas-server.js", root));
const progressive = await Deno.readTextFile(new URL("itp-vivienda-progressive-ui.js", root));

Deno.test("Asturias: escala general del artículo 26 usa el valor íntegro del inmueble", () => {
  const match = source.match(/const rate=asturiasValue<=300000\?\.08:asturiasValue<=500000\?\.09:\.10;/);
  assert(match, "Debe existir la escala general asturiana del 8 %, 9 % y 10 %.");
  const calculateRate = new Function("asturiasValue", `${match[0].replace("const rate=", "return ").replace(/;$/, "")}`) as (value: number) => number;
  assertEquals(calculateRate(300000), .08);
  assertEquals(calculateRate(300000.01), .09);
  assertEquals(calculateRate(500000), .09);
  assertEquals(calculateRate(500000.01), .10);
  assert(source.includes("const asturiasValue=propertyValue;"));
  assert(html.includes("Obligatorio en Asturias") && html.includes("tramos generales del 8/9/10 %"), "La interfaz debe indicar que el valor íntegro es obligatorio en Asturias y explica su uso para los tramos.");
  assert(source.includes('if(region==="asturias"&&(!Number.isFinite(propertyValue)||propertyValue<=0||propertyValue>1e9))throw new Error("Asturias: introduce un valor fiscal íntegro válido del 100 % del inmueble'), "Asturias debe rechazar valores ausentes, no numéricos, no positivos o fuera del límite técnico.");
  assert(source.includes('propertyValue+0.01<base)throw new Error("El valor fiscal total del 100 % del inmueble, incluidos los anejos adquiridos conjuntamente, no puede ser inferior a la base imponible de la participación que estás adquiriendo.'), "El servidor debe bloquear incoherencias entre el valor íntegro y la base de la participación.");
  assert(source.includes("tax=base*rate;"), "La cuota debe aplicar el tipo al importe de base liquidable, usando el valor íntegro para seleccionar el tramo.");
});

Deno.test("Asturias: tipo reducido 4 % / 6 % del artículo 32 bis", () => {
  const match = source.match(/const reduced=asturiasValue<=150000\?\.04:\.06;/);
  assert(match, "Debe existir el umbral de 150.000 € del artículo 32 bis.");
  const calculateRate = new Function("asturiasValue", `${match[0].replace("const reduced=", "return ").replace(/;$/, "")}`) as (value: number) => number;
  assertEquals(calculateRate(150000), .04);
  assertEquals(calculateRate(150000.01), .06);
  const gate = source.match(/if\(use==="habitual"&&asturiasOccupation&&asturiasAllBuyers&&eligible\)/);
  assert(gate, "El tipo reducido exige vivienda habitual, compromiso de ocupación y elegibilidad.");
  assert(source.includes('if(use==="habitual"&&!asturiasAllBuyers&&(asturiasVpoEligible||eligible))throw'));
});

Deno.test("Asturias: vivienda protegida del artículo 27 tiene tipo específico del 3 %", () => {
  assert(source.includes("asturiasVpoEligible=x.asturiasVpoEligible===true"));
  assert(source.includes("asturiasSecondOrSubsequent=x.asturiasSecondOrSubsequent===true"));
  assert(source.includes('const eligible=(young)||(profile==="family"&&asturiasFamilyTitle)||(profile==="singleParent"&&asturiasSingleParentTitle)||(profile==="violence"&&asturiasVawgProof)||(profile==="rural"&&asturiasSecondOrSubsequent&&asturiasRuralListed&&asturiasRuralZoneConfirmed)'));
  assert(!source.includes('const eligible=asturiasSecondOrSubsequent&&'), "Los beneficios personales del artículo 32 bis no deben exigir segunda o ulterior transmisión; ese requisito corresponde al supuesto rural.");
  assert(source.includes('(asturiasVpoEligible||profile==="rural")&&!asturiasSecondOrSubsequent'));

  assert(html.includes('id="house-premium-asturias-second-transfer"'));
  assert(client.includes('asturiasSecondOrSubsequent: $("house-premium-asturias-second-transfer").checked === true'));
  assert(source.includes('if(use==="habitual"&&asturiasOccupation&&asturiasAllBuyers&&asturiasVpoEligible)'));
  assert(source.includes("tax=base*.03;"));
  assert(source.includes('source="D. Legislativo 2/2014, art. 27"'));
  assert(source.includes("No se aplica el tipo del 3 % del artículo 27"));
});

Deno.test("Asturias: zona rural se valida contra los 53 concejos en riesgo o crisis del Decreto 83/2025", () => {
  const match = source.match(/const ASTURIAS_RURAL_2026=new Set\(\[([\s\S]*?)\]\.map\(normalizeMunicipality\)\);/);
  assert(match, "Debe existir la lista municipal oficial vigente para 2026.");
  const names = [...match[1].matchAll(/"([^"]+)"/g)].map(item => item[1]);
  assertEquals(names.length, 53);
  assert(names.includes("Allande"));
  assert(names.includes("Bimenes"));
  assert(names.includes("Yernes y Tameza"));
  assert(source.includes('asturiasMunicipality=String(x.asturiasMunicipality??"")'));
  assert(source.includes("ASTURIAS_RURAL_2026.has(normalizeMunicipality(asturiasMunicipality))"));
  assert(source.includes("asturiasRuralZoneConfirmed=x.asturiasRuralZoneConfirmed===true"));
  assert(source.includes("asturiasRuralListed&&asturiasRuralZoneConfirmed"));
  assert(source.includes('profile==="rural"&&!asturiasMunicipality'));
  assert(!source.includes("población de hasta 20.000 habitantes"));
});

Deno.test("Asturias: las excepciones legales de ocupación se derivan a revisión documental", () => {
  assert(source.includes("asturiasOccupationException=x.asturiasOccupationException===true"));
  assert(source.includes("asturiasOccupationException)throw"));
  assert(html.includes('id="house-premium-asturias-occupation-exception"'));
  assert(client.includes('asturiasOccupationException: $("house-premium-asturias-occupation-exception").checked === true'));
  assert(source.includes("justa causa, obras previas y vivienda habitual por razón de cargo o empleo"));
});

Deno.test("Asturias: el tipo reducido controla los anexos del artículo 32 bis", () => {
  assert(source.includes('asturiasAnnexes=String(x.asturiasAnnexes??\"unknown\")'));
  assert(source.includes("un máximo de un trastero y dos plazas de garaje"));
  assert(source.includes('asturiasAnnexes===\"excess\"'));
  assert(source.includes('asturiasAnnexes===\"unknown\"'));
});

Deno.test("Asturias: regímenes especiales se derivan a revisión manual", () => {
  assert(source.includes("asturiasSpecialOperation=x.asturiasSpecialOperation===true"));
  assert(source.includes("asturiasSpecialOperation)throw"));
  assert(source.includes("artículos 28, 29, 30, 32 ter, 32 quáter, 32 quinquies, 32 sexies o 32 septies"));
  const special = source.split("\n").find(line => line.includes("asturiasSpecialOperation)throw"));
  assert(special && !special.includes("30, 31,"), "El artículo 31 está derogado para devengos de 2026.");
});

Deno.test("Asturias: supuestos del 20 % del artículo 31 bis no se calculan sin validación", () => {
  const largeHolder = source.split("\n").find(line => line.includes("asturiasLargeHolder)throw"));
  const touristBuilding = source.split("\n").find(line => line.includes("asturiasTouristBuilding)throw"));
  assert(largeHolder && largeHolder.includes("1.500 m²") && largeHolder.includes("750 m²"));
  assert(largeHolder.includes("cualquier comunidad autónoma") && largeHolder.includes("copropiedad se computan proporcionalmente"));
  assert(touristBuilding && touristBuilding.includes("25 %") && touristBuilding.includes("cuatro años"));
});

Deno.test("Asturias Premium: controles visibles solo en Asturias y conectados al servidor", () => {
  assert(html.includes('id="house-premium-asturias-municipality"'));
  assert(html.includes('id="house-premium-asturias-rural-zone"'));
  const municipalitySelect = html.match(/<select id="house-premium-asturias-municipality">([\s\S]*?)<\/select>/);
  assert(municipalitySelect);
  const uiMunicipalities = [...municipalitySelect[1].matchAll(/<option value="([^"]+)">/g)].map(item => item[1]).filter(Boolean);
  const ruralGroups = [...municipalitySelect[1].matchAll(/<optgroup label="([^"]+)">([\\s\\S]*?)<\\/optgroup>/g)];
  assertEquals(ruralGroups.length, 2, "El selector debe separar las dos categorías demográficas oficiales.");
  assertEquals(ruralGroups[0][1], "En riesgo de despoblamiento");
  assertEquals(ruralGroups[1][1], "En crisis demográfica");
  assertEquals([...ruralGroups[0][2].matchAll(/<option value=/g)].length, 23);
  assertEquals([...ruralGroups[1][2].matchAll(/<option value=/g)].length, 30);
  assertEquals(uiMunicipalities.length, 53);
  const serverMunicipalities = [...source.match(/const ASTURIAS_RURAL_2026=new Set\(\[([\s\S]*?)\]\.map\(normalizeMunicipality\)\);/)![1].matchAll(/"([^"]+)"/g)].map(item => item[1]);
  assertEquals(uiMunicipalities.sort(), serverMunicipalities.sort(), "La lista visible debe coincidir con la lista validada en servidor.");
  assert(html.includes('id="house-premium-asturias-annexes"'));
  assert(html.includes('id="house-premium-asturias-vpo-eligible"'));
  assert(html.includes('id="house-premium-asturias-special-operation"'));
  assert(client.includes('asturiasVpoEligible: $("house-premium-asturias-vpo-eligible").checked === true'));
  assert(client.includes('asturiasMunicipality: $("house-premium-asturias-municipality").value || ""'));
  assert(client.includes('asturiasRuralZoneConfirmed: $("house-premium-asturias-rural-zone").checked === true'));
  assert(client.includes('asturiasAnnexes: $("house-premium-asturias-annexes").value || "unknown"'));
  assert(client.includes('asturiasSpecialOperation: $("house-premium-asturias-special-operation").checked === true'));
  assert(progressive.includes('asturias:["house-asturias-","house-premium-asturias-"]'));
  assert(progressive.includes('asturias:["none","under36","family","singleParent","violence","rural"]'), "Asturias debe ofrecer una única opción de edad menor de 36 años, sin duplicarla con el perfil genérico menor de 35.");
});


Deno.test("Asturias: elegibilidad personal del artículo 32 bis se evalúa sin exigir segunda transmisión", () => {
  const asturiasSource = source.slice(source.indexOf('case "asturias":'));
  const youngMatch = asturiasSource.match(/const young=(.*);/);
  const eligibleMatch = asturiasSource.match(/const eligible=(.*);/);
  assert(youngMatch, "Debe existir la comprobación de edad de jóvenes hasta 35 años.");
  assert(eligibleMatch, "Debe existir la expresión central de elegibilidad del artículo 32 bis.");
  const evaluate = new Function(
    "profile", "age", "asturiasFamilyTitle", "asturiasSingleParentTitle",
    "asturiasVawgProof", "asturiasSecondOrSubsequent", "asturiasRuralListed",
    "asturiasRuralZoneConfirmed",
    `${youngMatch[0]} return ${eligibleMatch[1]};`
  ) as (...args: [string, number, boolean, boolean, boolean, boolean, boolean, boolean]) => boolean;

  // Los perfiles personales no dependen de que sea primera o segunda transmisión.
  assertEquals(evaluate("under35", 35, false, false, false, false, false, false), true);
  assertEquals(evaluate("under36", 36, false, false, false, false, false, false), false);
  assertEquals(evaluate("family", 40, true, false, false, false, false, false), true);
  assertEquals(evaluate("singleParent", 40, false, true, false, false, false, false), true);
  assertEquals(evaluate("violence", 40, false, false, true, false, false, false), true);

  // El supuesto territorial rural sí exige segunda o ulterior transmisión y zona rural acreditada.
  assertEquals(evaluate("rural", 40, false, false, false, false, true, true), false);
  assertEquals(evaluate("rural", 40, false, false, false, true, true, false), false);
  assertEquals(evaluate("rural", 40, false, false, false, true, true, true), true);
});

Deno.test("Asturias: el servidor exige la confirmación de todos los adquirentes antes de aplicar el beneficio", () => {
  const guard = source.match(/if\(use==="habitual"&&!asturiasAllBuyers&&\(asturiasVpoEligible\|\|eligible\)\)throw/);
  assert(guard, "No debe aplicarse automáticamente el tipo reducido si no se confirma la elegibilidad de todos los adquirentes.");
  assert(html.includes('id="house-premium-asturias-all-buyers"'));
  assert(client.includes('asturiasAllBuyers: $("house-premium-asturias-all-buyers").checked === true'));
});


Deno.test("Asturias: selecciona el tramo por el valor íntegro y aplica el tipo a la base de la participación", () => {
  const match = source.match(/const rate=asturiasValue<=300000\?\.08:asturiasValue<=500000\?\.09:\.10;/);
  assert(match, "Debe localizarse la escala por valor íntegro.");
  const rateFor = new Function("asturiasValue", `return ${match[0].replace("const rate=", "").replace(/;$/, "")};`) as (value: number) => number;
  const calculate = (fullValue: number, acquiredShareBase: number) => acquiredShareBase * rateFor(fullValue);
  assertEquals(calculate(300000, 50000), 4000);
  assertEquals(calculate(300000.01, 50000), 4500);
  assertEquals(calculate(500000.01, 50000), 5000);
  assert(source.includes('propertyValue+0.01<base)throw new Error("El valor fiscal total del 100 % del inmueble, incluidos los anejos adquiridos conjuntamente, no puede ser inferior a la base imponible de la participación que estás adquiriendo.'), "El servidor debe bloquear incoherencias entre el valor íntegro y la base de la participación.");
});


Deno.test("Asturias: ejecuta la lógica real de tipos generales, personales, VPO y rural", () => {
  const start = source.indexOf('case "asturias": {');
  const end = source.indexOf('case "baleares": {', start);
  assert(start >= 0 && end > start, "Debe localizarse el bloque real de cálculo asturiano.");
  const asturiasCase = source.slice(start, end);
  const calculate = new Function(
    "propertyValue", "base", "profile", "age", "asturiasFamilyTitle",
    "asturiasSingleParentTitle", "asturiasVawgProof", "asturiasSecondOrSubsequent",
    "asturiasRuralListed", "asturiasRuralZoneConfirmed", "use", "asturiasOccupation",
    "asturiasAllBuyers", "asturiasVpoEligible",
    "let tax=0, reason='', source=''; switch('asturias'){" + asturiasCase + "} return {tax,reason,source};"
  ) as (...args: [number, number, string, number, boolean, boolean, boolean, boolean, boolean, boolean, string, boolean, boolean, boolean]) => { tax: number; reason: string; source: string };

  const run = (options: {
    value: number; base: number; profile?: string; age?: number;
    family?: boolean; singleParent?: boolean; violence?: boolean;
    second?: boolean; ruralListed?: boolean; ruralZone?: boolean;
    habitual?: boolean; occupation?: boolean; allBuyers?: boolean; vpo?: boolean;
  }) => calculate(
    options.value, options.base, options.profile ?? "none", options.age ?? 0,
    options.family ?? false, options.singleParent ?? false, options.violence ?? false,
    options.second ?? false, options.ruralListed ?? false, options.ruralZone ?? false,
    options.habitual === false ? "other" : "habitual", options.occupation ?? false,
    options.allBuyers ?? false, options.vpo ?? false
  );

  assertEquals(run({ value: 300000, base: 50000 }).tax, 4000);
  assertEquals(run({ value: 300000.01, base: 50000 }).tax, 4500);
  assertEquals(run({ value: 500000.01, base: 50000 }).tax, 5000);
  assertEquals(run({ value: 150000, base: 50000, profile: "under36", age: 35, occupation: true, allBuyers: true }).tax, 2000);
  assertEquals(run({ value: 150000, base: 50000, profile: "family", family: true, second: false, occupation: true, allBuyers: true }).tax, 2000);
  assertEquals(run({ value: 250000, base: 50000, vpo: true, second: true, occupation: true, allBuyers: true }).tax, 1500);
  assertEquals(run({ value: 200000, base: 50000, profile: "rural", second: true, ruralListed: true, ruralZone: true, occupation: true, allBuyers: true }).tax, 3000);
});

Deno.test("Asturias: el resultado enlaza la versión consolidada vigente del texto refundido", () => {
  assert(source.includes("https://www.boe.es/buscar/act.php?id=BOE-A-2015-945&p=20251231&tn=1"), "El enlace de fuente del resultado debe incorporar la consolidación que incluye la Ley 5/2025.");
  assert(!source.includes("BOE-A-2015-945&p=20251202"), "No debe mantenerse el enlace a la versión anterior a la actualización de 31/12/2025.");
});

Deno.test("Asturias: la ficha recoge ambas categorías demográficas del artículo 32 bis", async () => {
  const docs = await Deno.readTextFile(new URL("../../../../docs/ITP-VIVIENDA-ASTURIAS-NORMATIVA.md", import.meta.url));
  assert(docs.includes("en riesgo de despoblamiento o en crisis demográfica"), "La descripción de elegibilidad rural debe incluir riesgo y crisis demográfica.");
  assert(docs.includes("23 concejos en riesgo y 30 en crisis (53 en total)"), "La ficha debe distinguir ambas categorías de la relación oficial.");
});

Deno.test("Asturias: la documentación refleja la revisión normativa de la zonificación", async () => {
  const docs = await Deno.readTextFile(new URL("../../../../docs/ITP-VIVIENDA-ASTURIAS-NORMATIVA.md", import.meta.url));
  assert(docs.includes("Decreto 83/2025, BOPA de 27/06/2025"), "La ficha debe enlazar el decreto oficial de zonificación.");
  assert(docs.includes("al menos anualmente (disposición final primera)"), "La ficha debe reflejar la habilitación de revisión anual del Decreto 83/2025.");
  assert(docs.includes("relación oficial 2026"), "La lista aplicada debe quedar identificada por su año de vigencia.");
});

Deno.test("Asturias: la normalización del concejo evita fallos por tildes y mayúsculas", () => {
  const normalizerSource = source.slice(
    source.indexOf("function normalizeMunicipality(value:string)"),
    source.indexOf("\nconst ANDALUSIA_RURAL_2026")
  ).trim();
  assert(normalizerSource.includes("function normalizeMunicipality"), "Debe localizarse el normalizador municipal compartido.");
  const normalize = new Function(
    normalizerSource.replace("function normalizeMunicipality(value:string)", "function normalizeMunicipality(value)") +
    "; return normalizeMunicipality;"
  )() as (value: string) => string;

  const ruralMatch = source.match(/const ASTURIAS_RURAL_2026=new Set\(\[([\s\S]*?)\]\.map\(normalizeMunicipality\)\);/);
  assert(ruralMatch, "Debe localizarse el conjunto municipal rural asturiano.");
  const ruralSet = new Function(
    "normalizeMunicipality",
    ruralMatch[0] + "; return ASTURIAS_RURAL_2026;"
  )(normalize) as Set<string>;

  assertEquals(ruralSet.size, 53, "Los 53 concejos deben ser únicos tras normalizar.");
  assert(ruralSet.has(normalize("SAN MARTÍN DE OSCOS")), "Debe reconocer San Martín de Oscos aunque cambien mayúsculas y tildes.");
  assert(ruralSet.has(normalize("VALDÉS")), "Debe reconocer Valdés con tilde.");
  assert(ruralSet.has(normalize("YERNES Y TAMEZA")), "Debe reconocer Yernes y Tameza.");
  assert(!ruralSet.has(normalize("Oviedo")), "No debe admitir concejos que no figuran en la clasificación rural 2026.");
});
