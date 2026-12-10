import { calculateUsufructValuation } from "./usufruct-valuation.ts";

function expect(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + String(expected) + ", got " + String(actual));
}
function rejects(fn: () => unknown, label: string) {
  let rejected = false;
  try { fn(); } catch { rejected = true; }
  expect(rejected, true, label);
}
const value = 10000000n; // 100.000,00 EUR

Deno.test("temporary usufruct counts complete years, applies under-one-year minimum and 70 percent cap", () => {
  expect(calculateUsufructValuation({kind:"temporary",assetValue:value,durationMonths:1}).usufructPercent,2,"under one year");
  expect(calculateUsufructValuation({kind:"temporary",assetValue:value,durationMonths:23}).usufructPercent,2,"incomplete second year ignored");
  expect(calculateUsufructValuation({kind:"temporary",assetValue:value,durationMonths:24}).usufructPercent,4,"two complete years");
  expect(calculateUsufructValuation({kind:"temporary",assetValue:value,durationMonths:500}).usufructPercent,70,"70 percent cap");
});

Deno.test("life usufruct follows age percentage with 70 and 10 percent bounds", () => {
  expect(calculateUsufructValuation({kind:"life",assetValue:value,ageAtAcquisition:19}).usufructPercent,70,"under 20");
  expect(calculateUsufructValuation({kind:"life",assetValue:value,ageAtAcquisition:20}).usufructPercent,69,"age 20");
  expect(calculateUsufructValuation({kind:"life",assetValue:value,ageAtAcquisition:79}).usufructPercent,10,"minimum");
  expect(calculateUsufructValuation({kind:"life",assetValue:value,ageAtAcquisition:100}).usufructPercent,10,"minimum floor");
});

Deno.test("life plus fixed term selects the greater usufruct percentage", () => {
  expect(calculateUsufructValuation({kind:"life_with_term",assetValue:value,ageAtAcquisition:70,durationMonths:24}).usufructPercent,19,"life rule produces greater usufruct");
  expect(calculateUsufructValuation({kind:"life_with_term",assetValue:value,ageAtAcquisition:19,durationMonths:120}).usufructPercent,70,"70 percent cap");
});

Deno.test("bare ownership is the difference from the usufruct value in cents", () => {
  const result=calculateUsufructValuation({kind:"life",assetValue:value,ageAtAcquisition:50});
  expect(result.usufructValue,3900000n,"39 percent usufruct");
  expect(result.bareOwnershipValue,6100000n,"remaining bare ownership");
  expect(result.isTaxCalculation,false,"valuation is not tax");
});

Deno.test("legal person usufruct is capped at 60 percent including indeterminate duration", () => {
  expect(calculateUsufructValuation({kind:"legal_person",assetValue:value,durationMonths:600}).usufructPercent,60,"legal person cap");
  expect(calculateUsufructValuation({kind:"legal_person",assetValue:value,durationMonths:null}).usufructPercent,60,"indeterminate duration");
});

Deno.test("use and habitation rights apply usufruct rules to 75 percent of asset value", () => {
  const result=calculateUsufructValuation({kind:"use_habitation_life",assetValue:value,ageAtAcquisition:50});
  expect(result.valuationBase,7500000n,"75 percent base");
  expect(result.usufructPercent,39,"age percentage");
  expect(result.usufructValue,2925000n,"right value");
  expect(result.bareOwnershipValue,null,"use/habitation does not claim a bare-ownership valuation");
});

Deno.test("invalid values, durations and ages are rejected", () => {
  rejects(()=>calculateUsufructValuation({kind:"temporary",assetValue:-1n,durationMonths:12}),"negative asset value");
  rejects(()=>calculateUsufructValuation({kind:"temporary",assetValue:value,durationMonths:0}),"zero duration");
  rejects(()=>calculateUsufructValuation({kind:"life",assetValue:value,ageAtAcquisition:121}),"age over 120");
});
