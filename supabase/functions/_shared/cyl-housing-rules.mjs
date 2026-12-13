// Castilla y León — reglas ITP vivienda, devengos 2026.
// Módulo puro y aislado. No se conecta a producción hasta integrar catálogo oficial
// y completar la validación jurídica de adquisiciones plurales/anejos.
export const CYL_RULES_2026 = Object.freeze({
  effectiveFrom: "2022-12-13",
  verifiedThrough: "2026-12-11",
  tpoGeneral: 0.08,
  tpoUpperRate: 0.10,
  tpoThreshold: 250000,
  tpoReduced: 0.04,
  tpoRuralYoung: 0.0001,
  ajdGeneral: 0.015,
  ajdReduced: 0.005,
  ajdRuralYoung: 0.0001,
  ruralValueExclusiveLimit: 150000,
  ruralIncomeLimit: 31500,
  generalIncomeLimit: 31500,
  familyIncomeBaseLimit: 37800,
  familyIncomeIncrement: 6000,
  minimumAgeExclusive: 36,
});

const fail = (code, message) => ({ status: "review", code, message });

export function validateCylAcquisitionShape(input) {
  const share = Number(input.acquiredSharePercent);
  if (!Number.isFinite(share) || share <= 0 || share > 100) {
    return fail("INVALID_ACQUIRED_SHARE", "La participación adquirida debe ser superior a 0 y no superar el 100 %.");
  }
  if (!["none", "same-deed"].includes(input.annexesStatus)) {
    return fail(input.annexesStatus === "separate" ? "SEPARATE_ANNEXES_REVIEW" : "ANNEXES_STATUS_REQUIRED",
      input.annexesStatus === "separate"
        ? "Los anejos transmitidos como fincas o negocios separados requieren bases y revisión independientes."
        : "Indica si no hay anejos o si se transmiten conjuntamente en la misma escritura.");
  }
  const eligibleShare = Number(input.eligibleBuyerShare);
  if (!Number.isFinite(eligibleShare) || eligibleShare < 0 || eligibleShare > 1) {
    return fail("INVALID_ELIGIBLE_BUYER_SHARE", "La participación de adquirentes que cumplen los requisitos debe estar entre 0 y 100 %.");
  }
  if (["family", "disability65", "vpo"].includes(input.profile) && eligibleShare !== 1) {
    return fail("MIXED_BUYER_SHARES", "Hay adquirentes con circunstancias diferentes. Separa el cálculo por sujeto pasivo y porcentaje; no se extenderá un beneficio personal a toda la base.");
  }
  return { status: "valid" };
}
const validMoney = n => Number.isFinite(n) && n >= 0;
const validDate = s => {
  if (typeof s !== "string" || !new RegExp("^2026-[0-9]{2}-[0-9]{2}$").test(s)) return false;
  const d = new Date(`${s}T00:00:00.000Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

export function expectedCylIncomeTaxYear(accrualDate) {
  if (!validDate(accrualDate)) return null;
  // Article 28.1.c: use the last IRPF year whose filing deadline had ended
  // on the acquisition date. For 2026, 2024 applies through 30 June;
  // 2025 applies from 1 July 2026.
  return accrualDate < "2026-07-01" ? 2024 : 2025;
}

function ruralEligible(rural, accrualDate) {
  if (!rural || rural.verified !== true || rural.source !== "official-catalog") return false;
  if (!validDate(accrualDate) || !validDate(rural.validFrom) || !validDate(rural.validTo) ||
      rural.validFrom > accrualDate || rural.validTo < accrualDate) return false;
  if (typeof rural.catalogVersion !== "string" || !/^jcyl-2026-v[0-9]+$/.test(rural.catalogVersion)) return false;
  if (typeof rural.catalogSha256 !== "string" || !/^[a-f0-9]{64}$/i.test(rural.catalogSha256)) return false;
  if (typeof rural.locationId !== "string" || !/^[A-Z0-9-]{3,32}$/i.test(rural.locationId) ||
      !["municipality", "eatim"].includes(rural.locationType)) return false;
  if (rural.sourceUrl !== "https://tributos.jcyl.es/web/es/beneficios-fiscales/vigente-desde-01012026.html") return false;
  const population = Number(rural.population);
  const distance = Number(rural.distanceKmToProvinceCapital);
  if (!Number.isInteger(population) || population < 0 || !Number.isFinite(distance) || distance < 0) return false;
  return distance < 30 ? population <= 3000 : population <= 10000;
}

function allBuyersUnder36(buyers) {
  return Array.isArray(buyers) && buyers.length > 0 &&
    buyers.every(b => Number.isInteger(b.age) && b.age >= 0 && b.age < 36);
}
function allBuyersFirstHome(buyers) {
  return Array.isArray(buyers) && buyers.length > 0 &&
    buyers.every(b => b.firstHome === true);
}
function firstHomeRuleApplies(input, buyers) {
  return input.vpo === true || buyers.some(b => b.age < 36);
}
function firstHomeRuleSatisfied(input, buyers) {
  return !firstHomeRuleApplies(input, buyers) || allBuyersFirstHome(buyers);
}
function allBuyersVpoFirstHome(buyers) {
  return Array.isArray(buyers) && buyers.length > 0 &&
    buyers.every(b => b.firstHome === true);
}

function incomeLimit(input) {
  return input.familyNumerosa === true && input.familyTitleVerified === true
    ? CYL_RULES_2026.familyIncomeBaseLimit + CYL_RULES_2026.familyIncomeIncrement * Math.max(0, Number(input.familyMembersAboveMinimum) || 0)
    : CYL_RULES_2026.generalIncomeLimit;
}

function validateCommon(input) {
  if (!validDate(input.accrualDate)) return fail("DATE_UNVERIFIED", "Esta versión solo admite devengos de 2026 y una fecha válida.");
  if (!validMoney(input.base) || input.base <= 0) return fail("INVALID_BASE", "La base imponible debe ser superior a cero.");
  if (!validMoney(input.totalPropertyValue) || input.totalPropertyValue < input.base) return fail("INVALID_PROPERTY_VALUE", "El valor total del inmueble no puede ser inferior a la base de la participación adquirida.");
  if (input.use !== "habitual") return null;
  if (input.residenceCommitment !== true) return fail("NO_RESIDENCE_COMMITMENT", "Falta el compromiso de ocupación y permanencia como vivienda habitual.");
  const incomeProvided = Number.isFinite(input.incomeAfterMinimums) && input.incomeAfterMinimums >= 0;
  if (incomeProvided) {
    const expectedYear = expectedCylIncomeTaxYear(input.accrualDate);
    if (input.incomeTaxYear !== expectedYear) return fail("INCOME_YEAR_MISMATCH", "Para el devengo " + input.accrualDate + " debe utilizarse la declaración del IRPF del ejercicio " + expectedYear + ", cuyo plazo reglamentario ya había concluido (art. 28.2.c).");
  }
  return null;
}

export function calculateCylTpo2026(input) {
  if (input.familyNumerosa === true && input.familyTitleVerified === true && (!Number.isInteger(input.familyMembersAboveMinimum) || input.familyMembersAboveMinimum < 0 || input.familyMembersAboveMinimum > 20)) return fail("FAMILY_COUNT_INVALID", "El número de miembros por encima del mínimo legal de familia numerosa debe ser un entero entre 0 y 20.");
  const commonError = validateCommon(input);
  if (commonError) return commonError;
  const base = input.base;
  const generalTax = Math.min(base, CYL_RULES_2026.tpoThreshold) * CYL_RULES_2026.tpoGeneral +
    Math.max(0, base - CYL_RULES_2026.tpoThreshold) * CYL_RULES_2026.tpoUpperRate;
  const general = { status: "calculated", modality: "TPO", base, rate: generalTax / base,
    tax: Math.round(generalTax * 100) / 100, benefit: "general",
    reason: "8 % hasta 250.000 € y 10 % sobre el exceso (artículos 24.1.a y 25.1)." };

  if (input.use !== "habitual") return general;
  const buyers = input.buyers;
  if (!Array.isArray(buyers) || buyers.length === 0) return fail("BUYERS_REQUIRED", "Hay que identificar individualmente a todos los adquirentes y sus circunstancias.");
  if (buyers.some(b => !Number.isInteger(b.age) || b.age < 0 || b.age > 120 || typeof b.firstHome !== "boolean")) {
    return fail("BUYER_DATA_INVALID", "La edad y la condición de primera vivienda deben constar para cada adquirente.");
  }
  const limit = incomeLimit(input);
  const incomeOk = Number.isFinite(input.incomeAfterMinimums) && input.incomeAfterMinimums >= 0 && input.incomeAfterMinimums <= limit;
  const priorHomeRuleApplies = input.familyNumerosa === true || input.disability65 === true;
  const priorSaleOk = !priorHomeRuleApplies || input.priorHomeOwned !== true || input.priorHomeSoldWithinOneYear === true;

  // Rural super-reduced type is evaluated first and only with a trusted, server-resolved catalog result.
  if (allBuyersUnder36(buyers) && allBuyersFirstHome(buyers) &&
      input.totalPropertyValue < CYL_RULES_2026.ruralValueExclusiveLimit &&
      incomeOk &&
      ruralEligible(input.ruralLocation, input.accrualDate)) {
    const tax = base * CYL_RULES_2026.tpoRuralYoung;
    return { status: "calculated", modality: "TPO", base, rate: CYL_RULES_2026.tpoRuralYoung,
      tax: Math.round(tax * 100) / 100, benefit: "rural-young-0.01",
      reason: "Tipo del 0,01 %: todos los adquirentes menores de 36 años, límite general de renta de 31.500 € o límite ampliado de familia numerosa del artículo 28.2.a, valor total inferior a 150.000 € y municipio validado oficialmente según población y distancia (art. 25.4 en relación con arts. 7.1.c y 28)." };
  }

  if (input.ruralLocation?.requested === true && !ruralEligible(input.ruralLocation)) {
    return fail("RURAL_CATALOG_UNVERIFIED", "No se aplica el 0,01 % rural: el municipio no está validado por el catálogo oficial vigente. Se requiere comprobación territorial.");
  }

  if (!incomeOk) return general;
  if (!priorSaleOk) return { ...general, reason: "Tipo general: no se acredita la venta de la vivienda anterior dentro del plazo de un año exigido para el tipo reducido (art. 25.3 en relación con art. 28)." };
  if (!firstHomeRuleSatisfied(input, buyers)) return general;
  if (input.familyNumerosa === true && input.familyTitleVerified === true) {
    const tax = base * CYL_RULES_2026.tpoReduced;
    return { status: "calculated", modality: "TPO", base, rate: .04, tax: Math.round(tax * 100) / 100,
      benefit: "large-family-4", reason: "Tipo reducido del 4 % para familia numerosa con título vigente, límite de renta y, cuando proceda, venta de vivienda anterior dentro de un año (arts. 25.3.a y 28)." };
  }
  if (input.disability65 === true && input.disabilityProofVerified === true) {
    const tax = base * .04;
    return { status: "calculated", modality: "TPO", base, rate: .04, tax: Math.round(tax * 100) / 100,
      benefit: "disability-4", reason: "Tipo reducido del 4 % por discapacidad legal igual o superior al 65 % del adquirente o miembro de su unidad familiar, con límite de renta y, cuando proceda, venta de vivienda anterior dentro de un año (arts. 25.3.b y 28)." };
  }
  if (allBuyersUnder36(buyers) && allBuyersFirstHome(buyers)) {
    const tax = base * .04;
    return { status: "calculated", modality: "TPO", base, rate: .04, tax: Math.round(tax * 100) / 100,
      benefit: "young-first-home-4", reason: "Tipo reducido del 4 % para vivienda habitual cuando todos los adquirentes son menores de 36 años y se trata de la primera vivienda de cada uno, con límite de renta (arts. 25.3.c y 28)." };
  }
  if (input.vpo === true && input.vpoCertificateVerified === true && allBuyersVpoFirstHome(buyers)) {
    const tax = base * .04;
    return { status: "calculated", modality: "TPO", base, rate: .04, tax: Math.round(tax * 100) / 100,
      benefit: "vpo-4", reason: "Tipo reducido del 4 % para vivienda protegida que sea primera vivienda de cada adquirente y cumpla el límite de renta (arts. 25.3.d y 28)." };
  }
  return general;
}

export function calculateCylAjd2026(input) {
  if (input.familyNumerosa === true && input.familyTitleVerified === true && (!Number.isInteger(input.familyMembersAboveMinimum) || input.familyMembersAboveMinimum < 0 || input.familyMembersAboveMinimum > 20)) return fail("FAMILY_COUNT_INVALID", "El número de miembros por encima del mínimo legal de familia numerosa debe ser un entero entre 0 y 20.");
  if (!validDate(input.accrualDate)) return fail("DATE_UNVERIFIED", "Esta versión solo admite devengos de 2026.");
  if (!validMoney(input.base) || input.base <= 0) return fail("INVALID_BASE", "La base imponible debe ser superior a cero.");
  if (input.subjectToAjd !== true) return fail("AJD_NOT_SUBJECT", "No se ha acreditado que la escritura esté sujeta a AJD.");
  if (input.exempt === true) return fail("AJD_EXEMPT", "La operación se ha declarado exenta de AJD; no se calcula cuota. Verifica y conserva la acreditación oficial de la exención.");
  if (input.waiverOfVatExemption === true) {
    const tax = input.base * .02;
    return { status: "calculated", modality: "AJD", base: input.base, rate: .02, tax: Math.round(tax * 100) / 100, benefit: "waiver-2", reason: "Tipo incrementado del 2 % por renuncia a la exención del IVA (art. 26.1)." };
  }
  if (input.use !== "habitual") {
    const tax = input.base * .015;
    return { status: "calculated", modality: "AJD", base: input.base, rate: .015, tax: Math.round(tax * 100) / 100, benefit: "general", reason: "Tipo general AJD del 1,5 % (art. 24.2)." };
  }
  const buyers = input.buyers;
  if (!Array.isArray(buyers) || buyers.length === 0) return fail("BUYERS_REQUIRED", "Identifica a todos los adquirentes.");
  const incomeProvided = Number.isFinite(input.incomeAfterMinimums) && input.incomeAfterMinimums >= 0;
  const expectedYear = expectedCylIncomeTaxYear(input.accrualDate);
  if (incomeProvided && input.incomeTaxYear !== expectedYear) return fail("INCOME_YEAR_MISMATCH", "Para el devengo " + input.accrualDate + " debe utilizarse la declaración del IRPF del ejercicio " + expectedYear + ", cuyo plazo reglamentario ya había concluido (art. 28.2.c).");
  const incomeOk = incomeProvided && input.incomeAfterMinimums <= incomeLimit(input);
  if (allBuyersUnder36(buyers) && allBuyersFirstHome(buyers) && incomeOk && input.residenceCommitment === true && input.totalPropertyValue < 150000 && ruralEligible(input.ruralLocation)) {
    const tax = input.base * .0001;
    return { status: "calculated", modality: "AJD", base: input.base, rate: .0001, tax: Math.round(tax * 100) / 100, benefit: "rural-young-0.01", reason: "Tipo AJD del 0,01 % en vivienda habitual rural, todos los adquirentes menores de 36 años y requisitos territoriales, de valor y renta (art. 26.3 en relación con arts. 7.1.c y 28)." };
  }
  if (input.ruralLocation?.requested === true && !ruralEligible(input.ruralLocation)) return fail("RURAL_CATALOG_UNVERIFIED", "No se aplica el 0,01 % rural de AJD: el municipio no está validado por el catálogo oficial vigente.");
  const priorSaleOk = input.priorHomeOwned !== true || input.priorHomeSoldWithinOneYear === true;
  const eligible = incomeOk && input.residenceCommitment === true && firstHomeRuleSatisfied(input, buyers) && (
    input.familyNumerosa === true && input.familyTitleVerified === true && priorSaleOk ||
    input.disability65 === true && input.disabilityProofVerified === true && priorSaleOk ||
    input.vpo === true && input.vpoCertificateVerified === true && allBuyersFirstHome(buyers) ||
    allBuyersUnder36(buyers) && allBuyersFirstHome(buyers));
  const rate = eligible ? .005 : .015;
  const tax = input.base * rate;
  return { status: "calculated", modality: "AJD", base: input.base, rate, tax: Math.round(tax * 100) / 100,
    benefit: eligible ? "habitual-reduced-0.5" : "general",
    reason: eligible ? "Tipo reducido AJD del 0,50 % para vivienda habitual en los supuestos tasados, con requisitos de renta y primera vivienda cuando corresponda (art. 26.2 y 28)." : "Tipo general AJD del 1,5 %: no se acredita o no se cumple algún requisito del tipo reducido (art. 24.2, en relación con art. 28)." };
}

