import { calculateDifficultExpenses } from "../tax-rules.ts";

function assertEquals(actual: number, expected: number, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + expected + ", got " + actual);
}

Deno.test("2026 general rate is 10% in each quarter, capped at 3,000 euros", () => {
  for (const quarter of [1, 2, 3, 4]) {
    assertEquals(calculateDifficultExpenses(10000, 2026, quarter, false), 1000, "quarter " + quarter);
    assertEquals(calculateDifficultExpenses(40000, 2026, quarter, false), 3000, "cap quarter " + quarter);
  }
});

Deno.test("qualifying Ceuta activity uses 15% Q1-Q3 and 10% Q4 2026", () => {
  for (const quarter of [1, 2, 3]) {
    assertEquals(calculateDifficultExpenses(10000, 2026, quarter, true), 1500, "qualifying territory quarter " + quarter);
  }
  assertEquals(calculateDifficultExpenses(10000, 2026, 4, true), 1000, "qualifying territory Q4");
  assertEquals(calculateDifficultExpenses(40000, 2026, 4, true), 3000, "qualifying territory Q4 cap");
});

Deno.test("non-2026 years retain the existing 5% baseline and 2,000 euro cap", () => {
  assertEquals(calculateDifficultExpenses(10000, 2025, 1, false), 500, "baseline");
  assertEquals(calculateDifficultExpenses(50000, 2025, 4, false), 2000, "baseline cap");
});

Deno.test("invalid quarters and non-positive bases do not produce a deduction", () => {
  assertEquals(calculateDifficultExpenses(10000, 2026, 0, false), 0, "invalid quarter");
  assertEquals(calculateDifficultExpenses(0, 2026, 2, false), 0, "zero base");
  assertEquals(calculateDifficultExpenses(-100, 2026, 3, false), 0, "negative base");
});

Deno.test("Melilla uses the general 10% rate in 2026", () => {
  for (const quarter of [1, 2, 3, 4]) {
    assertEquals(calculateDifficultExpenses(10000, 2026, quarter, false), 1000, "Melilla general rate quarter " + quarter);
  }
});
