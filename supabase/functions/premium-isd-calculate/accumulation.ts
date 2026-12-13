import { divRound, tariff } from "./money.ts";

export type AccumulationGroup = "I" | "II" | "III" | "IV";

export interface AccumulatedTaxInput {
  currentTaxableBase: bigint;
  priorTaxableBases: bigint[];
  group: AccumulationGroup;
}

export interface AccumulatedTaxResult {
  currentTaxableBase: bigint;
  priorTaxableBase: bigint;
  theoreticalTaxableBase: bigint;
  theoreticalGrossQuota: bigint;
  coefficientTenths: bigint;
  theoreticalTaxQuota: bigint;
  effectiveRateBasisPoints: bigint;
  currentTaxQuota: bigint;
}

/**
 * Article 30 LISD: calculate the theoretical average rate over the sum of
 * the current and previously accumulated taxable bases, then apply it only
 * to the current acquisition's taxable base.
 *
 * Amounts are integer euro-cents. The effective rate is rounded to two
 * decimal places as a percentage (basis points) before applying it.
 * Previously paid tax is deliberately not deducted: the current wording
 * of article 30 LISD does not provide that credit mechanism.
 */
export function calculateAccumulatedTax(input: AccumulatedTaxInput): AccumulatedTaxResult {
  if (input.currentTaxableBase < 0n) {
    throw new Error("La base liquidable de la adquisición actual no puede ser negativa.");
  }
  if (!Array.isArray(input.priorTaxableBases) || input.priorTaxableBases.length === 0) {
    throw new Error("La acumulación requiere al menos una base liquidable anterior acreditada.");
  }
  if (input.priorTaxableBases.some((base) => typeof base !== "bigint" || base < 0n)) {
    throw new Error("Las bases liquidables anteriores deben ser importes no negativos en céntimos.");
  }
  const coefficientTenths = input.group === "I" || input.group === "II"
    ? 10n
    : input.group === "III" ? 15n : input.group === "IV" ? 19n : 0n;
  if (coefficientTenths === 0n) {
    throw new Error("Grupo de parentesco no válido para calcular la acumulación.");
  }
  const priorTaxableBase = input.priorTaxableBases.reduce((sum, value) => sum + value, 0n);
  const theoreticalTaxableBase = priorTaxableBase + input.currentTaxableBase;
  if (theoreticalTaxableBase <= 0n) {
    throw new Error("La base liquidable teórica acumulada debe ser positiva.");
  }
  const theoreticalGrossQuota = tariff(theoreticalTaxableBase);
  const theoreticalTaxQuota = divRound(theoreticalGrossQuota * coefficientTenths, 10n);
  // 100 = convert quota/base ratio to percent; another 100 = two decimals.
  const effectiveRateBasisPoints = divRound(theoreticalTaxQuota * 10000n, theoreticalTaxableBase);
  const currentTaxQuota = divRound(input.currentTaxableBase * effectiveRateBasisPoints, 10000n);
  return {
    currentTaxableBase: input.currentTaxableBase,
    priorTaxableBase,
    theoreticalTaxableBase,
    theoreticalGrossQuota,
    coefficientTenths,
    theoreticalTaxQuota,
    effectiveRateBasisPoints,
    currentTaxQuota,
  };
}
