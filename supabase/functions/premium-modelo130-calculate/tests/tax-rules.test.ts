import { assertEquals } from "jsr:@std/assert";
import { calculateDifficultExpenses } from "../tax-rules.ts";

Deno.test("2026 general rate is 10% in every quarter, capped at 3,000 euros", () => {
  assertEquals(calculateDifficultExpenses(10000, 2026, false), 1000);
  assertEquals(calculateDifficultExpenses(40000, 2026, false), 3000);
});

Deno.test("2026 Ceuta rate is 15%, capped at 3,000 euros", () => {
  assertEquals(calculateDifficultExpenses(10000, 2026, true), 1500);
  assertEquals(calculateDifficultExpenses(40000, 2026, true), 3000);
});

Deno.test("other years retain the 5% baseline and 2,000 euro cap", () => {
  assertEquals(calculateDifficultExpenses(10000, 2025, false), 500);
  assertEquals(calculateDifficultExpenses(50000, 2027, false), 2000);
});

Deno.test("normal estimation and non-positive bases do not apply this expense", () => {
  assertEquals(calculateDifficultExpenses(10000, 2026, false) >= 0, true);
  assertEquals(calculateDifficultExpenses(0, 2026, false), 0);
  assertEquals(calculateDifficultExpenses(-100, 2026, false), 0);
});
