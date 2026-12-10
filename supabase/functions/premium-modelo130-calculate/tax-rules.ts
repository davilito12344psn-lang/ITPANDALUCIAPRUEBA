/**
 * Provisions and difficult-to-justify expenses for direct simplified IRPF.
 *
 * The 2026 increases introduced by RDL 43/2026 (and the Ceuta-specific
 * transitional rule in RDL 22/2026) are applied to the Q4/2026 instalment.
 * Therefore Q1-Q3 retain the 5% baseline; Q4 uses 10% generally and 15%
 * for qualifying Ceuta activities. The annual cap is €3,000.
 *
 * Outside 2026, retain the previous 5% / €2,000 baseline pending review of
 * the applicable tax year's legislation.
 */
export function calculateDifficultExpenses(
  positiveNetBeforeDifficultExpenses: number,
  year: number,
  quarter: number,
  ceuta: boolean,
): number {
  if (!Number.isFinite(positiveNetBeforeDifficultExpenses) || positiveNetBeforeDifficultExpenses <= 0) return 0;
  if (!Number.isInteger(quarter) || quarter < 1 || quarter > 4) return 0;
  if (year === 2026 && quarter === 4) {
    const percentage = ceuta ? 0.15 : 0.10;
    return Math.min(positiveNetBeforeDifficultExpenses * percentage, 3000);
  }
  return Math.min(positiveNetBeforeDifficultExpenses * 0.05, 2000);
}
