export interface SimplifiedVatInput {
  period: number;
  annual: number;
  percent: number;
  seasonIndex: number;
  currentInput: number;
  paid: number;
  minimum: number;
  foreignRefund: number;
  regularization: number;
  investmentInput: number;
  intraCommunityQuota: number;
  fixedAssetOutputQuota: number;
  reverseChargeQuota: number;
}

const round2 = (value: number) =>
  Math.sign(value) * Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;

export function calculateSimplifiedVat(input: SimplifiedVatInput) {
  const {
    period, annual, percent, seasonIndex, currentInput, paid, minimum, foreignRefund, regularization,
    investmentInput, intraCommunityQuota, fixedAssetOutputQuota, reverseChargeQuota,
  } = input;

  if (period < 4) {
    if (currentInput !== 0 || paid !== 0 || minimum !== 0 || foreignRefund !== 0 || regularization !== 0) {
      throw new Error("En 1T–3T no se deducen las cuotas corrientes ni se aplican mínimos, pagos previos o regularizaciones de cierre; esos datos corresponden al 4T.");
    }
    const quarterlyAdvance = round2(annual * percent / 100 * seasonIndex);
    const amount = round2(
      quarterlyAdvance + intraCommunityQuota + fixedAssetOutputQuota
      + reverseChargeQuota - investmentInput,
    );
    return {
      amount, quarterlyAdvance, difficultJustification: 0,
      currentOperationsResult: 0, derivedQuota: 0,
      investmentInput, regularization,
    };
  }

  const difficultJustification = round2(annual * 0.01);
  const currentOperationsResult = round2(annual - currentInput - difficultJustification);
  const derivedQuota = round2(Math.max(currentOperationsResult, minimum + foreignRefund) * seasonIndex);
  const amount = round2(
    derivedQuota - paid + intraCommunityQuota + fixedAssetOutputQuota
    + reverseChargeQuota - investmentInput - regularization,
  );
  return {
    amount, quarterlyAdvance: 0, difficultJustification,
    currentOperationsResult, derivedQuota, investmentInput, regularization,
  };
}
