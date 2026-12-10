import { calculateCantabriaIsd, cantabriaIsdTariff } from "../cantabria-rules.ts";

function near(actual: number, expected: number, message: string) {
  if (Math.abs(actual - expected) > 0.011) throw new Error(`${message}: expected ${expected}, got ${actual}`);
}

Deno.test("Cantabria ISD: todos los límites de la tarifa general coinciden con la escala oficial", () => {
  const cases: Array<[number, number]> = [
    [7_993.46, 611.50], [15_980.91, 1_290.43], [23_968.36, 2_037.26],
    [31_955.81, 2_851.98], [39_943.26, 3_734.59], [47_930.72, 4_685.10],
    [55_918.17, 5_703.50], [63_905.62, 6_789.79], [71_893.07, 7_943.98],
    [79_880.52, 9_166.06], [119_757.67, 15_606.22], [159_634.83, 23_063.25],
    [239_389.13, 40_011.04], [398_777.54, 80_655.08], [797_555.08, 199_291.40],
  ];
  for (const [base, quota] of cases) near(cantabriaIsdTariff(base), quota, "Límite " + base);
  near(cantabriaIsdTariff(800_000), 200_122.67, "Cuota con exceso en el último tramo");
});

Deno.test("Cantabria ISD: donaciones grupos I y II usan tarifa especial", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "donation", group: "II", taxableAcquisition: 50_000,
    preExistingWealth: 0,
  });
  near(r.gross, 500, "1 % hasta 50.000 €");
  near(r.estimatedDue, 0, "Bonificación inter vivos del 100 %");
  if (r.tariff !== "cantabria-donation-groups-I-II") throw new Error("No identifica la tarifa especial.");
});

Deno.test("Cantabria ISD: reducción de parentesco grupo I varía con la edad", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "I", ageAtDevengo: 20,
    taxableAcquisition: 100_000, preExistingWealth: 0,
  });
  near(r.reduction, 55_000, "Reducción a los 20 años");
  near(r.taxableBase, 45_000, "Base liquidable");
  near(r.estimatedDue, 0, "Bonificación mortis causa del 100 %");
});

Deno.test("Cantabria ISD: grupo III segundo grado consanguíneo obtiene reducción y bonificación", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "III", groupIIISecondDegreeConsanguinity: true,
    taxableAcquisition: 100_000, preExistingWealth: 0,
  });
  near(r.reduction, 25_000, "Reducción de grupo III segundo grado");
  near(r.autonomousBonus, 0.5, "Bonificación del 50 %");
  if (r.estimatedDue <= 0) throw new Error("La cuota de grupo III no debe anularse por completo.");
});

Deno.test("Cantabria ISD: ajuste por salto de coeficiente en patrimonio preexistente", () => {
  const low = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "III", taxableAcquisition: 100_000,
    preExistingWealth: 403_000,
  });
  const high = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "III", taxableAcquisition: 100_000,
    preExistingWealth: 403_000.01,
  });
  near(low.wealthFactor, 1.5882, "Coeficiente tramo inferior");
  near(high.wealthFactor, 1.6676, "Coeficiente tramo superior");
  near(high.correctedQuota - low.correctedQuota, 0.01, "El salto queda limitado por el exceso de patrimonio sobre el umbral.");
});

Deno.test("Cantabria ISD: grupos IV no reciben bonificación autonómica", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "IV", taxableAcquisition: 100_000,
    preExistingWealth: 0,
  });
  near(r.autonomousBonus, 0, "Sin bonificación para grupo IV");
  if (r.estimatedDue <= 0) throw new Error("Debe resultar cuota positiva.");
});

Deno.test("Cantabria ISD: bloquea reducciones especiales y hechos complejos", () => {
  for (const flags of [
    { hasUnsupportedSpecialReduction: true },
    { hasAccumulatedDonationOrInheritance: true },
    { hasUsufructOrBareOwnership: true },
    { nonResidentOrMultiRegion: true },
  ]) {
    let blocked = false;
    try {
      calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
        operation: "inheritance", group: "II", taxableAcquisition: 100_000,
        preExistingWealth: 0, ...flags,
      });
    } catch { blocked = true; }
    if (!blocked) throw new Error("El supuesto complejo no se ha bloqueado.");
  }
});

// Regression suite intentionally excludes special regimes until their inputs and legal conditions are modeled.

Deno.test("Cantabria ISD: la tarifa especial de donaciones mantiene las cuotas acumuladas", () => {
  const cases: Array<[number, number]> = [[50_000, 500], [100_000, 5_500], [400_000, 65_500], [500_000, 95_500]];
  for (const [base, quota] of cases) near(cantabriaIsdTariff(base, [[50_000, 500, .01], [100_000, 5_500, .10], [400_000, 65_500, .20], [Number.POSITIVE_INFINITY, 95_500, .30]]), quota, "Donación " + base);
});

Deno.test("Cantabria ISD: reducción por discapacidad del 33 % al 64 %", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "IV", taxableAcquisition: 100_000,
    preExistingWealth: 0, disabilityPercent: 33,
  });
  near(r.reduction, 50_000, "Reducción por discapacidad moderada");
  near(r.taxableBase, 50_000, "Base tras reducción");
});

Deno.test("Cantabria ISD: reducción por discapacidad igual o superior al 65 %", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "IV", taxableAcquisition: 250_000,
    preExistingWealth: 0, disabilityPercent: 65,
  });
  near(r.reduction, 200_000, "Reducción por discapacidad severa");
  near(r.taxableBase, 50_000, "Base tras reducción");
});

Deno.test("Cantabria ISD: motor de donaciones aplica cuotas acumuladas correctas en todos los tramos", () => {
  const cases: Array<[number, number]> = [[50_000, 500], [100_000, 5_500], [400_000, 65_500], [500_000, 95_500]];
  for (const [amount, expectedGross] of cases) {
    const r = calculateCantabriaIsd({
      territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
      specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "donation", group: "II", taxableAcquisition: amount,
      preExistingWealth: 0,
    });
    near(r.gross, expectedGross, "Cuota donación " + amount);
    near(r.estimatedDue, 0, "Bonificación inter vivos " + amount);
  }
});

Deno.test("Cantabria ISD: reducción de seguro de vida para grupos I y II se limita a 50.000 €", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "II", taxableAcquisition: 100_000,
    lifeInsuranceBenefit: 60_000, preExistingWealth: 0,
  });
  near(r.acquisition, 160_000, "Adquisición incluye seguro de vida");
  near(r.reduction, 100_000, "Reducción familiar más límite del seguro");
  near(r.taxableBase, 60_000, "Base tras ambas reducciones");
});

Deno.test("Cantabria ISD: bloquea si no se ha confirmado la conexión territorial", () => {
  let blocked = false;
  try {
    calculateCantabriaIsd({
      devengoDate: "2026-12-10", specialCasesChecked: true,
      lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "inheritance", group: "II", taxableAcquisition: 100_000,
      preExistingWealth: 0,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de confirmación territorial.");
});

Deno.test("Cantabria ISD: deduce tasa de valoración previa con todos los requisitos del artículo 8.4", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "III", taxableAcquisition: 100_000,
    preExistingWealth: 0,
    priorValuationFeeAmount: 200, priorValuationFeePaid: true,
    priorValuationFeeRefundDue: false, sameTaxpayerForFeeAndCurrentTax: true,
    declaredValueAtLeastAdminValuation: true,
    cantabriaManagesAndReceivesCurrentTax: true,
    operationDeclaredAndPaidWithinValuationValidity: true,
  });
  near(r.priorValuationFeeDeduction, 200, "Deducción de tasa");
  near(r.estimatedDue, r.quotaBeforeValuationDeduction - 200, "Cuota neta tras deducción");
});

Deno.test("Cantabria ISD: bloquea deducción de tasa si la deuda bonificada es inferior", () => {
  let blocked = false;
  try {
    calculateCantabriaIsd({
      territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
      specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "inheritance", group: "II", taxableAcquisition: 100_000,
      preExistingWealth: 0,
      priorValuationFeeAmount: 1, priorValuationFeePaid: true,
      priorValuationFeeRefundDue: false, sameTaxpayerForFeeAndCurrentTax: true,
      declaredValueAtLeastAdminValuation: true,
      cantabriaManagesAndReceivesCurrentTax: true,
      operationDeclaredAndPaidWithinValuationValidity: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la deducción superior a la cuota bonificada.");
});

Deno.test("Cantabria ISD: vivienda habitual mortis causa aplica 95 % con máximo de 125.000 €", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "II", taxableAcquisition: 200_000,
    preExistingWealth: 0, habitualResidenceValue: 150_000, habitualResidenceEligibilityConfirmed: true,
    habitualResidenceMaintainedFiveYears: true, specialAssetsNoSubstantialDisposal: true,
  });
  near(r.specialReduction, 125_000, "Límite máximo vivienda habitual");
  near(r.reduction, 175_000, "Reducción familiar más vivienda");
  near(r.taxableBase, 25_000, "Base liquidable");
});

Deno.test("Cantabria ISD: colateral grupo III debe ser mayor de 65 años y convivir dos años", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "III", taxableAcquisition: 200_000,
    preExistingWealth: 0, habitualResidenceValue: 100_000, habitualResidenceEligibilityConfirmed: true,
    habitualResidenceMaintainedFiveYears: true, specialAssetsNoSubstantialDisposal: true, collateralRelativeAgeAtDevengo: 66,
    livedWithDeceasedTwoYears: true,
  });
  near(r.specialReduction, 95_000, "Reducción del 95 % de vivienda");
  near(r.reduction, 103_000, "Reducción vivienda y parentesco");
});

Deno.test("Cantabria ISD: colateral de 65 años exactos no cumple el requisito de mayor de 65", () => {
  let blocked = false;
  try {
    calculateCantabriaIsd({
      territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
      specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "inheritance", group: "III", taxableAcquisition: 200_000,
      preExistingWealth: 0, habitualResidenceValue: 100_000, habitualResidenceEligibilityConfirmed: true,
      habitualResidenceMaintainedFiveYears: true, specialAssetsNoSubstantialDisposal: true, collateralRelativeAgeAtDevengo: 65,
      livedWithDeceasedTwoYears: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la edad de 65 años exactos.");
});

Deno.test("Cantabria ISD: patrimonio histórico mortis causa aplica 95 % a grupos I y II", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "II", taxableAcquisition: 100_000,
    preExistingWealth: 0, historicHeritageValue: 50_000,
    historicHeritageEligibilityConfirmed: true, historicHeritageMaintainedFiveYears: true,
    specialAssetsNoSubstantialDisposal: true,
  });
  near(r.specialReduction, 47_500, "Reducción patrimonio histórico");
  near(r.taxableBase, 2_500, "Base tras reducción de parentesco e histórica");
});

Deno.test("Cantabria ISD: reversión de patrimonio protegido por fallecimiento aplica 100 %", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "IV", taxableAcquisition: 100_000,
    preExistingWealth: 0, protectedPatrimonyReversionValue: 100_000,
    protectedPatrimonyReversionConfirmed: true,
  });
  near(r.specialReduction, 100_000, "Reversión 100 %");
  near(r.taxableBase, 0, "Base liquidable nula");
});

Deno.test("Cantabria ISD: aportación a patrimonio protegido reduce al 100 % hasta 100.000 €", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "donation", group: "IV", taxableAcquisition: 150_000,
    preExistingWealth: 0, protectedPatrimonyContributionExcessOfEmploymentIncome: 120_000,
    protectedPatrimonyContributionFormalitiesConfirmed: true,
  });
  near(r.specialReduction, 100_000, "Límite de reducción");
  near(r.taxableBase, 50_000, "Base liquidable");
});

Deno.test("Cantabria ISD: aportación a patrimonio protegido exige formalidades de la Ley 41/2003", () => {
  let blocked = false;
  try {
    calculateCantabriaIsd({
      territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
      specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "donation", group: "IV", taxableAcquisition: 150_000,
      preExistingWealth: 0, protectedPatrimonyContributionExcessOfEmploymentIncome: 50_000,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de formalidades.");
});

Deno.test("Cantabria ISD: empresa familiar mortis causa aplica 99 % con mantenimiento", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "inheritance", group: "II", taxableAcquisition: 200_000,
    preExistingWealth: 0, familyBusinessValue: 100_000,
    familyBusinessWealthTaxExemptionConfirmed: true,
    familyBusinessBeneficiaryEligibilityConfirmed: true,
    specialAssetsMaintainedFiveYears: true, specialAssetsNoSubstantialDisposal: true,
  });
  near(r.specialReduction, 99_000, "Reducción empresa familiar 99 %");
  near(r.taxableBase, 51_000, "Base tras reducción familiar y empresarial");
});

Deno.test("Cantabria ISD: empresa familiar inter vivos requiere donante de 65 años o incapacidad absoluta", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "donation", group: "IV", taxableAcquisition: 100_000,
    preExistingWealth: 0, familyBusinessValue: 100_000, donorAgeAtDevengo: 65,
    donationRecipientEligibilityConfirmed: true, familyBusinessWealthTaxExemptionConfirmed: true,
    specialAssetsMaintainedFiveYears: true, specialAssetsNoSubstantialDisposal: true,
  });
  near(r.specialReduction, 99_000, "Reducción empresa familiar inter vivos");
  near(r.taxableBase, 1_000, "Base liquidable");
});

Deno.test("Cantabria ISD: donación de patrimonio histórico aplica 95 % a cónyuge o descendiente", () => {
  const r = calculateCantabriaIsd({
    territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
    specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
    operation: "donation", group: "II", taxableAcquisition: 100_000,
    preExistingWealth: 0, historicHeritageValue: 100_000,
    historicHeritageEligibilityConfirmed: true, donorAgeAtDevengo: 65,
    donationRecipientEligibilityConfirmed: true, familyBusinessWealthTaxExemptionConfirmed: true,
    specialAssetsMaintainedFiveYears: true, specialAssetsNoSubstantialDisposal: true,
  });
  near(r.specialReduction, 95_000, "Reducción histórica inter vivos");
  near(r.taxableBase, 5_000, "Base liquidable");
});

Deno.test("Cantabria ISD: bloquea empresa familiar si no se acredita mantenimiento quinquenal", () => {
  let blocked = false;
  try {
    calculateCantabriaIsd({
      territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
      specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "inheritance", group: "II", taxableAcquisition: 200_000,
      preExistingWealth: 0, familyBusinessValue: 100_000,
      familyBusinessWealthTaxExemptionConfirmed: true,
      familyBusinessBeneficiaryEligibilityConfirmed: true,
      specialAssetsMaintainedFiveYears: false, specialAssetsNoSubstantialDisposal: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de mantenimiento.");
});

Deno.test("Cantabria ISD: exige confirmar que varias reducciones especiales no se solapan", () => {
  let blocked = false;
  try {
    calculateCantabriaIsd({
      territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
      specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "inheritance", group: "II", taxableAcquisition: 200_000,
      preExistingWealth: 0, habitualResidenceValue: 50_000,
      habitualResidenceEligibilityConfirmed: true, habitualResidenceMaintainedFiveYears: true,
      specialAssetsNoSubstantialDisposal: true, historicHeritageValue: 50_000,
      historicHeritageEligibilityConfirmed: true, historicHeritageMaintainedFiveYears: true,
      specialAssetsMaintainedFiveYears: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió exigirse confirmación de no solapamiento.");
});

Deno.test("Cantabria ISD: bloquea valores especiales superiores a la adquisición declarada", () => {
  let blocked = false;
  try {
    calculateCantabriaIsd({
      territorialJurisdictionConfirmed: true, devengoDate: "2026-12-10",
      specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "inheritance", group: "II", taxableAcquisition: 100_000,
      preExistingWealth: 0, habitualResidenceValue: 100_000,
      historicHeritageValue: 50_000, specialReductionsNonOverlappingConfirmed: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse el importe superior a la adquisición.");
});

Deno.test("Cantabria ISD: rechaza fechas de devengo imposibles aunque tengan formato ISO", () => {
  let blocked = false;
  try {
    calculateCantabriaIsd({
      territorialJurisdictionConfirmed: true, devengoDate: "2026-02-30",
      specialCasesChecked: true, lifeInsuranceChecked: true, disabilityChecked: true,
      operation: "inheritance", group: "II", taxableAcquisition: 100_000,
      preExistingWealth: 0,
    });
  } catch (error) {
    blocked = error instanceof Error && error.message.includes("no existe en el calendario");
  }
  if (!blocked) throw new Error("Debió bloquearse una fecha de devengo imposible.");
});
