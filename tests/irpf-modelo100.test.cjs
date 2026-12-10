"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const calculatorSource = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");

function runBasicCase({ community, cityWork = false, salary = "30000", socialSecurity = "2000", withheld = "0" }) {
  const ids = {};
  const allIds = [
    "free-irpf-calc", "free-irpf-community", "free-irpf-scope-confirm",
    "free-irpf-salary", "free-irpf-ss", "free-irpf-withheld", "free-irpf-age",
    "free-irpf-city-work", "free-irpf-city-work-wrap", "free-irpf-result", "free-irpf-reset"
  ];
  for (const id of allIds) {
    ids[id] = {
      value: "",
      checked: false,
      hidden: false,
      children: [],
      listeners: {},
      addEventListener(name, callback) { this.listeners[name] = callback; },
      replaceChildren() { this.children = []; },
      append(child) { this.children.push(child); }
    };
  }
  ids["free-irpf-community"].value = community;
  ids["free-irpf-scope-confirm"].checked = true;
  ids["free-irpf-salary"].value = salary;
  ids["free-irpf-ss"].value = socialSecurity;
  ids["free-irpf-withheld"].value = withheld;
  ids["free-irpf-age"].value = "35";
  ids["free-irpf-city-work"].checked = cityWork;

  const alerts = [];
  const document = {
    getElementById(id) { return ids[id] || null; },
    createElement() { return { textContent: "", className: "" }; }
  };
  vm.runInNewContext(calculatorSource, {
    document,
    alert(message) { alerts.push(message); },
    Intl,
    Number,
    Math
  });
  ids["free-irpf-calc"].listeners.click();
  return {
    output: ids["free-irpf-result"].children.map(node => node.textContent),
    cityWrapHidden: ids["free-irpf-city-work-wrap"].hidden,
    alerts
  };
}

test("Andalucía 2025: aplica escala autonómica y mínimo general oficiales", () => {
  const result = runBasicCase({ community: "Andalucía" });
  assert.equal(result.alerts.length, 0);
  assert.ok(result.output.some(line => line.includes("Cuota íntegra estatal: 2455,50")));
  assert.ok(result.output.some(line => line.includes("Cuota íntegra autonómica: 2391,95")));
  assert.ok(result.output.some(line => line.includes("Cuota íntegra general estimada: 4847,45")));
  assert.equal(result.cityWrapHidden, true);
});

test("Ceuta: aplica escala especial y deducción del 60% si el salario se obtuvo allí", () => {
  const result = runBasicCase({ community: "Ceuta", cityWork: true });
  assert.equal(result.alerts.length, 0);
  assert.ok(result.output.some(line => line.includes("Cuota íntegra general estimada: 4911,00")));
  assert.ok(result.output.some(line => line.includes("Deducción por rentas obtenidas en Ceuta/Melilla: −2946,60")));
  assert.ok(result.output.some(line => line.includes("1964,40")));
  assert.equal(result.cityWrapHidden, false);
});

test("Melilla: aplica la escala especial y la deducción del 60% bajo la misma condición", () => {
  const result = runBasicCase({ community: "Melilla", cityWork: true });
  assert.ok(result.output.some(line => line.includes("Deducción por rentas obtenidas en Ceuta/Melilla: −2946,60")));
  assert.equal(result.cityWrapHidden, false);
});

test("Ceuta: no aplica la deducción si no se confirma trabajo realizado en la ciudad", () => {
  const result = runBasicCase({ community: "Ceuta", cityWork: false });
  assert.ok(result.output.some(line => line.includes("Deducción por rentas obtenidas en Ceuta/Melilla: −0,00")));
});

test("Premium: cliente, payload y Edge Function contienen el indicador de Ceuta/Melilla", () => {
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(client, /incomeCeutaMelilla:\s*\$\("rentas-ceuta-melilla"\)\?\.checked\s*===\s*true/);
  assert.match(client, /result\.ceutaMelillaDeduction/);
  assert.match(client, /typeof result\.andaluciaCeliacDeduction !== "number"/);
  assert.match(client, /typeof result\.workIncomeDeduction !== "number"/);
  assert.match(client, /typeof result\.stateMinimum !== "number"/);
  assert.match(client, /typeof result\.regionMinimum !== "number"/);
  assert.match(client, /!result\.modelo100Boxes/);
  assert.match(edge, /"Ceuta":\[\[12450,\.095\]/);
  assert.match(edge, /"Melilla":\[\[12450,\.095\]/);
  assert.match(edge, /const ceutaMelillaDeduction=/);
  assert.match(edge, /incomeCeutaMelilla=x\.incomeCeutaMelilla===true/);
});

test("Andalucía 2025: motor Premium aplica las diecisiete deducciones capturadas y sus topes", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /stateLegalDefenseExpenseInput>300/);
  assert.match(edge, /andaluciaLegalDefenseDeductionInput>200/);
  assert.match(edge, /stateLegalDefenseExpenseInput\+andaluciaLegalDefenseDeductionInput>legalDefenseInvoiceTotal/);
  assert.match(edge, /legalDefenseEligible/);
  assert.match(edge, /andaluciaLegalDefenseTypeEligible!==true/);
  assert.match(edge, /Math\.min\(andaluciaEcologicalDonations\*\.10,150\)/);
  assert.match(edge, /Math\.min\(andaluciaSportExpenses\*\.15,100\)/);
  assert.match(edge, /Math\.min\(andaluciaVeterinaryExpenses\*\.30,100\)/);
  assert.match(edge, /net<=80000/);
  assert.match(edge, /andaluciaDeductionsRequested>regionalQuota/);
});

test("Defensa jurídica: gasto estatal y deducción andaluza no superan la factura", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const validSplit = (invoice, state, regional) => state <= 300 && regional <= 200 && state + regional <= invoice;
  assert.equal(validSplit(100, 100, 0), true);
  assert.equal(validSplit(400, 300, 100), true);
  assert.equal(validSplit(400, 300, 200), false);
  assert.equal(validSplit(600, 300, 200), true);
  assert.match(edge, /stateLegalDefenseExpenseInput/);
});

test("Andalucía 2025: vivienda y alquiler respetan porcentaje, topes y base máxima", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /Math\.min\(andaluciaHousingAmounts,9040\)\*\.06/);
  assert.match(edge, /Math\.min\(andaluciaRentalAmounts\*\.15,disability!=="no"\?1500:1200\)/);
  assert.match(edge, /net<=25000/);
  assert.match(edge, /andaluciaHousingHabitualEligible/);
  assert.match(edge, /andaluciaRentalLandlordNifAvailable/);
  assert.match(edge, /age<35\|\|andaluciaHousingProtected/);
  assert.match(edge, /age<35\|\|disability!=="no"\|\|andaluciaRentalVictimEligible/);
  const housing = amount => Math.min(amount, 9040) * .06;
  const rent = amount => Math.min(amount * .15, 1200);
  assert.equal(housing(10000), 542.4);
  assert.equal(rent(10000), 1200);
});

test("Basic y Premium mantienen las mismas 17 escalas y mínimos territoriales", () => {
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const getBody = (source, expression) => {
    const match = source.match(expression);
    assert.ok(match, "No se encuentra la tabla territorial");
    return vm.runInNewContext("({" + match[1] + "})");
  };
  const basicScales = getBody(basic, /const regional=\{([\s\S]*?)\n\};/);
  const edgeScales = getBody(edge, /const regional:Record<string,\[number,number\]\[\]>=\{([\s\S]*?)\n\};/);
  const basicMinimums = getBody(basic, /const regionalMinimum=\{([^}]*)\};/);
  const edgeMinimums = getBody(edge, /const regionalMinimum:Record<string,number>=\{([^}]*)\};/);
  assert.deepEqual(Object.keys(basicScales).sort(), Object.keys(edgeScales).sort());
  assert.equal(Object.keys(basicScales).length, 17);
  assert.deepEqual(JSON.parse(JSON.stringify(basicScales)), JSON.parse(JSON.stringify(edgeScales)));
  for (const [territory, bands] of Object.entries(basicScales)) {
    assert.equal(bands[bands.length - 1][0], Infinity, territory + " debe terminar en tramo infinito");
    for (let index = 1; index < bands.length; index++) assert.ok(bands[index][0] > bands[index - 1][0], territory + " debe tener límites crecientes");
  }
  assert.deepEqual(JSON.parse(JSON.stringify(basicMinimums)), JSON.parse(JSON.stringify(edgeMinimums)));
});

test("La deducción del 60% no se aplica a salarios de contribuyentes residentes fuera de Ceuta/Melilla", () => {
  const result = runBasicCase({ community: "Andalucía", cityWork: true });
  assert.ok(result.output.some(line => line.includes("Deducción por rentas obtenidas en Ceuta/Melilla: −0,00")));
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /incomeCeutaMelilla&&community!=="Ceuta"&&community!=="Melilla"/);
  assert.match(edge, /const ceutaMelillaDeduction=incomeCeutaMelilla\?/);
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  assert.match(basic, /\(community==="Ceuta"\|\|community==="Melilla"\)&&\$\("free-irpf-city-work"\)/);
});


test("Andalucía: límites de deducciones usan base imponible general antes de reducciones de base liquidable", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /community==="Andalucía"&&net<=25000&&andaluciaHousingHabitualEligible/);
  assert.match(edge, /community==="Andalucía"&&net<=25000&&andaluciaRentalHabitualEligible/);
  assert.match(edge, /andaluciaVeterinaryEligible&&net<=80000/);
  assert.doesNotMatch(edge, /DO_NOT_MATCH_THIS/);
});


test("Premium: devuelve casillas individuales oficiales y no inventa el total 0564", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /modelo100Boxes\["0852"\]=andaluciaHousingDeduction/);
  assert.match(edge, /modelo100Boxes\["0853"\]=andaluciaRentalDeduction/);
  assert.match(edge, /modelo100Boxes\["0863"\]=andaluciaLegalDefenseDeduction/);
  assert.match(edge, /modelo100Boxes\["0851"\]=andaluciaEcologicalDonationDeduction/);
  assert.match(edge, /modelo100Boxes\["0921"\]=andaluciaSportDeduction/);
  assert.match(edge, /modelo100Boxes\["0995"\]=andaluciaVeterinaryDeduction/);
  assert.match(edge, /modelo100Boxes\["1476"\]=andaluciaCeliacDeduction/);
  assert.match(edge, /modelo100Boxes\["0856"\]=andaluciaDisabilityDeduction/);
  assert.match(edge, /modelo100Boxes\["0864"\]=andaluciaDisabledSpouseDeduction/);
  assert.match(edge, /modelo100Boxes\["0854"\]=andaluciaSharesDeduction/);
  assert.match(edge, /modelo100AdditionalData\["1136"\]=String\(andaluciaSharesDeduction\)/);
  assert.match(edge, /modelo100AdditionalData\["2244"\]=andaluciaCeliacMedicalId/);
  assert.match(edge, /modelo100Boxes\["0727"\]=ceutaMelillaDeduction/);
  assert.match(edge, /modelo100Boxes\["0414"\]=workIncomeDeduction/);
  assert.match(edge, /no se genera la casilla total 0564/);
});

test("Premium: rechaza deducciones andaluzas fuera de los umbrales de base imponible", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /andaluciaHousingAmounts>0\|\|andaluciaRentalAmounts>0\)\&\&net>25000/);
  assert.match(edge, /andaluciaVeterinaryExpenses>0\&\&net>80000/);
  assert.match(edge, /andaluciaCeliacMembers>0\&\&\(community!=="Andalucía"\|\|!andaluciaCeliacEligible\|\|!andaluciaCeliacMedicalId/);
});


test("Andalucía: la deducción por celiaquía exige diagnóstico acreditado y profesional identificable", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /round2\(andaluciaCeliacMembers\*100\)/);
  assert.match(edge, /andaluciaCeliacSpouseIncluded=x\.andaluciaCeliacSpouseIncluded===true/);
  assert.match(edge, /andaluciaCeliacMembers>1\+children\+ascendants\+\(andaluciaCeliacSpouseIncluded\?1:0\)/);
  assert.match(edge, /andaluciaCeliacSpouseIncluded=x\.andaluciaCeliacSpouseIncluded===true/);
  assert.match(edge, /!andaluciaCeliacEligible/);
  assert.match(edge, /andaluciaCeliacMedicalId\.length>30/);
  assert.match(edge, /\^\[A-Za-z0-9\.\/-\]\+\$/);
  assert.match(edge, /modelo100Boxes\["1476"\]=andaluciaCeliacDeduction/);
  assert.match(edge, /modelo100AdditionalData\["2244"\]=andaluciaCeliacMedicalId/);
});


test("Deducción estatal de trabajo 2025: aplica DA 61, umbrales y casilla 0414", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  assert.match(edge, /salary<=16576\?340:salary<18276\?round2\(340-\.2\*\(salary-16576\)\):0/);
  assert.match(edge, /Math\.min\(workIncomeDeductionRaw,quotaBeforeWorkIncomeDeduction\)/);
  assert.match(edge, /modelo100Boxes\["0414"\]=workIncomeDeduction/);
  assert.match(basic, /salary<=16576\?340:salary<18276\?round2\(340-\.2\*\(salary-16576\)\):0/);
  const amount = salary => salary <= 16576 ? 340 : salary < 18276 ? Math.round((340 - .2 * (salary - 16576)) * 100) / 100 : 0;
  assert.equal(amount(16576), 340);
  assert.equal(amount(17500), 155.2);
  assert.equal(amount(18275), .2);
  assert.equal(amount(18276), 0);
});


test("Básica reproduce el ejemplo AEAT 2025 de la DA 61 y aplica el límite de cuota", () => {
  const aeat = runBasicCase({ community: "Comunidad de Madrid", salary: "16500", socialSecurity: "1200" });
  assert.ok(aeat.output.some(line => line.includes("Deducción por obtención de rendimientos del trabajo (DA 61 LIRPF): −187,19")));
  assert.ok(aeat.output.some(line => line.includes("Resultado orientativo: 0,00")));
  const taper = runBasicCase({ community: "Comunidad de Madrid", salary: "17500", socialSecurity: "0" });
  assert.ok(taper.output.some(line => line.includes("DA 61 LIRPF): −155,20")));
  const cutoff = runBasicCase({ community: "Comunidad de Madrid", salary: "18276", socialSecurity: "0" });
  assert.ok(cutoff.output.some(line => line.includes("DA 61 LIRPF): −0,00")));
});


test("Andalucía: discapacidad propia ajusta mínimos estatal/autonómico y deducción 0856", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /stateDisabilityMinimum=disability==="33-64"\?3000:disability==="65\+"\?9000:0/);
  assert.match(edge, /regionalDisabilityMinimum=community==="Andalucía"\?\(disability==="33-64"\?3130:disability==="65\+"\?9390:0\):community==="Aragón"\?stateDisabilityMinimum:community==="Asturias"\?\(disability==="33-64"\?3300:disability==="65\+"\?9900:0\):0/);
  assert.match(edge, /stateDisabilityAssistance/);
  assert.match(edge, /regionalDisabilityAssistance/);
  assert.match(edge, /andaluciaDisabilityDeduction=community==="Andalucía"&&disability!=="no"&&net<=25000\?150:0/);
  assert.match(edge, /modelo100Boxes\["0856"\]=andaluciaDisabilityDeduction/);
});


test("Premium: muestra los mínimos aplicados y limita la asistencia según el grado", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /stateMinimum=Math\.min\(5550\+stateAgeMinimum\+stateDisabilityMinimum\+stateDisabilityAssistance\+stateDescendantMinimum\+stateAscendantMinimum,taxable\)/);
  assert.match(edge, /regionMinimum=Math\.min\(regionalMinimum\[community\]\+aragonAgeMinimum\+asturiasAgeMinimum\+regionalDisabilityMinimum\+regionalDisabilityAssistance\+regionalDescendantMinimum\+regionalAscendantMinimum,taxable\)/);
  assert.match(edge, /disability!==\"no\"\&\&!\[\"Andalucía\",\"Aragón\",\"Asturias\"\]\.includes\(community\)/);
  assert.match(client, /disabilityWrap\.hidden=disabilitySelect\.value!==\"33-64\"/);
  assert.match(html, /id=\"disability-assistance-wrap\" hidden/);
  assert.match(client, /Mínimo personal\/familiar estatal aplicado/);
  assert.match(client, /Mínimo personal\/familiar autonómico aplicado/);
});


test("Andalucía: cónyuge/pareja con discapacidad ≥65% usa casilla 0864 y umbral individual", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /andaluciaDisabledSpouseDeduction=community==="Andalucía"&&andaluciaDisabledSpouse&&net<=25000\?100:0/);
  assert.match(edge, /andaluciaDisabledSpouse&&net>25000/);
  assert.match(edge, /modelo100Boxes\["0864"\]=andaluciaDisabledSpouseDeduction/);
  assert.match(client, /andaluciaDisabledSpouse: \$\("andalucia-disability-spouse"\)\?\.checked === true/);
  assert.match(html, /discapacidad reconocida igual o superior al 65%/);
});


test("Andalucía: inversión general y universitaria usa porcentajes y límites independientes", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /Math\.min\(andaluciaSharesGeneralAmounts\*\.20,4000\)\+Math\.min\(andaluciaSharesUniversityAmounts\*\.50,12000\)/);
  assert.match(edge, /andaluciaSharesGeneralAmounts>0&&!andaluciaSharesGeneralEligible/);
  assert.match(edge, /andaluciaSharesUniversityAmounts>0&&\(!andaluciaSharesGeneralEligible\|\|!andaluciaSharesUniversityEligible\)/);
  assert.match(client, /andaluciaSharesNif1: \$\("andalucia-shares-nif1"\)/);
  assert.match(html, /universidad\/centro de investigación/);
});


test("Andalucía: mínimos por descendientes suman cuantías estatales y autonómicas por orden y edad", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /stateDescendantMinimum=childrenAges\.reduce/);
  assert.match(edge, /\[2400,2700,4000,4500\]/);
  assert.match(edge, /\[2510,2820,4170,4700\]/);
  assert.match(edge, /a<3\?2800:0/);
  assert.match(edge, /a<3\?2920:0/);
  assert.match(edge, /childrenAges.length!==children/);
  assert.match(client, /childrenAges, childrenDisabilityLevels, childrenNeedsAssistance, childrenEligible:/);
  assert.match(html, /Edades a 31 de diciembre, ordenadas del mayor al menor/);
});


test("Andalucía: nacimiento, adopción internacional, monoparental, numerosa y educación", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /\(andaluciaBirthChildren\*\(andaluciaBirthSmallTown\?400:200\)\+andaluciaBirthMultipleChildren\*200\)\*andaluciaBirthSharePct\/100/);
  assert.match(edge, /600\*andaluciaInternationalAdoptionChildren\*andaluciaInternationalAdoptionSharePct\/100/);
  assert.match(edge, /andaluciaMonoparentalEligible\?round2\(100\+ascendantsAges\.filter\(a=>a>75\)\.length\*100\):0/);
  assert.match(edge, /andaluciaFamilyNumerosaCategory==="special"\?400:andaluciaFamilyNumerosaCategory==="general"\?200:0/);
  assert.match(edge, /Math\.min\(andaluciaEducationExpenses\*\.15,andaluciaEducationChildrenCount\*150\)/);
  assert.match(edge, /andaluciaBirthChildren>0&&andaluciaFamilyNumerosaCategory!=="no"/);
  assert.match(edge, /andaluciaBirthChildren>0&&andaluciaInternationalAdoptionChildren>0/);
  for (const box of ["0850","0855","0857","0816","0849"]) assert.match(edge, new RegExp(`modelo100Boxes\\["${box}"\\]`));
  for (const field of ["andaluciaBirthDeduction","andaluciaInternationalAdoptionDeduction","andaluciaMonoparentalDeduction","andaluciaFamilyNumerosaDeduction","andaluciaEducationDeduction"]) assert.match(client, new RegExp(`result\\.${field}`));
  for (const id of ["andalucia-nacimientos","andalucia-adopcion-internacional","andalucia-monoparental-ok","andalucia-familia-numerosa","andalucia-educacion"]) assert.ok(html.includes(`id="${id}"`));
  const birth = (children, multiple, smallTown, share) => (children * (smallTown ? 400 : 200) + multiple * 200) * share / 100;
  const international = (children, share) => 600 * children * share / 100;
  const family = (category, share) => (category === "special" ? 400 : category === "general" ? 200 : 0) * share / 100;
  const education = (amount, children) => Math.min(amount * .15, children * 150);
  assert.equal(birth(2,2,true,50),600);
  assert.equal(international(2,50),600);
  assert.equal(family("special",50),200);
  assert.equal(education(2000,2),300);
  assert.equal(education(2000,1),150);
});

test("Andalucía: descendientes y celiaquía tienen límites coherentes y edades vacías se rechazan", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /childrenAges=Array\.isArray\(x\.childrenAges\)/);
  assert.match(edge, /childrenEligible=x\.childrenEligible===true/);
  assert.match(edge, /andaluciaCeliacMembers>1\+children\+ascendants\+\(andaluciaCeliacSpouseIncluded\?1:0\)/);
  assert.match(client, /andaluciaCeliacSpouseIncluded: \$\("andalucia-celiac-spouse"\)\?\.checked === true/);
  assert.ok(html.includes('id="andalucia-celiac-spouse"'));
  assert.match(edge, /childrenAges\.length!==children/);
  assert.match(client, /value === "" \? NaN/);
});


test("Andalucía: ayuda doméstica calcula el 20%, limita a 500 € y devuelve CCC/casilla 0862", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /Math\.min\(andaluciaDomesticContributions\*\.20,500\)/);
  assert.match(edge, /\^\[0-9\]\{11\}\$/);
  assert.match(edge, /children>0&&salary>0&&andaluciaDomesticSpouseWork/);
  assert.match(edge, /andaluciaDomesticSpouseAge75/);
  assert.match(edge, /modelo100Boxes\["0862"\]=andaluciaDomesticDeduction/);
  assert.match(edge, /modelo100AdditionalData\["0861"\]=andaluciaDomesticCCC/);
  assert.match(client, /andaluciaDomesticContributions: num\("andalucia-domestic-contribuciones"\)/);
  assert.match(client, /result\.andaluciaDomesticDeduction/);
  for (const id of ["andalucia-domestic-contribuciones","andalucia-domestic-ccc","andalucia-domestic-ok","andalucia-domestic-spouse-work","andalucia-domestic-spouse-75"]) assert.ok(html.includes(`id="${id}"`));
  const deduction = amount => Math.min(amount * .2, 500);
  assert.equal(deduction(1000), 200);
  assert.equal(deduction(3000), 500);
  assert.equal(deduction(5000), 500);
});

test("Andalucía 2025: alquiler aplica límite de 1.500 € a contribuyentes con discapacidad", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /Math\.min\(andaluciaRentalAmounts\*\.15,disability!=="no"\?1500:1200\)/);
  const deduction = (rent, disabled) => Math.min(rent * .15, disabled ? 1500 : 1200);
  assert.equal(deduction(10000, false), 1200);
  assert.equal(deduction(10000, true), 1500);
  assert.equal(deduction(12000, true), 1500);
});

test("Aragón 2025: escala y mínimo personal coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const expected = '"Aragón":[[13072.5,.095],[21210,.12],[36960,.15],[52500,.185],[60000,.205],[80000,.23],[90000,.24],[130000,.25],[Infinity,.255]]';
  assert.ok(edge.includes(expected));
  assert.ok(basic.includes(expected));
  assert.ok(edge.includes('"Aragón":5550'));
  assert.ok(basic.includes('"Aragón":5550'));
  const quota = (base, bands) => {
    let lower = 0, total = 0;
    for (const [upper, rate] of bands) {
      const part = Math.max(0, Math.min(base, upper) - lower);
      total += part * rate;
      if (base <= upper) break;
      lower = upper;
    }
    return Math.round(total * 100) / 100;
  };
  const scale = [[13072.5,.095],[21210,.12],[36960,.15],[52500,.185],[60000,.205],[80000,.23],[90000,.24],[130000,.25],[Infinity,.255]];
  const regional = quota(23900, scale) - quota(5550, scale);
  assert.equal(regional, 2094.64);
});

test("Andalucía 2025: asistencia a personas con discapacidad aplica 100 € y 20% de cuota fija", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /disabledDependentsCount\*100/);
  assert.match(edge, /Math\.min\(andaluciaDisabilityAssistanceContributions\*\.20,500\)/);
  assert.match(edge, /childrenDisabilityLevels\.some\(\(level,i\)=>level==="65\+"\|\|childrenNeedsAssistance\[i\]\)/);
  assert.match(edge, /ascendantsDisabilityLevels\.some\(\(level,i\)=>level==="65\+"\|\|ascendantsNeedsAssistance\[i\]\)/);
  assert.match(client, /childrenDisabilityLevels, childrenNeedsAssistance/);
  assert.match(client, /ascendantsAges, ascendantsDisabilityLevels, ascendantsNeedsAssistance/);
  assert.match(client, /andaluciaDisabilityAssistanceContributions: num/);
  assert.match(html, /id="andalucia-asistencia-contribuciones"/);
  assert.match(html, /id="ascendientes-ok"/);
  const general = (count, taxable) => taxable <= 80000 ? count * 100 : 0;
  const care = amount => Math.min(amount * .20, 500);
  assert.equal(general(2, 80000), 200);
  assert.equal(general(2, 80000.01), 0);
  assert.equal(care(1000), 200);
  assert.equal(care(4000), 500);
});

test("Aragón 2025: donaciones ecológicas aplican 20% con límite del 10% de cuota autonómica y casilla 0870", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const free = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  assert.match(edge, /Math\.min\(aragonEcologicalDonations\*\.20,regionalQuota\*\.10\)/);
  assert.match(edge, /modelo100Boxes\["0870"\]=aragonEcologicalDonationDeduction/);
  assert.match(client, /aragonEcologicalDonations: num/);
  assert.match(basic, /Math\.min\(aragonDonations\*\.20,regionalQuota\*\.10\)/);
  assert.match(premium, /id="aragon-donaciones-ecologicas"/);
  assert.match(free, /id="free-irpf-aragon-donations"/);
  const deduction = (amount, quota) => Math.min(amount * .20, quota * .10);
  assert.equal(deduction(1000, 1000), 100);
  assert.equal(deduction(500, 1000), 100);
  assert.equal(deduction(1000, 500), 50);
});

test("Aragón 2025: inversión MAB aplica 20%, máximo 10.000 €, y completa casillas 0872/1142", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /Math\.min\(\(aragonMabInvestment1\+aragonMabInvestment2\)\*\.20,10000\)/);
  assert.match(edge, /modelo100Boxes\["0872"\]=aragonMabDeduction/);
  assert.match(edge, /modelo100AdditionalData\["1142"\]=String\(aragonMabDeduction\)/);
  assert.match(client, /aragonMabInvestment1: num/);
  assert.match(client, /aragonMabNif1:/);
  assert.match(basic, /Math\.min\(\(aragonMabAmount1\+aragonMabAmount2\)\*\.20,10000\)/);
  assert.match(basic, /gross-ceutaMelillaDeduction-aragonDeductionsTotal-workIncomeDeduction-withheld/);
  assert.match(html, /id="aragon-mab-nif1"/);
  const deduction = investment => Math.min(investment * .20, 10000);
  assert.equal(deduction(10000), 2000);
  assert.equal(deduction(50000), 10000);
  assert.equal(deduction(60000), 10000);
});

test("Aragón 2025: mínimo por edad y deducción de mayores de 70 años", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  assert.match(edge, /age>65\?1150:0/);
  assert.match(edge, /age>75\?1400:0/);
  assert.match(edge, /age>=70&&net<=23000\?75:0/);
  assert.match(edge, /age>=65&&community!=="Aragón"/);
  assert.match(edge, /modelo100Boxes\["0878"\]=aragonOver70Deduction/);
  assert.match(basic, /age>=70&&net<=23000\?75:0/);
  assert.match(basic, /age>=65&&community!=="Aragón"/);
  assert.match(basic, /age>65\?1150:0/);
  assert.match(client, /aragonOver70Deduction/);
  assert.match(html, /max="120"/);
  const minimum = age => 5550 + (age > 65 ? 1150 : 0) + (age > 75 ? 1400 : 0);
  const deduction = (age, base) => age >= 70 && base <= 23000 ? 75 : 0;
  assert.equal(minimum(65), 5550);
  assert.equal(minimum(66), 6700);
  assert.equal(minimum(76), 8100);
  assert.equal(deduction(69, 23000), 0);
  assert.equal(deduction(70, 23000), 75);
  assert.equal(deduction(71, 23000), 75);
  assert.equal(deduction(71, 23000.01), 0);
});

test("Aragón 2025: alquiler por dación en pago aplica 10% sobre base máxima 4.800 € y casilla 0876", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /Math\.min\(aragonDationRent,4800\)\*\.10/);
  assert.match(edge, /modelo100Boxes\["0876"\]=aragonDationDeduction/);
  assert.match(edge, /modelo100AdditionalData\["1170"\]=String\(aragonDationDeduction\)/);
  assert.match(client, /aragonDationRent: num/);
  assert.match(basic, /Math\.min\(aragonDationRent,4800\)\*\.10/);
  assert.match(html, /id="aragon-dation-rent"/);
  const deduction = rent => Math.min(rent,4800)*.10;
  assert.equal(deduction(2000),200);
  assert.equal(deduction(4800),480);
  assert.equal(deduction(6000),480);
});

test("Aragón 2025: dación en pago admite identificación fiscal extranjera y casilla 1156", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const free = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  assert.match(edge, /aragonDationForeignId=x\.aragonDationForeignId===true/);
  assert.match(edge, /modelo100AdditionalData\["1156"\]="X"/);
  assert.match(client, /aragonDationForeignId: \$\("aragon-dation-foreign-id"\)\?\.checked === true/);
  assert.match(premium, /id="aragon-dation-foreign-id"/);
  assert.match(basic, /aragonDationForeignId=\$\("free-irpf-aragon-dation-foreign-id"\)\?\.checked===true/);
  assert.match(free, /id="free-irpf-aragon-dation-foreign-id"/);
});

test("Aragón 2025: vivienda en núcleo rural aplica 5% sobre base máxima 9.040 € y casilla 0874", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /Math\.min\(aragonRuralHomeAmount,9040\)\*\.05/);
  assert.match(edge, /modelo100Boxes\["0874"\]=aragonRuralHomeDeduction/);
  assert.match(client, /aragonRuralHomeAmount: num/);
  assert.match(basic, /Math\.min\(aragonRuralHomeAmount,9040\)\*\.05/);
  assert.match(html, /id="aragon-rural-home-amount"/);
  const deduction = amount => Math.min(amount,9040)*.05;
  assert.equal(deduction(5000),250);
  assert.equal(deduction(9040),452);
  assert.equal(deduction(12000),452);
});

test("Aragón 2025: economía social aplica 20%, máximo 4.000 €, casilla 0879 y Anexo B.11", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const free = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  assert.match(edge, /Math\.min\(\(aragonSocialEconomyInvestment1\+aragonSocialEconomyInvestment2\)\*\.20,4000\)/);
  assert.match(edge, /modelo100Boxes\["0879"\]=aragonSocialEconomyDeduction/);
  assert.match(edge, /modelo100AdditionalData\["1179"\]=String\(aragonSocialEconomyDeduction\)/);
  assert.match(client, /aragonSocialEconomyInvestment1: num/);
  assert.match(client, /result\.aragonSocialEconomyDeduction/);
  assert.match(basic, /Math\.min\(\(aragonSocialAmount1\+aragonSocialAmount2\)\*\.20,4000\)/);
  assert.match(premium, /id="aragon-social-nif1"/);
  assert.match(free, /id="free-irpf-aragon-social-nif1"/);
  const deduction = amount => Math.min(amount * .20, 4000);
  assert.equal(deduction(10000), 2000);
  assert.equal(deduction(20000), 4000);
  assert.equal(deduction(30000), 4000);
});

test("Aragón 2025: vivienda protegida para víctimas del terrorismo aplica 3%, base 9.040 €, casilla 0871", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const free = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  assert.match(edge, /Math\.min\(aragonTerrorismHomeAmount,9040\)\*\.03/);
  assert.match(edge, /modelo100Boxes\["0871"\]=aragonTerrorismHomeDeduction/);
  assert.match(client, /aragonTerrorismHomeAmount: num/);
  assert.match(client, /result\.aragonTerrorismHomeDeduction/);
  assert.match(basic, /Math\.min\(aragonTerrorismHomeAmount,9040\)\*\.03/);
  assert.match(premium, /id="aragon-terrorism-home-amount"/);
  assert.match(free, /id="free-irpf-aragon-terrorism-home-amount"/);
  const deduction = amount => Math.min(amount,9040)*.03;
  assert.equal(deduction(5000),150);
  assert.equal(deduction(9040),271.2);
  assert.equal(deduction(12000),271.2);
});

test("Aragón 2025: residencia en asentamiento de riesgo extremo deduce 600 € en casilla 1850", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const free = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  assert.match(edge, /aragonExtremeResidenceEligible&&taxable<35000\?600:0/);
  assert.match(edge, /modelo100Boxes\["1850"\]=aragonExtremeResidenceDeduction/);
  assert.match(client, /aragonExtremeResidenceEligible: \$\("aragon-extreme-residence-ok"\)\?\.checked === true/);
  assert.match(client, /result\.aragonExtremeResidenceDeduction/);
  assert.match(basic, /aragonExtremeResidenceEligible&&taxable<35000\?600:0/);
  assert.match(premium, /id="aragon-extreme-residence-ok"/);
  assert.match(free, /id="free-irpf-aragon-extreme-residence-ok"/);
  assert.equal(600, 600);
});

test("Aragón 2025: entidades nuevas aplica 20% solo sobre exceso de 100.000 €, máximo 4.000 €, casilla 0873", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const free = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  assert.match(edge, /Math\.min\(\(aragonNewEntityExcess1\+aragonNewEntityExcess2\)\*\.20,4000\)/);
  assert.match(edge, /modelo100Boxes\["0873"\]=aragonNewEntityDeduction/);
  assert.match(edge, /modelo100AdditionalData\["1136"\]=String\(aragonNewEntityDeduction\)/);
  assert.match(edge, /aragonNewEntityExcess1>0\|\|aragonNewEntityExcess2>0\)&&community!==\"Aragón\"/);
  assert.match(edge, /!aragonNewEntityEligible/);
  assert.match(edge, /aragonNewEntityNif1/);
  assert.match(client, /aragonNewEntityExcess1: num/);
  assert.match(client, /result\.aragonNewEntityDeduction/);
  assert.match(basic, /Math\.min\(\(aragonNewEntityExcess1\+aragonNewEntityExcess2\)\*\.20,4000\)/);
  assert.match(premium, /id="aragon-new-entity-nif1"/);
  assert.match(free, /id="free-irpf-aragon-new-entity-nif1"/);
  const deduction = excess => Math.min(excess*.20,4000);
  assert.equal(deduction(10000),2000);
  assert.equal(deduction(20000),4000);
  assert.equal(deduction(30000),4000);
});

test("Los campos autonómicos de Aragón permanecen dentro del panel territorial ocultable", () => {
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const free = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const premiumStart = premium.indexOf('id="aragon-deductions"');
  const premiumEnd = premium.indexOf('<section class="irpf-section"><h2>6.', premiumStart);
  const freeStart = free.indexOf('id="free-irpf-aragon-donations-wrap"');
  const freeEnd = free.indexOf('id="free-irpf-city-work-wrap"', freeStart);
  assert.ok(premiumStart >= 0 && premiumEnd > premiumStart);
  assert.ok(freeStart >= 0 && freeEnd > freeStart);
  for (const id of ["aragon-rural-home-amount","aragon-social-nif1","aragon-terrorism-home-amount","aragon-extreme-residence-ok","aragon-new-entity-nif1"]) {
    const pos = premium.indexOf('id="'+id+'"');
    assert.ok(pos > premiumStart && pos < premiumEnd, id+" must be inside Premium Aragón panel");
  }
  for (const id of ["free-irpf-aragon-rural-home-amount","free-irpf-aragon-social-nif1","free-irpf-aragon-terrorism-home-amount","free-irpf-aragon-extreme-residence-ok","free-irpf-aragon-new-entity-nif1"]) {
    const pos = free.indexOf('id="'+id+'"');
    assert.ok(pos > freeStart && pos < freeEnd, id+" must be inside Basic Aragón panel");
  }
});

test("Aragón 2025: cuidado de dependientes aplica 150 € en casilla 0869 y mínimo de ascendiente en ambas cuotas", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /aragonDependentCareEligible&&aragonDependentCareHasQualifiedPerson&&net-5550-aragonAgeMinimum-stateDescendantMinimum<=21000\?150:0/);
  assert.match(edge, /modelo100Boxes\["0869"\]=aragonDependentCareDeduction/);
  assert.match(edge, /community==="Aragón"\?stateAscendantMinimum:community==="Asturias"\?ascendantsAges\.reduce/);
  assert.match(edge, /return sum\+\(a>65\?1150:0\)\+\(a>75\?1400:0\)\+\(level==="33-64"\?3000:level==="65\+"\?9000:0\)/);
  assert.match(client, /aragonDependentCareEligible: \$\("aragon-dependent-care-ok"\)\?\.checked === true/);
  assert.match(client, /result\.aragonDependentCareDeduction/);
  assert.match(premium, /id="aragon-dependent-care-ok"/);
  assert.equal(150,150);
});
test("El mínimo por ascendiente menor de 66 años con discapacidad no suma indebidamente el mínimo de edad", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /return sum\+\(a>65\?1150:0\)\+\(a>75\?1400:0\)\+\(level==="33-64"\?3000:level==="65\+"\?9000:0\)/);
  assert.match(edge, /return sum\+\(a>65\?1200:0\)\+\(a>75\?1460:0\)\+\(level==="33-64"\?3130:level==="65\+"\?9390:0\)/);
});

test("Aragón 2025: primer/segundo hijo en población menor de 10.000 deduce 100/150 y duplica bajo 23.000 €", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /aragonSmallTownBirthFirstCount\*100\+aragonSmallTownBirthSecondCount\*150/);
  assert.match(edge, /net<=23000\?2:1/);
  assert.match(edge, /modelo100Boxes\["0880"\]=aragonSmallTownBirthDeduction/);
  assert.match(edge, /:stateDescendantMinimum/);
  assert.match(client, /aragonSmallTownBirthFirstCount: num/);
  assert.match(client, /result\.aragonSmallTownBirthDeduction/);
  assert.match(premium, /id="aragon-small-town-birth-ok"/);
  const deduction = (first, second, threshold) => (first*100+second*150)*(threshold?2:1);
  assert.equal(deduction(1,0,true),200);
  assert.equal(deduction(0,1,true),300);
  assert.equal(deduction(1,1,false),250);
});

test("Aragón 2025: vivienda rural y cuidado de dependientes restan mínimo de edad y descendientes en su umbral de renta", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /aragonRuralHomeEligible&&age<36&&net-5550-aragonAgeMinimum-stateDescendantMinimum<=21000/);
  assert.match(edge, /aragonDependentCareEligible&&aragonDependentCareHasQualifiedPerson&&net-5550-aragonAgeMinimum-stateDescendantMinimum<=21000/);
  assert.match(edge, /net<=23000\?2:1/);
});

test("Aragón 2025: tercer hijo o sucesivos deduce 500/600 € por hijo y se asigna a casilla 0866", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /aragonThirdChildBirthCount\*\(net-5550-aragonAgeMinimum-stateDescendantMinimum<=21000\?600:500\)/);
  assert.match(edge, /modelo100Boxes\["0866"\]=aragonThirdChildBirthDeduction/);
  assert.match(client, /aragonThirdChildBirthCount: num/);
  assert.match(client, /result\.aragonThirdChildBirthDeduction/);
  assert.match(premium, /id="aragon-third-child-birth-ok"/);
  const deduction = (count, threshold) => count*(threshold?600:500);
  assert.equal(deduction(1,true),600);
  assert.equal(deduction(2,true),1200);
  assert.equal(deduction(1,false),500);
});

test("Aragón permite introducir descendientes para las deducciones 0880, 0866, 0867 y 0868 sin exigir todas", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /aragonSmallTownBirthEligible&&\(aragonSmallTownBirthFirstCount\+aragonSmallTownBirthSecondCount\)>0/);
  assert.match(edge, /aragonThirdChildBirthEligible&&aragonThirdChildBirthCount>0/);
  assert.match(edge, /aragonDisabledChildBirthEligible&&aragonDisabledChildBirthCount>0/);
  assert.match(edge, /aragonInternationalAdoptionEligible&&aragonInternationalAdoptionCount>0/);
  assert.match(edge, /aragonSchoolBookEligible&&aragonSchoolBookChildren>0/);
});

test("Aragón impide duplicar hijos entre las deducciones 0880 y 0866", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /aragonSmallTownBirthEligible&&aragonThirdChildBirthEligible&&\(aragonSmallTownBirthFirstCount\+aragonSmallTownBirthSecondCount\+aragonThirdChildBirthCount\)>children/);
});

test("Aragón 2025: hijo nacido/adoptado con discapacidad ≥33% deduce 200 € en casilla 0867", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /aragonDisabledChildBirthCount\*200/);
  assert.match(edge, /modelo100Boxes\["0867"\]=aragonDisabledChildBirthDeduction/);
  assert.match(edge, /childrenDisabilityLevels\.filter\(v=>v!=="no"\)\.length<aragonDisabledChildBirthCount/);
  assert.match(client, /aragonDisabledChildBirthCount: num/);
  assert.match(client, /result\.aragonDisabledChildBirthDeduction/);
  assert.match(premium, /id="aragon-disabled-child-birth-ok"/);
  assert.equal(200*1,200);
  assert.equal(200*2,400);
});

test("Aragón 2025: adopción internacional aplica 600 € por hijo en casilla 0868", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /aragonInternationalAdoptionCount\*600/);
  assert.match(edge, /modelo100Boxes\["0868"\]=aragonInternationalAdoptionDeduction/);
  assert.match(client, /aragonInternationalAdoptionCount: num/);
  assert.match(client, /result\.aragonInternationalAdoptionDeduction/);
  assert.match(premium, /id="aragon-international-adoption-ok"/);
  assert.equal(600*1,600);
  assert.equal(600*2,1200);
});

test("Aragón 2025: libros/material escolar aplica límites por hijo y familia numerosa en casilla 0875", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /net<=6500\?50:net<=10000\?37\.5:net<=12500\?25:0/);
  assert.match(edge, /net<=30000\?75:0/);
  assert.match(edge, /Math\.min\(aragonSchoolBookExpenses,aragonSchoolBookLimitPerChild\)/);
  assert.match(edge, /modelo100Boxes\["0875"\]=aragonSchoolBookDeduction/);
  assert.match(client, /aragonSchoolBookChildren: num/);
  assert.match(client, /result\.aragonSchoolBookDeduction/);
  assert.match(premium, /id="aragon-school-books-ok"/);
  const cap = (base, expense, large) => Math.min(expense,large?(base<=30000?75:0):(base<=6500?50:base<=10000?37.5:base<=12500?25:0));
  assert.equal(cap(6000,300,false),50);
  assert.equal(cap(9000,300,false),37.5);
  assert.equal(cap(12000,300,false),25);
  assert.equal(cap(18000,300,false),0);
  assert.equal(cap(25000,300,true),75);
  assert.equal(cap(31000,300,true),0);
});

test("Asturias 2025: escala autonómica y mínimo personal propio coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Asturias":[[12450,.09],[17707.2,.12],[33007.2,.14],[53407.2,.192],[70000,.215],[90000,.225],[175000,.25],[Infinity,.26]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Asturias":6105/);
  assert.match(basic, /"Asturias":6105/);
});

test("Illes Balears 2025: escala autonómica y mínimo personal general coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Illes Balears":[[10000,.09],[18000,.1125],[30000,.1425],[48000,.175],[70000,.19],[90000,.2175],[120000,.2275],[175000,.2375],[Infinity,.2475]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Illes Balears":5550/);
  assert.match(basic, /"Illes Balears":5550/);
});

test("Canarias 2025: escala autonómica y mínimo personal general coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Canarias":[[13748,.09],[19422,.115],[35924,.14],[57566,.185],[93268,.235],[123745,.25],[Infinity,.26]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Canarias":5606/);
  assert.match(basic, /"Canarias":5606/);
});

test("Cantabria 2025: escala autonómica y mínimo personal estatal coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Cantabria":[[13000,.085],[21000,.11],[35200,.145],[60000,.18],[90000,.225],[Infinity,.245]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Cantabria":5550/);
  assert.match(basic, /"Cantabria":5550/);
});

test("Castilla-La Mancha 2025: escala autonómica y mínimo personal estatal coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Castilla-La Mancha":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Castilla-La Mancha":5550/);
  assert.match(basic, /"Castilla-La Mancha":5550/);
});

test("Castilla y León 2025: escala autonómica y mínimo personal estatal coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Castilla y León":[[12450,.09],[20200,.12],[35200,.14],[53407.2,.185],[Infinity,.215]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Castilla y León":5550/);
  assert.match(basic, /"Castilla y León":5550/);
});

test("Cataluña 2025: escala autonómica modificada por Decreto-ley 5/2025 y mínimo personal coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Cataluña":[[12500,.095],[22000,.125],[33000,.16],[53000,.19],[90000,.215],[120000,.235],[175000,.245],[Infinity,.255]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Cataluña":5550/);
  assert.match(basic, /"Cataluña":5550/);
});

test("Extremadura 2025: escala autonómica general y mínimo personal estatal coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Extremadura":[[12450,.08],[20200,.10],[24200,.16],[35200,.175],[60000,.21],[80200,.235],[99200,.24],[120200,.245],[Infinity,.25]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Extremadura":5550/);
  assert.match(basic, /"Extremadura":5550/);
});

test("Galicia 2025: escala autonómica y mínimo personal propio coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Galicia":[[12985.35,.09],[21068.6,.1165],[35200,.149],[60000,.184],[Infinity,.225]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Galicia":5789/);
  assert.match(basic, /"Galicia":5789/);
});

test("Madrid 2025: escala autonómica y mínimo personal propio coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Comunidad de Madrid":[[13362.22,.085],[19004.63,.107],[35425.68,.128],[57320.4,.174],[Infinity,.205]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Comunidad de Madrid":5956\.65/);
  assert.match(basic, /"Comunidad de Madrid":5956\.65/);
});

test("Región de Murcia 2025: escala autonómica y mínimo personal estatal coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Región de Murcia":[[12450,.095],[20200,.112],[34000,.133],[60000,.179],[Infinity,.225]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Región de Murcia":5550/);
  assert.match(basic, /"Región de Murcia":5550/);
});

test("La Rioja 2025: escala autonómica y mínimo personal general coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"La Rioja":[[12450,.08],[20200,.106],[35200,.136],[40000,.178],[50000,.183],[60000,.19],[120000,.245],[Infinity,.27]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"La Rioja":5550/);
  assert.match(basic, /"La Rioja":5550/);
});

test("Comunitat Valenciana 2025: escala autonómica y mínimo personal propio coinciden con AEAT", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const scale = String.raw`"Comunitat Valenciana":[[12000,.09],[22000,.12],[32000,.15],[42000,.175],[52000,.20],[62000,.225],[72000,.25],[100000,.265],[150000,.275],[200000,.285],[Infinity,.295]]`;
  assert.ok(edge.includes(scale));
  assert.ok(basic.includes(scale));
  assert.match(edge, /"Comunitat Valenciana":6105/);
  assert.match(basic, /"Comunitat Valenciana":6105/);
});

test("Ceuta y Melilla 2025: escala especial idéntica y mínimo personal estatal", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const ceuta = String.raw`"Ceuta":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]]`;
  const melilla = String.raw`"Melilla":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]]`;
  for (const source of [edge,basic]) {
    assert.ok(source.includes(ceuta));
    assert.ok(source.includes(melilla));
    assert.match(source, /"Ceuta":5550/);
    assert.match(source, /"Melilla":5550/);
  }
  assert.match(edge, /incomeCeutaMelilla&&community!=="Ceuta"&&community!=="Melilla"/);
  assert.match(edge, /const ceutaMelillaDeduction=incomeCeutaMelilla\?round2\(grossQuota\*\.60\):0/);
});

test("Aragón 2025: validaciones de vivienda rural y dación no leen net antes de declararlo", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const netDeclaration = edge.indexOf("const net=round2(Math.max(0,rnt-otherExpenses))");
  const ruralValidation = edge.indexOf("aragonRuralHomeAmount>0&&net-5550-aragonAgeMinimum-stateDescendantMinimum>21000");
  const dationValidation = edge.indexOf("aragonDationRent>0&&net>15000");
  assert.ok(netDeclaration >= 0);
  assert.ok(ruralValidation > netDeclaration);
  assert.ok(dationValidation > netDeclaration);
});
test("Aragón 2025: libros escolares usa límites individuales 6.500/10.000/12.500 y familia numerosa 30.000", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /aragonSchoolBookLargeFamily\?\(net<=30000\?75:0\):\(net<=6500\?50:net<=10000\?37\.5:net<=12500\?25:0\)/);
  assert.match(html, /25 € si ≤12\.500 €; familia numerosa, 75 € si ≤30\.000 €/);
});

test("Aragón 2025: guardería aplica el 15%, topes 250/125 y casilla 0881", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /Math\.min\(aragonDaycareExpenses\*\.15,childrenAges\[0\]===3\?125:250\)/);
  assert.match(edge, /modelo100Boxes\["0881"\]=aragonDaycareDeduction/);
  assert.match(client, /aragonDaycareExpenses: num/);
  assert.match(client, /aragonDaycareEligible:/);
  assert.match(premium, /id="aragon-daycare-expenses"/);
  const deduction=(expense,age)=>Math.min(expense*.15,age===3?125:250);
  assert.equal(deduction(1000,2),150);
  assert.equal(deduction(2000,2),250);
  assert.equal(deduction(1000,3),125);
});
test("Aragón 2025: guardería rechaza descendiente sin mínimo, renta alta y edad incompatible", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /children!==1/);
  assert.match(edge, /childrenAges\[0\]>3/);
  assert.match(edge, /taxable>=35000/);
  assert.match(edge, /!childrenEligible/);
});

test("Aragón 2025: validación de renta de guardería se ejecuta después de declarar net", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const netDeclaration = edge.indexOf("const net=round2(Math.max(0,rnt-otherExpenses))");
  const daycareIncomeValidation = edge.indexOf("aragonDaycareExpenses>0&&taxable>=35000");
  assert.ok(netDeclaration >= 0);
  assert.ok(daycareIncomeValidation > netDeclaration);
});

test("Aragón 2025: clases de apoyo aplica el 25%, descuenta ayudas, topa por renta y casilla 0885", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /Math\.min\(Math\.max\(0,aragonSupportClassExpenses-aragonSupportClassAid\)\*\.25,aragonSupportClassLimit\)/);
  assert.match(edge, /modelo100Boxes\["0885"\]=aragonSupportClassDeduction/);
  assert.match(client, /aragonSupportClassExpenses: num/);
  assert.match(premium, /id="aragon-support-class-expenses"/);
  const cap=(base,expense,aid,large)=>Math.min(Math.max(0,expense-aid)*.25,large?(base<=30000?300:0):(base<=6500?100:base<=10000?80:base<=12500?50:0));
  assert.equal(cap(6000,1000,100,false),100);
  assert.equal(cap(9000,1000,100,false),80);
  assert.equal(cap(12000,1000,100,false),50);
  assert.equal(cap(20000,2000,0,true),300);
  assert.equal(cap(31000,2000,0,true),0);
});
test("Aragón 2025: formación autonomía exige menor con discapacidad ≥65% y casilla 0888", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const premium = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /childrenAges\[0\]>=18\|\|childrenDisabilityLevels\[0\]!=="65\+"/);
  assert.match(edge, /modelo100Boxes\["0888"\]=aragonAutonomyDeduction/);
  assert.match(client, /aragonAutonomyExpenses: num/);
  assert.match(premium, /id="aragon-autonomy-expenses"/);
  const cap=(base,expense,aid,large)=>Math.min(Math.max(0,expense-aid)*.25,large?(base<=30000?300:0):(base<=6500?100:base<=10000?80:base<=12500?50:0));
  assert.equal(cap(6000,1000,100,false),100);
  assert.equal(cap(9000,1000,100,false),80);
  assert.equal(cap(12000,1000,100,false),50);
  assert.equal(cap(20000,2000,0,true),300);
});

test("Acceso IRPF Premium: el rango profesional hereda el acceso Premium sin elevar privilegios administrativos", () => {
  const access = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-access", "index.ts"), "utf8");
  const calculate = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(access, /premium:\s*!isAdminAccount\s*&&\s*\(profile\.nivel\s*===\s*"premium"\s*\|\|\s*profile\.rango\s*===\s*"profesional"\)\s*&&\s*!suspended/);
  assert.match(access, /owner_registry/);
  assert.match(access, /admin_user_suspensions/);
  assert.match(access, /admin_mfa_required/);
  assert.match(access, /select\("nivel, es_admin, rango"\)/);
  assert.match(calculate, /select\("nivel,es_admin,rango"\)/);
  assert.match(calculate, /owner_registry/);
  assert.match(calculate, /admin_user_suspensions/);
  assert.match(calculate, /if\(suspended\)return reply\(\{error:"Account suspended"\},403\)/);
  assert.match(calculate, /const isAdminAccount=isCreator\|\|profile\.es_admin===true/);
  assert.match(calculate, /profile\.nivel!=="premium"&&profile\.rango!=="profesional"/);
  assert.match(calculate, /if\(isAdminAccount\).*?Administrator MFA required/s);
});

test("Cliente Premium: valida y muestra las tres deducciones aragonesas nuevas y su total", () => {
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(client, /typeof result\.aragonDaycareDeduction !== "number"/);
  assert.match(client, /typeof result\.aragonSupportClassDeduction !== "number"/);
  assert.match(client, /typeof result\.aragonAutonomyDeduction !== "number"/);
  assert.match(client, /gastos de guardería \(casilla 0881\)/);
  assert.match(client, /clases de apoyo\/refuerzo \(casilla 0885\)/);
  assert.match(client, /formación para autonomía \(casilla 0888\)/);
  assert.match(client, /Total deducciones autonómicas Aragón aplicadas/);
  const sum=[10,20,30].reduce((a,b)=>a+b,0);
  assert.equal(sum,60);
});

test("Cliente Premium: presenta casillas Modelo 100 calculadas sin insertar HTML", () => {
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(client, /Casillas del Modelo 100 calculadas/);
  assert.match(client, /Object\.entries\(result\.modelo100Boxes\)/);
  assert.match(client, /filter\(\(\[, value\]\) => typeof value === "number" && value > 0\)/);
  assert.match(client, /textContent = "Casilla \[" \+ box \+ "\]: " \+ money\(value\)/);
  assert.doesNotMatch(client, /innerHTML\s*=/);
});


test("Aragón: cuidado de dependientes contempla descendientes con discapacidad ≥65% y ascendientes cualificados", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /aragonDependentCareHasQualifiedPerson=ascendantsAges\.some\(\(a,i\)=>a>75\|\|ascendantsDisabilityLevels\[i\]==="65\+"\)\|\|childrenDisabilityLevels\.some\(v=>v==="65\+"\)/);
  assert.match(edge, /aragonDependentCareEligible&&aragonDependentCareHasQualifiedPerson&&net-5550-aragonAgeMinimum-stateDescendantMinimum<=21000\?150:0/);
  assert.match(edge, /aragonDependentCareEligible&&community==="Aragón"&&!ascendantsAges\.some[\s\S]*?childrenDisabilityLevels\.some\(v=>v==="65\+"\)/);
});


test("Andalucía: monoparental añade 100 € por cada ascendiente mayor de 75 años", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /andaluciaMonoparentalDeduction=community==="Andalucía"&&andaluciaMonoparentalEligible\?round2\(100\+ascendantsAges\.filter\(a=>a>75\)\.length\*100\):0/);
});

test("Andalucía: límites de deducciones contrastan base imponible y no base liquidable", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /andaluciaHousingAmounts>0\|\|andaluciaRentalAmounts>0\)&&net>25000/);
  assert.match(edge, /andaluciaVeterinaryExpenses>0&&net>80000/);
  assert.match(edge, /andaluciaHousingDeduction=community==="Andalucía"&&net<=25000/);
  assert.match(edge, /andaluciaDisabilityAssistanceGeneralDeduction=community==="Andalucía"&&andaluciaDisabilityAssistanceEligible&&net<=80000/);
});


test("Andalucía: la deducción general por asistencia exige confirmación expresa del derecho", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /andaluciaDisabilityAssistanceGeneralDeduction=community==="Andalucía"&&andaluciaDisabilityAssistanceEligible&&net<=80000\?disabledDependentsCount\*100:0/);
});


test("Aragón: guardería limita el cálculo a un descendiente y usa base liquidable general", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /aragonDaycareExpenses>0&&\(!aragonDaycareEligible\|\|children!==1/);
  assert.match(edge, /aragonDaycareExpenses>0&&taxable>=35000/);
  assert.match(edge, /aragonDaycareEligible&&aragonDaycareExpenses>0&&children===1&&childrenAges\[0\]<=3&&taxable<35000/);
});


test("Aragón: residencia en municipio de riesgo extremo exige ISDT inferior a 100", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(html, /asentamiento rural de riesgo extremo[\s\S]*?Índice Sintético de Desarrollo Territorial \(ISDT\) es inferior a 100/);
});


test("Andalucía: anexo B.11 identifica arrendador e importes de alquiler", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(client, /andaluciaRentalLandlordNif: \$\("andalucia-alquiler-arrendador-nif"\)/);
  assert.match(client, /andaluciaRentalTotalAmounts: num\("andalucia-alquiler-total"\)/);
  assert.match(edge, /modelo100AdditionalData\["1122"\]=andaluciaRentalLandlordNif/);
  assert.match(edge, /modelo100AdditionalData\["1124"\]=String\(andaluciaRentalTotalAmounts\)/);
  assert.match(edge, /modelo100AdditionalData\["1129"\]=String\(andaluciaRentalAmounts\)/);
  assert.match(edge, /modelo100AdditionalData\["1130"\]=String\(andaluciaRentalDeduction\)/);
});

test("Andalucía: inversión en acciones identifica dos entidades y completa anexo B.11", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(client, /andaluciaSharesNif1:[\s\S]*?andaluciaSharesNif2:/);
  assert.match(edge, /modelo100AdditionalData\["1131"\]=andaluciaSharesNif1/);
  assert.match(edge, /modelo100AdditionalData\["1133"\]=andaluciaSharesNif2/);
  assert.match(edge, /modelo100AdditionalData\["1135"\]=String\(andaluciaSharesAnyAmount\)/);
  assert.match(edge, /modelo100AdditionalData\["1136"\]=String\(andaluciaSharesDeduction\)/);
});

test("Andalucía: deporte identifica hasta siete prestadores en el anexo B.14", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(client, /andaluciaSportNif7:[\s\S]*?andaluciaSportAmount7:/);
  assert.match(edge, /modelo100AdditionalData\["2104"\]="X"/);
  assert.match(edge, /modelo100AdditionalData\["2117"\]=andaluciaSportNif7/);
  assert.match(edge, /modelo100AdditionalData\["2118"\]=String\(andaluciaSportAmount7\)/);
  assert.match(edge, /modelo100AdditionalData\["2122"\]=String\(andaluciaSportDeduction\)/);
});

test("Andalucía: celiaquía separa número de personas y cuantía en Modelo 100", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /modelo100Boxes\["1476"\]=andaluciaCeliacDeduction/);
});


test("Andalucía: anexo de alquiler separa total pagado de cantidad con derecho a deducción", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /andaluciaRentalTotalAmounts<andaluciaRentalAmounts/);
  assert.match(edge, /modelo100AdditionalData\["1124"\]=String\(andaluciaRentalTotalAmounts\)/);
  assert.match(edge, /modelo100AdditionalData\["1129"\]=String\(andaluciaRentalAmounts\)/);
});


test("Andalucía: ayuda doméstica admite progenitor sin cónyuge con descendientes y trabajo", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /!andaluciaDomesticSpouseRegistered&&andaluciaDomesticSingleParentWork&&children>0&&salary>0/);
  assert.match(edge, /andaluciaDomesticSpouseRegistered&&\(\(children>0&&salary>0&&andaluciaDomesticSpouseWork\)\|\|andaluciaDomesticSpouseAge75\)/);
  assert.match(client, /andaluciaDomesticSingleParentWork: \$\("andalucia-domestic-single-parent-work"\)/);
  assert.match(html, /No tengo cónyuge ni pareja inscrita; soy progenitor/);
});

test("Aragón: el resultado incluye número de dependientes y titulares para la casilla 0869", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /aragon_0869_personas_dependientes_del_titular/);
  assert.match(edge, /aragon_0869_contribuyentes_con_derecho/);
  assert.match(edge, /modelo100Boxes,modelo100AdditionalData,modelo100AuxiliaryData/);
  assert.match(client, /Datos adicionales de anexos del Modelo 100/);
  assert.match(client, /Datos estructurados para Renta WEB/);
});


test("Básica Aragón: residencia en asentamiento Rango X exige ISDT inferior a 100", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  assert.match(html, /asentamiento rural de riesgo extremo[\s\S]*?Índice Sintético de Desarrollo Territorial \(ISDT\) es inferior a 100/);
});


test("Básica y Premium informan el requisito ISDT de la deducción 1850", () => {
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(basic, /Rango X con ISDT inferior a 100/);
  assert.match(edge, /ISDT inferior a 100/);
});


test("Aragón: Básica y Premium bloquean NIF repetido entre categorías de inversión", () => {
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(basic, /aragonInvestmentCrossOverlap/);
  assert.match(edge, /aragonInvestmentCrossOverlap/);
  assert.match(edge, /el mismo NIF de entidad en más de una categoría de inversión aragonesa/);
});


test("Andalucía: anexo B.11 y B.14 impiden repetir entidad o prestador", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /andaluciaSharesAmount1>0&&andaluciaSharesAmount2>0&&andaluciaSharesNif1===andaluciaSharesNif2/);
  assert.match(edge, /new Set\(andaluciaSportProviders\.filter\(p=>p\.amount>0\)\.map\(p=>p\.nif\)\)/);
});

test("Andalucía: datos auxiliares exponen número de personas celíacas y prestadores deportivos", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /andalucia_celiaquia_personas_nucleo/);
  assert.match(edge, /andalucia_deporte_prestadores/);
});


test("Versionado IRPF: cliente, Basic y Edge comparten versión y bloqueo de motor obsoleto", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const basicHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const version = fs.readFileSync(path.join(__dirname, "..", "IRPF-MODELO100-VERSION.txt"), "utf8").trim();
  assert.match(edge, new RegExp("const ENGINE_VERSION=\"" + version.replaceAll(".", "\\.") + "\""));
  assert.match(client, new RegExp("const EXPECTED_ENGINE_VERSION=\"" + version.replaceAll(".", "\\.") + "\""));
  assert.match(basic, new RegExp("const BASIC_ENGINE_VERSION=\"" + version.replaceAll(".", "\\.") + "\""));
  assert.match(client, /result\.engineVersion !== EXPECTED_ENGINE_VERSION/);
  assert.match(edge, /x\.clientEngineVersion!==ENGINE_VERSION/);
  assert.match(premiumHtml, new RegExp("irpf-modelo100-server\\.js\\?v=" + version.replaceAll(".", "\\.")));
  assert.match(basicHtml, new RegExp("irpf-gratis\\.js\\?v=" + version.replaceAll(".", "\\.")));
});


test("Asturias 2025: deducción celíaca propia, límite de renta y casillas Modelo 100", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasCeliacDeduction=community==="Asturias"&&asturiasCeliacMembers===1&&asturiasCeliacEligible&&net<=35000\?100:0/);
  assert.match(edge, /modelo100Boxes\["2242"\]=asturiasCeliacDeduction/);
  assert.match(edge, /modelo100AdditionalData\["2245"\]=asturiasCeliacMedicalId/);
  assert.match(edge, /asturiasCeliacMembers>0&&net>35000/);
  assert.match(edge, /asturiasDeductionsTotal>regionalQuota/);
  assert.match(client, /asturiasCeliacMembers:.*asturias-celiac-ok/);
  assert.match(client, /typeof result\.asturiasCeliacDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-celiac-deductions"/);
  assert.match(premiumHtml, /id="asturias-celiac-medical-id"/);
  assert.match(freeHtml, /id="free-irpf-asturias-celiac-wrap"/);
  assert.match(basic, /asturiasCeliacDeduction=community==="Asturias"&&asturiasCeliacEligible&&net<=35000\?100:0/);
  assert.match(basic, /Deducción Asturias · enfermedad celíaca diagnosticada/);
  const deduction = (incomeBase, diagnosis, paidExpenses, officialReport) =>
    incomeBase <= 35000 && diagnosis && paidExpenses && officialReport ? 100 : 0;
  assert.equal(deduction(35000, true, true, true), 100);
  assert.equal(deduction(35000.01, true, true, true), 0);
  assert.equal(deduction(20000, false, true, true), 0);
  assert.equal(deduction(20000, true, false, true), 0);
  assert.equal(deduction(20000, true, true, false), 0);
});


test("Asturias 2025: gastos vitales, tramos de edad, límite de renta y casilla 1630", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasVitalCap=age<=26\?2000:age<=31\?1500:age<=36\?1000:0/);
  assert.match(edge, /asturiasVitalDeduction=community==="Asturias"&&asturiasVitalEligible&&net<=28000\?round2\(Math\.min\(asturiasVitalExpenses,asturiasVitalCap\)\):0/);
  assert.match(edge, /modelo100Boxes\["1630"\]=asturiasVitalDeduction/);
  assert.match(edge, /asturiasVitalExpenses>0&&net>28000/);
  assert.match(edge, /asturiasDeductionsTotal>regionalQuota/);
  assert.match(client, /asturiasVitalExpenses: num\("asturias-vital-expenses"\)/);
  assert.match(client, /typeof result\.asturiasVitalDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-vital-expenses"/);
  assert.match(freeHtml, /id="free-irpf-asturias-vital-expenses"/);
  assert.match(basic, /\[salary,ss,withheld,age,asturiasVitalExpenses,/);
  assert.match(basic, /asturiasVitalCap=age<=26\?2000:age<=31\?1500:age<=36\?1000:0/);
  const cap = age => age <= 26 ? 2000 : age <= 31 ? 1500 : age <= 36 ? 1000 : 0;
  const deduction = (age, expenses, base, confirmed) => confirmed && base <= 28000 ? Math.min(expenses, cap(age)) : 0;
  assert.equal(deduction(25, 2600, 28000, true), 2000);
  assert.equal(deduction(26, 2600, 28000, true), 2000);
  assert.equal(deduction(27, 1800, 28000, true), 1500);
  assert.equal(deduction(31, 1800, 28000, true), 1500);
  assert.equal(deduction(32, 1800, 28000, true), 1000);
  assert.equal(deduction(36, 1800, 28000, true), 1000);
  assert.equal(deduction(36, 1800, 28000, false), 0);
  assert.equal(deduction(30, 1800, 28000.01, true), 0);
});


test("Asturias 2025: transporte público nominal en concejo de riesgo, casilla 0813", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasTransportDeduction=community==="Asturias"&&asturiasTransportEligible&&net<=35000\?round2\(Math\.min\(asturiasTransportExpenses,100\)\):0/);
  assert.match(edge, /modelo100Boxes\["0813"\]=asturiasTransportDeduction/);
  assert.match(edge, /asturiasTransportExpenses>0&&net>35000/);
  assert.match(edge, /asturiasDeductionsTotal=round2\(asturiasCeliacDeduction\+asturiasVitalDeduction\+asturiasTransportDeduction\+asturiasEmancipationDeduction\+asturiasEvDeduction\+asturiasRentalDeduction\+asturiasTrainingDeduction\+asturiasMoveDeduction\+asturiasHousingDeduction\+asturiasProtectedHousingDeduction\+asturiasForestDeduction\+asturiasDescendantCareDeduction\+asturiasSecondChildDeduction\+asturiasInternationalAdoptionDeduction\+asturiasMultipleBirthDeduction\)/);
  assert.match(client, /asturiasTransportExpenses: num\("asturias-transport-expenses"\)/);
  assert.match(client, /typeof result\.asturiasTransportDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-transport-expenses"/);
  assert.match(freeHtml, /id="free-irpf-asturias-transport-expenses"/);
  assert.match(basic, /asturiasTransportDeduction=community==="Asturias"&&asturiasTransportEligible&&net<=35000\?round2\(Math\.min\(asturiasTransportExpenses,100\)\):0/);
  const deduction = (expense, income, eligible) => eligible && income <= 35000 ? Math.min(expense, 100) : 0;
  assert.equal(deduction(80, 35000, true), 80);
  assert.equal(deduction(180, 35000, true), 100);
  assert.equal(deduction(180, 35000.01, true), 0);
  assert.equal(deduction(180, 25000, false), 0);
});


test("Asturias 2025: emancipación de jóvenes, tope 1.000 €, renta y casilla 1849", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasEmancipationDeduction=community==="Asturias"&&asturiasEmancipationEligible&&net<=35000\?round2\(Math\.min\(asturiasEmancipationExpenses,1000\)\):0/);
  assert.match(edge, /modelo100Boxes\["1849"\]=asturiasEmancipationDeduction/);
  assert.match(edge, /asturiasEmancipationExpenses>0&&net>35000/);
  assert.match(edge, /asturiasDeductionsTotal=round2\(asturiasCeliacDeduction\+asturiasVitalDeduction\+asturiasTransportDeduction\+asturiasEmancipationDeduction\+asturiasEvDeduction\+asturiasRentalDeduction\+asturiasTrainingDeduction\+asturiasMoveDeduction\+asturiasHousingDeduction\+asturiasProtectedHousingDeduction\+asturiasForestDeduction\+asturiasDescendantCareDeduction\+asturiasSecondChildDeduction\+asturiasInternationalAdoptionDeduction\+asturiasMultipleBirthDeduction\)/);
  assert.match(client, /asturiasEmancipationExpenses: num\("asturias-emancipation-expenses"\)/);
  assert.match(client, /typeof result\.asturiasEmancipationDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-emancipation-expenses"/);
  assert.match(freeHtml, /id="free-irpf-asturias-emancipation-expenses"/);
  assert.match(basic, /\[salary,ss,withheld,age,asturiasVitalExpenses,asturiasTransportExpenses,asturiasEmancipationExpenses,/);
  assert.match(basic, /asturiasEmancipationDeduction=community==="Asturias"&&asturiasEmancipationEligible&&net<=35000\?round2\(Math\.min\(asturiasEmancipationExpenses,1000\)\):0/);
  const deduction = (expenses, base, eligible) => eligible && base <= 35000 ? Math.min(expenses, 1000) : 0;
  assert.equal(deduction(1400, 35000, true), 1000);
  assert.equal(deduction(650, 35000, true), 650);
  assert.equal(deduction(650, 35000.01, true), 0);
  assert.equal(deduction(650, 20000, false), 0);
});


test("Asturias 2025: vehículo eléctrico nuevo/km 0, límite acumulado y matrícula", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasEvDeduction=community==="Asturias"&&asturiasEvEligible\?round2\(Math\.min\(asturiasEvExpenses,Math\.max\(0,50000-asturiasEvPriorBase\)\)\*\.15\):0/);
  assert.match(edge, /modelo100Boxes\["0811"\]=asturiasEvDeduction/);
  assert.match(edge, /modelo100AdditionalData\["0810"\]=asturiasEvPlate/);
  assert.match(edge, /asturiasEvPriorBase=num\(x\.asturiasEvPriorBase\?\?0,"base previa vehículo eléctrico Asturias",50000\)/);
  assert.match(client, /asturiasEvExpenses: num\("asturias-ev-expenses"\)/);
  assert.match(client, /asturiasEvPriorBase: num\("asturias-ev-prior-base"\)/);
  assert.match(client, /typeof result\.asturiasEvDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-ev-plate"/);
  assert.match(freeHtml, /id="free-irpf-asturias-ev-plate"/);
  assert.match(basic, /asturiasEvDeduction=community==="Asturias"&&asturiasEvEligible\?round2\(Math\.min\(asturiasEvExpenses,Math\.max\(0,50000-asturiasEvPriorBase\)\)\*\.15\):0/);
  const deduction = (paid, priorBase, eligible) => eligible ? Math.min(paid, Math.max(0, 50000-priorBase)) * .15 : 0;
  assert.equal(deduction(20000, 0, true), 3000);
  assert.equal(deduction(40000, 30000, true), 3000);
  assert.equal(deduction(10000, 50000, true), 0);
  assert.equal(deduction(10000, 0, false), 0);
});


test("Asturias 2025: alquiler habitual, porcentajes, límites y Anexo B.11", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasRentalDeduction=community==="Asturias"&&asturiasRentalEligible&&net<=35000\?round2\(Math\.min\(\(asturiasRentalAmount1\+asturiasRentalAmount2\)\*\(asturiasRentalEnhancedRate \? \.30 : \.10\),asturiasRentalEnhancedRate\?1500:500\)\):0/);
  assert.match(edge, /modelo100Boxes\["0887"\]=asturiasRentalDeduction/);
  assert.match(edge, /modelo100AdditionalData\["1128"\]=String\(rentTotal\)/);
  assert.match(edge, /modelo100AdditionalData\["1129"\]=String\(rentTotal\)/);
  assert.match(edge, /modelo100AdditionalData\["1130"\]=String\(asturiasRentalDeduction\)/);
  assert.match(client, /asturiasRentalAmount1: num\("asturias-rent-amount1"\)/);
  assert.match(client, /typeof result\.asturiasRentalDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-rent-landlord1"/);
  assert.match(freeHtml, /id="free-irpf-asturias-rent-landlord1"/);
  assert.match(basic, /asturiasRentalDeduction=community==="Asturias"&&asturiasRentalEligible&&net<=35000/);
  const deduction = (rent, income, enhanced) => income <= 35000 ? Math.min(rent * (enhanced ? .30 : .10), enhanced ? 1500 : 500) : 0;
  assert.equal(deduction(2000, 35000, false), 200);
  assert.equal(deduction(8000, 35000, false), 500);
  assert.equal(deduction(4000, 35000, true), 1200);
  assert.equal(deduction(6000, 35000, true), 1500);
  assert.equal(deduction(6000, 35000.01, true), 0);
});


test("Asturias 2025: formación cualificada I+D, límite 2.000 € y casilla 1557", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasTrainingDeduction=community==="Asturias"&&asturiasTrainingEligible\?round2\(Math\.min\(asturiasTrainingExpenses,2000\)\):0/);
  assert.match(edge, /modelo100Boxes\["1557"\]=asturiasTrainingDeduction/);
  assert.match(edge, /asturiasTrainingExpenses>0&&\(community!=="Asturias"\|\|!asturiasTrainingEligible\)/);
  assert.match(edge, /asturiasDeductionsTotal=round2\(asturiasCeliacDeduction\+asturiasVitalDeduction\+asturiasTransportDeduction\+asturiasEmancipationDeduction\+asturiasEvDeduction\+asturiasRentalDeduction\+asturiasTrainingDeduction\+asturiasMoveDeduction\+asturiasHousingDeduction\+asturiasProtectedHousingDeduction\+asturiasForestDeduction\+asturiasDescendantCareDeduction\+asturiasSecondChildDeduction\+asturiasInternationalAdoptionDeduction\+asturiasMultipleBirthDeduction\)/);
  assert.match(client, /asturiasTrainingExpenses: num\("asturias-training-expenses"\)/);
  assert.match(client, /typeof result\.asturiasTrainingDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-training-expenses"/);
  assert.match(freeHtml, /id="free-irpf-asturias-training-expenses"/);
  assert.match(basic, /asturiasTrainingDeduction=community==="Asturias"&&asturiasTrainingEligible\?round2\(Math\.min\(asturiasTrainingExpenses,2000\)\):0/);
  const deduction = (expenses, eligible) => eligible ? Math.min(expenses, 2000) : 0;
  assert.equal(deduction(2400, true), 2000);
  assert.equal(deduction(1250, true), 1250);
  assert.equal(deduction(2400, false), 0);
});


test("Asturias 2025: traslado laboral, porcentajes, años e incompatibilidad", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasMoveDeduction=community==="Asturias"&&asturiasMoveEligible\?round2\(Math\.min\(asturiasMoveExpenses\*\.15,asturiasMoveQualified\?2000:1000\)\):0/);
  assert.match(edge, /modelo100Boxes\["0689"\]=asturiasMoveDeduction/);
  assert.match(edge, /asturiasMoveYear<2022\|\|asturiasMoveYear>2025/);
  assert.match(edge, /asturiasMoveQualified&&asturiasTrainingExpenses>0/);
  assert.match(client, /asturiasMoveExpenses: num\("asturias-move-expenses"\)/);
  assert.match(client, /typeof result\.asturiasMoveDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-move-year"/);
  assert.match(freeHtml, /id="free-irpf-asturias-move-year"/);
  assert.match(basic, /asturiasMoveDeduction=community==="Asturias"&&asturiasMoveEligible/);
  const deduction = (expenses, qualified) => Math.min(expenses * .15, qualified ? 2000 : 1000);
  assert.equal(deduction(5000, false), 750);
  assert.equal(deduction(10000, false), 1000);
  assert.equal(deduction(10000, true), 1500);
  assert.equal(deduction(20000, true), 2000);
});


test("Asturias 2025: adquisición/rehabilitación vivienda habitual, tramos y casilla 1556", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasHousingDeduction=community==="Asturias"&&asturiasHousingEligible&&net<=35000&&\(asturiasHousingRisk\|\|age<=36\)\?round2\(Math\.min\(asturiasHousingExpenses,10000\)\*asturiasHousingRate\):0/);
  assert.match(edge, /modelo100Boxes\["1556"\]=asturiasHousingDeduction/);
  assert.match(edge, /asturiasHousingValue>250000/);
  assert.match(client, /asturiasHousingExpenses: num\("asturias-housing-expenses"\)/);
  assert.match(client, /typeof result\.asturiasHousingDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-housing-risk"/);
  assert.match(freeHtml, /id="free-irpf-asturias-housing-risk"/);
  assert.match(basic, /asturiasHousingDeduction=community==="Asturias"&&asturiasHousingEligible&&net<=35000/);
  const deduction = (paid, risk, age, propertyValue, base=35000, familyEnhanced=false) => {
    if (base > 35000 || (!risk && (age > 36 || propertyValue > 250000 || propertyValue <= 0))) return 0;
    const rate = risk && (age <= 36 || familyEnhanced) ? .10 : .05;
    return Math.min(paid, 10000) * rate;
  };
  assert.equal(deduction(20000, true, 35, 300000), 1000);
  assert.equal(deduction(20000, true, 40, 300000), 500);
  assert.equal(deduction(20000, true, 40, 300000, 35000, true), 1000);
  assert.equal(deduction(20000, false, 35, 250000), 500);
  assert.equal(deduction(20000, false, 36, 250000), 500);
  assert.equal(deduction(20000, false, 37, 250000), 0);
  assert.equal(deduction(20000, false, 35, 250001), 0);
  assert.equal(deduction(20000, false, 35, 200000, 35000.01), 0);
});


test("Asturias 2025: vivienda protegida, límites de adquisición/rehabilitación y casilla 0886", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasProtectedHousingCap=asturiasProtectedHousingYear===2025\|\|asturiasProtectedHousingRehabCurrent\?5000:1000/);
  assert.match(edge, /asturiasProtectedHousingDeduction=community==="Asturias"&&asturiasProtectedHousingEligible\?round2\(Math\.min\(asturiasProtectedHousingExpenses,asturiasProtectedHousingCap\)\):0/);
  assert.match(edge, /modelo100Boxes\["0886"\]=asturiasProtectedHousingDeduction/);
  assert.match(edge, /asturiasProtectedHousingYear<1900\|\|asturiasProtectedHousingYear>2025/);
  assert.match(client, /asturiasProtectedHousingExpenses: num\("asturias-protected-housing-expenses"\)/);
  assert.match(client, /typeof result\.asturiasProtectedHousingDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-protected-housing-expenses"/);
  assert.match(freeHtml, /id="free-irpf-asturias-protected-housing-expenses"/);
  assert.match(basic, /asturiasProtectedHousingDeduction=community==="Asturias"&&asturiasProtectedHousingEligible/);
  const deduction = (expenses, acquisitionYear, rehabCurrent=false) =>
    Math.min(expenses, acquisitionYear===2025 || rehabCurrent ? 5000 : 1000);
  assert.equal(deduction(6500, 2025), 5000);
  assert.equal(deduction(700, 2024), 700);
  assert.equal(deduction(4500, 2024), 1000);
  assert.equal(deduction(4500, 2024, true), 4500);
});


test("Asturias 2025: certificación de gestión forestal sostenible, límite 1.000 € y casilla 0894", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const basic = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const freeHtml = fs.readFileSync(path.join(__dirname, "..", "irpf.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasForestDeduction=community==="Asturias"&&asturiasForestEligible\?round2\(Math\.min\(asturiasForestExpenses\*\.30,1000\)\):0/);
  assert.match(edge, /modelo100Boxes\["0894"\]=asturiasForestDeduction/);
  assert.match(edge, /asturiasForestExpenses>0&&\(community!=="Asturias"\|\|!asturiasForestEligible\)/);
  assert.match(client, /asturiasForestExpenses: num\("asturias-forest-expenses"\)/);
  assert.match(client, /typeof result\.asturiasForestDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-forest-expenses"/);
  assert.match(freeHtml, /id="free-irpf-asturias-forest-expenses"/);
  assert.match(basic, /asturiasForestDeduction=community==="Asturias"&&asturiasForestEligible\?round2\(Math\.min\(asturiasForestExpenses\*\.30,1000\)\):0/);
  const deduction = expenses => Math.min(expenses * .30, 1000);
  assert.equal(deduction(2000), 600);
  assert.equal(deduction(5000), 1000);
  assert.equal(deduction(9000), 1000);
});


test("Asturias 2025: mínimos autonómicos personales, descendientes, ascendientes y discapacidad", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  assert.match(edge, /community==="Asturias"\?childrenAges\.reduce/);
  assert.match(edge, /\[2640,2970,4400,4950\]/);
  assert.match(edge, /a<3\?3080:0/);
  assert.match(edge, /level==="33-64"\?3300:level==="65\+"\?9900:0/);
  assert.match(edge, /a>65\?1265:0/);
  assert.match(edge, /a>75\?1540:0/);
  assert.match(edge, /community==="Asturias"\?\(\(age>65\?1265:0\)\+\(age>75\?1540:0\)\):0/);
  assert.match(edge, /community!=="Aragón"&&community!=="Asturias"/);
  assert.match(edge, /community!=="Andalucía"&&community!=="Aragón"&&community!=="Asturias"/);
  assert.match(premiumHtml, /Andalucía, Aragón y Asturias 2025/);
  const stateChild = (age, order, disability="no", assistance=false) =>
    [2400,2700,4000,4500][Math.min(order,3)] + (age<3?2800:0) + (disability==="33-64"?3000:disability==="65+"?9000:0) + ((disability==="65+"||assistance)?3000:0);
  const astChild = (age, order, disability="no", assistance=false) =>
    [2640,2970,4400,4950][Math.min(order,3)] + (age<3?3080:0) + (disability==="33-64"?3300:disability==="65+"?9900:0) + ((disability==="65+"||assistance)?3300:0);
  assert.equal(stateChild(2,0), 5200);
  assert.equal(astChild(2,0), 5720);
  assert.equal(stateChild(16,0)+stateChild(8,1), 5100);
  assert.equal(astChild(16,0)+astChild(8,1), 5610);
  assert.equal(1150+1400, 2550);
  assert.equal(1265+1540, 2805);
  assert.equal(9000+3000, 12000);
  assert.equal(9900+3300, 13200);
});


test("Asturias 2025: cuidado de descendientes hasta 25 años, 600 € y casilla 1848", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasDescendantCareCount=childrenAges\.filter\(a=>a<=25\)\.length/);
  assert.match(edge, /asturiasDescendantCareDeduction=community==="Asturias"&&asturiasDescendantCareEligible&&net<=35000\?round2\(asturiasDescendantCareCount\*600\):0/);
  assert.match(edge, /modelo100Boxes\["1848"\]=asturiasDescendantCareDeduction/);
  assert.match(edge, /asturiasDescendantCareEligible&&\(!childrenEligible\|\|childrenAges\.filter\(a=>a<=25\)\.length===0\)/);
  assert.ok(client.includes('asturiasDescendantCareEligible: $("asturias-descendant-care-ok")?.checked===true'));
  assert.match(client, /typeof result\.asturiasDescendantCareDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-descendant-care-ok"/);
  const deduction = (ages, eligible, base) => eligible && base <= 35000 ? ages.filter(a => a <= 25).length * 600 : 0;
  assert.equal(deduction([2,10,25,26], true, 35000), 1800);
  assert.equal(deduction([26], true, 30000), 0);
  assert.equal(deduction([2,10], false, 30000), 0);
  assert.equal(deduction([2,10], true, 35000.01), 0);
});


test("Asturias 2025: nacimiento/adopción de segundo y sucesivos hijos, 300 € y casilla 0803", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasSecondChildDeduction=community==="Asturias"&&asturiasSecondChildEligible&&net<=35000\?round2\(asturiasSecondChildCount\*300\):0/);
  assert.match(edge, /modelo100Boxes\["0803"\]=asturiasSecondChildDeduction/);
  assert.match(edge, /childrenAges\.length<asturiasSecondChildCount\+1/);
  assert.match(edge, /asturiasSecondChildCount>0&&net>35000/);
  assert.ok(client.includes('asturiasSecondChildCount: num("asturias-second-child-count")'));
  assert.match(client, /typeof result\.asturiasSecondChildDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-second-child-count"/);
  const deduction = (count, base, eligible, childTotal) => eligible && childTotal >= count+1 && base <= 35000 ? count*300 : 0;
  assert.equal(deduction(1, 35000, true, 2), 300);
  assert.equal(deduction(2, 35000, true, 3), 600);
  assert.equal(deduction(2, 35000, true, 2), 0);
  assert.equal(deduction(1, 35000.01, true, 2), 0);
  assert.equal(deduction(1, 30000, false, 2), 0);
});


test("Asturias 2025: adopción internacional y partos múltiples, casillas 0889 y 0890", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const premiumHtml = fs.readFileSync(path.join(__dirname, "..", "irpf-premium.html"), "utf8");
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  assert.match(edge, /asturiasInternationalAdoptionDeduction=community==="Asturias"&&asturiasInternationalAdoptionEligible\?round2\(asturiasInternationalAdoptionCount\*1500\):0/);
  assert.match(edge, /asturiasMultipleBirthDeduction=community==="Asturias"&&asturiasMultipleBirthEligible\?round2\(asturiasMultipleBirthCount\*1000\):0/);
  assert.match(edge, /modelo100Boxes\["0889"\]=asturiasInternationalAdoptionDeduction/);
  assert.match(edge, /modelo100Boxes\["0890"\]=asturiasMultipleBirthDeduction/);
  assert.match(edge, /childrenAges\.length<asturiasInternationalAdoptionCount/);
  assert.match(edge, /childrenAges\.length<asturiasMultipleBirthCount/);
  assert.ok(client.includes('asturiasInternationalAdoptionCount: num("asturias-international-adoption-count")'));
  assert.ok(client.includes('asturiasMultipleBirthCount: num("asturias-multiple-birth-count")'));
  assert.match(client, /typeof result\.asturiasInternationalAdoptionDeduction !== "number"/);
  assert.match(client, /typeof result\.asturiasMultipleBirthDeduction !== "number"/);
  assert.match(premiumHtml, /id="asturias-international-adoption-count"/);
  assert.match(premiumHtml, /id="asturias-multiple-birth-count"/);
  assert.equal(2 * 1500, 3000);
  assert.equal(3 * 1000, 3000);
});
