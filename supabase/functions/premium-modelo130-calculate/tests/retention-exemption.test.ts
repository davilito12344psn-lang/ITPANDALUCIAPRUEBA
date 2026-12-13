import { qualifiesForRetentionExemption } from "../retention-exemption.ts";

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
