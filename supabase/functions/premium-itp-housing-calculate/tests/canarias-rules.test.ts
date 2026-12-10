import { calculateCanariasHousingITP, validateCanariasSpecialOperation, shouldRequireCanariasArt35AgeInputs } from "../canarias-itp.ts";

const root = new URL("../../../../", import.meta.url);
const engine = await Deno.readTextFile(new URL("../index.ts", import.meta.url));
const html = await Deno.readTextFile(new URL("calculadora-itp-viviendas.html", root));
const client = await Deno.readTextFile(new URL("calculadora-itp-viviendas-server.js", root));
const freeCalculator = await Deno.readTextFile(new URL("itp-vivienda-territorios.js", root));
const testWorkflow = await Deno.readTextFile(new URL(".github/workflows/itp-canarias-housing-tests.yml", root));
const codeqlWorkflow = await Deno.readTextFile(new URL(".github/workflows/codeql-canarias.yml", root));

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}
function near(actual: number, expected: number, message: string): void {
  assert(Math.abs(actual - expected) < 0.011, `${message}: esperado ${expected}, obtenido ${actual}`);
}
function throws(fn: () => unknown, fragment: string): void {
  try {
    fn();
  } catch (error) {
    assert(String(error).includes(fragment), `Error inesperado: ${String(error)}`);
    return;
  }
  throw new Error(`Se esperaba un error que contuviera: ${fragment}`);
}
const defaults = {
  date: "2026-12-10",
  base: 180000,
  use: "habitual",
  profile: "none",
  eligibleBuyerShare: 1,
  canariasTpoConfirmed: true,
  canariasPropertyScopeConfirmed: true,
  canariasLaPalmaProperty: false,
  canariasLaPalmaAffectedBuyer: false,
  canariasLaPalmaZeroRequirements: false,
  canariasAllBuyers: true,
  canariasNoHome: true,
  canariasPriorHomeSold: false,
  canariasMinimumFamily: 0,
  canariasIncome: -1,
  canariasArt35GeneralIncome: -1,
  canariasSavingsIncome: -1,
  canariasFamilyExtra: 0,
  canariasFamilyTitle: false,
  canariasVpoCertificate: false,
  canariasVawg: false,
  canariasNoOtherProperty: false,
  canariasAuction: false,
  canariasDisabilityProof: false,
  canariasSingleParentTitle: false,
  canariasBonusAge: -1,
  canariasFirstHome: false,
  residenceCommitment: true,
};
function calculate(overrides: Partial<typeof defaults> = {}) {
  return calculateCanariasHousingITP({ ...defaults, ...overrides });
}

Deno.test("Canarias: tipo cero TPO especial de La Palma se prorratea a los adquirentes afectados", () => {
  const result = calculate({
    canariasLaPalmaProperty: true,
    canariasLaPalmaAffectedBuyer: true,
    canariasLaPalmaZeroRequirements: true,
    profile: "family",
    canariasFamilyTitle: true,
    eligibleBuyerShare: 0.5,
  });
  near(result.tax, 5850, "La participación afectada tributa al 0 % y la restante al 6,5 %");
  assert(result.reason.includes("Tipo cero especial de La Palma") && result.source.includes("Decreto-ley 12/2021"), "El resultado debe identificar la norma especial de La Palma.");
});

Deno.test("Canarias: bloquea el supuesto especial de La Palma si faltan requisitos declarados", () => {
  throws(() => calculate({
    canariasLaPalmaProperty: true,
    canariasLaPalmaAffectedBuyer: true,
    canariasLaPalmaZeroRequirements: false,
  }), "La Palma: para aplicar el tipo cero");
  throws(() => calculate({
    canariasLaPalmaProperty: true,
    canariasLaPalmaAffectedBuyer: true,
    canariasLaPalmaZeroRequirements: true,
    eligibleBuyerShare: 0,
  }), "La Palma: indica la participación");
});

Deno.test("Canarias: no aplica el tipo cero de La Palma si el inmueble no está allí o el adquirente no está afectado", () => {
  near(calculate({ canariasLaPalmaProperty: false, canariasLaPalmaAffectedBuyer: true, use: "other" }).tax, 11700, "Vivienda fuera de La Palma");
  near(calculate({ canariasLaPalmaProperty: true, canariasLaPalmaAffectedBuyer: false, use: "other" }).tax, 11700, "Adquirente no afectado");
});

Deno.test("Canarias: bloquea el cálculo si no se confirma que la operación tributa por TPO", () => {
  throws(() => calculate({ canariasTpoConfirmed: false }), "segunda o ulterior entrega de vivienda usada sujeta a TPO");
  throws(() => calculate({ canariasTpoConfirmed: "true" as unknown as boolean }), "segunda o ulterior entrega de vivienda usada sujeta a TPO");
  near(calculate({ canariasTpoConfirmed: true, use: "other" }).tax, 11700, "Con confirmación expresa mantiene el tipo general del 6,5 %");
});

Deno.test("Canarias: la confirmación TPO está conectada entre formulario, cliente y Edge Function", () => {
  assert(html.includes('id="house-premium-canarias-tpo-confirmed" type="checkbox"'), "El formulario debe exigir una confirmación expresa y no premarcada.");
  assert(html.includes("ocupación efectiva y permanente en un máximo de 12 meses") && html.includes("residencia continuada durante al menos 3 años") && html.includes("artículo 41 bis del Reglamento del IRPF"), "La interfaz canaria debe explicar el plazo y la permanencia que definen la vivienda habitual.");
  assert(client.includes('canariasTpoConfirmed: $("house-premium-canarias-tpo-confirmed")?.checked === true'), "El cliente debe enviar la confirmación seleccionada.");
  assert(engine.includes("canariasTpoConfirmed=x.canariasTpoConfirmed===true"), "La Edge Function debe interpretar la confirmación como un booleano estricto.");
  assert(engine.includes("if(!canariasTpoConfirmed)"), "La Edge Function debe bloquear operaciones sin confirmación TPO.");
  assert(html.includes("compraventa ordinaria o una adquisición en subasta") && html.includes("extinción de condominio") && engine.includes("otros negocios especiales requieren cálculo específico"), "Premium debe limitar el cálculo a compraventa ordinaria o subasta y excluir otros negocios jurídicos.");
});

Deno.test("Canarias: la confirmación TPO es estricta, local al territorio y no premarcada", () => {
  const blockStart = html.indexOf('<div id="house-premium-canarias-fields" hidden>');
  const blockEnd = html.indexOf("</div>", html.indexOf('id="house-premium-canarias-single-parent-title"', blockStart));
  const canariasBlock = html.slice(blockStart, blockEnd);
  assert(blockStart >= 0 && blockEnd > blockStart, "El bloque específico de Canarias debe existir y estar bien delimitado.");
  assert(canariasBlock.includes('id="house-premium-canarias-tpo-confirmed" type="checkbox"'), "La confirmación TPO debe estar dentro del bloque exclusivo de Canarias.");
  assert(!canariasBlock.includes('id="house-premium-canarias-tpo-confirmed" type="checkbox" checked'), "La confirmación TPO nunca debe aparecer premarcada.");
  assert(client.includes("fields.hidden = !isCanarias"), "Los controles de Canarias deben permanecer ocultos en el resto de territorios.");
  const regionGuard = engine.slice(engine.indexOf('if(region==="canarias"){'), engine.indexOf('case "canarias":'));
  assert(regionGuard.includes("if(!canariasTpoConfirmed)"), "La validación de confirmación TPO debe estar dentro de la condición exclusiva de Canarias.");
  assert(engine.includes("canariasTpoConfirmed=x.canariasTpoConfirmed===true"), 'El servidor no debe aceptar el texto "true" ni otros valores truthy como confirmación.');
});

Deno.test("Canarias: la calculadora gratuita advierte del alcance exclusivo TPO", () => {
  const start = html.indexOf('<div id="house-canarias-free-fields" hidden>');
  const end = html.indexOf("</div>", start);
  const freeBlock = html.slice(start, end);
  assert(freeBlock.includes("segundas y ulteriores entregas") && freeBlock.includes("sujetas a TPO"), "El bloque gratuito debe limitar claramente su alcance a segundas y ulteriores entregas sujetas a TPO.");
  assert(freeBlock.includes("IGIC") && freeBlock.includes("renuncia a la exención") && freeBlock.includes("AJD"), "La interfaz gratuita debe advertir de los supuestos excluidos.");
  assert(html.includes('id="house-canarias-free-not-auction"') && html.includes("no se realiza mediante subasta"), "La versión gratuita debe excluir expresamente las subastas para no aplicar el 6,5 % general en lugar del 7 %.");
  assert(freeCalculator.includes('if(region==="canarias"&&$("house-canarias-free-not-auction")?.checked!==true)throw new Error("Canarias: la calculadora gratuita no cubre adquisiciones en subasta'), "El motor gratuito debe exigir la confirmación de que la operación no es una subasta.");
  assert(freeCalculator.includes('"house-canarias-free-not-auction"'), "El botón de limpiar debe reiniciar la confirmación de subasta.");
  assert(client.includes('canariasTpoConfirmed: $("house-premium-canarias-tpo-confirmed")?.checked === true'), "El flujo Premium debe mantener su confirmación TPO independiente.");
});

Deno.test("Canarias: la calculadora gratuita deriva las adquisiciones parciales a Premium", () => {
  assert(freeCalculator.includes('if(region==="canarias"&&$("house-free-full-ownership")?.checked!==true)throw new Error("Canarias: la calculadora gratuita no puede prorratear el límite de 200.000 €'), "La versión gratuita debe bloquear una adquisición parcial porque no puede calcular el límite total ni prorratear perfiles.");
  assert(html.includes('id="house-free-full-ownership" type="checkbox" checked'), "La interfaz debe mantener la declaración de adquisición del 100 % activada por defecto.");
});

Deno.test("Canarias: CI y CodeQL analizan también el motor gratuito modificado", () => {
  assert(testWorkflow.includes('"itp-vivienda-territorios.js"'), "El workflow de regresión debe ejecutarse cuando cambie el motor gratuito.");
  assert(codeqlWorkflow.includes('"itp-vivienda-territorios.js"'), "CodeQL debe analizar el motor gratuito que contiene la lógica de Canarias.");
  assert(testWorkflow.includes("actions/checkout@v7"), "El workflow de regresión debe utilizar una acción compatible con Node.js 24.");
  assert(codeqlWorkflow.includes("actions/checkout@v7") && codeqlWorkflow.includes("github/codeql-action/init@v4") && codeqlWorkflow.includes("github/codeql-action/analyze@v4"), "CodeQL debe usar las versiones compatibles con Node.js 24 y no las acciones v3 obsoletas.");
});

Deno.test("Canarias: la tarifa gratuita conserva el 6,5 % general y condiciona el 5 %", () => {
  assert(freeCalculator.includes('case "canarias": return {tax:base*.065,rate:.065'), "La tarifa gratuita debe partir del tipo general canario del 6,5 %.");
  assert(freeCalculator.includes('if(region==="canarias" && use==="habitual" && $("house-canarias-free-all-buyers")?.checked===true && canariasFreeResidenceCommitment && canariasFreeAllBuyersPropertyRule && base<=200000)'), "El 5 % gratuito solo debe activarse con vivienda habitual, compromiso de ocupación, confirmación de todos los adquirentes, ausencia de otra vivienda y base total dentro del límite.");
});

Deno.test("Canarias: la calculadora gratuita exige que todos los adquirentes cumplan titularidad previa", () => {
  const start = html.indexOf('<div id="house-canarias-free-fields" hidden>');
  const end = html.indexOf("</div>", html.indexOf('id="house-canarias-free-all-buyers-property-rule"', start));
  const freeBlock = html.slice(start, end);
  assert(freeBlock.includes('id="house-canarias-free-all-buyers"') && freeBlock.includes("Todos los adquirentes somos personas físicas"), "La confirmación de persona física y vivienda habitual debe comprender a todos los adquirentes.");
  assert(freeBlock.includes('id="house-canarias-free-all-buyers-property-rule"') && freeBlock.includes("Todos los adquirentes cumplen individualmente el requisito de titularidad previa"), "La titularidad previa debe comprobarse individualmente para todos los adquirentes en el cálculo gratuito.");
  assert(freeBlock.includes('id="house-canarias-free-residence-commitment"') && freeBlock.includes("ocuparán efectivamente la vivienda en un máximo de 12 meses") && freeBlock.includes("al menos 3 años"), "Free debe pedir un compromiso expreso de ocupación y permanencia para el tipo del 5 %.");
  assert(freeCalculator.includes('if(region==="canarias" && use==="habitual" && !canariasFreeResidenceCommitment) result.note=') && freeCalculator.includes('"house-canarias-free-residence-commitment"') && freeCalculator.includes('"house-canarias-free-not-la-palma-affected"'), "Sin compromiso temporal se conserva el 6,5 %, se explica la exclusión y se reinicia la casilla al limpiar.");
  assert(freeBlock.includes("Si algún adquirente no cumple este requisito"), "La interfaz debe derivar a Premium los casos en que solo algunos adquirentes cumplen.");
  assert(freeCalculator.includes("canariasFreeAllBuyersPropertyRule && base<=200000"), "El 5 % gratuito solo se aplica cuando todos los adquirentes cumplen el requisito de titularidad.");
  assert(!freeCalculator.includes("canariasFreeNoHome") && !freeCalculator.includes("canariasFreePriorHomeSold"), "La nota del resultado no debe conservar referencias a las antiguas casillas eliminadas.");
  assert(freeCalculator.includes('"house-canarias-free-all-buyers-property-rule"'), "El botón de limpiar debe reiniciar la declaración conjunta.");
});

Deno.test("Canarias: bloquea usufructo, nuda propiedad y anejos fuera del mismo edificio o transmitidos por separado", () => {
  throws(() => calculate({ canariasPropertyScopeConfirmed: false }), "participación adquirida corresponde al pleno dominio");
  throws(() => calculate({ canariasPropertyScopeConfirmed: "true" as unknown as boolean }), "participación adquirida corresponde al pleno dominio");
  near(calculate({ canariasPropertyScopeConfirmed: true }).tax, 9000, "La confirmación de plena propiedad mantiene el tipo del 5 % cuando concurren los requisitos");
});

Deno.test("Canarias: la confirmación de alcance está conectada y se valida estrictamente en servidor", () => {
  assert(html.includes('id="house-premium-canarias-property-scope-confirmed" type="checkbox"'), "El formulario debe exigir confirmación expresa del alcance de la vivienda y anejos.");
  assert(client.includes('canariasPropertyScopeConfirmed: $("house-premium-canarias-property-scope-confirmed")?.checked === true'), "El cliente debe enviar la confirmación de alcance.");
  assert(engine.includes("canariasPropertyScopeConfirmed=x.canariasPropertyScopeConfirmed===true"), "La Edge Function debe interpretar la confirmación como booleano estricto.");
  assert(engine.includes("if(!canariasPropertyScopeConfirmed)"), "La Edge Function debe bloquear operaciones fuera del alcance declarado.");
  assert(html.includes('id="house-premium-canarias-la-palma-property"') && html.includes('id="house-premium-canarias-la-palma-affected-buyer"') && html.includes('id="house-premium-canarias-la-palma-zero-requirements"'), "Premium debe exponer las tres confirmaciones del tipo cero especial de La Palma.");
  assert(client.includes("canariasLaPalmaProperty:") && client.includes("canariasLaPalmaAffectedBuyer:") && client.includes("canariasLaPalmaZeroRequirements:"), "El cliente debe enviar los flags especiales de La Palma.");
  assert(engine.includes("canariasLaPalmaProperty=x.canariasLaPalmaProperty===true") && engine.includes("canariasLaPalmaZeroRequirements=x.canariasLaPalmaZeroRequirements===true"), "La Edge Function debe interpretar estrictamente las confirmaciones de La Palma.");
  assert(engine.includes("canariasPersonalBenefitPossible=!canariasLaPalmaSpecialPossible&&"), "La Edge Function debe priorizar el supuesto especial de La Palma sin exigir datos de perfiles ordinarios.");
  assert(html.includes('id="house-canarias-free-not-la-palma-affected"') && freeCalculator.includes('if(region==="canarias"&&$("house-canarias-free-not-la-palma-affected")?.checked!==true)'), "Free debe derivar a Premium los posibles supuestos del tipo cero de La Palma.");
});

Deno.test("Canarias: la calculadora gratuita exige pleno dominio de la participación y anejos incluidos", () => {
  const start = html.indexOf('<div id="house-canarias-free-fields" hidden>');
  const end = html.indexOf("</div>", html.indexOf('id="house-canarias-free-property-scope-confirmed"', start));
  const freeBlock = html.slice(start, end);
  assert(freeBlock.includes('id="house-canarias-free-property-scope-confirmed" type="checkbox"'), "La versión gratuita debe pedir confirmación expresa del alcance jurídico.");
  assert(!freeBlock.includes('id="house-canarias-free-property-scope-confirmed" type="checkbox" checked'), "La confirmación de alcance no debe aparecer premarcada.");
  assert(freeBlock.includes("la participación adquirida es de pleno dominio"), "La confirmación debe permitir cuotas indivisas en pleno dominio.");
  assert(freeBlock.includes("aunque tengan finca registral propia") && freeBlock.includes("transmitidos por separado"), "La interfaz debe admitir garajes o anejos con finca registral propia si están en el mismo edificio y se transmiten conjuntamente.");
  assert(freeCalculator.includes('if(region==="canarias"&&$("house-canarias-free-property-scope-confirmed")?.checked!==true)throw new Error'), "El motor gratuito debe bloquear usufructos, nuda propiedad y anejos situados en otro edificio o transmitidos por separado.");
  assert(freeCalculator.includes('"house-canarias-free-property-scope-confirmed"'), "El botón de limpiar debe reiniciar la confirmación de alcance.");
});

Deno.test("Canarias: la calculadora gratuita exige confirmar que la operación tributa por TPO", () => {
  const start = html.indexOf('<div id="house-canarias-free-fields" hidden>');
  const end = html.indexOf("</div>", html.indexOf('id="house-canarias-free-tpo-confirmed"', start));
  const freeBlock = html.slice(start, end);
  assert(freeBlock.includes('id="house-canarias-free-tpo-confirmed" type="checkbox"'), "La versión gratuita debe pedir confirmación expresa del hecho imponible TPO.");
  assert(!freeBlock.includes('id="house-canarias-free-tpo-confirmed" type="checkbox" checked'), "La confirmación TPO gratuita no debe aparecer premarcada.");
  assert(freeBlock.includes("compraventa ordinaria de una segunda o ulterior entrega") && freeBlock.includes("extinción de condominio"), "Free debe limitarse a compraventas ordinarias y excluir otros negocios jurídicos.");
  assert(freeBlock.includes("una opción de compra") && freeBlock.includes("supuesto del artículo 35 bis"), "La calculadora gratuita debe excluir expresamente opciones de compra y supuestos del art. 35 bis.");
  assert(freeCalculator.includes("no de una opción, permuta, dación"), "El motor gratuito debe bloquear operaciones especiales que no modela.");
  assert(freeCalculator.includes('if(region==="canarias"&&$("house-canarias-free-tpo-confirmed")?.checked!==true)throw new Error'), "El motor gratuito debe bloquear el cálculo cuando no se confirma TPO.");
  assert(freeCalculator.includes('"house-canarias-free-tpo-confirmed"'), "El botón de limpiar debe reiniciar la confirmación TPO.");
});

Deno.test("Canarias: la calculadora gratuita no calcula fechas posteriores a la normativa verificada", () => {
  assert(freeCalculator.includes('if(region==="canarias"&&date>"2026-12-10")throw new Error'), "La versión gratuita debe bloquear devengos canarios posteriores al 10/12/2026, igual que Premium.");
});

Deno.test("Canarias: la estimación gratuita identifica los beneficios que solo calcula Premium", () => {
  assert(freeCalculator.includes('if(region==="canarias")result.note=(result.note?result.note+" ":"")+"Esta estimación gratuita solo calcula el tipo general del 6,5 %'), "El resultado gratuito debe aclarar su alcance limitado.");
  assert(freeCalculator.includes("tipos personales del 1 % (familia numerosa, discapacidad igual o superior al 65 % y familia monoparental)"), "Debe advertir que los tipos personales del 1 % no se calculan gratis.");
  assert(freeCalculator.includes("el 0 % de vivienda protegida ni la bonificación del 20 % del artículo 35"), "Debe advertir que el 0 % de VPO y la bonificación del 20 % requieren Premium.");
});

Deno.test("Canarias: bloquea devengos fuera de la versión normativa verificada", () => {
  throws(() => calculate({ date: "2025-12-31" }), "fechas anteriores o posteriores");
  throws(() => calculate({ date: "2026-12-11" }), "fechas anteriores o posteriores");
  throws(() => calculate({ date: "2026-02-31" }), "fecha de devengo real y válida");
});



Deno.test("Canarias: límites exactos de fechas, participación y base", () => {
  near(calculate({ date: "2026-01-01", base: 100000, use: "other" }).tax, 6500, "Primer día de la versión normativa");
  near(calculate({ date: "2026-12-10", base: 100000, use: "other" }).tax, 6500, "Último día verificado");
  near(calculate({ base: 200000.01 }).tax, 13000.00065, "Un céntimo por encima del límite excluye el 5 %");
  near(calculate({ base: 180000, eligibleBuyerShare: 0 }).tax, 11700, "Participación elegible cero conserva el tipo general");
  near(calculate({ base: 180000, eligibleBuyerShare: 1 }).tax, 9000, "Participación elegible completa aplica el 5 %");
  throws(() => calculate({ eligibleBuyerShare: -0.01 }), "participación elegible");
});

Deno.test("Canarias: no exige datos del art. 35 cuando ya se aplica otro beneficio personal", () => {
  const common = {
    fivePercentPossible: true,
    canariasFirstHome: true,
    canariasNoOtherProperty: true,
    canariasVawg: false,
    canariasFamilyTitle: true,
    canariasFamilyExtra: 0,
    canariasIncome: 40000,
    canariasArt35GeneralIncome: 40000,
    canariasBonusAge: -1,
    canariasMinimumFamily: 0,
    canariasDisabilityProof: true,
    canariasSingleParentTitle: true,
    canariasVpoCertificate: true,
  };
  assert(!shouldRequireCanariasArt35AgeInputs({ ...common, profile: "family" }), "El 1 % de familia numerosa sustituye el 5 % y no debe exigir datos de edad/ahorro del art. 35.");
  assert(!shouldRequireCanariasArt35AgeInputs({ ...common, profile: "disability65" }), "El 1 % por discapacidad sustituye el 5 % y no debe exigir datos de edad/ahorro del art. 35.");
  assert(!shouldRequireCanariasArt35AgeInputs({ ...common, profile: "singleParent" }), "El 1 % monoparental sustituye el 5 % y no debe exigir datos de edad/ahorro del art. 35.");
  assert(!shouldRequireCanariasArt35AgeInputs({ ...common, profile: "vpo" }), "El 0 % VPO sustituye el 5 % y no debe exigir datos de edad/ahorro del art. 35.");
  assert(shouldRequireCanariasArt35AgeInputs({ ...common, profile: "none" }), "Cuando no aplica otro beneficio, debe comprobarse la edad y, en su caso, la renta del art. 35.");
  assert(shouldRequireCanariasArt35AgeInputs({ ...common, profile: "none", canariasBonusAge: 40 }), "A los 40 años todavía debe comprobarse la renta del art. 35.");
  assert(!shouldRequireCanariasArt35AgeInputs({ ...common, profile: "none", canariasBonusAge: 41, canariasArt35GeneralIncome: -1 }), "Con más de 40 años no debe exigir la base del ahorro porque ya no puede aplicarse la bonificación por edad.");
  assert(shouldRequireCanariasArt35AgeInputs({ ...common, profile: "family", canariasIncome: 80000, canariasArt35GeneralIncome: 40000 }), "Si la renta del grupo familiar no permite el 1 %, el art. 35 debe comprobarse con la base general del conjunto de adquirentes.");
  assert(!shouldRequireCanariasArt35AgeInputs({ ...common, profile: "none", canariasArt35GeneralIncome: 50000, canariasMinimumFamily: 0 }), "Si la base general por sí sola supera el límite del art. 35, no debe pedir edad ni base del ahorro.");
  assert(shouldRequireCanariasArt35AgeInputs({ ...common, profile: "none", canariasArt35GeneralIncome: 50000, canariasMinimumFamily: 1 }), "Si el mínimo familiar eleva el límite por encima de la base general, sí debe comprobar la edad y la base del ahorro.");
});

Deno.test("Canarias: la bonificación del 20 % del art. 35 computa renta IRPF general y del ahorro conforme al art. 17", () => {
  const result = calculate({
    base: 180000,
    canariasFirstHome: true,
    canariasNoOtherProperty: true,
    canariasBonusAge: 35,
    canariasArt35GeneralIncome: 40000,
    canariasSavingsIncome: 6455,
  });
  near(result.tax, 7200, "Bonificación del 20 % con renta conjunta general + ahorro exactamente en 46.455 €");
  const overLimit = calculate({
    base: 180000,
    canariasFirstHome: true,
    canariasNoOtherProperty: true,
    canariasBonusAge: 35,
    canariasArt35GeneralIncome: 40000,
    canariasSavingsIncome: 6455.01,
  });
  near(overLimit.tax, 9000, "No se aplica la bonificación cuando la renta del art. 17 supera el límite por un céntimo");
  const distinctGroups = calculate({ base: 180000, profile: "family", canariasFamilyTitle: true, canariasIncome: 80000, canariasArt35GeneralIncome: 40000, canariasSavingsIncome: 6455, canariasFirstHome: true, canariasNoOtherProperty: true, canariasBonusAge: 35, canariasAllBuyers: true });
  near(distinctGroups.tax, 7200, "El art. 35 usa la base general y del ahorro de todos los adquirentes, aunque la base del grupo familiar sea distinta y no permita el 1 %.");
  const auctionBonus = calculate({
    base: 180000,
    canariasAuction: true,
    canariasAllBuyers: true,
    canariasNoOtherProperty: true,
    canariasFirstHome: true,
    canariasBonusAge: 35,
    canariasArt35GeneralIncome: 40000,
    canariasSavingsIncome: 0,
  });
  near(auctionBonus.tax, 7200, "La bonificación del 20 % también se aplica a la cuota del 5 % en subasta conforme al art. 31.1.f y art. 35.");
});

Deno.test("Canarias: el art. 35 admite exactamente 40 años y la vía de violencia de género no exige renta ni edad", () => {
  const age40 = calculate({
    base: 180000,
    canariasFirstHome: true,
    canariasNoOtherProperty: true,
    canariasBonusAge: 40,
    canariasArt35GeneralIncome: 46455,
    canariasSavingsIncome: 0,
  });
  near(age40.tax, 7200, "La edad de 40 años inclusive permite la bonificación con renta en el límite");
  const age41 = calculate({
    base: 180000,
    canariasFirstHome: true,
    canariasNoOtherProperty: true,
    canariasBonusAge: 41,
    canariasArt35GeneralIncome: 0,
    canariasSavingsIncome: 0,
  });
  near(age41.tax, 9000, "Con 41 años no se aplica la vía de edad");
  const vawg = calculate({
    base: 180000,
    canariasFirstHome: true,
    canariasNoOtherProperty: true,
    canariasVawg: true,
    canariasBonusAge: -1,
    canariasArt35GeneralIncome: -1,
    canariasSavingsIncome: -1,
  });
  near(vawg.tax, 7200, "La vía de víctima de violencia de género no exige edad ni datos de renta");
});

Deno.test("Canarias: el 5 % también se aplica a subasta si cumple los requisitos", () => {
  const eligible = calculate({ base: 180000, canariasAuction: true, canariasAllBuyers: true });
  near(eligible.tax, 9000, "Subasta de vivienda habitual dentro del límite: 5 %");
  const aboveLimit = calculate({ base: 200000.01, canariasAuction: true, canariasAllBuyers: true });
  near(aboveLimit.tax, 14000.0007, "Subasta por encima del límite: 7 % general");
});

Deno.test("Canarias: el servidor rechaza datos de edad y renta imposibles o contradictorios", () => {
  assert(engine.includes('if(!Number.isInteger(canariasBonusAge)||canariasBonusAge< -1||canariasBonusAge>120)'), "La edad debe validarse en años completos y dentro de un rango razonable.");
  assert(engine.includes("if((canariasNoHome||canariasNoOtherProperty)&&canariasPriorHomeSold)"), "No debe aceptar declaraciones incompatibles entre ausencia de inmuebles y venta pendiente de una vivienda anterior.");
  assert(engine.includes('canariasIncome!==-1&&(canariasIncome<0||canariasIncome>1e9)'), "La base general solo admite el marcador vacío -1 o importes no negativos.");
  assert(engine.includes('canariasSavingsIncome!==-1&&(canariasSavingsIncome<0||canariasSavingsIncome>1e9)'), "La base del ahorro solo admite el marcador vacío -1 o importes no negativos.");
  assert(engine.includes("canariasSavingsIncome"), "El servidor debe recibir y validar por separado la base del ahorro para calcular la renta del art. 35.");
});

Deno.test("Canarias: el 5 % exige que todos los adquirentes sean personas físicas y destinen la vivienda a habitual", () => {
  const ordinary = calculate({ base: 180000, canariasAllBuyers: false });
  near(ordinary.tax, 11700, "Sin confirmación se mantiene el tipo general del 6,5 %");
  assert(ordinary.reason.includes("no se ha confirmado que todos los adquirentes sean personas físicas"), "Debe explicar por qué no aplica el 5 %.");
  const auction = calculate({ base: 180000, canariasAuction: true, canariasAllBuyers: false });
  near(auction.tax, 12600, "En subasta sin requisitos se mantiene el 7 %");
  const eligible = calculate({ base: 180000, canariasAllBuyers: true });
  near(eligible.tax, 9000, "Con todos los adquirentes personas físicas y vivienda habitual se aplica el 5 %");
});

Deno.test("Canarias: tipo general TPO del 6,5 %", () => {
  const result = calculate({ base: 180000, use: "other" });
  near(result.tax, 11700, "Cuota general sobre 180.000 €");
  assert(result.reason.includes("6,5 %"), "Debe explicar el tipo general del 6,5 %.");
  assert(result.source.includes("Real Decreto Legislativo 1/1993, arts. 7, 8, 10, 46 y 49") && result.source.includes("Decreto Legislativo 1/2009, arts. 17, 31 a 35, 38 y 39"), "Debe citar la norma autonómica vigente.");
});

Deno.test("Canarias: tipo general del 7 % para subastas", () => {
  const result = calculate({ base: 180000, canariasAuction: true, use: "other" });
  near(result.tax, 12600, "Cuota general en subasta");
  assert(result.reason.includes("7 %") && result.reason.includes("31.1.f"), "Debe identificar el tipo de subasta.");
  const mixed = calculate({ base: 180000, canariasAuction: true, eligibleBuyerShare: .5 });
  near(mixed.tax, 10800, "50 % al 5 % y 50 % al 7 % en subasta");
});

Deno.test("Canarias: tipo reducido del 5 % hasta 200.000 € y prorrateo de participación", () => {
  near(calculate({ base: 200000 }).tax, 10000, "Tipo 5 % en el límite exacto");
  near(calculate({ base: 200000, eligibleBuyerShare: .5 }).tax, 11500, "Mitad al 5 % y mitad al 6,5 %");
  near(calculate({ base: 200001 }).tax, 13000.065, "Por encima del límite se aplica el tipo general");
  near(calculate({ base: 200001, eligibleBuyerShare: .5 }).tax, 13000.065, "El límite se comprueba sobre la transmisión completa, aunque la participación elegible sea del 50 %");
  const result = calculate({ base: 200000, eligibleBuyerShare: .5 });
  assert(result.reason.includes("participación elegible (50"), "El desglose debe mostrar la participación elegible.");
  assert(result.reason.includes("certificación acreditativa") && result.reason.includes("art. 38.1"), "Debe recordar la certificación documental exigida para el beneficio.");
  assert(result.reason.includes("un mes desde el momento en que se cause el acto o contrato"), "Debe mostrar el plazo general del Modelo 600.");
  assert(result.reason.includes("art. 39.2"), "Debe informar de la obligación de regularizar los beneficios incumplidos.");
  assert(engine.includes("base<=200000"), "El motor de servidor debe validar el límite sobre la base de adquisición.");
  assert(!engine.slice(engine.indexOf('case "canarias":'), engine.indexOf('case "cantabria":')).includes("propertyValue<=200000"), "No debe aplicar el límite al valor íntegro del inmueble cuando se adquiere una participación.");
});

Deno.test("Canarias: familia numerosa al 1 % y umbral con hijos adicionales", () => {
  const eligible = calculate({ base: 250000, profile: "family", canariasFamilyTitle: true, canariasIncome: 46455 });
  near(eligible.tax, 2500, "Familia numerosa con renta en el límite");
  const extraChildren = calculate({ base: 250000, profile: "family", canariasFamilyTitle: true, canariasFamilyExtra: 2, canariasIncome: 82855 });
  near(extraChildren.tax, 2500, "Límite incrementado en 18.200 € por cada hijo adicional");
  const above = calculate({ base: 250000, profile: "family", canariasFamilyTitle: true, canariasIncome: 46455.01 });
  near(above.tax, 16250, "Un céntimo por encima del límite no aplica el 1 %");
});

Deno.test("Canarias: discapacidad ≥65 % y familia monoparental al 1 %", () => {
  const disability = calculate({ base: 250000, eligibleBuyerShare: .5, profile: "disability65", canariasDisabilityProof: true, canariasMinimumFamily: 2, canariasIncome: 60105 });
  near(disability.tax, 9375, "Discapacidad con límite de renta incrementado");
  const singleParent = calculate({ base: 250000, eligibleBuyerShare: .5, profile: "singleParent", canariasSingleParentTitle: true, canariasMinimumFamily: 2, canariasIncome: 60105, canariasNoHome: true, canariasPriorHomeSold: false });
  near(singleParent.tax, 9375, "Familia monoparental con límite de renta incrementado");
  const noPriorHome = calculate({ base: 250000, profile: "singleParent", canariasSingleParentTitle: true, canariasIncome: 46455, canariasNoHome: false, canariasPriorHomeSold: false });
  near(noPriorHome.tax, 16250, "Sin ausencia o transmisión de vivienda anterior no se aplica el 1 % monoparental");
});

Deno.test("Canarias: vivienda protegida al 0 % para primera vivienda habitual", () => {
  const result = calculate({ base: 100000, eligibleBuyerShare: .25, profile: "vpo", canariasNoHome: false, canariasFirstHome: true, canariasVpoCertificate: true });
  near(result.tax, 4875, "25 % al 0 % y 75 % al 6,5 %");
  const noCertificate = calculate({ base: 100000, profile: "vpo", canariasFirstHome: true, canariasVpoCertificate: false });
  near(noCertificate.tax, 5000, "Sin certificado no se aplica el 0 %; el 5 % general de vivienda habitual permanece");
});

Deno.test("Canarias: bonificación del 20 % exige primera vivienda y ausencia de otro inmueble", () => {
  const noOtherPropertyImpliesNoOtherHome = calculate({ base: 180000, canariasFirstHome: true, canariasNoOtherProperty: true, canariasNoHome: false, canariasPriorHomeSold: false, canariasBonusAge: 35, canariasArt35GeneralIncome: 40000, canariasSavingsIncome: 0 });
  near(noOtherPropertyImpliesNoOtherHome.tax, 7200, "La ausencia de cualquier otro inmueble del art. 35 implica también ausencia de otra vivienda para el 5 % del art. 31");
  const ageEligible = calculate({ base: 100000, eligibleBuyerShare: .5, canariasBonusAge: 40, canariasFirstHome: true, canariasNoOtherProperty: true, canariasArt35GeneralIncome: 40000, canariasSavingsIncome: 0 });
  near(ageEligible.tax, 5250, "Bonificación del 20 % solo sobre la cuota al 5 % de la participación elegible");
  const noOtherProperty = calculate({ base: 100000, eligibleBuyerShare: .5, canariasBonusAge: 40, canariasFirstHome: true, canariasNoOtherProperty: false, canariasIncome: 40000 });
  near(noOtherProperty.tax, 5750, "Sin declaración de no titularidad de otro inmueble no hay bonificación");
  const overAge = calculate({ base: 100000, eligibleBuyerShare: .5, canariasBonusAge: 41, canariasFirstHome: true, canariasNoOtherProperty: true, canariasArt35GeneralIncome: 40000 });
  near(overAge.tax, 5750, "Con 41 años no se aplica la bonificación por edad");
  const exactIncomeLimit = calculate({ base: 100000, eligibleBuyerShare: .5, canariasBonusAge: 40, canariasFirstHome: true, canariasNoOtherProperty: true, canariasArt35GeneralIncome: 46455, canariasSavingsIncome: 0 });
  near(exactIncomeLimit.tax, 5250, "La bonificación se aplica en el límite exacto de renta de 46.455 €");
  const overIncome = calculate({ base: 100000, eligibleBuyerShare: .5, canariasBonusAge: 40, canariasFirstHome: true, canariasNoOtherProperty: true, canariasArt35GeneralIncome: 46455.01, canariasSavingsIncome: 0 });
  near(overIncome.tax, 5750, "Un céntimo por encima del límite de renta no aplica la bonificación por edad");
  const infant = calculate({ base: 100000, canariasBonusAge: 0, canariasFirstHome: true, canariasNoOtherProperty: true, canariasArt35GeneralIncome: 40000, canariasSavingsIncome: 0 });
  near(infant.tax, 4000, "La expresión legal 40 años o menos también incluye una edad de cero años");
  const vawg = calculate({ base: 100000, eligibleBuyerShare: .5, canariasFirstHome: true, canariasNoOtherProperty: true, canariasVawg: true });
  near(vawg.tax, 5250, "La vía de violencia de género no exige el límite de renta por edad");
  assert(html.includes('id="house-premium-canarias-all-buyers"'), "La interfaz debe confirmar que todos los adquirentes son personas físicas y usarán la vivienda habitualmente.");
  assert(html.includes("base total de la transmisión") && html.includes("bases imputables a todos los adquirentes"), "La interfaz debe aclarar el límite de 200.000 € sobre la base total de la transmisión.");
  assert(html.includes("Consultar valoración oficial ATC 2026") && html.includes("valor de mercado con los criterios oficiales"), "El bloque Canarias debe enlazar la valoración oficial de inmuebles ATC 2026 cuando no exista valor de referencia.");
  assert(html.includes("tipos del 1 % de los arts. 32, 33 y 33 bis"), "La declaración de no otros inmuebles debe explicar que también acredita la ausencia de otra vivienda para los tipos personales del 1 %.");
  assert(client.includes('canariasAllBuyers: $("house-premium-canarias-all-buyers").checked === true'), "El cliente debe enviar la confirmación de todos los adquirentes.");
  assert(html.includes('id="house-premium-canarias-no-other-property"'), "La interfaz debe solicitar la declaración de no titularidad de otro inmueble.");
  assert(html.includes("no he sido titular de ningún otro bien inmueble en pleno dominio, nuda propiedad o usufructo"), "La declaración de no titularidad debe cubrir pleno dominio, nuda propiedad y usufructo.");
  assert(html.includes("orden de protección en vigor o sentencia judicial firme"), "La vía de violencia de género debe exigir acreditación vigente o sentencia firme.");
  assert(client.includes('canariasNoOtherProperty: $("house-premium-canarias-no-other-property").checked === true'), "El cliente debe enviar la declaración al servidor.");
});


Deno.test("Canarias: las validaciones de renta y edad solo se exigen cuando el beneficio puede aplicarse", () => {
  assert(engine.includes('const canariasPersonalBenefitPossible=!canariasLaPalmaSpecialPossible&&use==="habitual"&&residenceCommitment&&eligibleBuyerShare>0&&(canariasNoHome||canariasPriorHomeSold||canariasNoOtherProperty);'), "Solo debe exigir renta personal cuando también se cumple la condición de vivienda previa.");
  assert(engine.includes("canariasFivePercentPossible=canariasPersonalBenefitPossible&&canariasAllBuyers&&(canariasNoHome||canariasPriorHomeSold||canariasNoOtherProperty)&&base<=200000"), "El art. 35 debe depender primero de los requisitos del 5 %.");
  assert(engine.includes("shouldRequireCanariasArt35AgeInputs") && engine.includes("if(canariasArt35AgeInputsRequired&&canariasBonusAge>=0"), "Solo debe pedir edad y bases de renta cuando el art. 35 sea el beneficio aplicable.");
});


// Regresión: los campos de renta no deben bloquear casos que ya incumplen el requisito de vivienda previa.
Deno.test("Canarias: no exige datos de renta si no se cumple la condición de vivienda anterior", () => {
  assert(engine.includes('const canariasPersonalBenefitPossible=!canariasLaPalmaSpecialPossible&&use==="habitual"&&residenceCommitment&&eligibleBuyerShare>0&&(canariasNoHome||canariasPriorHomeSold||canariasNoOtherProperty);'), "La validación de rentas debe quedar condicionada a la ausencia o transmisión de la vivienda anterior.");
});

Deno.test("Canarias: opción de compra y art. 35 bis se derivan a revisión documental", () => {
  assert(engine.includes("validateCanariasSpecialOperation"), "El servidor debe invocar la validación de operaciones especiales de Canarias.");
  throws(() => validateCanariasSpecialOperation({ canariasOptionPurchase: true, canarias35bis: false }), "art. 31.1.c");
  throws(() => validateCanariasSpecialOperation({ canariasOptionPurchase: false, canarias35bis: true }), "artículo 35 bis");
  assert(html.includes('id="house-premium-canarias-option-purchase"'), "Falta el control de opción de compra.");
  assert(html.includes('id="house-premium-canarias-35bis"'), "Falta el control del art. 35 bis.");
  assert(client.includes('canariasOptionPurchase: $("house-premium-canarias-option-purchase").checked === true'), "El cliente debe enviar el supuesto de opción.");
  assert(client.includes('canarias35bis: $("house-premium-canarias-35bis").checked === true'), "El cliente debe enviar el supuesto del art. 35 bis.");
});

Deno.test("Canarias: los campos de subasta se transmiten y el motor valida rentas y participaciones", () => {
  assert(html.includes('id="house-premium-canarias-auction"'), "Falta el campo de subasta.");
  assert(client.includes('canariasAuction: $("house-premium-canarias-auction").checked === true'), "El cliente debe enviar el indicador de subasta.");
  assert(engine.includes("Number.isInteger(canariasMinimumFamily)"), "El número de mínimos familiares debe ser entero.");
  assert(engine.includes("Number.isInteger(canariasFamilyExtra)"), "Los hijos adicionales deben ser un entero.");
  assert(engine.includes('canariasPersonalBenefitPossible&&profile==="family"&&canariasFamilyTitle&&canariasIncome<0'), "Solo debe exigir renta familiar cuando la compra pueda acogerse al beneficio de familia numerosa.");
  assert(engine.includes("shouldRequireCanariasArt35AgeInputs") && engine.includes("canariasFirstHome,canariasNoOtherProperty"), "Solo debe exigir edad/rentas del art. 35 si la operación puede aplicar el 5 % y no prevalece otro beneficio.");
  assert(engine.includes('canariasPersonalBenefitPossible&&["disability65","singleParent"].includes(profile)'), "Solo debe exigir rentas de discapacidad/monoparentalidad cuando el uso habitual y la residencia estén comprometidos.");
  assert(engine.includes("para comprobar la bonificación del 20 % debes indicar"), "El supuesto de edad no debe quedar sin comprobar por falta de renta.");
  assert(engine.includes('profile==="singleParent"&&canariasSingleParentTitle')&&engine.includes("canariasNoHome||canariasPriorHomeSold"), "El art. 33 bis exige ausencia de otra vivienda o transmisión en dos años.");
  assert(engine.includes("canariasArt35GeneralIncome!==-1&&(canariasArt35GeneralIncome<0||canariasArt35GeneralIncome>1e9)"), "El servidor debe validar la base general separada de todos los adquirentes para el art. 35.");
  assert(engine.includes("canariasSavingsIncome"), "El motor debe recoger la base del ahorro para calcular la renta del art. 35 conforme al art. 17.");
  assert(html.includes('id="house-premium-canarias-savings-income"'), "La interfaz debe solicitar la base del ahorro separada para el art. 35.");
  assert(html.includes('id="house-premium-canarias-art35-general-income"'), "El art. 35 debe pedir la base general del conjunto de adquirentes, distinta del grupo de cálculo de otros beneficios.");
  assert(client.includes('canariasArt35GeneralIncome: Number($("house-premium-canarias-art35-general-income").value || -1)'), "El cliente debe enviar la base general de todos los adquirentes para el art. 35.");
  assert(html.includes("año natural anterior al devengo") && html.includes("todos los adquirentes") && html.includes("miembros de la familia"), "El formulario debe distinguir los grupos de personas cuya base general se agrega, dentro del mismo período.");
  assert(html.includes("bases generales y del ahorro de todos los adquirentes"), "El formulario debe indicar que el art. 35 suma las bases de todos los compradores.");
  assert(html.includes('id="house-premium-canarias-bonus-age"') && html.includes('id="house-premium-age-wrap"'), "Canarias debe tener edad propia del contribuyente y ocultar la edad genérica.");
  assert(html.includes("cuando ya aplica otro tipo reducido/0 %") && html.includes("base general por sí sola supera el límite de renta"), "La interfaz debe explicar cuándo no se necesita la edad para el art. 35.");
  assert(html.includes('id="house-premium-canarias-first-home"') && html.includes('id="house-premium-first-home-wrap"'), "Canarias debe tener primera vivienda propia por contribuyente y ocultar la casilla genérica.");
  assert(client.includes('canariasFirstHome: $("house-premium-canarias-first-home").checked === true') && client.includes('firstHomeWrap.hidden = regionInput?.value === "canarias"'), "El cliente debe enviar la primera vivienda específica de Canarias y ocultar la casilla genérica.");
  assert(client.includes('canariasBonusAge: $("house-premium-canarias-bonus-age").value === "" ? -1 : Number($("house-premium-canarias-bonus-age").value)') && client.includes('ageWrap.hidden = regionInput?.value === "canarias"'), "El cliente debe enviar la edad específica de Canarias y ocultar el campo genérico.");
  assert(client.includes('canariasSavingsIncome: Number($("house-premium-canarias-savings-income").value || -1)'), "El cliente debe enviar la base del ahorro al servidor.");
  assert(engine.includes("date,base,use,profile,eligibleBuyerShare"), "El motor debe transmitir la fecha de devengo al módulo autonómico.");
  throws(() => calculate({ eligibleBuyerShare: 1.1 }), "participación elegible");
});

Deno.test("Canarias: la interfaz advierte cuando hay perfiles de beneficio distintos entre adquirentes", () => {
  assert(html.includes("esta simulación admite un único perfil y una única composición familiar por cálculo") && html.includes("no combina sus beneficios"), "Debe advertir que cada simulación admite un solo perfil y composición familiar.");
  assert(html.includes("difieren en tipo de beneficio, edad, titularidad previa, acreditaciones") && html.includes("la participación no elegible se liquida al tipo general") && html.includes("No sumes resultados de simulaciones distintas"), "La interfaz debe explicar que solo calcula un perfil y que no se pueden sumar resultados independientes.");
  assert(html.includes("No sumes resultados de simulaciones distintas"), "Debe impedir sumar resultados que incluyen de nuevo las participaciones restantes.");
});


Deno.test("Canarias: el beneficio personal no se extiende automáticamente a las participaciones restantes", () => {
  const family = calculate({
    base: 180000,
    eligibleBuyerShare: 0.5,
    profile: "family",
    canariasFamilyTitle: true,
    canariasIncome: 46455,
    canariasAllBuyers: true,
  });
  // 50% al 1% por familia numerosa y 50% al 6,5% general: cuota total 6.750 €.
  near(family.tax, 6750, "La mitad no beneficiaria no hereda el beneficio personal del adquirente elegible");
  const vpo = calculate({
    base: 180000,
    eligibleBuyerShare: 0.25,
    profile: "vpo",
    canariasFirstHome: true,
    canariasVpoCertificate: true,
    canariasAllBuyers: true,
  });
  // 25% al 0% VPO y 75% al 6,5% general: cuota total 8.775 €.
  near(vpo.tax, 8775, "La parte no beneficiaria VPO tributa al tipo general");
});


Deno.test("Canarias: los beneficios personales exigen vivienda habitual y condición de titularidad previa cuando la ley lo requiere", () => {
  const familyWithoutResidence = calculate({
    base: 180000,
    profile: "family",
    canariasFamilyTitle: true,
    canariasIncome: 40000,
    residenceCommitment: false,
  });
  near(familyWithoutResidence.tax, 11700, "El 1 % de familia numerosa no se aplica sin compromiso de vivienda habitual");

  const familyWithPriorHome = calculate({
    base: 180000,
    profile: "family",
    canariasFamilyTitle: true,
    canariasIncome: 40000,
    canariasNoHome: false,
    canariasNoOtherProperty: false,
    canariasPriorHomeSold: false,
  });
  near(familyWithPriorHome.tax, 11700, "El 1 % de familia numerosa no se aplica si no se acredita ausencia o transmisión de vivienda anterior");

  const vpoWithoutNoHome = calculate({
    base: 100000,
    profile: "vpo",
    canariasFirstHome: true,
    canariasVpoCertificate: true,
    canariasNoHome: false,
    canariasNoOtherProperty: false,
    canariasAllBuyers: false,
  });
  near(vpoWithoutNoHome.tax, 0, "El 0 % VPO del art. 34 no debe heredar requisitos de titularidad de otros artículos");

  const vpoWithoutResidence = calculate({
    base: 100000,
    profile: "vpo",
    canariasFirstHome: true,
    canariasVpoCertificate: true,
    residenceCommitment: false,
  });
  near(vpoWithoutResidence.tax, 6500, "El 0 % VPO no se aplica si no se destina a vivienda habitual");
});

Deno.test("Canarias: el resultado explica por qué no se aplica el 5 %", () => {
  const overLimit = calculate({ base: 200000.01, canariasAllBuyers: true });
  assert(overLimit.reason.includes("supera los 200.000 €"), "Debe explicar la exclusión del 5 % por superar el límite de base.");
  const noOwnershipDeclaration = calculate({
    base: 180000,
    canariasAllBuyers: true,
    canariasNoHome: false,
    canariasPriorHomeSold: false,
    canariasNoOtherProperty: false,
  });
  assert(noOwnershipDeclaration.reason.includes("ausencia de otra vivienda"), "Debe explicar que falta acreditar la ausencia o transmisión de vivienda anterior.");
  const noHabitualCommitment = calculate({ base: 180000, residenceCommitment: false });
  assert(noHabitualCommitment.reason.includes("vivienda habitual"), "Debe explicar que no se ha confirmado el destino habitual.");
});

Deno.test("Canarias: sus controles solo aparecen al seleccionar Canarias", () => {
  assert(html.includes('id="house-premium-canarias-fields" hidden'), "Los controles de Canarias deben estar ocultos por defecto.");
  assert(client.includes("fields.hidden = !isCanarias"), "El selector debe mostrar los controles únicamente al elegir Canarias.");
  assert(client.includes("if (wasCanarias && !isCanarias)") && client.includes("field.checked = false") && client.includes("field.value = \"\""), "Premium debe borrar confirmaciones y valores canarios al cambiar a otra comunidad.");
  assert(freeCalculator.includes("if(wasCanarias&&!isCanarias)") && freeCalculator.includes('"house-canarias-free-residence-commitment"'), "Free debe borrar las confirmaciones canarias al cambiar de comunidad.");
  assert(freeCalculator.includes('"house-canarias-free-residence-commitment","house-canarias-free-all-buyers-property-rule","house-canarias-free-property-scope-confirmed"') && freeCalculator.includes('"house-canarias-free-not-la-palma-affected"') && freeCalculator.includes('field?.addEventListener("change",()=>{const result=$("house-free-result");if(result)result.hidden=true;});'), "Free debe ocultar resultados antiguos al cambiar cualquier confirmación canaria.");
  assert(client.includes('field?.addEventListener("change", () => { const result = $("house-result"); if (result) result.hidden = true; });') && client.includes('"house-premium-canarias-single-parent-title"') && client.includes('"house-premium-canarias-la-palma-zero-requirements"'), "Premium debe ocultar resultados antiguos al cambiar cualquier dato canario.");
  assert(html.includes("segundas y ulteriores entregas de viviendas usadas sujetas a TPO") && html.includes("segundas o ulteriores entregas que tributen por IGIC") && html.includes("renuncia a la exención") && html.includes("AJD"), "La interfaz debe separar TPO de vivienda usada frente a IGIC y AJD.");
  assert(html.includes("BOE-A-1993-25359") && html.includes("BOE-A-2026-7560") && html.includes("boe.es/ccaa/boc/2026/163/j31708-31727.pdf"), "La interfaz debe enlazar la ley estatal de ITP, la Ley 9/2025 y el Decreto-ley 5/2026 oficiales.");
  assert(html.includes("las viviendas asequibles incentivadas de la Ley 7/2026 no son viviendas protegidas") && html.includes("el 0 % del art. 34 exige calificación de vivienda protegida"), "La interfaz debe impedir confundir vivienda asequible incentivada con VPO para el 0 % del art. 34.");
});

Deno.test("Canarias: los tipos personales del 1 % no heredan el límite de 200.000 € del artículo 31", () => {
  const family = calculate({
    base: 250000,
    profile: "family",
    canariasFamilyTitle: true,
    canariasIncome: 46455,
    canariasNoHome: true,
    canariasAllBuyers: true,
  });
  near(family.tax, 2500, "El 1 % de familia numerosa se aplica aunque la base supere 200.000 €, si cumple sus propios requisitos");
});

Deno.test("Canarias: la bonificación del art. 35 por violencia de género no exige edad ni límite de renta", () => {
  const result = calculate({
    base: 180000,
    canariasNoOtherProperty: true,
    canariasFirstHome: true,
    canariasVawg: true,
    canariasBonusAge: -1,
    canariasArt35GeneralIncome: -1,
    canariasSavingsIncome: -1,
  });
  near(result.tax, 7200, "La bonificación del 20 % se aplica a la participación elegible por orden de protección o sentencia firme, sin requisito de edad/renta");
});

Deno.test("Canarias: el 1 % de familia numerosa se mantiene en subasta y no depende del requisito de todos los adquirentes del 5 %", () => {
  const result = calculate({
    base: 250000,
    eligibleBuyerShare: 0.5,
    profile: "family",
    canariasFamilyTitle: true,
    canariasIncome: 46455,
    canariasNoHome: true,
    canariasAuction: true,
    canariasAllBuyers: false,
  });
  // 50 % al 1 % por el art. 32 y 50 % al 7 % general de subasta.
  near(result.tax, 10000, "El beneficio personal del art. 32 se pondera por la participación sin heredar el requisito de todos los compradores del art. 31");
});

Deno.test("Canarias: la vivienda protegida del art. 34 no hereda el límite de 200.000 €", () => {
  const result = calculate({
    base: 250000,
    eligibleBuyerShare: 0.5,
    profile: "vpo",
    canariasFirstHome: true,
    canariasVpoCertificate: true,
  });
  // 50 % al 0 % por el art. 34 y 50 % al 6,5 % general.
  near(result.tax, 8125, "El art. 34 no contiene el límite de 200.000 € del art. 31");
});

Deno.test("Canarias: la bonificación del art. 35 no se acumula sobre el tipo personal del 1 %", () => {
  const result = calculate({
    base: 180000,
    profile: "family",
    canariasFamilyTitle: true,
    canariasIncome: 46455,
    canariasNoHome: true,
    canariasNoOtherProperty: true,
    canariasFirstHome: true,
    canariasVawg: true,
  });
  near(result.tax, 1800, "El 20 % del art. 35 bonifica la cuota al 5 % del art. 31, no el tipo personal del 1 % del art. 32");
});


Deno.test("Canarias: el módulo fiscal valida por sí mismo rentas, mínimos familiares y edad", () => {
  throws(() => calculate({ canariasIncome: -0.01 }), "valor inválido para renta");
  throws(() => calculate({ canariasArt35GeneralIncome: 1e9 + 1 }), "valor inválido para base general");
  throws(() => calculate({ canariasSavingsIncome: Number.NaN }), "valor inválido para base del ahorro");
  throws(() => calculate({ canariasMinimumFamily: 1.5 }), "mínimo familiar debe ser un entero");
  throws(() => calculate({ canariasFamilyExtra: -1 }), "hijos adicionales deben ser un entero");
  throws(() => calculate({ canariasBonusAge: 40.5 }), "edad debe ser un entero");
  throws(() => calculate({ canariasBonusAge: 121 }), "edad debe ser un entero");
  near(calculate({ canariasBonusAge: 0, canariasFirstHome: true, canariasNoOtherProperty: true, canariasArt35GeneralIncome: 40000, canariasSavingsIncome: 0 }).tax, 7200, "La edad cero sigue siendo válida para el art. 35");
});
