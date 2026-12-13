function assertEquals(actual: unknown, expected: unknown): void { if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("Expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual)); }
function assertThrows(fn: () => unknown): void { let thrown = false; try { fn(); } catch { thrown = true; } if (!thrown) throw new Error("Expected function to throw"); }
function assertNear(actual: number, expected: number, epsilon = 0.000001): void { if (Math.abs(actual - expected) > epsilon) throw new Error("Expected approximately " + expected + ", got " + actual); }
function assertExists<T>(value: T | undefined): asserts value is T { if (value === undefined) throw new Error("Expected value to exist"); }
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
  assertExists(result.thirdParties);
  assertEquals(result.thirdParties.map(x=>x.exceedsGeneralThreshold), [false,false,true]);
});

Deno.test("Modelo 720 flags new block only above 50,000 euros", () => {
  const result = calc("modelo720", {bankEnd:50000,bankAverage:10000,previousBank:0,assets:50001,previousAssets:0,property:0,previousProperty:0});
  assertExists(result.blocks);
  assertEquals(result.blocks[0].result, "No supera 50.000 €");
  assertEquals(result.blocks[1].result, "Supera 50.000 €: posible obligación inicial");
});

Deno.test("Modelo 349 detects monthly threshold crossing and no-activity cases", () => {
  const crossed = calc("modelo349", {previousQuarters:[0,0,0,0],currentMonths:[20000,20000,15000]});
  assertExists(crossed.result);
  assertEquals(crossed.result.includes("mes 3"), true);
  const prior = calc("modelo349", {previousQuarters:[0,50001,0,0],currentMonths:[100,100,100]});
  assertExists(prior.result);
  assertEquals(prior.result.includes("periodicidad mensual"), true);
  const empty = calc("modelo349", {previousQuarters:[0,0,0,0],currentMonths:[0,0,0]});
  assertExists(empty.result);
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
  assertEquals(isdTariff(50001), 5020.14);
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

import { calculateModel130Core } from "../supabase/functions/premium-modelo130-calculate/calculations.ts";
import { calculateSimplifiedVat, calculateModuleAnnual } from "../supabase/functions/premium-modulos-calculate/calculations.ts";
import { calculateSociedades } from "../supabase/functions/premium-sociedades-calculate/calculations.ts";

Deno.test("Modelo 130 direct activity calculates net base, 20 percent payment and deductions", () => {
 const r=calculateModel130Core({year:2026,quarter:1,activity:"direct",method:"normal",income:20000,expenses:5000,extra:1000,agriIncome:0,agriWithheld:0,withheldInput:500,paid:300,previous:0,prevNet:0,prevNetProvided:false,retentionRate:0,turnoverForThreshold:0,home:0,ceuta:false,palma:false});
 assertEquals(r.gross,20000); assertEquals(r.net,14000); assertEquals(r.installment,2800); assertEquals(r.amount,2000);
});
Deno.test("Modelo 130 simplified direct activity caps difficult-to-justify expenses and Q4 2026 rule", () => {
 const q1=calculateModel130Core({year:2026,quarter:1,activity:"direct",method:"simplified",income:100000,expenses:0,extra:0,agriIncome:0,agriWithheld:0,withheldInput:0,paid:0,previous:0,prevNet:0,prevNetProvided:false,retentionRate:0,turnoverForThreshold:0,home:0,ceuta:false,palma:false});
 assertEquals(q1.difficult,2000); assertEquals(q1.installment,19600);
 const q4=calculateModel130Core({year:2026,quarter:4,activity:"direct",method:"simplified",income:100000,expenses:0,extra:0,agriIncome:0,agriWithheld:0,withheldInput:0,paid:0,previous:0,prevNet:0,prevNetProvided:false,retentionRate:0,turnoverForThreshold:0,home:0,ceuta:false,palma:false});
 assertEquals(q4.difficult,3000); assertEquals(q4.installment,19400);
});
Deno.test("Modelo 130 agricultural activity uses 2 percent and aggregates withholding", () => {
 const r=calculateModel130Core({year:2026,quarter:2,activity:"agri",method:"normal",income:0,expenses:0,extra:0,agriIncome:50000,agriWithheld:400,withheldInput:100,paid:0,previous:0,prevNet:0,prevNetProvided:false,retentionRate:0,turnoverForThreshold:0,home:0,ceuta:false,palma:false});
 assertEquals(r.net,1000); assertEquals(r.withheld,500); assertEquals(r.amount,500);
});
Deno.test("Modelo 130 home deduction cannot exceed positive pre-home result", () => {
 const r=calculateModel130Core({year:2026,quarter:1,activity:"direct",method:"normal",income:1000,expenses:0,extra:0,agriIncome:0,agriWithheld:0,withheldInput:500,paid:0,previous:0,prevNet:0,prevNetProvided:false,retentionRate:0,turnoverForThreshold:0,home:9999,ceuta:false,palma:false});
 assertEquals(r.homeApplied,0); assertEquals(r.amount,-300);
});
Deno.test("Simplified VAT quarterly and final-quarter arithmetic uses same production helper", () => {
 assertEquals(calculateSimplifiedVat({period:1,annual:10000,percent:20,deductible:500,paid:0,minimum:0,adjust:50}),1550);
 assertEquals(calculateSimplifiedVat({period:4,annual:10000,percent:20,deductible:500,paid:1000,minimum:2000,adjust:50}),8550);
});
Deno.test("Module annual calculation applies activity-specific reductions and ignores forest amortization", () => {
 const agri=calculateModuleAnnual({year:2026,activity:"agri",prior:10000,amortization:1000,index:1,diesel:1000,fertilizer:500});
 assertEquals(agri.diesel,350); assertEquals(agri.fertilizer,75); assertEquals(agri.amort,1000); assertEquals(agri.result,7717.5);
 const forest=calculateModuleAnnual({year:2026,activity:"forest",prior:10000,amortization:500,index:1,diesel:0,fertilizer:0});
 assertEquals(forest.amort,0); assertEquals(forest.amortIgnored,true); assertEquals(forest.result,9000);
});
Deno.test("Sociedades calculation reconciles taxable base, credits and payments", () => {
 const r=calculateSociedades({accountingResult:100000,increases:10000,decreases:5000,reserve:5000,losses:10000,turnover:500000,months:12,rateType:"general",credits:2000,withheld:1000,installments:3000});
 assertEquals(r.preBase,105000); assertEquals(r.taxableBase,90000); assertEquals(r.gross,22500); assertEquals(r.creditsApplied,2000); assertEquals(r.liquid,20500); assertEquals(r.balance,16500);
});
Deno.test("Sociedades rejects losses above the computed general limit and invalid rate", () => {
 assertThrows(()=>calculateSociedades({accountingResult:2000000,increases:0,decreases:0,reserve:0,losses:1500000,turnover:500000,months:12,rateType:"general",credits:0,withheld:0,installments:0}));
 assertThrows(()=>calculateSociedades({accountingResult:100000,increases:0,decreases:0,reserve:0,losses:0,turnover:500000,months:12,rateType:"manual",manualRate:40,credits:0,withheld:0,installments:0}));
});

import { calculateModel303Totals } from "../supabase/functions/premium-modelo303-calculate/calculations.ts";
Deno.test("Modelo 303 reconciles output VAT, deductible VAT, territory, carry-forward and final result", () => {
 const r=calculateModel303Totals({output:[210,100,40],input:[105,20,10],territoryPercent:80,carry:50,importPending:10,art80Adjustment:5,annualAdjustment:2});
 assertEquals(r.outputTotal,350); assertEquals(r.inputTotal,135); assertEquals(r.generalResult,215); assertEquals(r.total64,220); assertEquals(r.attributedResult,176); assertEquals(r.carryApplied,50); assertEquals(r.carryRemaining,0); assertEquals(r.result69,138); assertEquals(r.result,138);
});
Deno.test("Modelo 303 does not apply excess carry-forward beyond positive attributed result and import pending", () => {
 const r=calculateModel303Totals({output:[0],input:[100],territoryPercent:100,carry:500,importPending:0,art80Adjustment:0,annualAdjustment:0});
 assertEquals(r.carryApplied,0); assertEquals(r.carryRemaining,500); assertEquals(r.result,-100);
});
