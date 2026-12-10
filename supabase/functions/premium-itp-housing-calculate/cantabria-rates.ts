/**
 * Cantabria ITP housing rate thresholds by taxable-event date.
 * Law 5/2026, effective 01/05/2026:
 * - habitual-home general rate changes from 7% below €200,000 / 9% at or above
 *   €200,000 to 7% up to €300,000 / 9% on the excess;
 * - the reduced-rate age condition changes from under 36 to under 40.
 * Reduced personal/property rates remain capped at €300,000 under article 9.7.
 */
export const CANTABRIA_REFORM_EFFECTIVE_DATE = "2026-05-01";

export interface CantabriaHousingRates {
  ageLimit: 36 | 40;
  reformApplied: boolean;
  generalRate: number;
  reduced4Rate: number;
  reduced3Rate: number;
  rehabilitationRate: number;
}

export function cantabriaHousingRates(date: string, totalValue: number): CantabriaHousingRates {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) {
    throw new Error("Cantabria: introduce una fecha de devengo válida.");
  }
  const parsedDate = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new Error("Cantabria: introduce una fecha de devengo válida.");
  }
  if (!Number.isFinite(totalValue) || totalValue <= 0 || totalValue > 1e9) {
    throw new Error("Cantabria: indica el valor total del inmueble.");
  }

  const reformApplied = date >= CANTABRIA_REFORM_EFFECTIVE_DATE;
  const ageLimit: 36 | 40 = reformApplied ? 40 : 36;
  const generalTaxOnTotal = reformApplied
    ? Math.min(totalValue, 300000) * 0.07 + Math.max(0, totalValue - 300000) * 0.09
    : totalValue * (totalValue < 200000 ? 0.07 : 0.09);
  const reduced4Tax = Math.min(totalValue, 300000) * 0.04 + Math.max(0, totalValue - 300000) * 0.09;
  const reduced3Tax = Math.min(totalValue, 300000) * 0.03 + Math.max(0, totalValue - 300000) * 0.09;
  const rehabilitationTax = Math.min(totalValue, 300000) * 0.05 + Math.max(0, totalValue - 300000) * 0.09;

  return {
    ageLimit,
    reformApplied,
    generalRate: generalTaxOnTotal / totalValue,
    reduced4Rate: reduced4Tax / totalValue,
    reduced3Rate: reduced3Tax / totalValue,
    rehabilitationRate: rehabilitationTax / totalValue,
  };
}
