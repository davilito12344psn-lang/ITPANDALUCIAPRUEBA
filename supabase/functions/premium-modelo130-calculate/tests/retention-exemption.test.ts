import { qualifiesForProfessionalRetentionExemption } from "../retention-exemption.ts";

Deno.test("70% withholding exemption applies only to professional, non-agricultural activities", () => {
  const cases: Array<[boolean, boolean, number, boolean]> = [
    [false, true, 70, true],
    [false, true, 100, true],
    [false, true, 69.99, false],
    [false, false, 100, false],
    [true, true, 100, false],
    [true, false, 70, false],
  ];
  for (const [agricultural, professional, rate, expected] of cases) {
    const actual = qualifiesForProfessionalRetentionExemption(agricultural, professional, rate);
    if (actual !== expected) {
      throw new Error(`Unexpected exemption result for agricultural=${agricultural}, professional=${professional}, rate=${rate}: expected ${expected}, got ${actual}`);
    }
  }
});
