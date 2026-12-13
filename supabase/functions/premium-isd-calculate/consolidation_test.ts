import { calculateStandardConsolidation, type StandardConsolidationInput } from "./consolidation.ts";
function expect(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + String(expected) + ", got " + String(actual));
}
function base(overrides: Partial<StandardConsolidationInput> = {}): StandardConsolidationInput {
  return {
    initialTitle:"inheritance",extinctionCause:"death",originalUsufructValue:3900000n,
    unusedReduction:1000000n,effectiveAverageRateBasisPoints:1250n,
    initialDeclarationReference:"650-2024-001",initialDeclarationDate:"2024-04-01",constitutionDate:"2024-01-15",
    extinctionDate:"2026-11-15",firstBareOwner:true,singleUsufruct:true,
    bareOwnershipTransferred:false,acceptedUsufructRenounced:false,
    legalPersonUsufruct:false,jointSpouseUsufruct:false,lastSurvivingSpouseDied:false,
    originalUsufructValueReviewed:true,unusedReductionReviewed:true,effectiveAverageRateReviewed:true,initialDeclarationReviewed:true,
    ...overrides,
  };
}
function rejects(fn:()=>unknown,label:string){let rejected=false;try{fn();}catch{rejected=true;}expect(rejected,true,label);}

Deno.test("standard inheritance consolidation applies the original usufruct value less unused reduction at the stored TME",()=>{
  const result=calculateStandardConsolidation(base());
  expect(result.consolidationTaxableAmount,2900000n,"taxable consolidation amount");
  expect(result.estimatedQuota,362500n,"estimated quota at 12.5 percent");
  expect(result.isFinalLiquidation,false,"not a final tax return");
});

Deno.test("gift title can use the narrow ISD consolidation route",()=>{
  expect(calculateStandardConsolidation(base({initialTitle:"gift"})).estimatedQuota,362500n,"gift consolidation");
});

Deno.test("onerous initial title is rejected from ISD consolidation",()=>{
  rejects(()=>calculateStandardConsolidation(base({initialTitle:"onerous"})),"onerous title");
});

Deno.test("non-standard causes and second bare owners are rejected",()=>{
  rejects(()=>calculateStandardConsolidation(base({extinctionCause:"other"})),"other extinction cause");
  rejects(()=>calculateStandardConsolidation(base({firstBareOwner:false})),"second bare owner");
  rejects(()=>calculateStandardConsolidation(base({bareOwnershipTransferred:true})),"intermediate transfer");
  rejects(()=>calculateStandardConsolidation(base({acceptedUsufructRenounced:true})),"accepted usufruct renunciation");
  rejects(()=>calculateStandardConsolidation(base({legalPersonUsufruct:true})),"legal person usufruct");
});

Deno.test("successive or joint usufructs require their special rules",()=>{
  rejects(()=>calculateStandardConsolidation(base({singleUsufruct:false})),"successive usufruct");
  rejects(()=>calculateStandardConsolidation(base({jointSpouseUsufruct:true})),"joint spouse before last death");
  const valid=calculateStandardConsolidation(base({jointSpouseUsufruct:true,lastSurvivingSpouseDied:true}));
  expect(valid.estimatedQuota,362500n,"joint spouse after last death");
});

Deno.test("term expiry is accepted only in the ordinary first bare owner route",()=>{
  expect(calculateStandardConsolidation(base({extinctionCause:"term_expiry"})).estimatedQuota,362500n,"term expiry");
});

Deno.test("consolidation rejects missing or inconsistent source data",()=>{
  rejects(()=>calculateStandardConsolidation(base({originalUsufructValue:0n})),"missing original usufruct value");
  rejects(()=>calculateStandardConsolidation(base({unusedReduction:4000000n})),"reduction greater than usufruct value");
  rejects(()=>calculateStandardConsolidation(base({effectiveAverageRateBasisPoints:0n})),"zero TME");
  rejects(()=>calculateStandardConsolidation(base({effectiveAverageRateBasisPoints:10001n})),"TME over 100 percent");
  rejects(()=>calculateStandardConsolidation(base({initialDeclarationReference:"  "})),"missing declaration reference");
  rejects(()=>calculateStandardConsolidation(base({initialDeclarationDate:"2024-02-30"})),"invalid initial date");
  rejects(()=>calculateStandardConsolidation(base({extinctionDate:"2023-01-01"})),"extinction before usufruct constitution");
});
