function assertEquals(actual: unknown, expected: unknown): void { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("Expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual)); }
function assertThrows(fn: () => unknown): void { let thrown = false; try { fn(); } catch { thrown = true; } if (!thrown) throw new Error("Expected function to throw"); }
import { calc } from "../supabase/functions/premium-complementary-models-calculate/calculations.ts";

Deno.test("Modelo 111 sums bases, withholdings and effective rate", () => {
  const result = calc("modelo111", {workBase:100,profBase:200,otherBase:50,workRetention:19,profRetention:30,otherRetention:5});
  assertEquals(result.base, 350);
  assertEquals(result.retentions, 54);
  assertEquals(result.effectiveRate, 15.43);
});

Deno.test("Modelo 115 calculates withholding, adjustments and exemption", () => {
  const result = calc("modelo115", {base:1000,rate:19,adjustments:20});
  assertEquals(result.grossRetention, 190);
  assertEquals(result.amountDue, 170);
  const exempt = calc("modelo115", {base:1000,rate:19,adjustments:0,exempt:true});
  assertEquals(exempt.grossRetention, 0);
  assertEquals(exempt.amountDue, 0);
});

Deno.test("Modelo 180 requires four quarters and aggregates correctly", () => {
  const result = calc("modelo180", {bases:[100,200,300,400],retentions:[19,38,57,76]});
  assertEquals(result.annualBase, 1000);
  assertEquals(result.annualRetentions, 190);
  assertThrows(() => calc("modelo180", {bases:[100,200,300],retentions:[19,38,57]}));
});

Deno.test("Modelo 190 counts must be integers and totals reconcile", () => {
  const result = calc("modelo190", {workCount:2,workBase:1000,workRetention:100,profCount:1,profBase:500,profRetention:75});
  assertEquals(result.totalBase, 1500);
  assertEquals(result.totalRetentions, 175);
  assertThrows(() => calc("modelo190", {workCount:1.5,workBase:1000,workRetention:100,profCount:1,profBase:500,profRetention:75}));
});

Deno.test("Modelo 390 reconciles annual VAT result with Model 303 payments", () => {
  const result = calc("modelo390", {output:100,input:30,paid:55,carry:10});
  assertEquals(result.annualBasicResult, 60);
  assertEquals(result.reconciliationDifference, 5);
});

Deno.test("Modelo 347 applies strict general threshold comparison", () => {
  const result = calc("modelo347", {amounts:[3005.05,3005.06,3005.07]});
  assertEquals(result.thirdParties.map(x=>x.exceedsGeneralThreshold), [false,false,true]);
});

Deno.test("Modelo 720 flags new block only above 50,000 euros", () => {
  const result = calc("modelo720", {bankEnd:50000,bankAverage:10000,previousBank:0,assets:50001,previousAssets:0,property:0,previousProperty:0});
  assertEquals(result.blocks[0].result, "No supera 50.000 €");
  assertEquals(result.blocks[1].result, "Supera 50.000 €: posible obligación inicial");
});

Deno.test("Modelo 349 detects monthly threshold crossing and no-activity cases", () => {
  const crossed = calc("modelo349", {previousQuarters:[0,0,0,0],currentMonths:[20000,20000,15000]});
  assertEquals(crossed.result.includes("mes 3"), true);
  const prior = calc("modelo349", {previousQuarters:[0,50001,0,0],currentMonths:[100,100,100]});
  assertEquals(prior.result.includes("periodicidad mensual"), true);
  const empty = calc("modelo349", {previousQuarters:[0,0,0,0],currentMonths:[0,0,0]});
  assertEquals(empty.result.includes("no se presenta"), true);
});

Deno.test("All complementary models reject unknown module keys", () => {
  assertThrows(() => calc("modelo999", {}));
});
