import { n, divRound, asEuros, tariff } from "./money.ts";

function assertEquals(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) {
    throw new Error(label + ": expected " + String(expected) + ", received " + String(actual));
  }
}

Deno.test("decimal to cents conversion", () => {
  assertEquals(n(0.01, "test"), 1n, "0.01 EUR");
  assertEquals(n(0.005, "test"), 1n, "half-cent rounds up");
  assertEquals(n(5000.01, "test"), 500001n, "5,000.01 EUR");
  assertEquals(n(1.234e2, "test"), 12340n, "scientific notation");
  assertEquals(n(1.239e-2, "test"), 1n, "sub-cent half-up rounding");
  let rejected = false;
  try { n(-0.01, "test"); } catch { rejected = true; }
  assertEquals(rejected, true, "negative amount rejected");
});

Deno.test("Andalusian tariff thresholds", () => {
  const cases: Array<[number, bigint]> = [
    [8000, 56000n],
    [9000, 64000n],
    [15000, 112000n],
    [30000, 262000n],
    [50000, 502000n],
    [70000, 782000n],
    [100000, 1262000n],
    [150000, 2162000n],
    [200000, 3162000n],
    [400000, 7562000n],
    [800000, 17162000n],
    [900000, 19762000n],
  ];
  for (const [base, expected] of cases) {
    assertEquals(tariff(n(base, "base")), expected, "tariff at " + base);
  }
});

Deno.test("individual share and coefficients use integer cents", () => {
  const mass = n(123456.78, "mass");
  const share = n(33.33, "share", 100);
  assertEquals(asEuros(divRound(mass * share, 10000n)), 41148.14, "33.33 percent share");
  const gross = tariff(n(9000, "base"));
  const beforeBonus = divRound(gross * 15n, 10n);
  assertEquals(asEuros(beforeBonus), 960, "1.5 coefficient");
  assertEquals(asEuros(divRound(beforeBonus, 100n)), 9.6, "99 percent bonus");
});

Deno.test("tariff remains monotonic around every bracket boundary", () => {
  const boundaries = [8000, 15000, 30000, 50000, 70000, 100000, 150000, 200000, 400000, 800000];
  for (const boundary of boundaries) {
    const below = tariff(n(Number((boundary - 0.01).toFixed(2)), "below"));
    const at = tariff(n(boundary, "at"));
    const above = tariff(n(Number((boundary + 0.01).toFixed(2)), "above"));
    if (!(below <= at && at <= above)) {
      throw new Error("Non-monotonic tariff at " + boundary);
    }
  }
});
