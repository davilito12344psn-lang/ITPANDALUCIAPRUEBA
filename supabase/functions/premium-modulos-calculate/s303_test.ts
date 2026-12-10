import { assertEquals, assertThrows } from "jsr:@std/assert";
import { calculateSimplifiedVat } from "./s303.ts";

const base = {
  annual: 6092.74, percent: 4, seasonIndex: 1, currentInput: 0,
  paid: 0, minimum: 0, foreignRefund: 0, regularization: 0, investmentInput: 0,
  intraCommunityQuota: 0, fixedAssetOutputQuota: 0, reverseChargeQuota: 0,
};

Deno.test("1T-3T: ingreso a cuenta por módulos, sin restar cuotas corrientes", () => {
  const result = calculateSimplifiedVat({ ...base, period: 1 });
  assertEquals(result.quarterlyAdvance, 243.71);
  assertEquals(result.amount, 243.71);
});

Deno.test("1T-3T: aplica índice de temporada al ingreso a cuenta", () => {
  const result = calculateSimplifiedVat({ ...base, period: 2, seasonIndex: 1.25 });
  assertEquals(result.quarterlyAdvance, 304.64);
  assertEquals(result.amount, 304.64);
});

Deno.test("1T-3T: las cuotas de activos fijos se deducen aparte", () => {
  const result = calculateSimplifiedVat({ ...base, period: 3, investmentInput: 8400 });
  assertEquals(result.amount, -8156.29);
});

Deno.test("1T-3T: rechaza introducir cuotas corrientes o pagos previos en el ingreso a cuenta", () => {
  assertThrows(() => calculateSimplifiedVat({ ...base, period: 2, currentInput: 2520 }));
});

Deno.test("4T: calcula el 1% de difícil justificación, mínimo, pagos y activo fijo", () => {
  const result = calculateSimplifiedVat({
    ...base, period: 4, currentInput: 2520, paid: 731.13,
    minimum: 609.27, investmentInput: 8400,
  });
  assertEquals(result.difficultJustification, 60.93);
  assertEquals(result.currentOperationsResult, 3511.81);
  assertEquals(result.derivedQuota, 3511.81);
  assertEquals(result.amount, -5619.32);
});

Deno.test("4T: aplica la cuota mínima cuando la diferencia corriente queda por debajo", () => {
  const result = calculateSimplifiedVat({ ...base, period: 4, currentInput: 7000, minimum: 609.27 });
  assertEquals(result.derivedQuota, 609.27);
  assertEquals(result.amount, 609.27);
});

Deno.test("4T: aplica índice de temporada al mayor entre I y L", () => {
  const result = calculateSimplifiedVat({
    ...base, period: 4, seasonIndex: 1.25, currentInput: 2520,
    paid: 731.13, minimum: 609.27, investmentInput: 8400,
  });
  assertEquals(result.derivedQuota, 4389.76);
  assertEquals(result.amount, -4741.37);
});

Deno.test("añade casillas 51, 52 y 53 y resta regularización deducible de bienes de inversión", () => {
  const result = calculateSimplifiedVat({
    ...base, period: 4, minimum: 609.27, regularization: 25, investmentInput: 100,
    intraCommunityQuota: 30, fixedAssetOutputQuota: 40, reverseChargeQuota: 50,
  });
  assertEquals(result.amount, 6026.81);
});

Deno.test("4T: las devoluciones extranjeras incrementan la cuota mínima antes del índice Z", () => {
  const result = calculateSimplifiedVat({
    ...base, period: 4, currentInput: 7000, minimum: 609.27, foreignRefund: 100,
  });
  assertEquals(result.derivedQuota, 709.27);
  assertEquals(result.amount, 709.27);
});
