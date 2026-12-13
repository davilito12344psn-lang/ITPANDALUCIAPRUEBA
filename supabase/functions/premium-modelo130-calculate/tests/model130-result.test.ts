import { calculateModel130Result, roundModel130Money } from "../model130-result.ts";

Deno.test("Modelo 130: agricultural section uses quarter withholding and no prior positive payments", () => {
  const result = calculateModel130Result({
    installment: 200,
    withholding: 100,
    priorPayments: 0,
    lowIncomeReduction: 0,
    previousNegative: 50,
  });
  if (result.box12 !== 100 || result.amount !== 50 || result.previousApplied !== 50) {
    throw new Error("Agricultural quarterly result must subtract same-quarter withholding and prior negative balance only.");
  }
});

Deno.test("Modelo 130: prior negative results apply only against a positive current result and are capped", () => {
  const negativeCurrent = calculateModel130Result({
    installment: 50,
    withholding: 100,
    priorPayments: 0,
    lowIncomeReduction: 75,
    previousNegative: 80,
  });
  if (negativeCurrent.rawBox12 !== -50 || negativeCurrent.box12 !== 0 ||
      negativeCurrent.box14 !== -75 || negativeCurrent.amount !== -75 ||
      negativeCurrent.previousApplied !== 0 || negativeCurrent.previousRemaining !== 80) {
    throw new Error("A negative box 12 must be recorded as zero; the low-income reduction remains separate and cannot consume prior negative results.");
  }
  const capped = calculateModel130Result({
    installment: 100,
    withholding: 0,
    priorPayments: 0,
    lowIncomeReduction: 0,
    previousNegative: 200,
  });
  if (capped.amount !== 0 || capped.previousApplied !== 100 || capped.previousRemaining !== 100) {
    throw new Error("Prior negative results must not exceed the positive current amount.");
  }
});

Deno.test("Modelo 130: direct activity subtracts prior positive payments and withholding", () => {
  const result = calculateModel130Result({
    installment: 2000,
    withholding: 100,
    priorPayments: 500,
    lowIncomeReduction: 50,
    previousNegative: 200,
  });
  if (result.box12 !== 1400 || result.box14 !== 1350 || result.amount !== 1150) {
    throw new Error("Direct-estimation payment must follow boxes 04, 05, 06, 12, 13, 14 and 15.");
  }
});

Deno.test("Modelo 130: monetary boxes are rounded to cents at each stage", () => {
  const result = calculateModel130Result({
    installment: 10.005,
    withholding: 0,
    priorPayments: 0,
    lowIncomeReduction: 0,
    previousNegative: 0,
  });
  if (result.box12 !== 10.01 || result.amount !== 10.01) {
    throw new Error("Modelo 130 monetary amounts must be rounded to cents before subsequent boxes.");
  }
});

Deno.test("Modelo 130: negative monetary values round symmetrically to cents", () => {
  if (roundModel130Money(-10.005) !== -10.01) {
    throw new Error("Negative amounts must round symmetrically to two decimal places.");
  }
});

Deno.test("Modelo 130: negative casilla 12 is recorded as zero before the low-income reduction", () => {
  const result = calculateModel130Result({
    installment: 0,
    withholding: 100,
    priorPayments: 0,
    lowIncomeReduction: 0,
    previousNegative: 0,
  });
  if (result.rawBox12 !== -100 || result.box12 !== 0 || result.amount !== 0) {
    throw new Error("Casilla 12 cannot be negative; the official form requires zero.");
  }
});
