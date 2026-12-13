export interface Model130ResultInput {
  installment: number;
  withholding: number;
  priorPayments: number;
  lowIncomeReduction: number;
  previousNegative: number;
}

const money = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateModel130Result(input: Model130ResultInput) {
  const box12 = money(money(input.installment) - input.priorPayments - input.withholding);
  const box14 = money(box12 - input.lowIncomeReduction);
  const previousApplied = box14 > 0
    ? money(Math.min(input.previousNegative, box14))
    : 0;
  const previousRemaining = money(Math.max(0, input.previousNegative - previousApplied));
  return {
    box12,
    box14,
    previousApplied,
    previousRemaining,
    amount: money(box14 - previousApplied),
  };
}
