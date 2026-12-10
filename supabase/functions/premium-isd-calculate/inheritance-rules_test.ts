import { calculateEstateInventory, calculateInheritance, calculateInheritanceDistribution, validateBeneficiaryAllocation } from "./inheritance-rules.ts";
import { allocateAssetValueByBeneficiary } from "./inheritance-rules.ts";
import { n } from "./money.ts";

function expect(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + String(expected) + ", got " + String(actual));
}
function input(overrides: Partial<Parameters<typeof calculateInheritance>[0]> = {}) {
  return {
    assets:n(300000,"assets"),household:0n,added:0n,charges:0n,debts:0n,expenses:0n,
    exemptions:0n,legacies:0n,share:n(50,"share",100),insurance:0n,
    householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,group:"II" as const,
    ...overrides,
  };
}
Deno.test("inheritance mass uses only the decedent-owned estate share",()=>{
  const r=calculateInheritance(input());
  expect(r.mass,30000000n,"mass");
  expect(r.individual,15000000n,"50 percent individual acquisition");
  expect(r.reduction,15000000n,"group II reduction capped at individual acquisition");
});
Deno.test("group reductions are assigned and capped at the individual acquisition",()=>{
  expect(calculateInheritance(input({group:"I"})).reduction,15000000n,"group I capped at acquisition");
  expect(calculateInheritance(input({group:"II"})).reduction,15000000n,"group II capped at acquisition");
  expect(calculateInheritance(input({group:"III"})).reduction,1000000n,"group III reduction");
  expect(calculateInheritance(input({group:"IV"})).reduction,0n,"group IV");
  expect(calculateInheritance(input({assets:n(2000000,"assets"),share:n(100,"share",100),group:"II"})).reduction,100000000n,"group II full reduction when acquisition exceeds threshold");
});
Deno.test("unsupported ownership and deductions are blocked",()=>{
  const cases=[
    [{ownershipReviewed:false},"ownership"],
    [{usufructReviewed:false},"usufruct and bare ownership"],
    [{added:1n},"added assets"],
    [{charges:1n},"charges"],
    [{debts:1n},"debts"],
    [{expenses:1n},"expenses"],
    [{householdReviewed:false},"household review"],
    [{household:1n},"household"],
    [{exemptions:1n},"global exemptions"],
    [{legacies:1n},"legacies"],
    [{insurance:1n},"life insurance"],
    [{share:0n},"zero share"],
    [{share:10001n},"share above 100 percent"],
  ] as const;
  for(const [overrides,label] of cases){
    let rejected=false;try{calculateInheritance(input(overrides as Partial<Parameters<typeof calculateInheritance>[0]>));}catch{rejected=true;}
    expect(rejected,true,label);
  }
});


Deno.test("estate inventory calculates only the decedent-owned portion of each asset",()=>{
  const r=calculateEstateInventory([
    {description:"Vivienda habitual",kind:"real_estate",grossValue:n(300000,"value"),ownership:n(50,"ownership",100)},
    {description:"Cuenta bancaria",kind:"bank_account",grossValue:n(20000,"value"),ownership:n(100,"ownership",100)},
    {description:"Vehículo",kind:"vehicle",grossValue:n(10000,"value"),ownership:n(25,"ownership",100)},
  ]);
  expect(r.assets[0].ownedValue,15000000n,"half-owned real estate");
  expect(r.assets[1].ownedValue,2000000n,"fully owned bank account");
  expect(r.assets[2].ownedValue,250000n,"quarter-owned vehicle");
  expect(r.total,17250000n,"total attributable to decedent");
});

Deno.test("estate inventory rejects missing, excessive or invalid ownership data",()=>{
  const invalid=[
    [{description:"",kind:"other",grossValue:100n,ownership:10000n},"empty description"],
    [{description:"Bien",kind:"unknown",grossValue:100n,ownership:10000n},"unknown asset kind"],
    [{description:"Bien",kind:"other",grossValue:100n,ownership:0n},"zero ownership"],
    [{description:"Bien",kind:"other",grossValue:100n,ownership:10001n},"ownership above 100 percent"],
    [{description:"Bien",kind:"other",grossValue:-1n,ownership:10000n},"negative value"],
  ] as const;
  for(const [item,label] of invalid){
    let rejected=false;try{calculateEstateInventory([item as Parameters<typeof calculateEstateInventory>[0][number]]);}catch{rejected=true;}
    expect(rejected,true,label);
  }
  let emptyRejected=false;try{calculateEstateInventory([]);}catch{emptyRejected=true;}
  expect(emptyRejected,true,"empty inventory");
});


Deno.test("inheritance beneficiaries must allocate exactly 100 percent",()=>{
  const valid=validateBeneficiaryAllocation([
    {name:"Heredera A",group:"II",share:n(60,"share",100)},
    {name:"Heredero B",group:"III",share:n(40,"share",100)},
  ]);
  expect(valid.length,2,"beneficiary count");
  expect(valid[0].share,6000n,"first share");
  expect(valid[1].share,4000n,"second share");
  const invalid=[
    [[{name:"A",group:"II",share:n(60,"share",100)}],"under-allocation"],
    [[{name:"A",group:"II",share:n(60,"share",100)},{name:"B",group:"III",share:n(50,"share",100)}],"over-allocation"],
    [[{name:"",group:"II",share:10000n}],"missing beneficiary name"],
    [[{name:"A",group:"V",share:10000n}],"invalid kinship group"],
    [[{name:"A",group:"II",share:0n}],"zero share"],
  ] as const;
  for(const [items,label] of invalid){
    let rejected=false;try{validateBeneficiaryAllocation(items as unknown as Parameters<typeof validateBeneficiaryAllocation>[0]);}catch{rejected=true;}
    expect(rejected,true,label);
  }
});


Deno.test("inheritance distribution calculates each heir separately and totals the liability",()=>{
  const result=calculateInheritanceDistribution({
    assets:n(2000000,"assets"),household:0n,added:0n,charges:0n,debts:0n,expenses:0n,
    exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,
    beneficiaries:[
      {name:"Heredera grupo II",group:"II",share:n(50,"share",100)},
      {name:"Heredero grupo IV",group:"IV",share:n(50,"share",100)},
    ],
  });
  expect(result.individual,200000000n,"all estate distributed");
  expect(result.beneficiaries[0].reduction,100000000n,"group II reduction");
  expect(result.beneficiaries[0].due,0n,"group II 99 percent bonus after full reduction");
  expect(result.beneficiaries[1].gross,22362000n,"group IV tariff above the 800,000 EUR bracket");
  expect(result.beneficiaries[1].due,42487800n,"group IV coefficient and liability");
  expect(result.due,42487800n,"total tax equals sum of individual liabilities");
});


Deno.test("inheritance allocation assigns every cent exactly once across fractional shares",()=>{
  const result=calculateInheritanceDistribution({
    assets:n(0.02,"assets"),household:0n,added:0n,charges:0n,debts:0n,expenses:0n,
    exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,
    beneficiaries:[
      {name:"Heredera A",group:"IV",share:n(33.33,"share",100)},
      {name:"Heredero B",group:"IV",share:n(33.33,"share",100)},
      {name:"Heredera C",group:"IV",share:n(33.34,"share",100)},
    ],
  });
  const sum=result.beneficiaries.reduce((total,item)=>total+item.individual,0n);
  expect(sum,2n,"sum of individual acquisitions");
  expect(result.individual,2n,"total individual allocation");
  expect(result.mass,2n,"estate mass preserved");
});


Deno.test("Andalusian disability reductions are individual, additive to kinship and capped at acquisition",()=>{
  const result=calculateInheritanceDistribution({
    assets:n(8000000,"assets"),household:0n,added:0n,charges:0n,debts:0n,expenses:0n,exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,
    beneficiaries:[
      {name:"Grupo II 33%",group:"II",share:n(25,"share",100),disabilityGrade:33,disabilityEvidenceReviewed:true},
      {name:"Grupo III 65%",group:"III",share:n(25,"share",100),disabilityGrade:65,disabilityEvidenceReviewed:true},
      {name:"Grupo IV 65%",group:"IV",share:n(50,"share",100),disabilityGrade:65,disabilityEvidenceReviewed:true},
    ],
  });
  expect(result.beneficiaries[0].kinshipReduction,100000000n,"group II kinship reduction");
  expect(result.beneficiaries[0].disabilityReduction,25000000n,"group II 33 percent disability reduction");
  expect(result.beneficiaries[1].kinshipReduction,1000000n,"group III kinship reduction");
  expect(result.beneficiaries[1].disabilityReduction,50000000n,"group III 65 percent disability reduction");
  expect(result.beneficiaries[2].kinshipReduction,0n,"group IV no kinship reduction");
  expect(result.beneficiaries[2].disabilityReduction,50000000n,"group IV 65 percent disability reduction");
  expect(result.beneficiaries[0].reduction,125000000n,"group II combined reduction");
});

Deno.test("disability reduction requires reviewed evidence and rejects unsupported grades",()=>{
  const common={assets:n(1000000,"assets"),household:0n,added:0n,charges:0n,debts:0n,expenses:0n,exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true};
  let missingEvidence=false;
  try{calculateInheritanceDistribution({...common,beneficiaries:[{name:"A",group:"IV",share:10000n,disabilityGrade:33,disabilityEvidenceReviewed:false}]});}catch{missingEvidence=true;}
  expect(missingEvidence,true,"missing evidence acknowledgement rejected");
  let invalidGrade=false;
  try{validateBeneficiaryAllocation([{name:"A",group:"IV",share:10000n,disabilityGrade:50 as 0|33|65,disabilityEvidenceReviewed:true}]);}catch{invalidGrade=true;}
  expect(invalidGrade,true,"unsupported disability grade rejected");
});


Deno.test("per-asset allocation preserves every cent and respects beneficiary shares",()=>{
  const result=allocateAssetValueByBeneficiary(101n,[
    {beneficiaryReference:"H1",share:3333n},
    {beneficiaryReference:"H2",share:3333n},
    {beneficiaryReference:"H3",share:3334n},
  ]);
  expect(result.reduce((sum,item)=>sum+item.value,0n),101n,"asset value conserved");
  expect(result[0].value+result[1].value+result[2].value,101n,"all cents allocated once");
});

Deno.test("per-asset allocation rejects duplicate heirs, incomplete shares and invalid references",()=>{
  const invalid=[
    [{beneficiaryReference:"H1",share:5000n},{beneficiaryReference:"H1",share:5000n}],
    [{beneficiaryReference:"H1",share:5000n},{beneficiaryReference:"H2",share:4000n}],
    [{beneficiaryReference:"bad ref",share:10000n}],
  ];
  for(const [index,items] of invalid.entries()){
    let rejected=false;
    try{allocateAssetValueByBeneficiary(100n,items);}catch{rejected=true;}
    expect(rejected,true,"invalid asset allocation "+(index+1));
  }
});


Deno.test("Andalusian habitual residence reduction is 99 percent, individual and capped per taxpayer",()=>{
  const result=calculateInheritanceDistribution({
    assets:n(4000000,"assets"),household:0n,added:0n,charges:0n,debts:0n,expenses:0n,exemptions:0n,legacies:0n,insurance:0n,
    householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,housingResidenceOwnedValue:n(400000,"home"),
    beneficiaries:[
      {name:"Hereder 1",group:"II",share:5000n,housingResidenceEligible:true,housingMaintenanceConfirmed:true},
      {name:"Hereder 2",group:"IV",share:5000n,housingResidenceEligible:true,housingMaintenanceConfirmed:true},
    ],
  });
  expect(result.beneficiaries[0].housingResidenceReduction,12260647n,"first heir cap");
  expect(result.beneficiaries[1].housingResidenceReduction,12260647n,"second heir cap applied independently");
});

Deno.test("habitual residence reduction requires both personal eligibility and three-year maintenance confirmation",()=>{
  const base={assets:n(2000000,"assets"),household:0n,added:0n,charges:0n,debts:0n,expenses:0n,exemptions:0n,legacies:0n,insurance:0n,
    householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,housingResidenceOwnedValue:n(100000,"home")};
  const noEligibility=calculateInheritanceDistribution({...base,beneficiaries:[{name:"A",group:"II",share:10000n,housingResidenceEligible:false,housingMaintenanceConfirmed:true}]});
  const noMaintenance=calculateInheritanceDistribution({...base,beneficiaries:[{name:"A",group:"II",share:10000n,housingResidenceEligible:true,housingMaintenanceConfirmed:false}]});
  const eligible=calculateInheritanceDistribution({...base,beneficiaries:[{name:"A",group:"II",share:10000n,housingResidenceEligible:true,housingMaintenanceConfirmed:true}]});
  expect(noEligibility.beneficiaries[0].housingResidenceReduction,0n,"ineligible beneficiary");
  expect(noMaintenance.beneficiaries[0].housingResidenceReduction,0n,"maintenance not confirmed");
  expect(eligible.beneficiaries[0].housingResidenceReduction,9900000n,"99 percent reduction");
});

Deno.test("inheritance inventory blocks business and entity participations until articles 30 and 31 reductions are implemented",()=> {
  for (const kind of ["business", "shares"] as const) {
    let rejected = false;
    try {
      calculateEstateInventory([{description:"Activo empresarial",kind,grossValue:n(100000,"value"),ownership:10000n}]);
    } catch (error) {
      rejected = error instanceof Error;
    }
    expect(rejected,true,kind + " requires specific inheritance relief review");
  }
});


Deno.test("article 30 inheritance business reduction applies 99 percent to reviewed qualifying net value",()=>{
  const inventory=calculateEstateInventory([{
    description:"Negocio individual",kind:"business",grossValue:n(3000000,"business value"),ownership:10000n,
    businessRelief:{reviewed:true,qualifies:true,qualifyingNetValue:n(2000000,"qualifying value"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:true,deceasedActiveDirect:true,deceasedReceivesIncome:true},
  }]);
  const result=calculateInheritanceDistribution({
    assets:inventory.total,businessReliefAssets:inventory.assets,household:0n,added:0n,charges:0n,debts:0n,expenses:0n,
    exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,
    beneficiaries:[
      {name:"Heredero II",referenceId:"H1",group:"II",share:5000n},
      {name:"Heredero IV",referenceId:"H2",group:"IV",share:5000n},
    ],
  });
  expect(result.beneficiaries[0].businessReliefReduction,50000000n,"group II reduction limited by remaining taxable base");
  expect(result.beneficiaries[1].businessReliefReduction,0n,"group IV without article 30 employment evidence gets no reduction");
});

Deno.test("article 30 group IV route requires explicit per-asset evidence reference",()=>{
  const inventory=calculateEstateInventory([{
    description:"Negocio profesional",kind:"business",grossValue:n(3000000,"business value"),ownership:10000n,
    businessRelief:{reviewed:true,qualifies:true,qualifyingNetValue:n(2000000,"qualifying value"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:true,deceasedActiveDirect:true,deceasedReceivesIncome:true,groupIVQualifiedBeneficiaryReferences:["H4"],groupIVEvidenceReviewed:true},
  }]);
  const result=calculateInheritanceDistribution({
    assets:inventory.total,businessReliefAssets:inventory.assets,household:0n,added:0n,charges:0n,debts:0n,expenses:0n,
    exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,
    beneficiaries:[{name:"Trabajador",referenceId:"H4",group:"IV",share:10000n}],
  });
  expect(result.beneficiaries[0].businessReliefReduction,198000000n,"group IV receives 99 percent of qualifying amount");
});

Deno.test("article 30 retired donor route requires active qualifying relative with income",()=>{
  let rejected=false;
  try{calculateEstateInventory([{
    description:"Negocio",kind:"business",grossValue:n(100000,"value"),ownership:10000n,
    businessRelief:{reviewed:true,qualifies:true,qualifyingNetValue:n(80000,"net"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:true,deceasedRetiredOrDisabled:true,qualifyingRelativeContinuesActivity:true,qualifyingRelativeReceivesIncome:false},
  }]);}catch{rejected=true;}
  expect(rejected,true,"retirement route without relative income rejected");
});

Deno.test("article 31 requires 5 percent individual or 20 percent family ownership plus paid management",()=>{
  const base={reviewed:true,qualifies:true,qualifyingNetValue:n(100000,"net"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:true,paidManagement:true,entityNotPrimarilyAssetManagement:true};
  let rejected=false;
  try{calculateEstateInventory([{description:"Participaciones",kind:"shares",grossValue:n(100000,"value"),ownership:10000n,businessRelief:{...base,individualParticipationBasisPoints:n(4,"individual percent",100),familyParticipationBasisPoints:n(19,"family percent",100),familyRelationshipReviewed:true}}]);}catch{rejected=true;}
  expect(rejected,true,"below 5/20 percent threshold rejected");
  const valid=calculateEstateInventory([{description:"Participaciones",kind:"shares",grossValue:n(100000,"value"),ownership:10000n,businessRelief:{...base,individualParticipationBasisPoints:n(5,"individual percent",100)}}]);
  expect(valid.assets[0].businessRelief?.qualifies,true,"5 percent individual threshold accepted");
});

Deno.test("article 31 family threshold requires relationship review and management",()=>{
  let rejected=false;
  try{calculateEstateInventory([{description:"Participaciones",kind:"shares",grossValue:n(100000,"value"),ownership:10000n,businessRelief:{reviewed:true,qualifies:true,qualifyingNetValue:n(80000,"net"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:true,individualParticipationBasisPoints:0n,familyParticipationBasisPoints:n(20,"family percent",100),familyRelationshipReviewed:false,paidManagement:true,entityNotPrimarilyAssetManagement:true}}]);}catch{rejected=true;}
  expect(rejected,true,"family relationship not reviewed");
});

Deno.test("unqualified but reviewed business assets do not receive relief",()=>{
  const inventory=calculateEstateInventory([{description:"Negocio no apto",kind:"business",grossValue:n(100000,"value"),ownership:10000n,businessRelief:{reviewed:true,qualifies:false,qualifyingNetValue:0n,valuationReviewed:false,maintenanceConfirmed:false}}]);
  expect(inventory.assets[0].businessRelief?.qualifies,false,"no relief when eligibility review says not qualified");
});


Deno.test("article 31 inheritance participations apply the 99 percent reduction to each eligible heir",()=>{
  const inventory=calculateEstateInventory([{
    description:"Participaciones SL",kind:"shares",grossValue:n(2000000,"share value"),ownership:10000n,
    businessRelief:{reviewed:true,qualifies:true,qualifyingNetValue:n(1000000,"qualifying value"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:true,individualParticipationBasisPoints:n(5,"individual percent",100),familyParticipationBasisPoints:0n,paidManagement:true,entityNotPrimarilyAssetManagement:true},
  }]);
  const result=calculateInheritanceDistribution({
    assets:inventory.total,businessReliefAssets:inventory.assets,household:0n,added:0n,charges:0n,debts:0n,expenses:0n,
    exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,
    beneficiaries:[{name:"Heredera grupo III",referenceId:"H3",group:"III",share:10000n}],
  });
  expect(result.beneficiaries[0].businessReliefReduction,99000000n,"article 31 reduction equals 99 percent of one million euros");
});

Deno.test("article 31 group IV route applies only to the named and verified heir",()=>{
  const inventory=calculateEstateInventory([{
    description:"Participaciones SL",kind:"shares",grossValue:n(2000000,"share value"),ownership:10000n,
    businessRelief:{reviewed:true,qualifies:true,qualifyingNetValue:n(1000000,"qualifying value"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:true,individualParticipationBasisPoints:n(5,"individual percent",100),paidManagement:true,entityNotPrimarilyAssetManagement:true,groupIVQualifiedBeneficiaryReferences:["H4"],groupIVEvidenceReviewed:true},
  }]);
  const result=calculateInheritanceDistribution({
    assets:inventory.total,businessReliefAssets:inventory.assets,household:0n,added:0n,charges:0n,debts:0n,expenses:0n,
    exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,
    beneficiaries:[{name:"Trabajador",referenceId:"H4",group:"IV",share:10000n}],
  });
  expect(result.beneficiaries[0].businessReliefReduction,99000000n,"verified group IV heir receives article 31 reduction");
});

Deno.test("business relief rejects inconsistent group IV references and non-proportional asset award",()=>{
  let badReference=false;
  try{
    const inventory=calculateEstateInventory([{description:"Negocio",kind:"business",grossValue:n(100000,"value"),ownership:10000n,businessRelief:{reviewed:true,qualifies:true,qualifyingNetValue:n(80000,"net"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:true,deceasedActiveDirect:true,deceasedReceivesIncome:true,groupIVQualifiedBeneficiaryReferences:["NOPE"],groupIVEvidenceReviewed:true}}]);
    calculateInheritanceDistribution({assets:inventory.total,businessReliefAssets:inventory.assets,household:0n,added:0n,charges:0n,debts:0n,expenses:0n,exemptions:0n,legacies:0n,insurance:0n,householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,beneficiaries:[{name:"Heredero II",referenceId:"H2",group:"II",share:10000n}]});
  }catch{badReference=true;}
  expect(badReference,true,"unknown group IV reference rejected");
  let badAllocation=false;
  try{calculateEstateInventory([{description:"Negocio",kind:"business",grossValue:n(100000,"value"),ownership:10000n,businessRelief:{reviewed:true,qualifies:true,qualifyingNetValue:n(80000,"net"),valuationReviewed:true,maintenanceConfirmed:true,allocationReviewed:false,deceasedActiveDirect:true,deceasedReceivesIncome:true}}]);}catch{badAllocation=true;}
  expect(badAllocation,true,"asset allocation not reviewed rejected");
});

Deno.test("estate inventory permits only one identified deceased habitual residence",()=>{
  let rejected=false;
  try{calculateEstateInventory([
    {description:"Casa A",kind:"real_estate",grossValue:n(100000,"a"),ownership:10000n,isDeceasedPrincipalResidence:true},
    {description:"Casa B",kind:"real_estate",grossValue:n(100000,"b"),ownership:10000n,isDeceasedPrincipalResidence:true},
  ]);}catch{rejected=true;}
  expect(rejected,true,"multiple principal residences rejected");
  let wrongType=false;
  try{calculateEstateInventory([{description:"Cuenta",kind:"bank_account",grossValue:n(1000,"account"),ownership:10000n,isDeceasedPrincipalResidence:true}]);}catch{wrongType=true;}
  expect(wrongType,true,"non-real-estate residence rejected");
});


Deno.test("marked habitual residence inventory value flows to each eligible heir without losing cents",()=>{
  const inventory=calculateEstateInventory([
    {description:"Vivienda habitual",kind:"real_estate",grossValue:n(500000,"house"),ownership:5000n,isDeceasedPrincipalResidence:true},
    {description:"Cuenta bancaria",kind:"bank_account",grossValue:n(500000,"account"),ownership:10000n},
  ]);
  const result=calculateInheritanceDistribution({
    assets:inventory.total,household:0n,added:0n,charges:0n,debts:0n,expenses:0n,exemptions:0n,legacies:0n,insurance:0n,
    householdReviewed:true,ownershipReviewed:true,usufructReviewed:true,
    housingResidenceOwnedValue:inventory.assets.find(asset=>asset.isDeceasedPrincipalResidence)!.ownedValue,
    beneficiaries:[
      {name:"A",group:"IV",share:3333n,housingResidenceEligible:true,housingMaintenanceConfirmed:true},
      {name:"B",group:"IV",share:3333n,housingResidenceEligible:true,housingMaintenanceConfirmed:true},
      {name:"C",group:"IV",share:3334n,housingResidenceEligible:true,housingMaintenanceConfirmed:true},
    ],
  });
  expect(result.beneficiaries.reduce((sum,item)=>sum+item.housingResidenceReduction,0n),24750000n,"99 percent of decedent-owned home value");
  expect(result.individual,inventory.total,"individual acquisitions preserve estate total");
});
