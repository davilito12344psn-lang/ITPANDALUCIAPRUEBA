const sourceUrl = new URL("../index.ts", import.meta.url);
const source = await Deno.readTextFile(sourceUrl);

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("Aragón bloquea compradores con situaciones fiscales distintas también en compras parciales", () => {
  const match = source.match(/if\((region==="aragon"&&profile==="family"&&aragonFamilyTitle&&aragonFamilyShare>0&&aragonFamilyComplexBuyers)\)throw/);
  assert(Boolean(match), "La guarda de compradores complejos debe depender del supuesto fiscal, no de adquirir el 100 % del inmueble.");
  const evaluate = new Function(
    "region", "profile", "aragonFamilyTitle", "aragonFamilyShare", "aragonFamilyComplexBuyers",
    `return ${match![1]};`
  ) as (...args: unknown[]) => boolean;

  assert(evaluate("aragon", "family", true, 60, true), "Debe bloquear una compra parcial con compradores de situaciones distintas.");
  assert(evaluate("aragon", "family", true, 100, true), "Debe bloquear también una compra del 100 % con compradores de situaciones distintas.");
  assert(!evaluate("aragon", "family", true, 60, false), "No debe bloquear por este motivo si el usuario no marca el supuesto complejo.");
  assert(!evaluate("aragon", "family", false, 60, true), "No debe bloquear si no se acredita el título familiar.");
  assert(!evaluate("aragon", "none", true, 60, true), "No debe bloquear por este motivo si el perfil no es familia numerosa.");
});

Deno.test("Los supuestos aragoneses que requieren revisión manual siguen bloqueados", () => {
  assert(source.includes('if(region==="aragon"&&aragonRuralSpecial)throw new Error('),
    "La bonificación rural del 60 % debe permanecer bloqueada hasta validar asentamientos y consulta 14/2026.");
  assert(source.includes('if(region==="aragon"&&aragonComplexAnnexes)throw new Error('),
    "Los anejos complejos deben seguir derivados a revisión manual.");
  assert(source.includes("let familyPartialBlocked=false;"),
    "El indicador de cuota indivisa debe declararse fuera del bloque regional para que pueda usarse al construir la respuesta.");
  assert(source.includes("familyPartialBlocked=base+0.01<propertyValue||aragonFamilyShare<100;"),
    "La bonificación familiar del 50 % debe seguir bloqueada para cuotas indivisas o participaciones familiares parciales.");
  assert(source.includes("if(region===\"aragon\"&&use===\"habitual\"&&profile===\"family\"&&!reason.startsWith(\"Bonificación aragonesa del 50 %\"))note="),
    "La respuesta final debe poder informar con seguridad sobre la bonificación familiar no aplicada.");
});

Deno.test("Aragón bloquea la bonificación familiar cuando solo parte de la compra cumple los requisitos", () => {
  const match = source.match(/familyPartialBlocked=(base\+0\.01<propertyValue\|\|aragonFamilyShare<100);/);
  assert(Boolean(match), "Debe existir una condición explícita para las adquisiciones parciales.");
  const evaluate = new Function(
    "base", "propertyValue", "aragonFamilyShare",
    `return ${match![1]};`
  ) as (base: number, propertyValue: number, share: number) => boolean;

  assert(!evaluate(200000, 200000, 100), "No debe bloquear cuando la familia elegible adquiere el 100 %.");
  assert(evaluate(100000, 200000, 100), "Debe bloquear cuando solo se adquiere la mitad del inmueble.");
  assert(evaluate(200000, 200000, 50), "Debe bloquear cuando la familia elegible solo tiene el 50 % aunque se compre el inmueble completo.");
  assert(evaluate(100000, 200000, 50), "Debe bloquear cuando coinciden compra parcial y participación familiar parcial.");
});

Deno.test("La escala aragonesa se calcula sobre el valor íntegro del inmueble y se prorratea", () => {
  assert(source.includes("const totalPropertyValue=Math.max(propertyValue,base);"),
    "La escala debe tomar el mayor valor íntegro disponible del inmueble.");
  assert(source.includes("tax=base*(totalScaleTax/totalPropertyValue);"),
    "La cuota debe prorratearse según la base de la participación adquirida.");
  assert(source.includes("[[400000,.08],[450000,.085],[500000,.09],[750000,.095],[Infinity,.10]]"),
    "Deben mantenerse los cinco tramos de la escala aragonesa vigente.");
});

Deno.test("Aragón ejecuta la validación real de fechas ISO del servidor", () => {
  const marker = "function validIsoDate(value:string){";
  const start = source.indexOf(marker);
  const end = source.indexOf("function shiftIsoYear", start);
  assert(start >= 0 && end > start, "Debe existir la función estricta de validación de fecha ISO.");
  const executable = source.slice(start, end).replace("value:string", "value").trim();
  const validIsoDate = new Function("return (" + executable + ")")() as (value: string) => boolean;
  assert(validIsoDate("2024-02-29"), "Debe admitir el 29 de febrero de un año bisiesto.");
  assert(validIsoDate("2026-12-10"), "Debe admitir una fecha ISO real.");
  assert(!validIsoDate("2026-02-29"), "Debe rechazar el 29 de febrero de un año no bisiesto.");
  assert(!validIsoDate("2026-13-01"), "Debe rechazar meses inexistentes.");
  assert(!validIsoDate("2026-04-31"), "Debe rechazar días inexistentes.");
  assert(!validIsoDate("10/04/2026"), "Debe exigir el formato ISO normalizado en el servidor.");
});

Deno.test("Aragón calcula correctamente la ventana de venta anterior y los años bisiestos", () => {
  const match = source.match(/function shiftIsoYear\(value:string,years:number\)\{[^}]+\}/);
  assert(Boolean(match), "Debe existir la función de desplazamiento de años ISO.");
  const executable = match![0].replace("(value:string,years:number)", "(value,years)");
  const shiftIsoYear = new Function(`${executable}; return shiftIsoYear;`)() as (value: string, years: number) => string;

  assert(shiftIsoYear("2024-02-29", 1) === "2025-02-28", "El 29 de febrero debe ajustarse al último día de febrero del año no bisiesto.");
  assert(shiftIsoYear("2024-02-29", -2) === "2022-02-28", "El desplazamiento hacia atrás debe conservar una fecha válida.");
  assert(shiftIsoYear("2026-03-31", 4) === "2030-03-31", "Debe conservarse el día en fechas ordinarias.");
  assert(shiftIsoYear("2024-02-30", 1) === "", "Una fecha imposible debe rechazarse.");
});

Deno.test("Aragón exige venta dentro del plazo y superficie útil estrictamente superior al 10 %", () => {
  const match = source.match(/const familyPriorOk=([^;]+);familyPartialBlocked=/);
  assert(Boolean(match), "Debe existir la condición legal completa de vivienda anterior y primera vivienda.");
  const evaluate = new Function(
    "aragonFamilyFirstHome", "aragonPriorHomeSold", "saleMin", "saleMax",
    "aragonPriorHomeSaleDate", "aragonPriorSurface", "aragonNewUsefulArea", "validIsoDate",
    `return ${match![1]};`
  ) as (...args: unknown[]) => boolean;
  const validIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(new Date(value + "T00:00:00Z").getTime())
    && new Date(value + "T00:00:00Z").toISOString().slice(0, 10) === value;

  assert(evaluate(true, false, "2024-01-01", "2030-01-01", "", 0, 0, validIsoDate), "La primera vivienda habitual debe dispensar de venta y superficie anteriores.");
  assert(evaluate(false, true, "2024-01-01", "2030-01-01", "2026-01-01", 100, 110.01, validIsoDate), "Debe admitir una venta dentro del plazo y más de un 10 % de superficie adicional.");
  assert(!evaluate(false, true, "2024-01-01", "2030-01-01", "2026-01-01", 100, 110, validIsoDate), "Un aumento exactamente del 10 % no supera el umbral estricto del texto legal.");
  assert(!evaluate(false, false, "2024-01-01", "2030-01-01", "2026-01-01", 100, 120, validIsoDate), "Sin venta de la vivienda anterior no debe cumplir la vía ordinaria.");
  assert(!evaluate(false, true, "2024-01-01", "2025-12-31", "2026-01-01", 100, 120, validIsoDate), "Una venta fuera del plazo no debe cumplir.");
});

Deno.test("Aragón exige superficies útiles finitas y positivas antes de validar el aumento del 10 %", () => {
  assert(source.includes("!Number.isFinite(aragonPriorSurface)||aragonPriorSurface<=0"),
    "La superficie útil anterior debe ser finita y positiva; NaN e Infinity no pueden superar la guarda.");
  assert(source.includes("!Number.isFinite(aragonNewUsefulArea)||aragonNewUsefulArea<=aragonPriorSurface*1.10"),
    "La superficie útil nueva debe ser finita y superar estrictamente el 10 % de la anterior.");
});


Deno.test("Aragón deriva a revisión manual todos los supuestos especiales no automatizados", () => {
  const manualGuards = [
    ["aragonAdjacentUnion", "vivienda contigua"],
    ["aragonDacionOption", "dación en pago"],
    ["aragonBusiness3Percent", "tipo del 3 %"],
    ["aragonBusinessStart", "inicio de actividad"],
    ["aragonVpoAssignment", "viviendas de protección oficial"],
    ["aragonRuralSpecial", "bonificación rural del 60 %"],
    ["aragonComplexAnnexes", "anejos complejos"],
  ];
  for (const [field, description] of manualGuards) {
    assert(
      source.includes(`if(region==="aragon"&&${field})throw new Error(`),
      `El supuesto de ${description} debe bloquear el cálculo automático.`,
    );
  }
});


Deno.test("Aragón verifica los importes exactos en los límites de la escala progresiva", () => {
  const start = source.indexOf("function progressive(");
  const end = source.indexOf("function balearicPropertyLimit", start);
  assert(start >= 0 && end > start, "Debe existir la función progresiva usada por el cálculo aragonés.");
  const executable = source.slice(start, end)
    .replace("function progressive(base:number, brackets:[number,number][])", "function progressive(base, brackets)");
  const progressive = new Function(`${executable}; return progressive;`)() as
    (base: number, brackets: [number, number][]) => number;
  const brackets: [number, number][] = [
    [400000, .08], [450000, .085], [500000, .09], [750000, .095], [Infinity, .10],
  ];
  const cases: [number, number][] = [
    [400000, 32000], [450000, 36250], [500000, 40750],
    [750000, 64500], [800000, 69500],
  ];
  for (const [base, expected] of cases) {
    assert(Math.abs(progressive(base, brackets) - expected) < 0.001,
      `La cuota progresiva para ${base} € debe ser ${expected} €.`);
  }
});

Deno.test("Aragón prorratea la cuota progresiva por la participación adquirida", () => {
  const match = source.match(/tax=base\*\(totalScaleTax\/totalPropertyValue\);/);
  assert(Boolean(match), "La cuota debe calcularse aplicando el tipo medio del valor total a la base adquirida.");
  const calculate = new Function(
    "base", "propertyValue", "totalScaleTax",
    `${match![0].replace("tax=", "return ").replace("totalScaleTax/totalPropertyValue", "totalScaleTax/propertyValue")}`
  ) as (base: number, propertyValue: number, totalScaleTax: number) => number;
  assert(Math.abs(calculate(200000, 400000, 32000) - 16000) < 0.001,
    "La adquisición del 50 % de una vivienda de 400.000 € debe soportar el 50 % de la cuota total.");
  assert(Math.abs(calculate(100000, 400000, 32000) - 8000) < 0.001,
    "La adquisición del 25 % de una vivienda de 400.000 € debe soportar el 25 % de la cuota total.");
});


Deno.test("Aragón aplica y acumula las bonificaciones personales compatibles del 12,5 %", () => {
  const expressions = [...source.matchAll(/bonusFraction\+=([^;]+);/g)].map((match) => match[1]);
  assert(expressions.length === 3, "Deben existir exactamente tres bonificaciones personales compatibles del 12,5 %.");
  const calculate = new Function(
    "aragonUnder35Share", "aragonDisabilityShare", "aragonVawgShare",
    `let bonusFraction=0; ${expressions.map((expression) => `bonusFraction+=${expression};`).join("")} return bonusFraction;`
  ) as (under35: number, disability: number, vawg: number) => number;

  assert(Math.abs(calculate(100, 0, 0) - 0.125) < 1e-10, "Un colectivo elegible debe reducir la cuota un 12,5 %.");
  assert(Math.abs(calculate(100, 100, 100) - 0.375) < 1e-10, "Los tres beneficios compatibles deben acumular una reducción del 37,5 %.");
  assert(Math.abs(calculate(50, 0, 25) - 0.09375) < 1e-10, "Las bonificaciones deben prorratearse por la participación que cumple cada requisito.");
  assert(source.includes('if(!familyApplied&&use==="habitual"&&totalPropertyValue<=100000&&residenceCommitment)'),
    "Los beneficios personales solo deben evaluarse cuando no se ha aplicado la bonificación incompatible de familia numerosa.");
  assert(source.includes("tax*=1-bonusFraction;"), "La reducción debe aplicarse sobre la cuota, no sobre la base imponible.");
});

Deno.test("Aragón aplica las bonificaciones personales proporcionalmente en adquisiciones pro indiviso", async () => {
  const personalBranch = source.slice(source.indexOf("case \"aragon\":"));
  assert(personalBranch.includes("bonusFraction+=.125*aragonUnder35Share/100"),
    "La bonificación por edad debe aplicarse solo a la participación elegible.");
  assert(personalBranch.includes("bonusFraction+=.125*aragonDisabilityShare/100"),
    "La bonificación por discapacidad debe aplicarse solo a la participación elegible.");
  assert(personalBranch.includes("bonusFraction+=.125*aragonVawgShare/100"),
    "La bonificación por violencia de género debe aplicarse solo a la participación elegible.");
  assert(personalBranch.includes("tax*=1-bonusFraction;"),
    "Las bonificaciones personales deben reducir la cuota en proporción a las participaciones elegibles.");
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  assert(html.includes("artículo 121-4.4 permite aplicar la bonificación proporcionalmente en adquisiciones pro indiviso"),
    "La interfaz debe explicar el fundamento legal de la aplicación proporcional en pro indiviso.");
  assert(source.includes("aragonUnder35Share,aragonDisabilityShare,aragonVawgShare"),
    "El servidor debe recibir separadamente los porcentajes elegibles de cada colectivo.");
});

Deno.test("Aragón limita las bonificaciones personales al valor total máximo de 100.000 euros", () => {
  assert(source.includes("totalPropertyValue<=100000"),
    "El límite de 100.000 € debe comprobarse sobre el valor total del inmueble.");
  assert(source.includes("age>0&&age<35"),
    "El colectivo por edad debe ser menor de 35 años en la fecha de devengo.");
  assert(source.includes("aragonDisabilityEligible&&aragonDisabilityProof"),
    "La discapacidad debe ser igual o superior al 65 % y estar acreditada oficialmente.");
  assert(source.includes("aragonVawg&&aragonVawgShare>0"),
    "La bonificación por violencia de género requiere condición elegible y participación acreditada.");
});

Deno.test("Aragón calcula el umbral de renta de familias numerosas con el incremento legal por hijos", () => {
  const match = source.match(/const familyLimit=(35000\+6000\*Math\.max\(0,aragonFamilyExtra\));/);
  assert(Boolean(match), "Debe existir el límite de 35.000 € más 6.000 € por cada hijo que exceda el mínimo legal.");
  const calculate = new Function("aragonFamilyExtra", `return ${match![1]};`) as (extra: number) => number;
  assert(calculate(0) === 35000, "Sin hijos adicionales el límite es 35.000 €.");
  assert(calculate(1) === 41000, "Con un hijo adicional el límite es 41.000 €.");
  assert(calculate(3) === 53000, "Con tres hijos adicionales el límite es 53.000 €.");
});

Deno.test("Aragón aplica el 50 % familiar sobre cuota y no lo acumula con otros beneficios autonómicos TPO", () => {
  const match = source.match(/tax\*=1-\(\.50\*aragonFamilyShare\/100\);/);
  assert(Boolean(match), "La bonificación familiar debe reducir la cuota en un 50 % de la participación elegible.");
  const calculate = new Function("tax", "aragonFamilyShare", `return tax* (1-(.50*aragonFamilyShare/100));`) as
    (tax: number, share: number) => number;
  assert(calculate(8000, 100) === 4000, "La bonificación del 50 % debe reducir a la mitad la cuota elegible.");
  assert(calculate(8000, 50) === 6000, "Una participación elegible del 50 % reduce la cuota total un 25 %.");
  assert(source.includes("No se acumula con otras bonificaciones autonómicas de TPO."),
    "La respuesta debe advertir la incompatibilidad con otras bonificaciones autonómicas de TPO.");
});


Deno.test("Aragón admite extracción documental y mapea solo datos objetivos de vivienda", async () => {
  const mapper = await Deno.readTextFile(new URL("../../map-premium-document-fields/index.ts", import.meta.url));
  const upload = await Deno.readTextFile(new URL("../../../../premium-document-upload.js", import.meta.url));
  assert(mapper.includes('body.form !== "itp-vivienda-andalucia" && body.form !== "itp-vivienda-aragon"'),
    "El servicio de mapeo debe aceptar el formulario documental de Aragón sin alterar Andalucía.");
  for (const field of [
    "house-premium-aragon-family-income",
    "house-premium-aragon-family-extra",
    "house-premium-aragon-prior-home-sale-date",
    "house-premium-aragon-new-useful-area",
    "house-premium-aragon-prior-surface",
    "house-premium-aragon-complex-annexes",
  ]) {
    assert(mapper.includes(`"${field}"`), `El extractor debe poder reconocer el campo objetivo ${field}.`);
    assert(upload.includes(`"${field}"`), `La interfaz debe admitir el traslado del campo ${field}.`);
  }
  assert(upload.includes('housingSupported=["andalucia","aragon"].includes(housingRegion)'),
    "La carga documental debe activar el mapeo para Aragón y Andalucía.");
  assert(upload.includes("if(hasValue&&!untouched)"),
    "Los datos ya introducidos por la persona usuaria nunca deben sobrescribirse.");
});

Deno.test("Aragón no activa automáticamente requisitos personales ni compromisos fiscales desde documentos", async () => {
  const mapper = await Deno.readTextFile(new URL("../../map-premium-document-fields/index.ts", import.meta.url));
  const upload = await Deno.readTextFile(new URL("../../../../premium-document-upload.js", import.meta.url));
  for (const forbidden of [
    "house-premium-aragon-family-title",
    "house-premium-aragon-disability-proof",
    "house-premium-aragon-vawg",
    "house-premium-aragon-family-first-home",
    "house-premium-residence-commitment",
  ]) {
    assert(!mapper.includes(`fieldId: "${forbidden}"`),
      `El extractor no debe activar automáticamente el requisito ${forbidden}.`);
  }
  assert(upload.includes("No se marcan automáticamente la vivienda habitual, los compromisos personales"),
    "La interfaz debe advertir que los requisitos personales y compromisos se confirman manualmente.");
});


Deno.test("Aragón reconoce fechas documentales de venta anterior en formato español e ISO", async () => {
  const mapper = await Deno.readTextFile(new URL("../../map-premium-document-fields/index.ts", import.meta.url));
  const line = mapper.split("\n").find((item) => item.includes("const priorSaleMatch ="));
  assert(Boolean(line), "Debe existir el extractor de fecha de venta de la vivienda anterior.");
  const start = line!.indexOf("= /") + 2;
  const end = line!.lastIndexOf(".exec(text)");
  assert(start > 1 && end > start, "El extractor debe usar una expresión regular identificable y comprobable.");
  const pattern = new Function("return " + line!.slice(start, end) + ";")() as RegExp;
  assert(pattern.exec("Fecha de venta de la vivienda habitual anterior: 15/04/2025")?.[1] === "15/04/2025",
    "Debe reconocer la fecha española día/mes/año.");
  assert(pattern.exec("Fecha de venta de la vivienda habitual anterior: 2025-04-15")?.[1] === "2025-04-15",
    "Debe reconocer la fecha ISO sin invertir día y año.");
});


Deno.test("Aragón documenta las dos fuentes territoriales oficiales necesarias para validar el régimen rural", async () => {
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  assert(html.includes("Orden VFL/1310/2026"), "La interfaz debe identificar la actualización oficial de asentamientos publicada en septiembre de 2026.");
  assert(html.includes("ISDT oficial por asentamientos (valores 2021 vigentes, XLSX)"), "La interfaz debe enlazar el índice oficial a nivel de asentamiento, no sustituirlo por datos municipales.");
  assert(html.includes("isdt_asentamientos_01.xlsx"), "El enlace debe apuntar al recurso oficial de Open Data Aragón.");
  assert(source.includes('if(region==="aragon"&&aragonRuralSpecial)throw new Error('),
    "La bonificación rural no debe calcularse hasta validar conjuntamente asentamiento, ISDT y criterio tributario.");
  assert(source.includes("consulta 14/2026"), "El bloqueo debe exigir revisión del criterio interpretativo oficial de 2026.");
});

Deno.test("Aragón enlaza la ley rural y el texto refundido tributario oficiales", async () => {
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  assert(html.includes("https://www.boe.es/buscar/doc.php?id=BOE-A-2023-10878"),
    "La documentación rural debe enlazar la Ley 13/2023.");
  assert(html.includes("https://www.boe.es/buscar/act.php?id=BOA-d-2005-90006&p=20250707&tn=0"),
    "La documentación de familia numerosa debe enlazar el texto refundido tributario.");
});

Deno.test("Aragón documenta todos los supuestos legales de asignación de población diseminada", async () => {
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  assert(html.includes("artículo 23.2 de la Ley 13/2023"), "Debe citarse el artículo 23.2 de la Ley 13/2023.");
  assert(html.includes("si hay un solo núcleo y diseminado, se suma al asentamiento de ese núcleo"), "Debe cubrirse el supuesto de un núcleo con diseminado.");
  assert(html.includes("si hay varios núcleos, se computa en el asentamiento del núcleo más poblado"), "Debe cubrirse el supuesto de varios núcleos.");
  assert(html.includes("si solo figura diseminado o los núcleos están deshabitados, se asigna a la entidad singular"), "Debe cubrirse el supuesto de diseminado sin núcleos habitados.");
});

Deno.test("Aragón documenta cómo se asigna la población diseminada en la clasificación 2025", async () => {
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  assert(html.includes("artículo 23.2 de la Ley 13/2023"),
    "La UI debe citar el artículo 23.2 para la asignación de población diseminada.");
  assert(html.includes("si hay varios núcleos, se computa en el asentamiento del núcleo más poblado"),
    "La UI debe reflejar la regla del núcleo más poblado.");
  assert(html.includes("si solo figura diseminado o los núcleos están deshabitados, se asigna a la entidad singular"),
    "La UI debe cubrir las entidades con población exclusivamente diseminada.");
});

Deno.test("Aragón advierte que la clasificación rural debe comprobarse por asentamiento y no por municipio", async () => {
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  assert(html.includes("la clasificación aplicable debe comprobarse por el asentamiento concreto, no por el municipio"),
    "La UI debe impedir que se use la clasificación municipal como sustituto de la clasificación del asentamiento.");
  assert(html.includes("un mismo municipio puede contener asentamientos con rangos diferentes"),
    "La UI debe explicar la posible diferencia de rangos dentro de un municipio.");
});

Deno.test("Aragón enlaza directamente la publicación oficial de la clasificación territorial 2025", async () => {
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  assert(html.includes("https://www.boa.aragon.es/cgi-bin/EBOA/BRSCGI?CMD=VEROBJ&MLKOB=1465444240606"),
    "La documentación territorial debe enlazar la Orden VFL/1310/2026 publicada en el BOA, no solo el portal general.");
  assert(html.includes("clasificación oficial de asentamientos 2025"),
    "El enlace debe identificar que la orden corresponde a la actualización 2025.");
});

Deno.test("Aragón ejecuta el bloqueo rural en servidor antes de calcular la bonificación", () => {
  const match = source.match(/if\(region==="aragon"&&aragonRuralSpecial\)throw new Error\((["'`])([\s\S]*?)\1\);/);
  assert(Boolean(match), "Debe existir una guarda ejecutable para el supuesto rural aragonés.");
  const executable = new Function(
    "region", "aragonRuralSpecial",
    `if(region==="aragon"&&aragonRuralSpecial)throw new Error(${JSON.stringify(match![2])}); return true;`
  ) as (region: string, rural: boolean) => boolean;
  let blocked = false;
  try { executable("aragon", true); } catch (error) {
    blocked = error instanceof Error && error.message.includes("bonificación rural del 60 %");
  }
  assert(blocked, "La selección rural en Aragón debe detener el cálculo y explicar el motivo.");
  assert(executable("aragon", false), "El bloqueo rural no debe afectar a los supuestos ordinarios de Aragón.");
  assert(executable("asturias", true), "El bloqueo específico de Aragón no debe interferir con otras comunidades.");
});

Deno.test("Aragón transmite al servidor todos los campos específicos del simulador Premium", async () => {
  const ui = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  const client = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas-server.js", import.meta.url));
  const required = [
    ["aragonFamilyTitle", "house-premium-aragon-family-title"],
    ["aragonVawg", "house-premium-aragon-vawg"],
    ["aragonVawgShare", "house-premium-aragon-vawg-share"],
    ["aragonDisabilityEligible", "house-premium-aragon-disability-eligible"],
    ["aragonDisabilityProof", "house-premium-aragon-disability-proof"],
    ["aragonDisabilityShare", "house-premium-aragon-disability-share"],
    ["aragonUnder35Share", "house-premium-aragon-under35-share"],
    ["aragonFamilyShare", "house-premium-aragon-family-share"],
    ["aragonFamilyIncome", "house-premium-aragon-family-income"],
    ["aragonFamilyExtra", "house-premium-aragon-family-extra"],
    ["aragonFamilyFirstHome", "house-premium-aragon-family-first-home"],
    ["aragonPriorHomeSold", "house-premium-aragon-prior-home-sold"],
    ["aragonPriorHomeSaleDate", "house-premium-aragon-prior-home-sale-date"],
    ["aragonNewUsefulArea", "house-premium-aragon-new-useful-area"],
    ["aragonPriorSurface", "house-premium-aragon-prior-surface"],
    ["aragonRuralSpecial", "house-premium-aragon-rural-special"],
    ["aragonComplexAnnexes", "house-premium-aragon-complex-annexes"],
    ["aragonFamilyComplexBuyers", "house-premium-aragon-complex-buyers"],
    ["aragonAdjacentUnion", "house-premium-aragon-adjacent-union"],
    ["aragonDacionOption", "house-premium-aragon-dacion-option"],
    ["aragonBusiness3Percent", "house-premium-aragon-business-3percent"],
    ["aragonBusinessStart", "house-premium-aragon-business-start"],
    ["aragonVpoAssignment", "house-premium-aragon-vpo-assignment"],
  ];
  for (const [payloadKey, elementId] of required) {
    assert(ui.includes(`id="${elementId}"`), `La interfaz debe conservar el campo ${elementId}.`);
    assert(client.includes(`${payloadKey}:`) && client.includes(`"${elementId}"`),
      `El cliente debe enviar ${payloadKey} desde ${elementId} al servidor.`);
    assert(source.includes(`${payloadKey}=`) && source.includes(`x.${payloadKey}`),
      `El servidor debe leer el campo ${payloadKey} recibido, incluso cuando lo normaliza.`);
  }
});


Deno.test("Aragón valida límites y finitud de todas las participaciones bonificables", () => {
  const guard = 'if(region==="aragon"&&[aragonFamilyShare,aragonUnder35Share,aragonDisabilityShare,aragonVawgShare].some(v=>!Number.isFinite(v)||v<0||v>100))throw';
  assert(source.includes(guard), "El servidor debe validar conjuntamente los cuatro porcentajes de participación aragoneses.");
  const evaluate = new Function("region", "aragonFamilyShare", "aragonUnder35Share", "aragonDisabilityShare", "aragonVawgShare", 'return region==="aragon" && [aragonFamilyShare,aragonUnder35Share,aragonDisabilityShare,aragonVawgShare].some(v=>!Number.isFinite(v)||v<0||v>100);') as (...values: unknown[]) => boolean;
  assert(!evaluate("aragon", 100, 100, 100, 100), "Debe aceptar participaciones del 100 %.");
  assert(!evaluate("aragon", 0, 0, 0, 0), "Debe aceptar participaciones del 0 % cuando no se solicita el beneficio.");
  assert(evaluate("aragon", -1, 100, 100, 100), "Debe rechazar porcentajes negativos.");
  assert(evaluate("aragon", 100, 100.01, 100, 100), "Debe rechazar porcentajes superiores al 100 %.");
  assert(evaluate("aragon", Number.NaN, 100, 100, 100), "Debe rechazar valores NaN.");
  assert(evaluate("aragon", 100, 100, Number.POSITIVE_INFINITY, 100), "Debe rechazar valores infinitos.");
  assert(!evaluate("asturias", -1, 100, 100, 100), "La guarda debe limitarse exclusivamente a Aragón.");
});

Deno.test("Aragón valida el número de hijos adicionales de familia numerosa", () => {
  const guard = 'if(region==="aragon"&&(!Number.isInteger(aragonFamilyExtra)||aragonFamilyExtra<0||aragonFamilyExtra>20))throw';
  assert(source.includes(guard), "El servidor debe exigir un entero entre 0 y 20.");
  const evaluate = new Function("region", "aragonFamilyExtra", 'return region==="aragon" && (!Number.isInteger(aragonFamilyExtra)||aragonFamilyExtra<0||aragonFamilyExtra>20);') as (region: string, extra: number) => boolean;
  assert(!evaluate("aragon", 0), "Debe admitir cero hijos adicionales.");
  assert(!evaluate("aragon", 20), "Debe admitir el límite superior configurado.");
  assert(evaluate("aragon", -1), "Debe rechazar valores negativos.");
  assert(evaluate("aragon", 1.5), "Debe rechazar fracciones.");
  assert(evaluate("aragon", 21), "Debe rechazar valores superiores al máximo.");
  assert(!evaluate("asturias", 1.5), "La guarda debe limitarse exclusivamente a Aragón.");
});


Deno.test("Aragón exige una renta familiar finita y no negativa y respeta el límite inclusivo", () => {
  const guard = source.match(/if\(!Number\.isFinite\(aragonFamilyIncome\)\|\|aragonFamilyIncome<0\)/);
  assert(Boolean(guard), "La renta familiar debe ser finita y no negativa antes de evaluar la bonificación.");
  const valid = new Function("income", "return Number.isFinite(income)&&income>=0") as (income: number) => boolean;
  assert(!valid(Number.NaN), "No debe aceptar NaN como renta familiar.");
  assert(!valid(Number.POSITIVE_INFINITY), "No debe aceptar Infinity como renta familiar.");
  assert(!valid(-0.01), "No debe aceptar rentas negativas.");
  assert(valid(0), "Debe admitir una renta computable de cero.");
  assert(source.includes("if(aragonFamilyIncome<=aragonFamilyIncomeLimit)"),
    "El límite de renta debe ser inclusivo: una renta exactamente igual al máximo legal puede acceder a la bonificación.");
});


Deno.test("Aragón enlaza expresamente las consultas tributarias oficiales 11/2026 y 14/2026", async () => {
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  const consultationUrl = "https://www.aragon.es/-/consultas-tributarias-sobre-el-impuesto-sobre-transmisiones-patrimoniales-y-actos-jur%C3%ADdicos-documentados-en-arag%C3%B3n";
  assert(html.includes(consultationUrl), "Debe enlazar la página oficial de consultas tributarias TPO/AJD.");
  assert(html.includes("consulta 11/2026 sobre la bonificación de familia numerosa"),
    "Debe identificar la consulta 11/2026 como criterio específico de la bonificación familiar del artículo 121-5.");
  assert(html.includes("consulta 14/2026 sobre familia numerosa y fiscalidad rural"),
    "Debe identificar la consulta 14/2026 como criterio específico de la fiscalidad rural para familias numerosas.");
});


Deno.test("Aragón ofrece acceso directo al listado oficial de asentamientos 2025", async () => {
  const html = await Deno.readTextFile(new URL("../../../../calculadora-itp-viviendas.html", import.meta.url));
  assert(html.includes("https://www.aragon.es/documents/d/guest/tabla_1"),
    "Debe ofrecer el recurso oficial del listado de asentamientos 2025.");
  assert(html.includes("Consulta del listado oficial de asentamientos 2025"),
    "El enlace debe identificar claramente que se trata del fichero XLSX de 2025.");
  assert(html.includes("ISDT oficial por asentamientos (valores 2021 vigentes, XLSX)"),
    "Debe mantenerse separado el ISDT 2021 vigente para evitar confundir año de clasificación y año del índice.");
});
