function assertEquals(actual: unknown, expected: unknown): void { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("Expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual)); }
function assertThrows(fn: () => unknown): void { let thrown = false; try { fn(); } catch { thrown = true; } if (!thrown) throw new Error("Expected function to throw"); }
function assertNear(actual: number, expected: number, epsilon = 0.000001): void { if (Math.abs(actual - expected) > epsilon) throw new Error("Expected approximately " + expected + ", got " + actual); }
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

import { progressive, workReduction } from "../supabase/functions/premium-irpf-calculate/calculations.ts";
import { tariff as isdTariff } from "../supabase/functions/premium-isd-calculate/calculations.ts";

Deno.test("IRPF progressive scale uses marginal bands and exact boundaries", () => {
  const scale: [number, number][] = [[10000, 0.1], [20000, 0.2], [Infinity, 0.3]];
  assertEquals(progressive(0, scale), 0);
  assertEquals(progressive(10000, scale), 1000);
  assertEquals(progressive(15000, scale), 2000);
  assertEquals(progressive(20000, scale), 3000);
  assertEquals(progressive(25000, scale), 4500);
  assertThrows(() => progressive(-1, scale));
  assertThrows(() => progressive(Number.NaN, scale));
});

Deno.test("IRPF work-income reduction respects statutory income boundaries", () => {
  assertEquals(workReduction(14852), 7302);
  assertNear(workReduction(17673.52), 2364.34);
  assertEquals(workReduction(19747.5), 0);
  assertEquals(workReduction(20000), 0);
  assertThrows(() => workReduction(-0.01));
  assertThrows(() => workReduction(Number.POSITIVE_INFINITY));
});

Deno.test("Andalusian ISD tariff uses progressive brackets and exact boundaries", () => {
  assertEquals(isdTariff(0), 0);
  assertEquals(isdTariff(8000), 560);
  assertEquals(isdTariff(15000), 1120);
  assertEquals(isdTariff(30000), 2620);
  assertEquals(isdTariff(50000), 5020);
  assertEquals(isdTariff(50001), 5020.12);
  assertThrows(() => isdTariff(-1));
  assertThrows(() => isdTariff(Number.NaN));
});

import { calculateModel202 } from "../supabase/functions/premium-modelo202-calculate/calculations.ts";

Deno.test("Modelo 202 applies 5/7 rounded down below large-company threshold", () => {
  const result = calculateModel202({turnover:9999999,base:100000,rate:25,credits:1000,withheld:500,prior:1000,accounting:10000});
  assertEquals(result.highTurnover, false);
  assertEquals(result.ratePercent, 17);
  assertEquals(result.gross, 17000);
  assertEquals(result.afterBonifications, 15500);
  assertEquals(result.percentagePayment, 14500);
  assertEquals(result.minimumPayment, 0);
  assertEquals(result.due, 14500);
});

Deno.test("Modelo 202 applies 19/20 rounded up and the 23 percent minimum at ten million", () => {
  const result = calculateModel202({turnover:10000000,base:100000,rate:25,credits:0,withheld:0,prior:1000,accounting:10000});
  assertEquals(result.highTurnover, true);
  assertEquals(result.ratePercent, 24);
  assertEquals(result.gross, 24000);
  assertEquals(result.percentagePayment, 23000);
  assertEquals(result.minimumPayment, 1300);
  assertEquals(result.due, 23000);
  const minimumWins = calculateModel202({turnover:10000000,base:1000,rate:25,credits:0,withheld:0,prior:0,accounting:10000});
  assertEquals(minimumWins.due, 2300);
});
