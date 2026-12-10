import { calculateDifficultExpenses } from "../tax-rules.ts";

function assertEquals(actual: number, expected: number, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + expected + ", got " + actual);
}

Deno.test("2026 Q1-Q3 retain the 5% baseline for general activities", () => {
  for (const quarter of [1, 2, 3]) {
    assertEquals(calculateDifficultExpenses(10000, 2026, quarter, false), 500, "general quarter " + quarter);
    assertEquals(calculateDifficultExpenses(50000, 2026, quarter, false), 2000, "general cap quarter " + quarter);
  }
});

Deno.test("2026 Q4 uses the increased 10% general rate and 3,000 euro cap", () => {
  assertEquals(calculateDifficultExpenses(10000, 2026, 4, false), 1000, "general Q4");
  assertEquals(calculateDifficultExpenses(40000, 2026, 4, false), 3000, "general Q4 cap");
});

Deno.test("qualifying Ceuta activity uses the 5% baseline in Q1-Q3 and 15% in Q4", () => {
  for (const quarter of [1, 2, 3]) {
    assertEquals(calculateDifficultExpenses(10000, 2026, quarter, true), 500, "Ceuta baseline quarter " + quarter);
  }
  assertEquals(calculateDifficultExpenses(10000, 2026, 4, true), 1500, "Ceuta Q4");
  assertEquals(calculateDifficultExpenses(40000, 2026, 4, true), 3000, "Ceuta Q4 cap");
});

Deno.test("Melilla uses the general rate and is not treated as Ceuta", () => {
  for (const quarter of [1, 2, 3]) {
    assertEquals(calculateDifficultExpenses(10000, 2026, quarter, false), 500, "Melilla Q" + quarter);
  }
  assertEquals(calculateDifficultExpenses(10000, 2026, 4, false), 1000, "Melilla Q4");
});

Deno.test("other years retain the existing 5% baseline and 2,000 euro cap", () => {
  assertEquals(calculateDifficultExpenses(10000, 2025, 1, false), 500, "baseline");
  assertEquals(calculateDifficultExpenses(50000, 2027, 4, false), 2000, "baseline cap");
});

Deno.test("invalid quarters and non-positive bases do not produce a deduction", () => {
  assertEquals(calculateDifficultExpenses(10000, 2026, 0, false), 0, "invalid quarter");
  assertEquals(calculateDifficultExpenses(0, 2026, 2, false), 0, "zero base");
  assertEquals(calculateDifficultExpenses(-100, 2026, 3, false), 0, "negative base");
});
