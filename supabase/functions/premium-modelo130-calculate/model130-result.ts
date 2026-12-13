export interface Model130ResultInput {
  installment: number;
  withholding: number;
  priorPayments: number;
  lowIncomeReduction: number;
  previousNegative: number;
}

export function calculateModel130Result(input: Model130ResultInput) {
  const box12 = input.installment - input.priorPayments - input.withholding;
  const box14 = box12 - input.lowIncomeReduction;
  const previousApplied = box14 > 0
    ? Math.min(input.previousNegative, box14)
    : 0;
  const previousRemaining = Math.max(0, input.previousNegative - previousApplied);
  return {
    box12,
    box14,
    previousApplied,
    previousRemaining,
    amount: box14 - previousApplied,
  };
}
