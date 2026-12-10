/**
 * Provisions and difficult-to-justify expenses for direct simplified IRPF.
 *
 * 2026:
 * - General rule: 10%, capped at €3,000.
 * - Ceuta/Melilla qualifying for the special deduction: 15% in Q1-Q3.
 * - For Q4 2026, the later special Ceuta rule is 10%; its transitional
 *   provision applies to instalments whose filing period starts after one
 *   month from RDL 22/2026 entering into force.
 *
 * Outside 2026, retain the previous 5% / €2,000 baseline pending verification
 * of the applicable tax year's legislation.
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
    const percentage = ceuta && quarter < 4 ? 0.15 : 0.10;
    return Math.min(positiveNetBeforeDifficultExpenses * percentage, 3000);
  }
  return Math.min(positiveNetBeforeDifficultExpenses * 0.05, 2000);
}
