import { CLM_RURAL_CATALOGUE_FEATURE_COUNT, CLM_RURAL_CATALOGUE_RATE_COUNTS, CLM_RURAL_CATALOGUE_VERSION, resolveClmRuralRate } from "../clm-rural-itp.ts";

const engineUrl = new URL("../index.ts", import.meta.url);
const engine = await Deno.readTextFile(engineUrl);
const root = new URL("../../../../", import.meta.url);
const html = await Deno.readTextFile(new URL("calculadora-itp-viviendas.html", root));
const client = await Deno.readTextFile(new URL("calculadora-itp-viviendas-server.js", root));

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("CLM: devengos anteriores al 31-03-2026 no reciben la nueva escala", async () => {
  assert(engine.includes('date>="2026-03-31"'), "La escala nueva debe comenzar el 31-03-2026.");
  assert(engine.includes('date<"2026-03-31"&&use==="habitual"&&firstHome'), "Los expedientes anteriores deben pasar por la salvaguarda histórica.");
});

Deno.test("CLM: el 6 % requiere todos los requisitos comunes y no solo primera vivienda", async () => {
  assert(engine.includes('use==="habitual"&&firstHome&&clmNoPriorHabitualHome&&eligibleBuyerShare===1&&clmResidenceCommitment'), "Debe exigir vivienda habitual, primera adquisición, ausencia de vivienda habitual previa y compromiso de residencia.");
  assert(engine.includes('clmFullPropertyValue>0&&clmFullPropertyValue<=240000&&mortgagePercent>50&&qualifiedLender&&clmReferenceOk'), "Debe exigir valor íntegro máximo de 240.000 €, financiación hipotecaria superior al 50 %, entidad habilitada y regla de valoración.");
  assert(engine.includes("indica el valor fiscal íntegro del 100 % del inmueble para comprobar el límite de 240.000 €"), "La ausencia del valor íntegro debe detener el cálculo CLM de primera vivienda.");
  assert(engine.includes('if(region==="castilla-la-mancha"&&use==="habitual"&&firstHome&&(!Number.isFinite(propertyValue)||propertyValue<=0||propertyValue>1e9))'), "El servidor debe rechazar un valor íntegro ausente, negativo o fuera de rango.");
  assert(engine.includes("tax=base*.06"), "El tipo ordinario reducido debe ser del 6 %.");
});

Deno.test("CLM: los beneficios personales del 5 % exigen condición y acreditación", async () => {
  assert(engine.includes('clmAllBuyersPersonalBenefit&&((clmPersonalBenefitType==="disability65"&&clmDisabilityProof)||(clmPersonalBenefitType==="family"&&clmFamilyTitle)||(clmPersonalBenefitType==="singleParent"&&clmSingleParentProof))'), "El 5 % requiere que todos los adquirentes cumplan y que exista la acreditación específica.");
  assert(engine.includes("tax=base*.05"), "Debe existir el tipo del 5 %.");
  assert(html.includes('id="house-premium-clm-personal-benefit-type"') && client.includes("clmPersonalBenefitType:"), "El formulario y el cliente deben transmitir el supuesto personal CLM.");
});

Deno.test("CLM: el 3 % exige que la edad máxima de los compradores sea inferior a 36", async () => {
  assert(engine.includes("clmOldestBuyerAge>0&&clmOldestBuyerAge<36"), "La edad utilizada debe ser la del adquirente de mayor edad.");
  assert(engine.includes("Number.isInteger(clmOldestBuyerAge)"), "La edad debe ser entera y válida.");
  assert(html.includes('id="house-premium-clm-oldest-buyer-age"') && client.includes("clmOldestBuyerAge:"), "La edad máxima debe recogerse y enviarse desde el formulario.");
  assert(engine.includes("tax=base*.03"), "Debe existir el tipo del 3 %.");
});

Deno.test("CLM: la zona se resuelve en servidor con el campo oficial F10", async () => {
  const block = engine.slice(engine.indexOf('case "castilla-la-mancha": {'), engine.indexOf('case "castilla-leon":'));
  assert(engine.includes('import { resolveClmRuralRate } from "./clm-rural-itp.ts"'), "El motor debe importar el resolvedor territorial local.");
  assert(block.includes("resolveClmRuralRate(clmPropertyProvince,clmPropertyMunicipality,clmPropertyLocality)"), "La resolución debe usar provincia, municipio y localidad enviados como identificadores, no un porcentaje.");
  assert(!block.includes("clmRuralStatus"), "El selector territorial del navegador no debe decidir el tipo aplicable.");
  assert(block.includes("clmTerritory.rate") && block.includes("clmTerritory.catalogueVersion"), "La cuota debe utilizar el tipo F10 y registrar la versión del catálogo.");
  assert(block.includes("eligibleBuyerShare===1") && block.includes("Consulta vinculante 217/2026"), "Todos los adquirentes deben cumplir los requisitos; no se prorratea el tipo CLM entre compradores.");
  assert(block.includes("referenceValue>0?declaredValue>=referenceValue:(appraisalValue>0&&declaredValue>=appraisalValue)"), "Con valor de referencia se compara el valor declarado proporcional; sin referencia, el valor declarado debe alcanzar la tasación proporcional.");
  assert(!block.includes("propertyValue>=appraisalValue"), "El valor íntegro del inmueble no puede sustituir al valor declarado de la participación en la comprobación de tasación.");
  assert(block.includes('clmAnnexesStatus!=="none"'), "Los anejos deben seguir bloqueados para revisión hasta cerrar su tratamiento jurídico.");
  assert(html.includes("Consulta 173/2026") && html.includes("259.000 € tributa al tipo general completo") && html.includes("no se integran en ese límite"), "La interfaz debe reflejar el criterio oficial de anejos y el límite conjunto.");
  assert(html.includes('id="house-premium-clm-property-province"') && html.includes('id="house-premium-clm-property-municipality"') && html.includes('id="house-premium-clm-property-locality"'), "La interfaz debe recoger provincia, municipio y núcleo cuando proceda.");
  assert(client.includes("clmPropertyProvince:") && client.includes("clmPropertyMunicipality:") && client.includes("clmPropertyLocality:"), "El cliente debe enviar los identificadores territoriales.");
  assert(html.includes('id="house-premium-clm-rural-status" disabled') && html.includes("campo oficial F10"), "La interfaz debe informar que el resultado procede del campo F10 y no de una selección manual.");
  assert(!block.includes('clmRuralStatus==="no"') && !block.includes('clmRuralStatus!=="no"'), "No debe existir una vía para eludir la comprobación territorial manipulando el navegador.");
});

Deno.test("CLM: el catálogo oficial cubre las 919 entidades y conserva los núcleos diferenciados", async () => {
  assert(CLM_RURAL_CATALOGUE_FEATURE_COUNT === 919, "El catálogo extraído debe conservar las 919 entidades de la capa.");
  assert(CLM_RURAL_CATALOGUE_RATE_COUNTS.rate3 === 523 && CLM_RURAL_CATALOGUE_RATE_COUNTS.rate4 === 173 && CLM_RURAL_CATALOGUE_RATE_COUNTS.rate5 === 25, "Los tipos F10 deben conservar el reparto oficial 3/4/5 %.");
  assert(CLM_RURAL_CATALOGUE_RATE_COUNTS.noRuralRate === 196 && CLM_RURAL_CATALOGUE_RATE_COUNTS.localityBreakdowns === 2, "Los registros sin tipo y los dos municipios con núcleos diferenciados no deben perderse.");
  assert(/^\d{4}-\d{2}-\d{2}$/.test(CLM_RURAL_CATALOGUE_VERSION), "El catálogo debe tener una versión fechada.");
  assert(resolveClmRuralRate("CUENCA", "Reíllo").rate === 3, "Reíllo debe resolver el 3 % rural F10.");
  assert(resolveClmRuralRate("CUENCA", "Rozalén del Monte").rate === 4, "Rozalén del Monte debe resolver el 4 % rural F10.");
  assert(resolveClmRuralRate("TOLEDO", "Villarrubia de Santiago").rate === 5, "Villarrubia de Santiago debe resolver el 5 % rural F10.");
  assert(resolveClmRuralRate("CUENCA", "La Alberca de Záncara").rate === 4, "La normalización debe reconocer el artículo pospuesto de la denominación oficial.");
  assert(resolveClmRuralRate("GUADALAJARA", "Sigüenza").rate === 3, "Sigüenza debe resolver el 3 % rural F10.");
  assert(resolveClmRuralRate("ALBACETE", "Hellín", "Agra").rate === 3, "Agra debe conservar el 3 % como núcleo de Hellín.");
  assert(resolveClmRuralRate("ALBACETE", "Hellín", "Agra").classification === "EXTREMA DESPOBLACIÓN", "La clasificación de cada núcleo debe derivarse de su F10, no del literal Varias del municipio.");
  assert(resolveClmRuralRate("ALBACETE", "Hellín", "Isso").rate === null, "Isso no debe heredar el tipo de otros núcleos de Hellín.");
  assert(resolveClmRuralRate("ALBACETE", "Hellín", "Hellín").rate === null, "El casco de Hellín no debe recibir el tipo de las pedanías.");
  assert(resolveClmRuralRate("CUENCA", "Cuenca", "Tondos").rate === 3, "Tondos debe conservar el 3 % como núcleo de Cuenca.");
  assert(resolveClmRuralRate("CUENCA", "Cuenca", "Tondos").classification === "EXTREMA DESPOBLACIÓN", "Cuenca/Tondos debe resolver también la clasificación de zona desde F10.");
  assert(resolveClmRuralRate("CUENCA", "Cuenca", "Nohales").rate === null, "Nohales no debe heredar el tipo de otros núcleos de Cuenca.");
  assert(resolveClmRuralRate("TOLEDO", "Toledo").rate === null, "Toledo capital no debe recibir tipo rural.");
  let missingLocalityBlocked = false;
  try { resolveClmRuralRate("ALBACETE", "Hellín"); } catch { missingLocalityBlocked = true; }
  assert(missingLocalityBlocked, "Hellín debe exigir identificación del núcleo.");
  let unknownMunicipalityBlocked = false;
  try { resolveClmRuralRate("ALBACETE", "Municipio inventado"); } catch { unknownMunicipalityBlocked = true; }
  assert(unknownMunicipalityBlocked, "Un municipio no incluido no debe recibir un tipo rural por aproximación.");
  let unknownLocalityBlocked = false;
  try { resolveClmRuralRate("CUENCA", "Cuenca", "Núcleo inventado"); } catch { unknownLocalityBlocked = true; }
  assert(unknownLocalityBlocked, "Un núcleo no incluido debe quedar bloqueado para revisión.");
});

Deno.test("CLM: una vivienda habitual anterior sigue excluyendo aunque se transmita antes de la nueva compra", async () => {
  assert(html.includes("propietario total o parcial de una vivienda que llegó a ser habitual") && html.includes("no recupera el requisito de «primera vivienda» por venderla, transmitirla o perder su uso tras un divorcio"), "La interfaz debe reflejar el criterio vinculante CV-186/2026 sobre titularidad anterior de vivienda habitual.");
  assert(html.includes("Este requisito también se exige para el tipo del 5 % por familia monoparental"), "La familia monoparental no elimina el requisito de primera vivienda habitual.");
  assert(engine.includes("clmNoPriorHabitualHome"), "El servidor debe seguir exigiendo la declaración de ausencia de vivienda habitual anterior para CLM.");
});

Deno.test("CLM: cotitularidad exige requisitos a todos y no permite mezclar tipos por cuotas", async () => {
  assert(engine.includes('clmOldestBuyerAge>0&&clmOldestBuyerAge<36'), "El 3 % requiere que todos los adquirentes sean menores de 36; se usa la edad máxima.");
  assert(engine.includes("clmAllBuyersPersonalBenefit"), "El 5 % requiere que todos los adquirentes cumplan la condición personal.");
  assert(html.includes("no se prorratea el beneficio por porcentajes de propiedad"), "La interfaz debe advertir que no se combinan tipos por cuotas.");
});

Deno.test("CLM: el límite de 240.000 € excluye impuestos y gastos accesorios", async () => {
  assert(html.includes("límite de 240.000 €"), "La interfaz debe explicar el límite legal.");
  assert(html.includes("no se suman el ITP ni los gastos de notaría, registro o tasación"), "La interfaz debe excluir impuestos y gastos accesorios del límite.");
  assert(engine.includes("clmFullPropertyValue<=240000"), "El motor debe mantener el tope de valor total de vivienda.");
});

Deno.test("CLM: referencia catastral y tasación sin referencia siguen ramas distintas", async () => {
  assert(engine.includes("referenceValue>0?declaredValue>=referenceValue:(appraisalValue>0&&declaredValue>=appraisalValue)"), "Con valor de referencia se contrasta el declarado; sin él se exige tasación y valor íntegro suficiente.");
  assert(html.includes("valor declarado de la participación debe ser igual o superior a la tasación hipotecaria proporcional"), "La interfaz debe pedir la tasación total cuando proceda.");
});

Deno.test("CLM: la compra parcial recoge el porcentaje y eleva el límite al valor íntegro inferido", async () => {
  assert(engine.includes("clmAcquiredSharePercent") && engine.includes("base/(clmAcquiredSharePercent/100)"), "El servidor debe inferir el valor íntegro a partir de la base proporcional y el porcentaje transmitido.");
  assert(html.includes('id="house-premium-clm-acquired-share"') && client.includes("clmAcquiredSharePercent:"), "El formulario debe recoger y transmitir el porcentaje total adquirido.");
  assert(client.includes('house-premium-clm-acquired-share-wrap",show'), "El campo solo debe mostrarse en CLM.");
});

Deno.test("CLM: los campos autonómicos se limpian al cambiar de comunidad", async () => {
  assert(client.includes('if(!show){for(const id of ["house-premium-clm-no-prior-habitual-home"'), "Al abandonar CLM deben limpiarse las confirmaciones específicas.");
  assert(client.includes('["house-premium-clm-rural-status","unknown"]'), "El selector territorial debe volver a estado desconocido al abandonar CLM.");
});


Deno.test("CLM: el catálogo no concede zona rural por provincia o núcleo aproximados", async () => {
  const cases: Array<[string, string, string]> = [
    ["CIUDAD REAL", "Hellín", "Agra"],
    ["ALBACETE", "Cuenca", "Tondos"],
    ["TOLEDO", "Hellín", "Agra"],
  ];
  for (const [province, municipality, locality] of cases) {
    let blocked = false;
    try { resolveClmRuralRate(province, municipality, locality); } catch { blocked = true; }
    assert(blocked, `Debe bloquear la combinación territorial incoherente: ${province}/${municipality}/${locality}.`);
  }
});

Deno.test("CLM: los nombres se normalizan sin perder la identidad territorial", async () => {
  assert(resolveClmRuralRate(" cuenca ", "REÍLLO").rate === 3, "La búsqueda debe ignorar mayúsculas y diacríticos.");
  assert(resolveClmRuralRate("CUENCA", " La Alberca de Záncara ").rate === 4, "Los espacios exteriores no deben alterar el municipio.");
  assert(resolveClmRuralRate("ALBACETE", "HELLÍN", " agra ").rate === 3, "La localidad debe normalizarse sin confundir el municipio.");
});

Deno.test("CLM: los registros sin tipo F10 no heredan el tipo rural de otras localidades", async () => {
  const hellinCenter = resolveClmRuralRate("ALBACETE", "Hellín", "Hellín");
  const isso = resolveClmRuralRate("ALBACETE", "Hellín", "Isso");
  const cuencaNohales = resolveClmRuralRate("CUENCA", "Cuenca", "Nohales");
  assert(hellinCenter.rate === null && isso.rate === null && cuencaNohales.rate === null, "Los núcleos sin tipo deben mantener tasa rural nula.");
  assert(hellinCenter.classification !== "EXTREMA DESPOBLACIÓN" && isso.classification !== "EXTREMA DESPOBLACIÓN" && cuencaNohales.classification !== "EXTREMA DESPOBLACIÓN", "La clasificación de otros núcleos no debe propagarse.");
});

Deno.test("CLM: entradas territoriales inválidas o excesivas quedan bloqueadas", async () => {
  for (const [province, municipality, locality] of [
    ["MADRID", "Reíllo", ""],
    ["", "Reíllo", ""],
    ["CUENCA", "", ""],
    ["CUENCA", "x".repeat(101), ""],
    ["CUENCA", "Cuenca", "x".repeat(101)],
  ]) {
    let blocked = false;
    try { resolveClmRuralRate(province, municipality, locality); } catch { blocked = true; }
    assert(blocked, "La entrada territorial inválida o excesiva debe rechazarse.");
  }
});


import { calc } from "../index.ts";

function clmCase(overrides: Record<string, unknown> = {}) {
  return {
    region: "castilla-la-mancha",
    province: "CUENCA",
    date: "2026-12-10",
    use: "habitual",
    firstHome: true,
    base: 200000,
    declaredValue: 200000,
    agreedPrice: 190000,
    referenceValue: 195000,
    propertyValue: 200000,
    mortgagePercent: 60,
    qualifiedLender: true,
    clmNoPriorHabitualHome: true,
    clmAnnexesStatus: "none",
    clmResidenceCommitment: true,
    clmPropertyProvince: "CUENCA",
    clmPropertyMunicipality: "Cuenca",
    clmPropertyLocality: "Nohales",
    clmPersonalBenefitType: "none",
    clmAcquiredSharePercent: 100,
    eligibleBuyerShare: 100,
    ...overrides,
  };
}

async function expectClmError(input: Record<string, unknown>, expectedText: string) {
  let message = "";
  try { await calc(clmCase(input)); } catch (error) { message = error instanceof Error ? error.message : String(error); }
  assert(message.includes(expectedText), `Se esperaba error que contuviera "${expectedText}", recibido: "${message}".`);
}

Deno.test("CLM E2E: tipo general 9 % cuando no se declara primera vivienda habitual", async () => {
  const result = (await calc(clmCase({ firstHome: false, use: "other" }));
  assert(result.tax === 18000 && result.rate === 0.09, "La cuota general debe ser el 9 % de 200.000 €.");
});

Deno.test("CLM E2E: tipo reducido 6 % en Cuenca/Nohales con requisitos completos", async () => {
  const result = await calc(clmCase());
  assert(result.tax === 12000 && result.rate === 0.06, "Nohales sin tipo rural debe recibir el 6 % si cumple los requisitos comunes.");
  assert(result.reason.includes("tipo reducido del 6 %"), "El motivo debe identificar el 6 %.");
});

Deno.test("CLM E2E: tipo rural 3 % en Cuenca/Tondos con requisitos completos", async () => {
  const result = await calc(clmCase({ clmPropertyLocality: "Tondos" }));
  assert(result.tax === 6000 && result.rate === 0.03, "Tondos debe recibir el 3 % rural F10.");
  assert(result.reason.includes("3 %") && result.reason.includes("Tondos"), "El resultado debe identificar la zona y núcleo aplicados.");
});

Deno.test("CLM E2E: tipo rural 4 % y 5 % en municipios oficiales", async () => {
  const four = await calc(clmCase({ clmPropertyMunicipality: "La Alberca de Záncara", clmPropertyLocality: "" }));
  const five = await calc(clmCase({ clmPropertyProvince: "TOLEDO", clmPropertyMunicipality: "Villarrubia de Santiago", clmPropertyLocality: "" }));
  assert(four.tax === 8000 && four.rate === 0.04, "El municipio con F10 4 % debe aplicar 4 %.");
  assert(five.tax === 10000 && five.rate === 0.05, "El municipio con F10 5 % debe aplicar 5 %.");
});

Deno.test("CLM E2E: tope de 240.000 € se comprueba sobre el inmueble íntegro", async () => {
  const boundary = await calc(clmCase({ propertyValue: 240000 }));
  assert(boundary.rate === 0.06, "El valor exactamente igual a 240.000 € debe conservar el tipo reducido si cumple el resto.");
  const above = await calc(clmCase({ propertyValue: 240000.01 }));
  assert(above.rate === 0.09, "Superar 240.000 € debe impedir el tipo reducido.");
});

Deno.test("CLM E2E: la financiación debe ser estrictamente superior al 50 %", async () => {
  assert((await calc(clmCase({ mortgagePercent: 50 }))).rate === 0.09, "El 50 % exacto no supera el umbral.");
  assert((await calc(clmCase({ mortgagePercent: 50.01 }))).rate === 0.06, "Un porcentaje superior al 50 % puede cumplir el umbral.");
});

Deno.test("CLM E2E: el valor declarado debe alcanzar la referencia o tasación según exista referencia", async () => {
  assert((await calc(clmCase({ declaredValue: 194999, referenceValue: 195000 }))).rate === 0.09, "Con referencia, un declarado inferior no debe obtener reducción.");
  assert((await calc(clmCase({ referenceValue: 0, appraisalValue: 195000, declaredValue: 194999 }))).rate === 0.09, "Sin referencia, un declarado inferior a tasación no debe obtener reducción.");
  assert((await calc(clmCase({ referenceValue: 0, appraisalValue: 195000, declaredValue: 195000 }))).rate === 0.06, "Sin referencia, declarado igual a tasación puede cumplir.");
});

Deno.test("CLM E2E: todos los compradores deben cumplir y no se prorratea", async () => {
  assert((await calc(clmCase({ eligibleBuyerShare: 50 }))).rate === 0.09, "Un adquirente no elegible impide el tipo reducido a toda la operación.");
});

Deno.test("CLM E2E: antecedente de vivienda habitual y falta de compromiso impiden reducción", async () => {
  assert((await calc(clmCase({ clmNoPriorHabitualHome: false }))).rate === 0.09, "Un antecedente de vivienda habitual impide el beneficio.");
  assert((await calc(clmCase({ clmResidenceCommitment: false }))).rate === 0.09, "Sin compromiso de ocupación y permanencia no hay reducción.");
});

Deno.test("CLM E2E: beneficios personales y jóvenes se aplican cuando son compatibles", async () => {
  const family = await calc(clmCase({ clmPersonalBenefitType: "family", clmAllBuyersPersonalBenefit: true, clmFamilyTitle: true, clmPropertyLocality: "Nohales" }));
  const young = await calc(clmCase({ clmOldestBuyerAge: 35, clmPropertyLocality: "Nohales" }));
  assert(family.rate === 0.05 && family.tax === 10000, "La familia numerosa acreditada debe obtener el 5 %.");
  assert(young.rate === 0.03 && young.tax === 6000, "Todos menores de 36 deben obtener el 3 % si se declara la edad máxima.");
});

Deno.test("CLM E2E: no se resuelven automáticamente tipos rurales y personales concurrentes", async () => {
  await expectClmError({ clmPropertyLocality: "Tondos", clmOldestBuyerAge: 35 }, "compatibilidad");
  await expectClmError({ clmPropertyLocality: "Tondos", clmPersonalBenefitType: "family", clmAllBuyersPersonalBenefit: true, clmFamilyTitle: true }, "compatibilidad");
});

Deno.test("CLM E2E: el servidor bloquea territorios desconocidos y anejos pendientes", async () => {
  await expectClmError({ clmPropertyMunicipality: "Municipio inventado" }, "no aparece en el catálogo");
  await expectClmError({ clmAnnexesStatus: "included" }, "requieren revisión documental");
});

Deno.test("CLM E2E: payload manipulado no puede elegir porcentaje rural ni falsificar el selector informativo", async () => {
  const result = await calc(clmCase({ clmPropertyLocality: "Tondos", clmRuralStatus: "no", clmRuralRate: 9, ruralRate: 9 }));
  assert(result.rate === 0.03, "El servidor debe usar el F10 oficial, ignorando porcentajes y estado enviados por el cliente.");
});

Deno.test("CLM E2E: una edad manipulada o inválida se rechaza", async () => {
  await expectClmError({ clmOldestBuyerAge: 35.5 }, "edad entera y válida");
  await expectClmError({ clmOldestBuyerAge: 121 }, "edad entera y válida");
});


Deno.test("CLM E2E: compras parciales reconstruyen de forma conservadora el valor íntegro", async () => {
  const atLimit = await calc(clmCase({
    declaredValue: 120000, agreedPrice: 120000, referenceValue: 120000,
    propertyValue: 230000, clmAcquiredSharePercent: 50,
  }));
  assert(atLimit.rate === 0.06, "La adquisición del 50 % con base proporcional de 120.000 € equivale a 240.000 € íntegros.");
  const aboveLimit = await calc(clmCase({
    declaredValue: 120001, agreedPrice: 120001, referenceValue: 120001,
    propertyValue: 230000, clmAcquiredSharePercent: 50,
  }));
  assert(aboveLimit.rate === 0.09, "Una base proporcional de 120.001 € en una compra del 50 % equivale a 240.002 € y debe bloquear el tipo reducido.");
});

Deno.test("CLM E2E: porcentaje de inmueble transmitido inválido se rechaza", async () => {
  await expectClmError({ clmAcquiredSharePercent: 0 }, "porcentaje de propiedad transmitido");
  await expectClmError({ clmAcquiredSharePercent: 100.01 }, "porcentaje de propiedad transmitido");
});
