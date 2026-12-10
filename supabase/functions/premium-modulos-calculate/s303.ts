export interface SimplifiedVatInput {
  period: number;
  annual: number;
  percent: number;
  seasonIndex: number;
  seasonDaysPrior: number;
  seasonDaysCurrent: number;
  seasonDaysAnnual: number;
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
    period, annual, percent, seasonIndex, seasonDaysPrior, seasonDaysCurrent, seasonDaysAnnual, currentInput, paid, minimum, foreignRefund, regularization,
    investmentInput, intraCommunityQuota, fixedAssetOutputQuota, reverseChargeQuota,
  } = input;

  const expectedSeasonIndex = (days: number) => days <= 60 ? 1.5 : days <= 120 ? 1.35 : 1.25;
  const validIndex = (days: number) => Math.abs(seasonIndex - expectedSeasonIndex(days)) < 0.000001;

  if (period < 4) {
    if (seasonDaysAnnual !== 0) throw new Error("Los días de temporada del ejercicio actual solo se introducen en el 4T.");
    if (currentInput !== 0 || paid !== 0 || minimum !== 0 || foreignRefund !== 0 || regularization !== 0) {
      throw new Error("En 1T–3T no se deducen las cuotas corrientes ni se aplican mínimos, pagos previos o regularizaciones de cierre; esos datos corresponden al 4T.");
    }
    let quarterlyAdvance: number;
    if (seasonDaysPrior === 0 && seasonDaysCurrent === 0) {
      if (Math.abs(seasonIndex - 1) >= 0.000001) throw new Error("Sin actividad de temporada, el índice Z debe ser 1.");
      quarterlyAdvance = round2(annual * percent / 100);
    } else {
      if (seasonDaysPrior <= 0 || seasonDaysPrior > 180 || seasonDaysCurrent <= 0 || seasonDaysCurrent > 92) {
        throw new Error("Para actividades de temporada, indica los días de actividad del trimestre y los días de actividad del ejercicio anterior (máximo 180).");
      }
      if (!validIndex(seasonDaysPrior)) throw new Error("El índice Z no corresponde a la duración de temporada del ejercicio anterior.");
      quarterlyAdvance = round2(annual / seasonDaysPrior * seasonDaysCurrent * percent / 100 * seasonIndex);
    }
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

  if (seasonDaysCurrent !== 0) throw new Error("Los días del trimestre se utilizan únicamente para los ingresos a cuenta de 1T–3T.");
  if (seasonDaysAnnual === 0) {
    if (Math.abs(seasonIndex - 1) >= 0.000001) throw new Error("En 4T, sin temporada declarada, el índice Z debe ser 1.");
  } else if (seasonDaysAnnual < 1 || seasonDaysAnnual > 180 || !validIndex(seasonDaysAnnual)) {
    throw new Error("En 4T, los días de temporada del ejercicio deben estar entre 1 y 180 y el índice Z debe corresponder a su duración.");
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