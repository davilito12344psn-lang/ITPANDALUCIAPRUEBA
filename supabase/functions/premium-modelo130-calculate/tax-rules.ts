/**
 * Provisions and difficult-to-justify expenses for direct simplified IRPF.
 * AEAT 2026 rule: 10% generally, 15% in Ceuta, capped at €3,000.
 * Outside the specifically confirmed 2026 rule, retain the existing baseline
 * (5%, capped at €2,000) pending verification of the applicable tax year.
 */
export function calculateDifficultExpenses(
  positiveNetBeforeDifficultExpenses: number,
  year: number,
  quarter: number,
  ceuta: boolean,
): number {
  if (!Number.isFinite(positiveNetBeforeDifficultExpenses) || positiveNetBeforeDifficultExpenses <= 0) return 0;
  if (!Number.isInteger(quarter) || quarter < 1 || quarter > 4) return 0;
  if (year === 2026) {
    const percentage = ceuta ? 0.15 : 0.10;
    return Math.min(positiveNetBeforeDifficultExpenses * percentage, 3000);
  }
  return Math.min(positiveNetBeforeDifficultExpenses * 0.05, 2000);
}
