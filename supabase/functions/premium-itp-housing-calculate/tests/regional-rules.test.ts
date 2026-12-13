import historicalCatalog from "../data/catalonia-historical-rural-2025.json" with { type: "json" };
import { calc } from "../index.ts";
const engineUrl = new URL("../index.ts", import.meta.url);
const engine = await Deno.readTextFile(engineUrl);
const root = new URL("../../../../", import.meta.url);
const html = await Deno.readTextFile(new URL("calculadora-itp-viviendas.html", root));
const client = await Deno.readTextFile(new URL("calculadora-itp-viviendas-server.js", root));
const freeEngine = await Deno.readTextFile(new URL("itp-vivienda-territorios.js", root));
const progressiveUi = await Deno.readTextFile(new URL("itp-vivienda-progressive-ui.js", root));

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}
function near(actual: number, expected: number, message: string): void {
  assert(Math.abs(actual - expected) < 0.011, `${message}: esperado ${expected}, obtenido ${actual}`);
}
function progressive(value: number): number {
  const brackets: [number, number][] = [[400000, .08], [600000, .09], [1000000, .10], [2000000, .12], [Infinity, .13]];
  let previous = 0;
  let tax = 0;
  for (const [limit, rate] of brackets) {
    tax += Math.max(0, Math.min(value, limit) - previous) * rate;
    if (value <= limit) return tax;
    previous = limit;
  }
  return tax;
}
function meanRate(totalValue: number): number {
  const percent = progressive(totalValue) / totalValue * 100;
  const hundredths = Math.floor(percent * 100 + 1e-8);
  const third = Math.floor(percent * 1000 + 1e-7) % 10;
  return (hundredths + (third > 5 ? 1 : 0)) / 10000;
}
function islandLimit(date: string, island: string): number {
  if (date < "2026-03-01") return 270151.2;
  if (date < "2026-06-14") {
    if (island === "mallorca") return 307089;
    if (island === "menorca") return 270151.2;
    return 378212;
  }
  return island === "ibiza" || island === "formentera" ? 378211.68 : 331859.7;
}
function familyLimit(date: string, island: string, enhanced: boolean): number {
  if (date < "2026-03-01") return enhanced ? 350000 : 270151.2;
  if (date < "2026-06-14") {
    if (enhanced) return island === "ibiza" || island === "formentera" ? 378212 : 350000;
    return island === "mallorca" ? 307089 : island === "ibiza" || island === "formentera" ? 378212 : 270151.2;
  }
  const ordinary = islandLimit(date, island);
  return enhanced ? Math.round(ordinary * 1.15 * 100) / 100 : ordinary;
}
function reducedTax(base: number, rate: number): number {
  return Math.round(Math.min(base, 270151.2) * rate * 100) / 100
    + Math.round(Math.max(0, base - 270151.2) * .08 * 100) / 100;
}

Deno.test("Baleares: la tarifa general usa el valor total del inmueble y prorratea a la base del sujeto pasivo", () => {
  near(500000 * meanRate(500000), 41000, "Cuota general sobre 500.000 €");
  near(250000 * meanRate(500000), 20500, "Adquisición del 50 % de inmueble de 500.000 €");
  assert(engine.includes("const meanRate=balearicMeanRate(totalPropertyValue);") && engine.includes("tax=base*meanRate;"),
    "El motor debe calcular el tipo medio sobre el valor total y aplicarlo a la base imponible del adquirente.");
  assert(engine.includes("third>5"), "El redondeo del tipo medio debe respetar el criterio balear del tercer decimal.");
});

Deno.test("Baleares: tramos y redondeo de tipos reducidos coinciden con ejemplos oficiales", () => {
  near(reducedTax(325000, .02), 9790.92, "Tipo reducido del 2 %");
  near(reducedTax(331859.7, .04), 15742.73, "Tipo reducido del 4 %");
  near(Math.round((331000 - 270151.2) * .08 * 100) / 100, 4867.90, "Bonificación del 100 % con exceso al 8 %");
  assert(engine.includes("Math.round(reducedBase*rate*100)/100+Math.round(excessBase*.08*100)/100"),
    "Los tramos reducidos deben redondearse por separado como en los ejemplos oficiales.");
});

Deno.test("Baleares: límites generales históricos por isla y fecha", () => {
  near(islandLimit("2026-02-28", "mallorca"), 270151.2, "Límite antes del 1-3-2026");
  near(islandLimit("2026-03-01", "mallorca"), 307089, "Mallorca desde el 1-3-2026");
  near(islandLimit("2026-03-01", "menorca"), 270151.2, "Menorca antes del 14-6-2026");
  near(islandLimit("2026-06-13", "ibiza"), 378212, "Ibiza antes del 14-6-2026");
  near(islandLimit("2026-06-14", "mallorca"), 331859.7, "Mallorca desde el 14-6-2026");
  near(islandLimit("2026-06-14", "menorca"), 331859.7, "Menorca desde el 14-6-2026");
  near(islandLimit("2026-06-14", "formentera"), 378211.68, "Formentera desde el 14-6-2026");
  assert(engine.includes('return island==="ibiza"||island==="formentera"?378212:331859.7') === false,
    "No debe aplicarse el límite posterior a junio a devengos anteriores.");
  assert(engine.includes('return island==="ibiza"||island==="formentera"?378211.68:331859.7'),
    "El límite desde el 14-6-2026 debe distinguir Ibiza/Formentera de Mallorca/Menorca.");
});

Deno.test("Baleares: límites familiares distinguen familia numerosa y monoparental general", () => {
  near(familyLimit("2026-02-28", "mallorca", true), 350000, "Familia numerosa antes del 1-3-2026");
  near(familyLimit("2026-02-28", "mallorca", false), 270151.2, "Monoparental general antes del 1-3-2026");
  near(familyLimit("2026-06-13", "mallorca", true), 350000, "Familia numerosa Mallorca hasta 13-6");
  near(familyLimit("2026-06-13", "menorca", true), 350000, "Familia numerosa Menorca hasta 13-6");
  near(familyLimit("2026-06-13", "ibiza", true), 378212, "Familia numerosa Ibiza hasta 13-6");
  near(familyLimit("2026-06-14", "mallorca", true), 381638.66, "Familia numerosa Mallorca desde 14-6");
  near(familyLimit("2026-06-14", "ibiza", true), 434943.43, "Familia numerosa Ibiza desde 14-6");
  near(familyLimit("2026-06-14", "mallorca", false), 331859.7, "Monoparental general Mallorca desde 14-6");
  near(familyLimit("2026-03-01", "menorca", false), 270151.2, "Monoparental general Menorca hasta 13-6");
  assert(engine.includes('balearicFamilyPropertyLimit(date,balearicIsland,profile==="family"||balearicFamilySpecial)'),
    "La familia numerosa y la monoparental especial deben usar el límite incrementado.");
  assert(engine.includes("balearicFamilyPropertyLimit(date,balearicIsland,balearicFamilySpecial)"),
    "La monoparental general no debe recibir el incremento del 15 %.");
});

Deno.test("Baleares: bonificación del 100 % exige todos los requisitos, incluida titularidad mínima y financiación", () => {
  assert(engine.includes("balearicOwnership>=50"), "La bonificación del 100 % exige adquirir al menos el 50 %.");
  assert(engine.includes("balearicResident&&balearicNoHome"), "Debe comprobar residencia previa y ausencia de otra vivienda.");
  assert(engine.includes("balearicIncome<=(balearicJoint?84480:52800)"), "Debe comprobar el límite de base imponible IRPF.");
  assert(engine.includes("balearicMortgageOk&&balearicAllBuyers"), "Debe comprobar préstamo suficiente y requisitos de todos los adquirentes incluidos.");
  assert(engine.includes("const balearicMortgageOk=appraisalValue>0&&balearicMortgageFinancialEntity&&balearicMortgage+0.01>=appraisalValue*.60;"),
    "La bonificación del 100 % exige un préstamo de entidad financiera con garantía hipotecaria de al menos el 60 % del valor de tasación.");
  assert(engine.includes("balearicAge=age>0&&age<30"), "El colectivo joven de la bonificación del 100 % es menor de 30 años.");
});

Deno.test("Baleares: bonificación agraria del 99 % con requisitos acumulativos", () => {
  near(100000 * .08 * .01, 80, "Bonificación agraria del 99 % sobre cuota general");
  assert(engine.includes("tax*=.01"), "La bonificación agraria debe reducir la cuota al 1 % de su importe.");
  assert(engine.includes("balearicAgriculturalHomeArea<=130"), "La vivienda accesoria no puede superar 130 m².");
  assert(engine.includes("balearicAgriculturalFarmer&&balearicAgriculturalAssigned&&balearicAgriculturalIncome&&balearicAgriculturalMaintenance"), "Deben verificarse la condición de agricultor/entidad elegible, afectación, rentas y mantenimiento quinquenal.");
  assert(engine.includes("Art. 14 sexies"), "La bonificación debe citar el artículo 14 sexies.");
  assert(html.includes('id="house-premium-balearic-agricultural-rural"') && html.includes('id="house-premium-balearic-agricultural-home-area"'), "La interfaz debe pedir el carácter rústico/indispensable y la superficie de la vivienda accesoria.");
  assert(client.includes("balearicAgriculturalRural:") && client.includes("balearicAgriculturalHomeArea:"), "La interfaz debe enviar los datos del beneficio agrario al servidor.");
});

Deno.test("Baleares: tipos especiales y bonificación VPL", () => {
  assert(engine.includes("tax=base*.005"), "ParcBit debe aplicar el 0,5 %.");
  assert(engine.includes("tax=base*.04"), "La no renuncia a la exención de IVA debe aplicar el 4 % en el supuesto del art. 13.");
  assert(engine.includes("if(balearicVpl){tax*=.5"), "La vivienda de precio limitado debe aplicar la bonificación del 50 %.");
  assert(html.includes('id="house-premium-balearic-no-vat-waiver"'), "Falta el control de no renuncia a la exención de IVA.");
  assert(html.includes('id="house-premium-balearic-parcbit"'), "Falta el control de ParcBit.");
  assert(client.includes("balearicNoVatWaiver:") && client.includes("balearicParcbit:"), "La interfaz debe enviar ambos supuestos al servidor.");
});

Deno.test("Baleares: Modelo 600 y pérdida sobrevenida se informan con plazo de un mes", () => {
  assert(engine.includes("un mes desde el devengo"), "El resultado debe advertir del plazo general de presentación del Modelo 600.");
  assert(engine.includes("Orden 45/2026"), "El motor debe documentar la nueva orden de gestión del Modelo 600.");
  assert(freeEngine.includes("plazo de un mes desde el devengo"), "La calculadora gratuita debe informar del plazo de un mes.");
});

Deno.test("Cantabria: la calculadora gratuita determina el tramo por valor íntegro del inmueble", () => {
  assert(freeEngine.includes("const total=propertyValue>0?propertyValue:base;const totalTax=progressive(total,[[300000,.07],[Infinity,.09]]);tax=base*(totalTax/total)"), "La calculadora gratuita debe usar el valor total del inmueble y prorratear la cuota a la participación.");
  assert(freeEngine.includes('if(region==="cantabria"&&declaredPropertyValue<=0&&$("house-free-full-ownership")?.checked!==true)'), "La calculadora gratuita debe exigir el valor íntegro del inmueble cuando no se compra el 100 %.");
});

Deno.test("Castilla-La Mancha: tipos reducidos 2026 y requisitos de cada supuesto", () => {
  assert(engine.includes('case "castilla-la-mancha": {'), "Debe existir un bloque autonómico independiente de Castilla-La Mancha.");
  assert(engine.includes('tax=base*.09'), "El tipo general de TPO debe ser del 9 %.");
  assert(engine.includes('tax=base*.06'), "La primera vivienda habitual puede aplicar el 6 % si reúne todos los requisitos.");
  assert(engine.includes('tax=base*.05'), "Discapacidad >=65 %, familia numerosa o monoparental acreditadas pueden aplicar el 5 %.");
  assert(engine.includes('tax=base*.03'), "La primera vivienda habitual de todos los adquirentes menores de 36 años puede aplicar el 3 %.");
  assert(engine.includes('clmFullPropertyValue<=240000') && engine.includes('mortgagePercent>50') && engine.includes('qualifiedLender'), "Deben validarse el límite de 240.000 €, hipoteca superior al 50 % y entidad habilitada.");
  assert(engine.includes('date>="2026-03-31"'), "La nueva redacción solo se aplica a devengos desde el 31-03-2026.");
  assert(engine.includes('clmReferenceOk=referenceValue>0?declaredValue>=referenceValue:(appraisalValue>0&&declaredValue>=appraisalValue)'), "Con referencia se exige valor declarado suficiente; sin referencia el valor declarado de la participación debe alcanzar la tasación proporcional.");
});

Deno.test("Castilla-La Mancha: primera vivienda, ocupación y cotitularidad se exigen en el servidor", () => {
  assert(engine.includes("clmNoPriorHabitualHome") && engine.includes("clmResidenceCommitment"), "Deben confirmarse primera vivienda habitual y compromiso de ocupación/permanencia.");
  assert(engine.includes("clmAnnexesStatus") && client.includes("clmAnnexesStatus:") && html.includes('id="house-premium-clm-annexes-status"'), "Las operaciones con anejos o sin declaración expresa deben derivarse a revisión hasta separar correctamente sus bases y tipos.");
  assert(engine.includes('clmAnnexesStatus!=="none"'), "La revisión por anejos solo debe bloquear la aplicación de un tipo reducido cuando se cumplen los demás requisitos.");
  assert(html.includes("El límite de 240.000 € se comprueba sobre el valor íntegro del 100 % de la vivienda") && html.includes("valor declarado de la participación debe ser igual o superior a la tasación hipotecaria proporcional"), "El formulario debe distinguir el valor íntegro del inmueble y la tasación íntegra en CLM.");
  assert(engine.includes("const clmYoung=clmOldestBuyerAge>0&&clmOldestBuyerAge<36"), "El 3 % debe aplicarse cuando todos los adquirentes sean menores de 36, aunque se haya seleccionado otra circunstancia personal.");
  assert(engine.includes("Number.isInteger(clmOldestBuyerAge)") && engine.includes('["none","disability65","family","singleParent"].includes(clmPersonalBenefitType)'), "El servidor debe validar la edad entera y el tipo personal seleccionado.");
  assert(html.includes("este dato sustituye al campo genérico de edad"), "El formulario debe indicar qué campo de edad usa la regla CLM.");
  assert(engine.includes('&&firstHome&&clmNoPriorHabitualHome&&eligibleBuyerShare===1&&clmResidenceCommitment&&'), "Los requisitos de primera vivienda y residencia deben cumplirse conjuntamente.");
  assert(engine.includes("clmAllBuyersPersonalBenefit") && engine.includes("clmOldestBuyerAge"), "Los beneficios personales requieren confirmación para todos los compradores.");
  assert(engine.includes('clmPersonalBenefitType==="family"') && client.includes("clmPersonalBenefitType:") && html.includes('id="house-premium-clm-personal-benefit-type"') && html.includes('id="house-premium-clm-oldest-buyer-age"'), "El beneficio personal del 5 % debe seleccionarse en el bloque autonómico CLM, sin depender del selector genérico de otras CCAA.");
  assert(client.includes('if(field)field.checked=false;') && client.includes('house-premium-clm-family-title'), "Al cambiar el beneficio personal, el formulario debe borrar las acreditaciones anteriores para evitar confirmaciones residuales.");
  assert(client.includes('if(!show){for(const id of ["house-premium-clm-no-prior-habitual-home"') && client.includes('["house-premium-clm-rural-status","unknown"]'), "Al cambiar a otra CCAA deben limpiarse las confirmaciones y selecciones exclusivas de CLM.");
  assert(client.includes("genericProfileField.hidden=show"), "El selector genérico de circunstancias debe ocultarse en CLM para evitar interferencias con sus reglas específicas.");
  assert(engine.includes("clmFamilyTitle") && engine.includes("clmSingleParentProof") && engine.includes("clmDisabilityProof"), "Los supuestos del 5 % deben requerir acreditación específica.");
  assert(client.includes("clmNoPriorHabitualHome:") && client.includes("clmResidenceCommitment:") && client.includes("clmAllBuyersPersonalBenefit:") && client.includes("clmOldestBuyerAge:"), "El cliente debe enviar las confirmaciones CLM al servidor.");
  assert(html.includes('id="house-premium-clm-no-prior-habitual-home"') && html.includes('id="house-premium-clm-residence-commitment"'), "El formulario debe mostrar los requisitos de primera vivienda y residencia.");
});

Deno.test("Castilla-La Mancha: la estructura HTML de los nuevos controles está equilibrada", () => {
  assert((html.match(/<div/g)||[]).length===(html.match(/<[/]div>/g)||[]).length, "Las etiquetas div del formulario deben estar equilibradas.");
  assert((html.match(/<small/g)||[]).length===(html.match(/<[/]small>/g)||[]).length, "Las etiquetas small del formulario deben estar equilibradas.");
});

Deno.test("Castilla-La Mancha: no se aceptan zonas rurales elegidas manualmente ni devengos históricos con reglas nuevas", () => {
  assert(engine.includes("resolveClmRuralRate(clmPropertyProvince,clmPropertyMunicipality,clmPropertyLocality)"), "Los casos rurales o no verificados solo deben bloquear el tipo reducido cuando reúnen el resto de requisitos.");
  assert(client.includes("clmRuralStatus:") && html.includes('id="house-premium-clm-rural-status"'), "El formulario debe enviar la declaración de clasificación rural CLM.");
  assert(engine.includes('date<"2026-03-31"&&use==="habitual"&&firstHome'), "Los devengos anteriores a la reforma deben derivarse a revisión histórica.");
  assert(engine.includes("propertyValue<=180000") && engine.includes("mortgagePercent>50") && engine.includes("qualifiedLender"), "El bloqueo histórico debe reconocer el antiguo límite de 180.000 € y las condiciones hipotecarias previas.");
  assert(html.includes("El tipo rural (5 %, 4 % o 3 %) se determina exclusivamente con el campo oficial F10"), "La interfaz debe explicar por qué no se aplica todavía el beneficio rural.");
});

Deno.test("Cantabria: la tarifa 7 %/9 % solo se usa para vivienda habitual", () => {
  assert(engine.includes('tax=base*.09;reason="Tipo general cántabro del 9 % para inmuebles que no se destinan a vivienda habitual."'), "Las transmisiones que no sean vivienda habitual deben mantener el tipo general del 9 %.");
  assert(engine.includes('else if(use==="habitual"){tax=base*generalRate'), "La tarifa 7 %/9 % debe limitarse a vivienda habitual.");
});

Deno.test("Cantabria: el límite de 300.000 € se calcula sobre el valor íntegro y se prorratea a la participación", () => {
  const total = 500000;
  const shareBase = 250000;
  const generalRate = (300000 * .07 + 200000 * .09) / total;
  const reduced4Rate = (300000 * .04 + 200000 * .09) / total;
  const reduced3Rate = (300000 * .03 + 200000 * .09) / total;
  near(shareBase * generalRate, 19500, "Tarifa general sobre compra del 50 % de inmueble de 500.000 €");
  near(shareBase * reduced4Rate, 15000, "Tarifa reducida del 4 % sobre compra del 50 %");
  near(shareBase * reduced3Rate, 13500, "Tarifa reducida del 3 % sobre compra del 50 %");
  assert(engine.includes("const totalValue=propertyValue"), "El servidor debe usar el valor total del inmueble para determinar el tramo.");
  assert(engine.includes("tax=base*generalRate"), "La cuota debe prorratearse a la base del adquirente.");
});

Deno.test("Cantabria: discapacidad igual o superior al 65 % aplica el 3 % y no el 0,05 %", () => {
  assert(engine.includes("const reduced3Rate=(Math.min(totalValue,300000)*.03+Math.max(0,totalValue-300000)*.09)/totalValue") && engine.includes("tax=base*reduced3Rate"),
    "El artículo 9.6 de Cantabria establece el 3 % hasta 300.000 € y el 9 % sobre el exceso.");
  assert(!engine.includes("Math.min(base,300000)*.0005"),
    "No debe existir el error del 0,05 % para discapacidad igual o superior al 65 %.");
});

Deno.test("Cantabria: VPP no exenta puede optar al tipo reducido del 4 % solo con acreditación", () => {
  assert(engine.includes('profile==="vpo"&&cantabriaVpoProof'), "El 4 % de VPP debe exigir la confirmación documental específica.");
  assert(html.includes("house-premium-cantabria-vpo-proof"), "La interfaz debe solicitar la calificación oficial de VPP y ausencia de exención.");
  assert(client.includes("cantabriaVpoProof:"), "El cliente debe enviar la acreditación de VPP al servidor.");
});

Deno.test("Cantabria: discapacidad en copropiedad usa el umbral especial de usufructo y no exige discapacidad a todos", () => {
  assert(engine.includes("cantabriaDisabilityShareOk=x.cantabriaDisabilityShareOk===true"), "El servidor debe recibir la confirmación del umbral legal de participación.");
  assert(engine.includes('profile==="disability33to65"?cantabriaDisabilityShareOk:cantabriaAllBuyers'), "El 4 % por discapacidad del 33 % al 64 % debe usar la regla específica de copropiedad.");
  assert(engine.includes('profile==="disability65"&&cantabriaDisability65Proof&&cantabriaDisabilityShareOk'), "El 3 % por discapacidad ≥65 % debe usar la regla específica de copropiedad.");
  assert(html.includes("house-premium-cantabria-disability-share-ok"), "La interfaz debe explicar el umbral del usufructo vitalicio.");
  assert(client.includes("cantabriaDisabilityShareOk:"), "El cliente debe enviar la confirmación al servidor.");
});

Deno.test("Baleares: compradores con beneficios distintos se calculan individualmente", () => {
  assert(html.includes("house-premium-eligible-share") && html.includes("Participación de los compradores que cumplen los requisitos"), "La interfaz debe permitir separar la participación de los adquirentes que cumplen los requisitos.");
  assert(html.includes("autoliquidaciones individuales"), "La interfaz debe explicar la individualización cuando se aplican conceptos distintos.");
  assert(engine.includes("balearicAllBuyers"), "El servidor debe bloquear beneficios cuando los adquirentes incluidos no cumplen conjuntamente.");
});

Deno.test("Baleares: el selector exige una isla válida y no asigna Mallorca por defecto", () => {
  assert(engine.includes('if(!["mallorca","menorca","ibiza","formentera"].includes(balearicIsland))'),
    "El servidor debe exigir la selección de una isla válida.");
  assert(html.includes('id="house-premium-balearic-island" required'), "La isla debe ser obligatoria en Premium.");
});

Deno.test("La interfaz balear envía importes en euros y el valor fiscal total del inmueble", () => {
  assert(html.includes("importe del préstamo con garantía hipotecaria (€)"), "El préstamo debe pedirse en euros, no como porcentaje difícil de interpretar.");
  assert(html.includes("60 % del valor de tasación de la vivienda"), "La ayuda debe identificar la tasación como base del umbral hipotecario balear.");
  assert(html.includes("Valor fiscal total del 100 % del inmueble (€)"), "Debe distinguirse el valor íntegro del inmueble de la participación adquirida.");
  assert(client.includes('balearicMortgage: parseEuro'), "El importe hipotecario debe enviarse como cantidad monetaria.");
  assert(freeEngine.includes("balearicMeanRate(totalTax,total)"), "La calculadora gratuita debe usar el tipo medio redondeado.");
  assert(freeEngine.includes('r.region==="baleares"'), "La calculadora gratuita debe mostrar el plazo de presentación balear.");
});


Deno.test("Andalucía gratuita: no aplicar el 3,5 % por discapacidad o violencia sin comprobar documentos", () => {
  assert(freeEngine.includes('reducedRate=.06;reducedLabel="Tipo reducido andaluz general del 6 % para vivienda habitual de valor ≤150.000 €; no se aplica el 3,5 % por discapacidad sin comprobación documental."'), "La discapacidad no acreditada debe conservar el 6 % general cuando el valor no supera 150.000 €.");
  assert(freeEngine.includes('reducedRate=.06;reducedLabel="Tipo reducido andaluz general del 6 % para vivienda habitual de valor ≤150.000 €; no se aplica el 3,5 % por violencia doméstica o terrorismo sin comprobación documental."'), "La violencia doméstica o terrorismo sin acreditación no debe activar automáticamente el 3,5 %.");
  assert(freeEngine.includes("La calculadora gratuita no verifica esos documentos y no lo aplica automáticamente"), "Debe informarse de que la calculadora gratuita no verifica la documentación.");
});


Deno.test("Cataluña: el catálogo histórico de 2025 contiene los 608 municipios y sus cuatro categorías", () => {
  assert(historicalCatalog.total === 608, "El documento histórico debe contener 608 registros.");
  assert(historicalCatalog.counts.rural === 213, "Deben existir 213 municipios Rural.");
  assert(historicalCatalog.counts.rural_special === 381, "Deben existir 381 municipios Rural EA.");
  assert(historicalCatalog.counts.assimilated === 2, "Deben existir dos municipios Assimilat.");
  assert(historicalCatalog.counts.incorporated === 12, "Deben existir doce municipios Incorporat.");
  assert(historicalCatalog.municipalities.length === 608, "La tabla no puede perder registros.");
  assert(engine.includes('import cataloniaHistoricalCatalog from "./data/catalonia-historical-rural-2025.json" with { type: "json" };'),
    "El motor debe utilizar el catálogo histórico oficial versionado.");
  const historical = engine.indexOf('if(date<"2026-02-24")');
  const currentCatalog = engine.indexOf("const now=Date.now();", historical);
  assert(historical >= 0 && currentCatalog > historical,
    "El periodo histórico debe resolverse antes de consultar el catálogo vigente de 2026.");
  assert(engine.includes("CATALONIA_HISTORICAL_MUNICIPALITIES.get(normalizeCataloniaHistoricalMunicipality(municipality))"),
    "El municipio debe contrastarse con la relación histórica completa.");
  assert(engine.includes('return historicalCategory==="rural_special"?"special":"rural"'),
    "Rural EA debe aplicar 3 % y Rural/Incorporat/Assimilat deben aplicar 4 %.");
  const incorporated = new Set(historicalCatalog.municipalities.filter((row) => row.category === "incorporated").map((row) => row.name));
  for (const municipality of [
    "Bordils", "Cervià de Ter", "Flaçà", "Maspujols", "Nou de Gaià", "Òrrius",
    "Perafort", "Riera de Gaià", "Sant Iscle de Vallalta",
    "Santa Maria de Martorelles", "Secuita", "Vilalba Sasserra",
  ]) {
    assert(incorporated.has(municipality), `Falta el municipio histórico Incorporat: ${municipality}`);
  }
  const assimilated = new Set(historicalCatalog.municipalities.filter((row) => row.category === "assimilated").map((row) => row.name));
  assert(assimilated.has("Artesa de Segre") && assimilated.has("Tremp"),
    "Artesa de Segre y Tremp deben conservar la categoría Assimilat.");
  assert(engine.includes("núcleos agregados oficiales"),
    "Los municipios asimilados deben exigir núcleo agregado y excluir la capital.");
});

function cataloniaHistoricalCase(overrides: Record<string, unknown> = {}) {
  return {
    region: "cataluna",
    province: "Barcelona",
    date: "2026-02-23",
    use: "habitual",
    base: 100000,
    declaredValue: 100000,
    agreedPrice: 100000,
    marketValue: 100000,
    propertyValue: 100000,
    fullOwnership: true,
    residenceCommitment: true,
    cataloniaRuralType: "rural",
    cataloniaRuralFamily: true,
    cataloniaRuralChildren: 1,
    cataloniaRuralSchool: true,
    cataloniaRuralSchoolingOver10: true,
    cataloniaRuralIncome: 0,
    ...overrides,
  };
}

Deno.test("Cataluña TUF/TUJ: pleno dominio, usufructo y uso/superficie admiten el 5 %, nuda propiedad no", async () => {
  for (const right of ["pleno", "usufructo", "uso-superficie"]) {
    const family = await calc(cataloniaHistoricalCase({
      date: "2026-02-23", cataloniaRuralType: "", cataloniaRight: right,
      profile: "family", cataloniaFamilyTitle: true, cataloniaIncome: 0,
      cataloniaAllBuyers: true, age: 40,
    }));
    near(family.tax, 5000, `TUF debe aplicar el 5 % al derecho ${right}`);
    const young = await calc(cataloniaHistoricalCase({
      date: "2026-02-23", cataloniaRuralType: "", cataloniaRight: right,
      profile: "none", age: 30, cataloniaIncome: 0, cataloniaAllBuyers: true,
    }));
    near(young.tax, 5000, `TUJ debe aplicar el 5 % al derecho ${right}`);
  }
  const bareFamily = await calc(cataloniaHistoricalCase({
    date: "2026-02-23", cataloniaRuralType: "", cataloniaRight: "nuda",
    profile: "family", cataloniaFamilyTitle: true, cataloniaIncome: 0,
    cataloniaAllBuyers: true, age: 40,
  }));
  assert(bareFamily.tax > 5000, "TUF no debe aplicarse a la adquisición de nuda propiedad.");
  const bareYoung = await calc(cataloniaHistoricalCase({
    date: "2026-02-23", cataloniaRuralType: "", cataloniaRight: "nuda",
    profile: "none", age: 30, cataloniaIncome: 0, cataloniaAllBuyers: true,
  }));
  assert(bareYoung.tax > 5000, "TUJ no debe aplicarse a la adquisición de nuda propiedad.");
});

Deno.test("Cataluña histórico E2E: Incorporat aplica 4 % y reconoce artículos municipales", async () => {
  const bordils = await calc(cataloniaHistoricalCase({ municipality: "Bordils" }));
  const secuita = await calc(cataloniaHistoricalCase({ municipality: "La Secuita" }));
  assert(bordils.rate === 0.04 && bordils.tax === 4000, "Bordils, categoría Incorporat, debe aplicar TMR del 4 %.");
  assert(secuita.rate === 0.04 && secuita.tax === 4000, "La Secuita debe enlazar con Secuita en el PDF y aplicar 4 %.");
});

Deno.test("Cataluña histórico E2E: Rural EA aplica 3 %", async () => {
  const result = await calc(cataloniaHistoricalCase({
    municipality: "Abella de la Conca",
    province: "Lleida",
    cataloniaRuralType: "special",
  }));
  assert(result.rate === 0.03 && result.tax === 3000, "Abella de la Conca, categoría Rural EA, debe aplicar TEA del 3 %.");
});

Deno.test("Cataluña histórico E2E: Assimilat exige núcleo agregado y excluye la capital", async () => {
  const valid = await calc(cataloniaHistoricalCase({
    municipality: "Artesa de Segre",
    province: "Lleida",
    cataloniaRuralNucleus: "Alentorn",
  }));
  assert(valid.rate === 0.04 && valid.tax === 4000, "Artesa de Segre/Alentorn debe aplicar TMR del 4 %.");
  let blocked = false;
  try {
    await calc(cataloniaHistoricalCase({ municipality: "Artesa de Segre", province: "Lleida" }));
  } catch (error) {
    blocked = error instanceof Error && error.message.includes("núcleos agregados oficiales");
  }
  assert(blocked, "La capital de Artesa de Segre no debe recibir el beneficio asimilado.");
});

Deno.test("Cataluña histórico E2E: municipios fuera de la relación histórica no reciben el tipo reducido", async () => {
  let blocked = false;
  try {
    await calc(cataloniaHistoricalCase({ municipality: "Barcelona" }));
  } catch (error) {
    blocked = error instanceof Error && error.message.includes("no figura en la relación oficial histórica");
  }
  assert(blocked, "Un municipio no incluido en el PDF de 2025 debe quedar bloqueado.");
});


Deno.test("Cataluña rural: el backend exige una única declaración de tramo de edad familiar", async () => {
  let blocked = false;
  try {
    await calc(cataloniaHistoricalCase({
      municipality: "Bordils",
      cataloniaRuralSchoolingOver10: false,
      cataloniaRuralSchoolingUnder11: false,
      cataloniaRuralAllUnder3: false,
    }));
  } catch (error) {
    blocked = error instanceof Error && error.message.includes("selecciona un único tramo de edad");
  }
  assert(blocked, "No se puede aplicar el tipo rural si el usuario omite la declaración del tramo de edad.");
  let conflict = false;
  try {
    await calc(cataloniaHistoricalCase({
      municipality: "Bordils",
      cataloniaRuralSchoolingOver10: true,
      cataloniaRuralSchoolingUnder11: true,
    }));
  } catch (error) {
    conflict = error instanceof Error && error.message.includes("selecciona un único tramo de edad");
  }
  assert(conflict, "Las declaraciones de hijos de 3-10 y ausencia de hijos de 3-10 no pueden coexistir.");
});

Deno.test("Cataluña: la última declaración IRPF se determina por la campaña que podía presentarse antes del devengo", async () => {
  assert(html.includes("utiliza IRPF 2024 si la fecha es anterior al 08/04/2026 e IRPF 2025 desde el 09/04/2026."), "El formulario debe indicar los ejercicios IRPF según el devengo.");
  assert(client.includes("result.incomeDeclarationYear"), "El resultado debe mostrar el ejercicio IRPF determinado por el servidor.");
  const common = {
    municipality: "Barcelona",
    cataloniaRuralType: "",
    age: 30,
    cataloniaIncome: 0,
    cataloniaAllBuyers: true,
    cataloniaRight: "pleno",
  };
  const beforeCampaign = await calc(cataloniaHistoricalCase({
    ...common,
    date: "2026-04-07",
  }));
  assert(beforeCampaign.incomeDeclarationYear === 2024, "Antes del inicio de la campaña Renta 2025 debe utilizarse el ejercicio 2024.");
  assert(beforeCampaign.note.includes("ejercicio 2024"), "El resultado debe mostrar el ejercicio IRPF aplicable.");
  const afterCampaign = await calc(cataloniaHistoricalCase({
    ...common,
    date: "2026-04-09",
  }));
  assert(afterCampaign.incomeDeclarationYear === 2025, "Desde el día posterior al inicio de campaña debe utilizarse el ejercicio 2025.");
  let ambiguous = false;
  try {
    await calc(cataloniaHistoricalCase({
      ...common,
      date: "2026-04-08",
    }));
  } catch (error) {
    ambiguous = error instanceof Error && error.message.includes("coincide con el primer día de la campaña de Renta 2025");
  }
  assert(ambiguous, "El devengo el mismo día de inicio de campaña debe pasar a revisión documental por no conocerse el orden horario.");
});

Deno.test("Cataluña Resolución 4/2026: continuidad escolar durante tres años para hijos de 3 a 10 años", async () => {
  let blocked = false;
  try {
    await calc(cataloniaHistoricalCase({
      municipality: "Bordils",
      cataloniaRuralSchoolingUnder11: true,
      cataloniaRuralSchoolingOver10: false,
      cataloniaRuralSchoolingThreeYears: false,
    }));
  } catch (error) {
    blocked = error instanceof Error && error.message.includes("mantenerse su escolarización durante el periodo mínimo de tres años");
  }
  assert(blocked, "Debe bloquearse el tipo reducido si hay un hijo de 3-10 años y no se confirma la continuidad escolar.");
  const compliant = await calc(cataloniaHistoricalCase({
    municipality: "Bordils",
    cataloniaRuralSchoolingUnder11: true,
    cataloniaRuralSchoolingOver10: false,
    cataloniaRuralSchoolingThreeYears: true,
  }));
  assert(compliant.rate === 0.04 && compliant.tax === 4000, "Con continuidad escolar confirmada debe aplicarse el 4 % si el resto de requisitos se cumple.");
  const olderChild = await calc(cataloniaHistoricalCase({
    municipality: "Bordils",
    cataloniaRuralSchool: false,
    cataloniaRuralSchoolNextPeriod: true,
    cataloniaRuralSchoolingUnder11: false,
    cataloniaRuralSchoolingOver10: true,
    cataloniaRuralSchoolingThreeYears: false,
  }));
  assert(olderChild.rate === 0.04, "La escolarización en el primer periodo escolar posterior al devengo debe admitirse para hijos de 11-16 años, sin exigir continuidad de tres años.");
});

Deno.test("Cataluña Resolución 4/2026: los menores de 3 años están exentos y las declaraciones de edad contradictorias se bloquean", async () => {
  assert(html.includes("Todos los hijos son menores de 3 años (no se exige escolarización)."), "La interfaz debe dejar claro que la exención es para menores de tres años, no para niños de tres años cumplidos.");
  assert(html.includes("Los hijos de 3 años o más están escolarizados"), "La interfaz debe incluir a los niños de tres años cumplidos en el requisito de escolarización.");
  const underThree = await calc(cataloniaHistoricalCase({
    municipality: "Bordils",
    cataloniaRuralSchool: false,
    cataloniaRuralSchoolNextPeriod: false,
    cataloniaRuralAllUnder3: true,
    cataloniaRuralSchoolingUnder11: false,
    cataloniaRuralSchoolingOver10: false,
    cataloniaRuralSchoolingThreeYears: false,
  }));
  assert(underThree.rate === 0.04, "La exención de escolarización de menores de 3 años debe mantenerse.");
  let blocked = false;
  try {
    await calc(cataloniaHistoricalCase({
      municipality: "Bordils",
      cataloniaRuralAllUnder3: true,
      cataloniaRuralSchoolingUnder11: true,
      cataloniaRuralSchoolingOver10: false,
    }));
  } catch (error) {
    blocked = error instanceof Error && error.message.includes("selecciona un único tramo de edad");
  }
  assert(blocked, "No se puede declarar simultáneamente que todos los hijos son menores de 3 y que existe un hijo de 3-10 años.");
});

Deno.test("Cataluña TRR/TRA: rehabilitación rural aplica 4 %/3 % y bloquea requisitos incompletos", async () => {
  const common = {
    cataloniaRehabOld: true,
    cataloniaRehabIncome: 36000,
    cataloniaRehabValue: 100000,
    cataloniaRehabCost: 26000,
    cataloniaRehabStructure: true,
    cataloniaRehabTwoYears: true,
    cataloniaRehabOccupation: true,
    cataloniaRehabThreeYears: true,
  };
  const rural = await calc(cataloniaHistoricalCase({
    municipality: "Bordils",
    cataloniaRuralType: "rehab-rural",
    ...common,
  }));
  assert(rural.rate === 0.04 && rural.tax === 4000, "La tarifa TRR debe aplicar el 4 % a una vivienda rural que cumple los requisitos de rehabilitación.");
  const special = await calc(cataloniaHistoricalCase({
    municipality: "Abella de la Conca",
    province: "Lleida",
    cataloniaRuralType: "rehab-special",
    ...common,
  }));
  assert(special.rate === 0.03 && special.tax === 3000, "La tarifa TRA debe aplicar el 3 % a una vivienda rural de atención especial.");
  let costBlocked = false;
  try {
    await calc(cataloniaHistoricalCase({
      municipality: "Bordils",
      cataloniaRuralType: "rehab-rural",
      ...common,
      cataloniaRehabCost: 25000,
    }));
  } catch (error) {
    costBlocked = error instanceof Error && error.message.includes("debe superar el 25 %");
  }
  assert(costBlocked, "Un coste exactamente igual al 25 % no cumple el requisito de superar ese umbral.");
  let incomeBlocked = false;
  try {
    await calc(cataloniaHistoricalCase({
      municipality: "Bordils",
      cataloniaRuralType: "rehab-rural",
      ...common,
      cataloniaRehabIncome: 36000.01,
    }));
  } catch (error) {
    incomeBlocked = error instanceof Error && error.message.includes("no puede superar 36.000");
  }
  assert(incomeBlocked, "La renta familiar superior a 36.000 € debe bloquear TRR/TRA.");
});

Deno.test("Cataluña TEH: un único adquirente aplica 20 % solo a usos residenciales", async () => {
  const result = await calc(cataloniaHistoricalCase({
    date: "2026-12-13",
    use: "other",
    base: 1000000,
    declaredValue: 1000000,
    agreedPrice: 1000000,
    marketValue: 1000000,
    propertyValue: 1000000,
    fullOwnership: true,
    cataloniaRuralType: "",
    cataloniaWholeBuilding: true,
    cataloniaWholeBuildingExemption: false,
    cataloniaBuyerCount: 1,
    cataloniaHomesCount: 8,
    cataloniaResidentialValue: 800000,
    cataloniaOtherValue: 200000,
    cataloniaLargeHolder: false,
  }));
  near(result.tax, 180000, "TEH único comprador: 20 % residencial más TUB sobre otros usos");
  near(result.rate, 0.18, "TEH único comprador: tipo medio efectivo");
});

Deno.test("Cataluña TEH: la excepción de hasta cuatro viviendas exige un solo adquirente y destino habitual", async () => {
  const valid = await calc(cataloniaHistoricalCase({
    cataloniaRuralType: "",
    cataloniaWholeBuilding: true,
    cataloniaWholeBuildingExemption: true,
    cataloniaBuyerCount: 1,
    cataloniaHomesCount: 3,
    fullOwnership: true,
    base: 100000,
    declaredValue: 100000,
    agreedPrice: 100000,
    marketValue: 100000,
    propertyValue: 100000,
    use: "habitual",
  }));
  assert(valid.rate === 0.10 && valid.tax === 10000, "La excepción declarada para persona física, edificio de 2-4 viviendas y destino íntegro habitual evita TEH del 20 %.");
  let multipleBuyersBlocked = false;
  try {
    await calc(cataloniaHistoricalCase({
      cataloniaRuralType: "",
      cataloniaWholeBuilding: true,
      cataloniaWholeBuildingExemption: true,
      cataloniaBuyerCount: 2,
      cataloniaHomesCount: 3,
      fullOwnership: false,
      base: 50000,
      declaredValue: 50000,
      agreedPrice: 50000,
      marketValue: 50000,
      propertyValue: 100000,
      use: "habitual",
    }));
  } catch (error) {
    multipleBuyersBlocked = error instanceof Error && error.message.includes("una persona física adquiera el edificio completo");
  }
  assert(multipleBuyersBlocked, "La excepción de hasta cuatro viviendas no se aplica a una adquisición por varios compradores.");
});

Deno.test("Cataluña TEH: varios adquirentes con una vivienda habitual individual se derivan a cálculo separado", async () => {
  let blocked = false;
  try {
    await calc(cataloniaHistoricalCase({
      date: "2026-12-13",
      use: "habitual",
      base: 500000,
      declaredValue: 500000,
      agreedPrice: 500000,
      marketValue: 500000,
      propertyValue: 1000000,
      fullOwnership: false,
      cataloniaWholeBuilding: true,
      cataloniaBuyerCount: 2,
      cataloniaHomesCount: 2,
      cataloniaResidentialValue: 800000,
      cataloniaOtherValue: 200000,
    }));
  } catch (error) {
    blocked = error instanceof Error && error.message.includes("debe separar su valor individual");
  }
  assert(blocked, "No se debe aplicar TGT/TEH ni TUB a la participación completa si una vivienda del adquirente es su residencia habitual y no se ha separado su valor.");
});

Deno.test("Cataluña TEH: varios adquirentes liquidan su participación individual según condición TGT", async () => {
  const common = {
    date: "2026-12-13",
    use: "other",
    base: 500000,
    declaredValue: 500000,
    agreedPrice: 500000,
    marketValue: 500000,
    propertyValue: 1000000,
    fullOwnership: false,
    cataloniaWholeBuilding: true,
    cataloniaBuyerCount: 2,
    cataloniaHomesCount: 2,
    cataloniaResidentialValue: 800000,
    cataloniaOtherValue: 200000,
  };
  const ordinaryBuyer = await calc(cataloniaHistoricalCase({
    ...common,
    cataloniaLargeHolder: false,
    cataloniaHolderCount: 0,
  }));
  near(ordinaryBuyer.tax, 52500, "TEH comprador ordinario: cuota individual");
  near(ordinaryBuyer.rate, 0.105, "TEH comprador ordinario: tipo medio");
  const largeHolder = await calc(cataloniaHistoricalCase({
    ...common,
    cataloniaLargeHolder: true,
    cataloniaHolderCount: 11,
  }));
  near(largeHolder.tax, 90000, "TEH gran tenedor: cuota individual");
  near(largeHolder.rate, 0.18, "TEH gran tenedor: tipo medio individual");
});

Deno.test("Cataluña TEH: varios adquirentes bloquean un desglose de usos que no suma el valor total", async () => {
  let blocked = false;
  try {
    await calc(cataloniaHistoricalCase({
      date: "2026-12-13",
      use: "other",
      base: 500000,
      declaredValue: 500000,
      agreedPrice: 500000,
      marketValue: 500000,
      propertyValue: 1000000,
      fullOwnership: false,
      cataloniaWholeBuilding: true,
      cataloniaBuyerCount: 2,
      cataloniaHomesCount: 2,
      cataloniaResidentialValue: 700000,
      cataloniaOtherValue: 200000,
    }));
  } catch (error) {
    blocked = error instanceof Error && error.message.includes("deben sumar exactamente el valor fiscal total");
  }
  assert(blocked, "No se debe liquidar TEH cuando los valores residenciales y otros usos no suman el valor fiscal total.");
});

Deno.test("Cataluña: el catálogo vigente falla de forma segura ante categorías vacías, desconocidas o duplicadas", () => {
  assert(engine.includes("const seen=new Set<string>();"), "El catálogo actual debe comprobar duplicados por municipio normalizado.");
  assert(engine.includes("if(!name||!category||seen.has(name))"), "Los registros incompletos o duplicados deben bloquear el beneficio.");
  assert(engine.includes('if(!category.includes("rural")&&!category.includes("règim especial")&&!category.includes("regim especial"))'), "Solo se admiten las categorías rural/MRAE y régimen especial; una categoría desconocida debe bloquearse.");
  assert(engine.includes('if(!classification.includes("rural")&&!classification.includes("règim especial")&&!classification.includes("regim especial"))'), "La categoría del municipio seleccionado debe validarse antes de asignar el 3 % o 4 %.");
  assert(engine.includes('if(!row)throw new Error("Cataluña rural: el municipio no figura en el catálogo oficial vigente PRE/415/2026 ni en la lista especial PRE/3375/2026. No se aplica el tipo reducido sin registro oficial.")'), "La lista manual de PRE/3375 no puede sustituir la presencia del municipio en el catálogo oficial.");
});

Deno.test("Cataluña vigente: régimen especial PRE/3375 aplica 4 % y MRAE mantiene 3 %", async () => {
  // La prueba debe ser determinista y no depender de permisos de red ni de la disponibilidad
  // del portal de Datos Abiertos. El catálogo simulado conserva la forma y categorías oficiales.
  const officialRows = [
    ...Array.from({ length: 600 }, (_, index) => ({
      municipi: `Municipi de prova ${index}`,
      classificacio: "Municipi rural",
      codi: `TEST${index}`,
    })),
    { municipi: "Alguaire", classificacio: "Règim especial", codi: "25016" },
    { municipi: "Abella de la Conca", classificacio: "Municipi rural d'atenció especial (MRAE)", codi: "25001" },
  ];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (!url.startsWith("https://analisi.transparenciacatalunya.cat/resource/7gqm-722r.json")) {
      return originalFetch(input, init);
    }
    return new Response(JSON.stringify(officialRows), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
  try {
    const specialRegime = await calc(cataloniaHistoricalCase({
      date: "2026-12-11",
      municipality: "Alguaire",
      cataloniaRuralType: "rural",
    }));
    assert(specialRegime.rate === 0.04 && specialRegime.tax === 4000,
      "Alguaire, incluido en el régimen especial PRE/3375, debe aplicar 4 % y no presumirse MRAE.");
    const ruralSpecialAttention = await calc(cataloniaHistoricalCase({
      date: "2026-12-11",
      municipality: "Abella de la Conca",
      cataloniaRuralType: "special",
    }));
    assert(ruralSpecialAttention.rate === 0.03 && ruralSpecialAttention.tax === 3000,
      "Un municipio MRAE de la lista vigente debe conservar el 3 %.");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

Deno.test("Cataluña: PRE/3375/2026 no se anticipa al periodo anterior a su vigencia", () => {
  const historical = engine.indexOf('if(date<"2026-02-24")');
  const specialRegime = engine.indexOf('if(date<"2026-09-29"&&CATALONIA_SPECIAL_REGIME_2026.has(normalized))');
  assert(historical >= 0 && specialRegime > historical,
    "La regla histórica debe evaluarse separadamente y PRE/3375/2026 debe respetar su fecha de efectos.");
});


Deno.test("Andalucía Premium: perfiles y acreditaciones familiares no pueden quedar activos de forma residual", () => {
  assert(progressiveUi.includes("familyDisability && !familyDisability.checked"), "La interfaz debe limpiar la acreditación familiar al desmarcar la circunstancia.");
  assert(progressiveUi.includes("if(!isAndalucia || !familyDisabilityEligible"), "La interfaz debe limpiar datos ocultos al cambiar de perfil o comunidad.");
  assert(client.includes('andaluciaFamilyDisability: $("house-premium-region").value==="andalucia"'), "El cliente debe enviar la circunstancia solo para Andalucía.");
  assert(client.includes('andaluciaFamilyDisabilityProof: $("house-premium-region").value==="andalucia"'), "El cliente debe enviar la acreditación solo para Andalucía y con la casilla de circunstancia activa.");
  assert(engine.includes('andaluciaFamilyDisability&&!["disability33to65","disability65","familyDisability"].includes(profile)'), "El servidor debe rechazar perfiles incompatibles con discapacidad familiar.");
  assert(engine.includes("andaluciaFamilyDisabilityProof&&!andaluciaFamilyDisability"), "El servidor debe rechazar una acreditación sin circunstancia familiar declarada.");
  assert(engine.includes('andaluciaFamilyDisability&&andaluciaFamilyDisabilityProof&&["disability33to65","disability65","familyDisability"].includes(profile)'), "El 3,5 % no puede activarse fuera de los perfiles permitidos.");
  assert(engine.includes("Esta calculadora no aplica ese régimen profesional") && engine.includes("dentro de dos años"), "El régimen profesional del 2 % debe quedar expresamente fuera del cálculo automático y mostrar su plazo.");
  assert(engine.includes("que en el documento público conste que el adquirente ha solicitado al órgano municipal competente") && engine.includes("también debe identificarse el inmueble dañado y constar la solicitud municipal en el documento público") && engine.includes("este beneficio del 0 % se aplica provisionalmente"), "Los supuestos extraordinarios por borrascas deben informar de la solicitud municipal y del carácter provisional.");
});
