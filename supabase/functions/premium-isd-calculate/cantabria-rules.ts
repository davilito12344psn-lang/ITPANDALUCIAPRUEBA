/**
 * Cantabria ISD rules (Decreto Legislativo 62/2008, arts. 5–8).
 * Isolated calculation core. Not wired to the public calculator until
 * the complete fact-capture, territorial-jurisdiction and special-case
 * review is finished.
 */
export type CantabriaGroup = "I" | "II" | "III" | "IV";
export type CantabriaOperation = "inheritance" | "donation";

export interface CantabriaIsdInput {
  operation: CantabriaOperation;
  group: CantabriaGroup;
  taxableAcquisition: number;
  preExistingWealth: number;
  /** The taxpayer has confirmed Cantabria is the competent autonomous territory. */
  territorialJurisdictionConfirmed?: boolean;
  /** Date of accrual in YYYY-MM-DD format. */
  devengoDate?: string;
  /** Explicit confirmation that no unsupported special reductions or complex cases apply. */
  specialCasesChecked?: boolean;
  /** Explicit confirmation that life-insurance benefits have been reviewed. */
  lifeInsuranceChecked?: boolean;
  /** Explicit confirmation that statutory disability status has been reviewed. */
  disabilityChecked?: boolean;
  /** Prior property valuation fee deduction under art. 8.4. */
  priorValuationFeeAmount?: number;
  priorValuationFeePaid?: boolean;
  priorValuationFeeRefundDue?: boolean;
  sameTaxpayerForFeeAndCurrentTax?: boolean;
  declaredValueAtLeastAdminValuation?: boolean;
  cantabriaManagesAndReceivesCurrentTax?: boolean;
  operationDeclaredAndPaidWithinValuationValidity?: boolean;
  /** Required for group I inheritance: age in completed years at devengo. */
  ageAtDevengo?: number;
  /** True only for group III relatives in second degree by blood. */
  groupIIISecondDegreeConsanguinity?: boolean;
  /** Separate life-insurance benefit added to the taxable acquisition; only ordinary reduction is modeled. */
  lifeInsuranceBenefit?: number;
  /** Mortis-causa habitual residence value, including eligible annexes. */
  habitualResidenceValue?: number;
  habitualResidenceEligibilityConfirmed?: boolean;
  habitualResidenceMaintainedFiveYears?: boolean;
  collateralRelativeAgeAtDevengo?: number;
  livedWithDeceasedTwoYears?: boolean;
  /** Eligible family business, professional business or qualifying entity shares. */
  familyBusinessValue?: number;
  familyBusinessWealthTaxExemptionConfirmed?: boolean;
  familyBusinessBeneficiaryEligibilityConfirmed?: boolean;
  /** Inter-vivos donor and donee requirements for family-business/historic donations. */
  donorAgeAtDevengo?: number;
  donorAbsolutePermanentDisability?: boolean;
  donationRecipientEligibilityConfirmed?: boolean;
  specialAssetsMaintainedFiveYears?: boolean;
  specialAssetsNoSubstantialDisposal?: boolean;
  /** Mortis-causa or inter-vivos Spanish/regional historic heritage value. */
  historicHeritageValue?: number;
  historicHeritageEligibilityConfirmed?: boolean;
  historicHeritageMaintainedFiveYears?: boolean;
  /** Mortis-causa reversal of assets contributed to a protected patrimony. */
  protectedPatrimonyReversionValue?: number;
  protectedPatrimonyReversionConfirmed?: boolean;
  /** Inter-vivos protected-patrimony contribution portion exceeding employment-income limit. */
  protectedPatrimonyContributionExcessOfEmploymentIncome?: number;
  protectedPatrimonyContributionFormalitiesConfirmed?: boolean;
  /** Confirms that distinct special-asset values do not overlap and are part of the acquisition. */
  specialReductionsNonOverlappingConfirmed?: boolean;
  /** Statutory disability grade, if officially recognized. */
  disabilityPercent?: number;
  /** Explicitly rejects unsupported special regimes rather than silently ignoring them. */
  hasUnsupportedSpecialReduction?: boolean;
  hasAccumulatedDonationOrInheritance?: boolean;
  hasUsufructOrBareOwnership?: boolean;
  nonResidentOrMultiRegion?: boolean;
}

const GENERAL_BRACKETS: ReadonlyArray<readonly [number, number, number]> = [
  [7_993.46, 611.50, 0.0765], [15_980.91, 1_290.43, 0.085],
  [23_968.36, 2_037.26, 0.0935], [31_955.81, 2_851.98, 0.102],
  [39_943.26, 3_734.59, 0.1105], [47_930.72, 4_685.10, 0.119],
  [55_918.17, 5_703.50, 0.1275], [63_905.62, 6_789.79, 0.136],
  [71_893.07, 7_943.98, 0.1445], [79_880.52, 9_166.06, 0.153],
  [119_757.67, 15_606.22, 0.1615], [159_634.83, 23_063.25, 0.187],
  [239_389.13, 40_011.04, 0.2125], [398_777.54, 80_655.08, 0.255],
  [797_555.08, 199_291.40, 0.2975], [Number.POSITIVE_INFINITY, 199_291.40, 0.34],
];

const DONATION_GROUP_I_II_BRACKETS: ReadonlyArray<readonly [number, number, number]> = [
  [50_000, 500, 0.01], [100_000, 5_500, 0.10],
  [400_000, 65_500, 0.20], [Number.POSITIVE_INFINITY, 65_500, 0.30],
];

const WEALTH_BANDS: ReadonlyArray<{ upper: number; lower: number; factors: Record<CantabriaGroup, number> }> = [
  { lower: 0, upper: 403_000, factors: { I: 1, II: 1, III: 1.5882, IV: 2 } },
  { lower: 403_000, upper: 2_007_000, factors: { I: 1.05, II: 1.05, III: 1.6676, IV: 2.1 } },
  { lower: 2_007_000, upper: 4_020_000, factors: { I: 1.1, II: 1.1, III: 1.7471, IV: 2.2 } },
  { lower: 4_020_000, upper: Number.POSITIVE_INFINITY, factors: { I: 1.2, II: 1.2, III: 1.9059, IV: 2.4 } },
];

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function cantabriaIsdTariff(base: number, brackets: ReadonlyArray<readonly [number, number, number]> = GENERAL_BRACKETS): number {
  if (!Number.isFinite(base) || base < 0) throw new Error("Base liquidable no válida.");
  let lower = 0;
  let quotaAtLower = 0;
  for (const [upper, quotaAtUpper, rate] of brackets) {
    if (base <= upper) return cents(quotaAtLower + Math.max(0, base - lower) * rate);
    lower = upper;
    quotaAtLower = quotaAtUpper;
  }
  return cents(quotaAtLower);
}

function wealthAdjustedQuota(gross: number, wealth: number, group: CantabriaGroup): { factor: number; corrected: number } {
  if (!Number.isFinite(wealth) || wealth < 0) throw new Error("Patrimonio preexistente no válido.");
  const index = WEALTH_BANDS.findIndex((band) => wealth <= band.upper);
  const band = WEALTH_BANDS[index];
  const factor = band.factors[group];
  let corrected = gross * factor;
  if (index > 0) {
    const previousFactor = WEALTH_BANDS[index - 1].factors[group];
    const coefficientJump = gross * (factor - previousFactor);
    const wealthAbovePreviousLimit = Math.max(0, wealth - band.lower);
    corrected -= Math.max(0, coefficientJump - wealthAbovePreviousLimit);
  }
  return { factor, corrected: cents(Math.max(0, corrected)) };
}

export function calculateCantabriaIsd(input: CantabriaIsdInput) {
  const {
    operation, group, taxableAcquisition, preExistingWealth,
    ageAtDevengo, groupIIISecondDegreeConsanguinity = false,
    lifeInsuranceBenefit = 0, disabilityPercent = 0,
  } = input;
  if (!["inheritance", "donation"].includes(operation) || !["I", "II", "III", "IV"].includes(group)) {
    throw new Error("Operación o grupo de parentesco no válido.");
  }
  if (input.territorialJurisdictionConfirmed !== true) throw new Error("Debe confirmarse que Cantabria es la comunidad competente según las reglas de conexión del ISD.");
  const accrualDateMatch = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(input.devengoDate ?? "");
  if (!accrualDateMatch) throw new Error("Debe indicarse una fecha de devengo válida.");
  const [, yearText, monthText, dayText] = accrualDateMatch;
  const accrualDate = new Date(Date.UTC(Number(yearText), Number(monthText) - 1, Number(dayText)));
  if (accrualDate.getUTCFullYear() !== Number(yearText)
    || accrualDate.getUTCMonth() !== Number(monthText) - 1
    || accrualDate.getUTCDate() !== Number(dayText)) {
    throw new Error("La fecha de devengo no existe en el calendario.");
  }
  if (input.specialCasesChecked !== true || input.lifeInsuranceChecked !== true || input.disabilityChecked !== true) throw new Error("Antes de calcular deben revisarse expresamente reducciones especiales, acumulaciones, usufructos, no residencia, seguros de vida y discapacidad.");
  const valuationFee = input.priorValuationFeeAmount ?? 0;
  const specialAmounts = [input.habitualResidenceValue ?? 0, input.familyBusinessValue ?? 0, input.historicHeritageValue ?? 0, input.protectedPatrimonyReversionValue ?? 0, input.protectedPatrimonyContributionExcessOfEmploymentIncome ?? 0];
  for (const amount of specialAmounts) if (!Number.isFinite(amount) || amount < 0) throw new Error("Importe de reducción especial no válido.");
  if (specialAmounts.reduce((sum, amount) => sum + amount, 0) > taxableAcquisition + 0.01) throw new Error("El valor conjunto de los bienes con reducción especial no puede superar la adquisición sujeta al impuesto.");
  if (specialAmounts.filter((amount) => amount > 0).length > 1 && input.specialReductionsNonOverlappingConfirmed !== true) throw new Error("Debe confirmarse que los valores de las reducciones especiales son distintos y no se solapan.");
  if (!Number.isFinite(valuationFee) || valuationFee < 0) throw new Error("Tasa de valoración previa no válida.");
  if (valuationFee > 0 && (
    input.priorValuationFeePaid !== true
    || input.priorValuationFeeRefundDue !== false
    || input.sameTaxpayerForFeeAndCurrentTax !== true
    || input.declaredValueAtLeastAdminValuation !== true
    || input.cantabriaManagesAndReceivesCurrentTax !== true
    || input.operationDeclaredAndPaidWithinValuationValidity !== true
  )) throw new Error("No se acreditan todos los requisitos del artículo 8.4 para deducir la tasa de valoración previa.");
  for (const [name, value] of [["adquisición", taxableAcquisition], ["seguro de vida", lifeInsuranceBenefit]] as const) {
    if (!Number.isFinite(value) || value < 0) throw new Error("Importe de " + name + " no válido.");
  }
  if (input.hasUnsupportedSpecialReduction || input.hasAccumulatedDonationOrInheritance || input.hasUsufructOrBareOwnership || input.nonResidentOrMultiRegion) {
    throw new Error("Supuesto especial no cubierto por esta versión de Cantabria ISD. No se genera una cuota automática.");
  }
  if (operation === "donation" && lifeInsuranceBenefit > 0) throw new Error("El seguro de vida no forma parte de una donación inter vivos.");
  if (!Number.isInteger(disabilityPercent) || disabilityPercent < 0 || disabilityPercent > 100) throw new Error("Grado de discapacidad no válido.");
  let reduction = 0;
  let insuranceReduction = 0;
  let specialReduction = 0;
  const specialReductionDetails: string[] = [];
  const disabilityReduction = operation === "inheritance" && disabilityPercent >= 65 ? 200_000 : operation === "inheritance" && disabilityPercent >= 33 ? 50_000 : 0;
  let acquisition = taxableAcquisition;
  if (operation === "inheritance") {
    if (group === "I") {
      if (!Number.isInteger(ageAtDevengo) || ageAtDevengo! < 0 || ageAtDevengo! >= 21) {
        throw new Error("Para grupo I debe indicarse una edad válida inferior a 21 años.");
      }
      reduction = 50_000 + (21 - ageAtDevengo!) * 5_000;
    } else if (group === "II") reduction = 50_000;
    else if (group === "III") reduction = groupIIISecondDegreeConsanguinity ? 25_000 : 8_000;
    insuranceReduction = group === "I" || group === "II" ? Math.min(lifeInsuranceBenefit, 50_000) : 0;
    acquisition += lifeInsuranceBenefit;
    if ((input.habitualResidenceValue ?? 0) > 0) {
      if (group !== "I" && group !== "II" && group !== "III") throw new Error("La reducción por vivienda habitual del causante solo corresponde a grupos I, II y III.");
      if (input.habitualResidenceEligibilityConfirmed !== true) throw new Error("Debe acreditarse que el inmueble era la vivienda habitual del causante y que los anexos cumplen los requisitos legales.");
      if (input.habitualResidenceMaintainedFiveYears !== true || input.specialAssetsNoSubstantialDisposal !== true) throw new Error("Debe confirmarse el mantenimiento de la vivienda habitual durante cinco años y la ausencia de actos de disposición que minoren sustancialmente su valor.");
      if (group === "III" && (!Number.isInteger(input.collateralRelativeAgeAtDevengo) || input.collateralRelativeAgeAtDevengo! <= 65 || input.livedWithDeceasedTwoYears !== true)) {
        throw new Error("Para colaterales del grupo III se exige edad superior a 65 años y convivencia mínima de dos años con el causante.");
      }
      specialReduction += Math.min((input.habitualResidenceValue ?? 0) * 0.95, 125_000);
      specialReductionDetails.push("Vivienda habitual del causante: 95 %, máximo 125.000 € por sujeto pasivo.");
    }
    if ((input.historicHeritageValue ?? 0) > 0) {
      if (group !== "I" && group !== "II") throw new Error("La reducción por patrimonio histórico mortis causa exige parentesco de grupo I o II.");
      if (input.historicHeritageEligibilityConfirmed !== true) throw new Error("Debe acreditarse que los bienes forman parte del patrimonio histórico en los términos del artículo 4 de la Ley del Impuesto sobre el Patrimonio.");
      if (input.historicHeritageMaintainedFiveYears !== true || input.specialAssetsNoSubstantialDisposal !== true) throw new Error("Debe confirmarse el mantenimiento del patrimonio histórico durante cinco años y la ausencia de actos de disposición que minoren sustancialmente su valor.");
      specialReduction += (input.historicHeritageValue ?? 0) * 0.95;
      specialReductionDetails.push("Patrimonio histórico: 95 %.");
    }
    if ((input.familyBusinessValue ?? 0) > 0) {
      if (input.familyBusinessWealthTaxExemptionConfirmed !== true
        || input.familyBusinessBeneficiaryEligibilityConfirmed !== true
        || input.specialAssetsMaintainedFiveYears !== true
        || input.specialAssetsNoSubstantialDisposal !== true) {
        throw new Error("La reducción del 99 % por empresa familiar exige exención de Patrimonio, beneficiario legalmente elegible y mantenimiento sin disposición sustancial durante cinco años.");
      }
      specialReduction += (input.familyBusinessValue ?? 0) * 0.99;
      specialReductionDetails.push("Empresa/negocio/participaciones mortis causa: 99 %.");
    }
    if ((input.protectedPatrimonyReversionValue ?? 0) > 0) {
      if (input.protectedPatrimonyReversionConfirmed !== true) throw new Error("Debe acreditarse que se trata de reversión al aportante por extinción del patrimonio protegido tras el fallecimiento de su titular.");
      specialReduction += input.protectedPatrimonyReversionValue ?? 0;
      specialReductionDetails.push("Reversión de patrimonio protegido: 100 %.");
    }
    if ((input.protectedPatrimonyContributionExcessOfEmploymentIncome ?? 0) > 0) throw new Error("La reducción por aportación a patrimonio protegido solo se aplica en adquisiciones inter vivos.");
  }
  if (operation === "donation") {
    if ((input.habitualResidenceValue ?? 0) > 0 || (input.protectedPatrimonyReversionValue ?? 0) > 0) {
      throw new Error("Las reducciones por vivienda habitual y reversión de patrimonio protegido son mortis causa.");
    }
    const donorQualifies = (Number.isInteger(input.donorAgeAtDevengo) && input.donorAgeAtDevengo! >= 65)
      || input.donorAbsolutePermanentDisability === true;
    if ((input.familyBusinessValue ?? 0) > 0) {
      if (!donorQualifies || input.donationRecipientEligibilityConfirmed !== true
        || input.familyBusinessWealthTaxExemptionConfirmed !== true
        || input.specialAssetsMaintainedFiveYears !== true
        || input.specialAssetsNoSubstantialDisposal !== true) {
        throw new Error("La reducción del 99 % inter vivos exige donante de 65 años o más o incapacidad absoluta/gran invalidez, donatario elegible, exención de Patrimonio y mantenimiento sin disposición sustancial durante cinco años.");
      }
      specialReduction += (input.familyBusinessValue ?? 0) * 0.99;
      specialReductionDetails.push("Empresa/negocio/participaciones inter vivos: 99 %.");
    }
    if ((input.historicHeritageValue ?? 0) > 0) {
      if (input.historicHeritageEligibilityConfirmed !== true) throw new Error("Debe acreditarse que los bienes forman parte del patrimonio histórico en los términos del artículo 4 de la Ley del Impuesto sobre el Patrimonio.");
      if (!donorQualifies || input.donationRecipientEligibilityConfirmed !== true
        || input.familyBusinessWealthTaxExemptionConfirmed !== true
        || input.specialAssetsMaintainedFiveYears !== true
        || input.specialAssetsNoSubstantialDisposal !== true) {
        throw new Error("La reducción del 95 % inter vivos por patrimonio histórico exige donante de 65 años o más o incapacidad absoluta/gran invalidez, donatario elegible y mantenimiento durante cinco años.");
      }
      specialReduction += (input.historicHeritageValue ?? 0) * 0.95;
      specialReductionDetails.push("Patrimonio histórico inter vivos: 95 %.");
    }
    if ((input.protectedPatrimonyContributionExcessOfEmploymentIncome ?? 0) > 0) {
      if (input.protectedPatrimonyContributionFormalitiesConfirmed !== true) throw new Error("Debe acreditarse el cumplimiento de los requisitos y formalidades de la Ley 41/2003 para aportaciones a patrimonios protegidos.");
      specialReduction += Math.min(input.protectedPatrimonyContributionExcessOfEmploymentIncome ?? 0, 100_000);
      specialReductionDetails.push("Aportación a patrimonio protegido: 100 % de la parte sujeta a ISD, máximo 100.000 €.");
    }
  }
  const totalReduction = Math.min(acquisition, reduction + insuranceReduction + disabilityReduction + specialReduction);
  const taxableBase = cents(Math.max(0, acquisition - totalReduction));
  const brackets = operation === "donation" && (group === "I" || group === "II")
    ? DONATION_GROUP_I_II_BRACKETS : GENERAL_BRACKETS;
  const gross = cantabriaIsdTariff(taxableBase, brackets);
  const { factor, corrected } = wealthAdjustedQuota(gross, preExistingWealth, group);
  const bonus = operation === "inheritance"
    ? (group === "I" || group === "II" ? 1 : group === "III" && groupIIISecondDegreeConsanguinity ? 0.5 : 0)
    : (group === "I" || group === "II" ? 1 : 0);
  const dueBeforeValuationDeduction = cents(corrected * (1 - bonus));
  if (valuationFee > dueBeforeValuationDeduction) throw new Error("La deuda tributaria debe ser igual o superior a la tasa pagada para aplicar la deducción del artículo 8.4.");
  const valuationFeeDeduction = valuationFee > 0 ? cents(valuationFee) : 0;
  const due = cents(dueBeforeValuationDeduction - valuationFeeDeduction);
  return {
    jurisdiction: "Cantabria",
    operation,
    group,
    acquisition: cents(acquisition),
    reduction: cents(totalReduction),
    specialReduction: cents(Math.min(specialReduction, Math.max(0, acquisition - reduction - insuranceReduction - disabilityReduction))),
    specialReductionDetails,
    taxableBase,
    tariff: operation === "donation" && (group === "I" || group === "II") ? "cantabria-donation-groups-I-II" : "cantabria-general",
    gross,
    wealthFactor: factor,
    correctedQuota: corrected,
    autonomousBonus: bonus,
    quotaBeforeValuationDeduction: dueBeforeValuationDeduction,
    priorValuationFeeDeduction: valuationFeeDeduction,
    estimatedDue: due,
    supportedScope: "Reglas ordinarias y reducciones de empresa familiar, vivienda habitual, patrimonio histórico, reversión y aportaciones a patrimonios protegidos. No incluye acumulaciones, usufructos/nuda propiedad, no residentes ni otros regímenes complejos.",
  };
}
