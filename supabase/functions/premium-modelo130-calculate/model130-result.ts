export interface Model130ResultInput {
  installment: number;
  withholding: number;
  priorPayments: number;
  lowIncomeReduction: number;
  previousNegative: number;
}

export const roundModel130Money = (value: number): number => {
  const sign = Math.sign(value);
  return sign * Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;
};

export function calculateModel130Result(input: Model130ResultInput) {
  const installment = roundModel130Money(input.installment);
  const priorPayments = roundModel130Money(input.priorPayments);
  const withholding = roundModel130Money(input.withholding);
  const lowIncomeReduction = roundModel130Money(input.lowIncomeReduction);
  const previousNegative = roundModel130Money(input.previousNegative);
  const rawBox12 = roundModel130Money(installment - priorPayments - withholding);
  const box12 = Math.max(0, rawBox12);
  const box14 = roundModel130Money(box12 - lowIncomeReduction);
  const previousApplied = box14 > 0
    ? roundModel130Money(Math.min(previousNegative, box14))
    : 0;
  const previousRemaining = roundModel130Money(Math.max(0, previousNegative - previousApplied));
  return {
    installment,
    rawBox12,
    box12,
    box14,
    previousApplied,
    previousRemaining,
    amount: roundModel130Money(box14 - previousApplied),
  };
}
