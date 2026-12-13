import { qualifiesForRetentionExemption, qualifiesFor2027NoPayment } from "../retention-exemption.ts";

Deno.test("70% withholding exemption: professional, agricultural, livestock and forestry only", () => {
  const cases: Array<[string, boolean, number, boolean]> = [
    ["direct", true, 70, true],
    ["direct", true, 100, true],
    ["direct", true, 69.99, false],
    ["direct", false, 100, false],
    ["agri", false, 70, true],
    ["agri", false, 100, true],
    ["fishery", false, 100, false],
    ["fishery", true, 100, false],
  ];
  for (const [activity, professional, rate, expected] of cases) {
    const actual = qualifiesForRetentionExemption(activity, professional, rate);
    if (actual !== expected) {
      throw new Error("Unexpected exemption result for activity=" + activity + ", professional=" + professional + ", rate=" + rate);
    }
  }
});


Deno.test("2027 Modelo 130 exemption: requires turnover below 85,000 and negative differential covering all prior payments", () => {
  const cases: Array<[number, number, number, boolean]> = [
    [84999.99, -500, 500, true],
    [85000, -500, 500, false],
    [90000, -1000, 100, false],
    [84999, -499.99, 500, false],
    [84999, -700, 500, true],
    [84999, 0, 0, false],
    [84999, -100, 0, true],
  ];
  for (const [turnover, differential, payments, expected] of cases) {
    const actual = qualifiesFor2027NoPayment(turnover, differential, payments);
    if (actual !== expected) {
      throw new Error("Unexpected 2027 exemption for turnover=" + turnover +
        ", differential=" + differential + ", payments=" + payments);
    }
  }
});
