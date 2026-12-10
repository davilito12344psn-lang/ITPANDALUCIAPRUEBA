import { calculateCantabriaAjd } from "../cantabria-ajd-rules.ts";

function near(actual: number, expected: number, message: string) {
  if (Math.abs(actual - expected) > 0.011) throw new Error(`${message}: expected ${expected}, got ${actual}`);
}

Deno.test("Cantabria AJD: tipo general 1,5 %", () => {
  const r = calculateCantabriaAjd({ qualifiesForVariableNotarialAjd: true, document: "ordinary_notarial", taxableBase: 200_000 });
  near(r.estimatedDue, 3_000, "Cuota general");
  near(r.rate, 0.015, "Tipo general");
});

Deno.test("Cantabria AJD: vivienda habitual aplica 1 %", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "habitual_home", taxableBase: 250_000, propertyValue: 250_000,
    habitualResidence: true,
  });
  near(r.estimatedDue, 2_500, "Cuota vivienda habitual");
});

Deno.test("Cantabria AJD: tipo reducido 0,1 % hasta 300.000 y general sobre exceso", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "habitual_home", taxableBase: 350_000, propertyValue: 350_000,
    habitualResidence: true, homeBenefit: "under_40", coOwnership: false, eligibleBuyerSharePercent: 100, reducedRateRequestedInDeed: true, eligibilityCertified: true,
  });
  near(r.reducedQuota, 300, "Cuota reducida");
  near(r.generalQuota, 750, "Exceso al tipo general 1,5 %");
  near(r.estimatedDue, 1_050, "Cuota total");
});

Deno.test("Cantabria AJD: discapacidad igual o superior al 65 % aplica 0,05 %", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
    habitualResidence: true, homeBenefit: "disability_65_or_more", coOwnership: false,
    reducedRateRequestedInDeed: true, eligibilityCertified: true,
  });
  near(r.estimatedDue, 50, "Cuota discapacidad severa");
});

Deno.test("Cantabria AJD: vivienda protegida no exenta aplica 0,1 %", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "protected_public_housing", taxableBase: 100_000, propertyValue: 100_000,
    protectedHousingNotExempt: true, reducedRateRequestedInDeed: true,
  });
  near(r.estimatedDue, 100, "Cuota VPP");
});

Deno.test("Cantabria AJD: préstamo hipotecario corresponde al prestamista", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "mortgage_loan", taxableBase: 180_000, mortgageTaxpayer: "lender",
  });
  near(r.estimatedDue, 3_600, "Cuota hipotecaria");
  if (r.taxablePerson !== "lender") throw new Error("Sujeto pasivo incorrecto.");
});

Deno.test("Cantabria AJD: no atribuye al prestatario el impuesto hipotecario", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
      document: "mortgage_loan", taxableBase: 180_000, mortgageTaxpayer: "borrower",
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse el sujeto pasivo prestatario.");
});

Deno.test("Cantabria AJD: renuncia expresa a exención IVA aplica 2 %", () => {
  const r = calculateCantabriaAjd({ qualifiesForVariableNotarialAjd: true, document: "vat_waiver", taxableBase: 300_000 });
  near(r.estimatedDue, 6_000, "Cuota renuncia IVA");
});

Deno.test("Cantabria AJD: bloquea tipo reducido sin solicitud expresa", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
      document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
      habitualResidence: true, homeBenefit: "under_40", coOwnership: false, eligibleBuyerSharePercent: 100, eligibilityCertified: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de solicitud.");
});

Deno.test("Cantabria AJD: bloquea parque empresarial si no alcanza el incremento mínimo de empleo", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      qualifiesForVariableNotarialAjd: true,
      document: "industrial_park_productive_use", taxableBase: 100_000, propertyValue: 100_000,
      reducedRateRequestedInDeed: true,
      qualifyingIndustrialPark: true, companyEstablishedInPark: true,
      productiveUseAndFiscalDomicileOrWorkplace: true, activityStartedWithinLegalWindow: true,
      vatExemptionWaiverInDeed: false, employmentIncreasePercent: 9,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse el incremento de empleo inferior al 10 %.");
});

Deno.test("Cantabria AJD: bloquea discapacidad en copropiedad sin acreditar la cuota mínima", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
      document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
      habitualResidence: true, homeBenefit: "disability_33_to_64", coOwnership: true,
      reducedRateRequestedInDeed: true, eligibilityCertified: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de confirmación de copropiedad.");
});

Deno.test("Cantabria AJD: bloquea base distinta al valor del inmueble para aplicar el límite reducido", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
      document: "habitual_home", taxableBase: 280_000, propertyValue: 320_000,
      habitualResidence: true, homeBenefit: "under_40", coOwnership: false, eligibleBuyerSharePercent: 100,
      reducedRateRequestedInDeed: true, eligibilityCertified: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la base no reconciliada.");
});

Deno.test("Cantabria AJD: vivienda habitual ordinaria conserva el 1 % también sobre 300.000 €", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "habitual_home", taxableBase: 350_000, propertyValue: 350_000,
    habitualResidence: true, homeBenefit: "none",
  });
  near(r.estimatedDue, 3_500, "El tipo del 1 % se aplica sin dividir al 1,5 %");
  near(r.generalQuota, 0, "No se aplica el límite de 300.000 € a este tipo");
});

Deno.test("Cantabria AJD: comprador único con discapacidad puede aplicar el tipo sin regla de copropiedad", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
    habitualResidence: true, homeBenefit: "disability_33_to_64", coOwnership: false,
    reducedRateRequestedInDeed: true, eligibilityCertified: true,
  });
  near(r.estimatedDue, 100, "Tipo 0,1 % para discapacidad 33-64");
});

Deno.test("Cantabria AJD: valida el municipio de riesgo en el anexo oficial", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "habitual_home", taxableBase: 120_000, propertyValue: 120_000,
    habitualResidence: true, homeBenefit: "depopulation_municipality",
    municipality: "Villacarriedo", devengoDate: "2026-06-15",
    reducedRateRequestedInDeed: true,
  });
  near(r.estimatedDue, 120, "Tipo rural 0,1 %");
});

Deno.test("Cantabria AJD: no concede automáticamente el tipo rural a la categoría especial", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
      document: "habitual_home", taxableBase: 120_000, propertyValue: 120_000,
      habitualResidence: true, homeBenefit: "depopulation_municipality",
      municipality: "Tresviso", devengoDate: "2026-06-15",
      reducedRateRequestedInDeed: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Tresviso requiere interpretación jurídica expresa.");
});

Deno.test("Cantabria AJD: sociedad joven empresaria aplica 0,1 % hasta el límite y 1,5 % sobre exceso", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "youth_entrepreneur_company", taxableBase: 350_000, propertyValue: 350_000,
    reducedRateRequestedInDeed: true,
    allCompanyShareholdersUnder36: true, companyFiscalDomicileCantabria: true,
    companyUseOfProperty: "workplace", fiveYearCompanyCommitment: true,
    companyFormActivityMajorityAndShareholderDomicileMaintained: true,
    deedIdentifiesShareholdersAgesSharesAndPurpose: true,
  });
  near(r.reducedQuota, 300, "Tipo 0,1 % sobre 300.000 €");
  near(r.generalQuota, 750, "Exceso al 1,5 %");
  near(r.estimatedDue, 1_050, "Cuota total");
});

Deno.test("Cantabria AJD: parque empresarial aplica 0,5 % con incremento de empleo del 10 %", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "industrial_park_productive_use", taxableBase: 200_000, propertyValue: 200_000,
    reducedRateRequestedInDeed: true,
    qualifyingIndustrialPark: true, companyEstablishedInPark: true,
    productiveUseAndFiscalDomicileOrWorkplace: true, activityStartedWithinLegalWindow: true,
    vatExemptionWaiverInDeed: false, employmentIncreasePercent: 10,
  });
  near(r.estimatedDue, 1_000, "Tipo 0,5 %");
});

Deno.test("Cantabria AJD: parque empresarial aplica 0,1 % con más de 100 empleos y declaración jurada", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "industrial_park_productive_use", taxableBase: 200_000, propertyValue: 200_000,
    reducedRateRequestedInDeed: true,
    qualifyingIndustrialPark: true, companyEstablishedInPark: true,
    productiveUseAndFiscalDomicileOrWorkplace: true, activityStartedWithinLegalWindow: true,
    vatExemptionWaiverInDeed: false, directJobsExpectedWithinTwoYears: 101, employmentIncreasePercent: 10, swornStatementForMoreThan100Jobs: true,
  });
  near(r.estimatedDue, 200, "Tipo 0,1 %");
});

Deno.test("Cantabria AJD: entidad de garantía recíproca aplica 0,3 %", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "qualifying_guarantee_entity", taxableBase: 250_000,
    guaranteeEntityType: "mutual_guarantee_company", qualifyingGuaranteeRightOperation: true,
  });
  near(r.estimatedDue, 750, "Tipo 0,3 %");
});

Deno.test("Cantabria AJD: entidad pública solo accede al 0,3 % con participación autonómica mínima del 95 %", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "qualifying_guarantee_entity", taxableBase: 250_000,
    guaranteeEntityType: "public_sector_company", cantabriaPublicOwnershipPercent: 95,
    qualifyingGuaranteeRightOperation: true,
  });
  near(r.estimatedDue, 750, "Tipo 0,3 %");
});

Deno.test("Cantabria AJD: bloquea documentos que no acreditan el hecho imponible variable", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({ document: "ordinary_notarial", taxableBase: 100_000 });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de confirmación de los requisitos del artículo 31.");
});

Deno.test("Cantabria AJD: bloquea el 0,1 % empresarial sin compromiso de cinco años", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      qualifiesForVariableNotarialAjd: true,
      document: "youth_entrepreneur_company", taxableBase: 100_000, propertyValue: 100_000,
      allCompanyShareholdersUnder36: true, companyFiscalDomicileCantabria: true,
      companyUseOfProperty: "workplace", fiveYearCompanyCommitment: false,
      companyFormActivityMajorityAndShareholderDomicileMaintained: true,
      deedIdentifiesShareholdersAgesSharesAndPurpose: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse el incumplimiento del compromiso.");
});

Deno.test("Cantabria AJD: tipo reducido por menor de 40 años solo se aplica a la participación elegible", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "habitual_home", taxableBase: 200_000, propertyValue: 200_000,
    habitualResidence: true, homeBenefit: "under_40", coOwnership: true,
    eligibleBuyerSharePercent: 50, reducedRateRequestedInDeed: true, eligibilityCertified: true,
  });
  near(r.reducedQuota, 100, "50 % de participación elegible al 0,1 %");
  near(r.generalQuota, 1_500, "50 % no elegible al 1,5 %");
  near(r.estimatedDue, 1_600, "Cuota conjunta prorrateada");
});

Deno.test("Cantabria AJD: beneficio familiar requiere confirmar elegibilidad de los sujetos pasivos", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      qualifiesForVariableNotarialAjd: true,
      document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
      habitualResidence: true, homeBenefit: "large_or_single_parent_family",
      reducedRateRequestedInDeed: true, eligibilityCertified: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de confirmación de los compradores.");
});

Deno.test("Cantabria AJD: deduce la tasa de valoración previa si cumple todos los requisitos", () => {
  const r = calculateCantabriaAjd({
    qualifiesForVariableNotarialAjd: true,
    document: "ordinary_notarial", taxableBase: 100_000,
    priorValuationFeeAmount: 300, priorValuationFeePaid: true,
    priorValuationFeeRefundDue: false, sameTaxpayerForFeeAndCurrentTax: true,
    declaredValueAtLeastAdminValuation: true,
    cantabriaManagesAndReceivesCurrentTax: true,
    operationDeclaredAndPaidWithinValuationValidity: true,
  });
  near(r.quotaBeforeValuationDeduction, 1_500, "Cuota antes de deducción");
  near(r.priorValuationFeeDeduction, 300, "Deducción de la tasa");
  near(r.estimatedDue, 1_200, "Cuota final");
});

Deno.test("Cantabria AJD: bloquea deducción si la tasa no fue pagada o puede devolverse", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      qualifiesForVariableNotarialAjd: true,
      document: "ordinary_notarial", taxableBase: 100_000,
      priorValuationFeeAmount: 300, priorValuationFeePaid: true,
      priorValuationFeeRefundDue: true, sameTaxpayerForFeeAndCurrentTax: true,
      declaredValueAtLeastAdminValuation: true,
      cantabriaManagesAndReceivesCurrentTax: true,
      operationDeclaredAndPaidWithinValuationValidity: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la deducción por devolución posible.");
});

Deno.test("Cantabria AJD: no deduce una tasa superior a la deuda tributaria", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      qualifiesForVariableNotarialAjd: true,
      document: "ordinary_notarial", taxableBase: 10_000,
      priorValuationFeeAmount: 200, priorValuationFeePaid: true,
      priorValuationFeeRefundDue: false, sameTaxpayerForFeeAndCurrentTax: true,
      declaredValueAtLeastAdminValuation: true,
      cantabriaManagesAndReceivesCurrentTax: true,
      operationDeclaredAndPaidWithinValuationValidity: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la tasa superior a la deuda.");
});
