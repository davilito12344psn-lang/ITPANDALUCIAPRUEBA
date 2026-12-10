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
  /** Statutory disability grade, if officially recognized. */
  disabilityPercent?: number;
  /** Explicitly rejects unsupported special regimes rather than silently ignoring them. */
  hasSpecialReduction?: boolean;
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
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.devengoDate ?? "")) throw new Error("Debe indicarse una fecha de devengo válida.");
  if (input.specialCasesChecked !== true || input.lifeInsuranceChecked !== true || input.disabilityChecked !== true) throw new Error("Antes de calcular deben revisarse expresamente reducciones especiales, acumulaciones, usufructos, no residencia, seguros de vida y discapacidad.");
  const valuationFee = input.priorValuationFeeAmount ?? 0;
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
  if (input.hasSpecialReduction || input.hasAccumulatedDonationOrInheritance || input.hasUsufructOrBareOwnership || input.nonResidentOrMultiRegion) {
    throw new Error("Supuesto especial no cubierto por esta versión de Cantabria ISD. No se genera una cuota automática.");
  }
  if (operation === "donation" && lifeInsuranceBenefit > 0) throw new Error("El seguro de vida no forma parte de una donación inter vivos.");
  if (!Number.isInteger(disabilityPercent) || disabilityPercent < 0 || disabilityPercent > 100) throw new Error("Grado de discapacidad no válido.");
  let reduction = 0;
  let insuranceReduction = 0;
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
  }
  const totalReduction = Math.min(acquisition, reduction + insuranceReduction + disabilityReduction);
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
    taxableBase,
    tariff: operation === "donation" && (group === "I" || group === "II") ? "cantabria-donation-groups-I-II" : "cantabria-general",
    gross,
    wealthFactor: factor,
    correctedQuota: corrected,
    autonomousBonus: bonus,
    quotaBeforeValuationDeduction: dueBeforeValuationDeduction,
    priorValuationFeeDeduction: valuationFeeDeduction,
    estimatedDue: due,
    supportedScope: "Reglas ordinarias de parentesco, tarifa, patrimonio preexistente y bonificaciones de los artículos 5 a 8. No incluye reducciones especiales ni regímenes complejos.",
  };
}
