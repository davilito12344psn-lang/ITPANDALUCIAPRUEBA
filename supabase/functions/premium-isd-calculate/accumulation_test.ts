import { calculateAccumulatedTax } from "./accumulation.ts";

Deno.test("article 30 applies the theoretical average rate only to the current taxable base", () => {
  const result = calculateAccumulatedTax({
    currentTaxableBase: 60_000_000n,
    priorTaxableBases: [60_000_000n],
    group: "III",
  });
  if (result.theoreticalTaxableBase !== 120_000_000n) throw new Error("Theoretical base must include current and prior taxable bases.");
  if (result.theoreticalGrossQuota !== 27_562_000n) throw new Error("Incorrect Andalusian theoretical tariff quota.");
  if (result.theoreticalTaxQuota !== 41_343_000n) throw new Error("The kinship coefficient must be applied to the theoretical quota.");
  if (result.effectiveRateBasisPoints !== 3445n) throw new Error("Expected an effective rate of 34.45%.");
  if (result.currentTaxQuota !== 20_670_000n) throw new Error("The effective rate must apply only to the current acquisition.");
});

Deno.test("group I and II coefficient is one; group IV coefficient is 1.9", () => {
  const groupI = calculateAccumulatedTax({ currentTaxableBase: 100_000n, priorTaxableBases: [100_000n], group: "I" });
  const groupIV = calculateAccumulatedTax({ currentTaxableBase: 100_000n, priorTaxableBases: [100_000n], group: "IV" });
  if (groupI.coefficientTenths !== 10n || groupIV.coefficientTenths !== 19n) throw new Error("Incorrect Andalusian kinship coefficient.");
});

Deno.test("the effective rate is rounded to two percentage decimals before applying it", () => {
  const result = calculateAccumulatedTax({ currentTaxableBase: 123_456n, priorTaxableBases: [234_567n], group: "IV" });
  const expectedRate = (result.theoreticalTaxQuota * 10000n + result.theoreticalTaxableBase / 2n) / result.theoreticalTaxableBase;
  if (result.effectiveRateBasisPoints !== expectedRate) throw new Error("Effective rate precision does not match two-decimal percentage rounding.");
});

Deno.test("zero prior taxable base is allowed when a previous acquisition was fully reduced", () => {
  const result = calculateAccumulatedTax({ currentTaxableBase: 100_000n, priorTaxableBases: [0n], group: "II" });
  if (result.priorTaxableBase !== 0n || result.theoreticalTaxableBase !== 100_000n) throw new Error("Zero prior liquidable base should remain explicit and valid.");
});

Deno.test("zero current taxable base yields zero current quota when earlier taxable base exists", () => {
  const result = calculateAccumulatedTax({ currentTaxableBase: 0n, priorTaxableBases: [100_000n], group: "II" });
  if (result.currentTaxQuota !== 0n) throw new Error("A zero current taxable base must not create a current tax quota.");
});

Deno.test("invalid or absent accumulation inputs are rejected", () => {
  const invalid = [
    () => calculateAccumulatedTax({ currentTaxableBase: 1n, priorTaxableBases: [], group: "I" }),
    () => calculateAccumulatedTax({ currentTaxableBase: 1n, priorTaxableBases: [-1n], group: "I" }),
  ];
  for (const run of invalid) {
    let rejected = false;
    try { run(); } catch { rejected = true; }
    if (!rejected) throw new Error("Invalid accumulation input was accepted.");
  }
});

Deno.test("matches the Junta de Andalucía accumulation example: 45,000 EUR at 9.82 percent on the last 15,000 EUR", () => {
  const result = calculateAccumulatedTax({
    currentTaxableBase: 1_500_000n,
    priorTaxableBases: [1_000_000n, 2_000_000n],
    group: "II",
  });
  if (result.theoreticalTaxableBase !== 4_500_000n) throw new Error("Expected 45,000 EUR theoretical taxable base.");
  if (result.theoreticalTaxQuota !== 442_000n) throw new Error("Expected 4,420 EUR theoretical tax quota.");
  if (result.effectiveRateBasisPoints !== 982n) throw new Error("Expected rounded TME of 9.82 percent.");
  if (result.currentTaxQuota !== 147_300n) throw new Error("Expected 1,473 EUR current quota before bonus.");
});
