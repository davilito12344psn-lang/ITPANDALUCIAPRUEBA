import {
  donationBonusEligible,
  calculateDonationForHabitualHomePurchase,
  calculateDonationOfHabitualHome,
  calculateDonationForBusinessCreationExpansion,
  calculateDonationOfIndividualBusiness,
  calculateDonationOfEntityParticipation,
} from "./donation-rules.ts";

const common = {
  date: "2026-01-01",
  base: 500000n,
  giftCash: false,
  giftArt12: false,
  giftDeferredInstallments: false,
  giftDeedIncludesAllInstallments: false,
  giftFirstDeliveryDate: "",
  giftDeedDate: "",
  giftRequiresDeed: false,
  publicDeed: false,
  giftDeliverySimultaneous: false,
  giftDeedTimely: false,
  fundsOrigin: false,
  voluntary: true,
};

function expect(value: boolean, expected: boolean, label: string) {
  if (value !== expected) throw new Error(label + ": expected " + expected + ", got " + value);
}

Deno.test("5,000 EUR documentary exception applies only from 1 January 2026", () => {
  expect(donationBonusEligible({...common,date:"2025-12-31",base:500000n,giftCash:true}), false, "2025 cash at threshold still requires deed");
  expect(donationBonusEligible({...common,date:"2025-12-31",base:500000n,giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, "2025 cash at threshold with deed and origin");
  expect(donationBonusEligible({...common,date:"2025-12-31",base:500000n}), false, "2025 non-cash at threshold still requires deed");
  expect(donationBonusEligible({...common,date:"2025-12-31",base:500000n,publicDeed:true,giftDeliverySimultaneous:true}), true, "2025 non-cash at threshold with simultaneous deed");

  expect(donationBonusEligible({...common,date:"2026-01-01",base:500000n,giftCash:true}), true, "2026 cash at threshold without deed");
  expect(donationBonusEligible({...common,date:"2026-01-01",base:500000n}), true, "2026 non-cash at threshold without deed");
  for (const date of ["2025-12-31", "2026-01-01"]) {
    expect(donationBonusEligible({...common,date,base:500001n,giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, date+" cash above threshold");
    expect(donationBonusEligible({...common,date,base:500001n,giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:false}), false, date+" cash source missing");
    expect(donationBonusEligible({...common,date,base:500001n,publicDeed:true,giftDeliverySimultaneous:true}), true, date+" non-cash above threshold with simultaneous delivery");
    expect(donationBonusEligible({...common,date,base:500001n,publicDeed:true,giftDeliverySimultaneous:false}), false, date+" non-cash delivery not simultaneous");
    expect(donationBonusEligible({...common,date,voluntary:false}), false, date+" not spontaneous");
  }
});

Deno.test("cash and article 12 assets above threshold require timely deed and origin evidence", () => {
  for (const date of ["2025-12-31", "2026-01-01"]) {
    for (const category of [{giftCash:true},{giftArt12:true}]) {
      expect(donationBonusEligible({...common,date,base:500001n,...category,publicDeed:true,giftDeedTimely:false,fundsOrigin:true}), false, date+" late deed");
      expect(donationBonusEligible({...common,date,base:500001n,...category,publicDeed:true,giftDeedTimely:true,fundsOrigin:false}), false, date+" missing origin");
      expect(donationBonusEligible({...common,date,base:500001n,...category,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, date+" complete formalization");
    }
  }
});

Deno.test("assets whose transfer requires a public deed always require it", () => {
  expect(donationBonusEligible({...common,giftRequiresDeed:true}), false, "required deed absent");
  expect(donationBonusEligible({...common,giftRequiresDeed:true,publicDeed:true}), true, "required deed present");
  expect(donationBonusEligible({...common,giftCash:true,giftRequiresDeed:true}), false, "cash flagged as requiring deed");
  expect(donationBonusEligible({...common,giftCash:true,giftRequiresDeed:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, "cash with deed and origin");
});

Deno.test("deferred cash instalments before 2026 remain blocked and conflicting asset categories are rejected", () => {
  let deferred = false, conflict = false;
  try { donationBonusEligible({...common,date:"2025-12-31",giftCash:true,giftDeferredInstallments:true}); } catch { deferred = true; }
  try { donationBonusEligible({...common,giftCash:true,giftArt12:true}); } catch { conflict = true; }
  expect(deferred, true, "pre-2026 deferred instalments");
  expect(conflict, true, "conflicting categories");
});

Deno.test("2026 deferred cash instalments qualify only with one complete timely deed",()=>{
  const base={...common,date:"2026-02-28",base:600000n,giftCash:true,giftDeferredInstallments:true,giftDeedIncludesAllInstallments:true,giftFirstDeliveryDate:"2026-01-31",giftDeedDate:"2026-02-28",publicDeed:true,giftDeedTimely:true,fundsOrigin:true};
  expect(donationBonusEligible(base),true,"complete 2026 deed");
  expect(donationBonusEligible({...base,giftDeedIncludesAllInstallments:false}),false,"deed omits later instalments");
  expect(donationBonusEligible({...base,giftDeedTimely:false}),false,"first delivery not simultaneous or deed late");
  expect(donationBonusEligible({...base,giftDeedDate:"2026-03-01"}),false,"deed after one calendar month");
  expect(donationBonusEligible({...base,date:"2026-02-27"}),false,"devengo must match deed acceptance date");
  expect(donationBonusEligible({...base,date:"2026-02-01",giftFirstDeliveryDate:"2026-02-01",giftDeedDate:"2026-02-01"}),true,"first delivery simultaneous with deed");
  expect(donationBonusEligible({...base,date:"2026-01-31",giftFirstDeliveryDate:"2026-01-31",giftDeedDate:"2026-02-28"}),true,"deed within one calendar month after first delivery; accrual date differs from deed date");
  expect(donationBonusEligible({...base,fundsOrigin:false}),false,"origin of funds missing above threshold");
  let nonCash=false;
  try{donationBonusEligible({...base,giftCash:false,giftArt12:true});}catch{nonCash=true;}
  expect(nonCash,true,"deferred art 12 asset rejected");
});

Deno.test("2026 deferred cash instalments require one deed even below the ordinary 5,000 EUR threshold",()=>{
  expect(donationBonusEligible({...common,date:"2026-01-01",base:400000n,giftCash:true,giftDeferredInstallments:true}),false,"deferred cash without the required single deed");
  expect(donationBonusEligible({...common,date:"2026-01-01",base:400000n,giftCash:true,giftDeferredInstallments:true,giftDeedIncludesAllInstallments:true,giftFirstDeliveryDate:"2026-01-01",giftDeedDate:"2026-01-01",publicDeed:true,giftDeedTimely:true}),true,"under-threshold deferred cash with one complete deed");
  expect(donationBonusEligible({...common,date:"2026-01-01",base:600000n,giftCash:true,giftDeferredInstallments:true}),false,"above-threshold deferred cash without deed");
});

Deno.test("prior qualifying gifts count toward the separate Andalusian 5,000 EUR documentation threshold", () => {
  expect(donationBonusEligible({...common,base:400000n,giftCash:true}), true, "current 4,000 EUR alone");
  expect(donationBonusEligible({...common,base:400000n,thresholdPriorCents:200000n,giftCash:true}), false, "4,000 current plus 2,000 prior without deed");
  expect(donationBonusEligible({...common,base:400000n,thresholdPriorCents:200000n,giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, "combined threshold with timely deed and origin");
});


Deno.test("deferred cash donation rejects impossible or missing ISO dates",()=>{
  const base={...common,date:"2026-02-28",base:600000n,giftCash:true,giftDeferredInstallments:true,giftDeedIncludesAllInstallments:true,giftFirstDeliveryDate:"2026-01-31",giftDeedDate:"2026-02-28",publicDeed:true,giftDeedTimely:true,fundsOrigin:true};
  expect(donationBonusEligible({...base,giftFirstDeliveryDate:"2026-02-31"}),false,"impossible first delivery date");
  expect(donationBonusEligible({...base,giftDeedDate:""}),false,"missing deed date");
});


const homePurchase = {
  date: "2026-06-15",
  donationCents: 20000000n,
  taxableBaseCents: 20000000n,
  priorQualifiedBaseCents: 0n,
  donorIsAscendantOrEquivalent: true,
  recipientCondition: "under35" as const,
  preexistingWealthCents: 10000000n,
  amountAppliedToPurchaseCents: 20000000n,
  propertyInAndalusia: true,
  purchaseDate: "2026-07-15",
  purchaseDeedIdentifiesDonationAndApplication: true,
  recipientMaintainsHabitualResidenceForThreeYears: true,
};

Deno.test("article 32 donation for habitual-home purchase requires every statutory condition", () => {
  const result = calculateDonationForHabitualHomePurchase(homePurchase);
  expect(result.eligible, true, "qualifying purchase");
  if (result.eligibleBaseCents !== 15000000n || result.reductionCents !== 14850000n) {
    throw new Error("Article 32 general cap and 99% reduction were not applied correctly.");
  }
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, donorIsAscendantOrEquivalent:false}).eligible, false, "non-ascendant donor");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, recipientCondition:"none"}).eligible, false, "no qualifying personal condition");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, recipientCondition:"other_qualifying_condition"}).eligible, true, "other qualifying statutory condition");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, preexistingWealthCents:40267812n}).eligible, false, "wealth above first state bracket");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, amountAppliedToPurchaseCents:19999999n}).eligible, false, "donation not fully applied to purchase");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, propertyInAndalusia:false}).eligible, false, "property outside Andalusia");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, purchaseDate:"2026-08-17"}).eligible, false, "purchase outside filing period");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, purchaseDate:"2026-06-14"}).eligible, false, "purchase before donation");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, purchaseDeedIdentifiesDonationAndApplication:false}).eligible, false, "purchase deed does not identify donation");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase, recipientMaintainsHabitualResidenceForThreeYears:false}).eligible, false, "no three-year maintenance commitment");
});

Deno.test("article 32 purchase period uses two calendar months from the day after donation",()=>{
  const result=calculateDonationForHabitualHomePurchase({
    ...homePurchase,
    date:"2026-01-31",
    purchaseDate:"2026-04-01",
  });
  expect(result.eligible,true,"last day of two-month period after month-end donation");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase,date:"2026-01-31",purchaseDate:"2026-04-02"}).eligible,false,"day after filing period");
});

Deno.test("article 32 disability increases the aggregate cap to 250,000 EUR", () => {
  const result = calculateDonationForHabitualHomePurchase({
    ...homePurchase,
    donationCents:30000000n,
    taxableBaseCents:30000000n,
    amountAppliedToPurchaseCents:30000000n,
    recipientCondition:"disability",
  });
  if (result.eligibleBaseCents !== 25000000n || result.reductionCents !== 24750000n) {
    throw new Error("Article 32 disability cap was not applied correctly.");
  }
});

Deno.test("article 32 cap aggregates qualifying gifts from any ascendant", () => {
  const result = calculateDonationForHabitualHomePurchase({
    ...homePurchase,
    donationCents:8000000n,
    taxableBaseCents:8000000n,
    amountAppliedToPurchaseCents:8000000n,
    priorQualifiedBaseCents:12000000n,
  });
  if (result.eligibleBaseCents !== 3000000n || result.reductionCents !== 2970000n) {
    throw new Error("Article 32 aggregate cap was not reduced by prior gifts.");
  }
});

const homeGift = {
  date: "2026-06-15",
  donatedPropertyValueCents:20000000n,
  taxableBaseCents:20000000n,
  priorQualifiedBaseCents:0n,
  donorIsAscendantOrEquivalent:true,
  recipientCondition:"under35" as const,
  preexistingWealthCents:10000000n,
  recipientReceivesFullOwnership:true,
  propertyInAndalusia:true,
  propertyBecomesRecipientHabitualResidence:true,
  publicDeed:true,
  publicDeedStatesHabitualUseAndThreeYearCommitment:true,
  recipientMaintainsHabitualResidenceForThreeYears:true,
};

Deno.test("article 33 donation of habitual home requires full ownership and deed commitments", () => {
  const result=calculateDonationOfHabitualHome(homeGift);
  expect(result.eligible,true,"qualifying habitual-home gift");
  if(result.eligibleBaseCents!==15000000n||result.reductionCents!==14850000n) throw new Error("Article 33 general cap and 99% reduction were not applied.");
  expect(calculateDonationOfHabitualHome({...homeGift,recipientReceivesFullOwnership:false}).eligible,false,"not full ownership");
  expect(calculateDonationOfHabitualHome({...homeGift,propertyInAndalusia:false}).eligible,false,"property outside Andalusia");
  expect(calculateDonationOfHabitualHome({...homeGift,publicDeed:false}).eligible,false,"public deed missing");
  expect(calculateDonationOfHabitualHome({...homeGift,propertyBecomesRecipientHabitualResidence:false}).eligible,false,"not recipient habitual residence");
  expect(calculateDonationOfHabitualHome({...homeGift,publicDeedStatesHabitualUseAndThreeYearCommitment:false}).eligible,false,"deed lacks required statements");
  expect(calculateDonationOfHabitualHome({...homeGift,recipientMaintainsHabitualResidenceForThreeYears:false}).eligible,false,"no three-year maintenance");
});

Deno.test("article 33 disability cap and aggregation across donor co-owners", () => {
  const result=calculateDonationOfHabitualHome({
    ...homeGift,
    donatedPropertyValueCents:20000000n,
    priorQualifiedBaseCents:10000000n,
    recipientCondition:"disability",
  });
  if(result.eligibleBaseCents!==15000000n||result.reductionCents!==14850000n) throw new Error("Article 33 disability cap aggregation failed.");
});

Deno.test("donation habitual-home reductions reject dates before their effective period and negative values", () => {
  expect(calculateDonationForHabitualHomePurchase({...homePurchase,date:"2021-12-31"}).eligible,false,"pre-2022 purchase donation");
  expect(calculateDonationOfHabitualHome({...homeGift,donatedPropertyValueCents:-1n}).eligible,false,"negative property value");
  expect(calculateDonationOfHabitualHome({...homeGift,taxableBaseCents:-1n}).eligible,false,"negative property taxable base");
  expect(calculateDonationForHabitualHomePurchase({...homePurchase,donationCents:-1n,amountAppliedToPurchaseCents:-1n}).eligible,false,"negative cash gift");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,donationCents:-1n,amountAppliedExclusivelyToBusinessCents:-1n}).eligible,false,"negative business gift");
});


const businessDonation = {
  date:"2026-07-01",
  donationCents:120000000n,
  taxableBaseCents:120000000n,
  priorQualifiedBaseCents:0n,
  recipientGroup:"II" as const,
  amountAppliedExclusivelyToBusinessCents:120000000n,
  businessManagementAndDirectionInAndalusia:true,
  managementAndDirectionMaintainedForThreeYears:true,
  businessEstablishedOrExpandedDate:"2026-12-01",
  publicDeedExpresslyStatesExclusiveBusinessPurpose:true,
  businessNotPrimarilyAssetManagement:true,
};

Deno.test("article 34 business creation or expansion donation requires all statutory conditions",()=>{
  const result=calculateDonationForBusinessCreationExpansion(businessDonation);
  expect(result.eligible,true,"qualifying business donation");
  if(result.eligibleBaseCents!==100000000n||result.reductionCents!==99000000n) throw new Error("Article 34 1,000,000 EUR cap and 99% reduction were not applied.");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,recipientGroup:"IV"}).eligible,false,"donor outside groups I to III");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,amountAppliedExclusivelyToBusinessCents:119999999n}).eligible,false,"donation not fully applied");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,businessManagementAndDirectionInAndalusia:false}).eligible,false,"management outside Andalusia");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,managementAndDirectionMaintainedForThreeYears:false}).eligible,false,"management not maintained");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,businessEstablishedOrExpandedDate:"2027-01-02"}).eligible,false,"business established after six months");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,publicDeedExpresslyStatesExclusiveBusinessPurpose:false}).eligible,false,"deed omits exclusive purpose");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,businessNotPrimarilyAssetManagement:false}).eligible,false,"asset-management entity");
});

Deno.test("article 34 establishment or expansion deadline is six calendar months from donation",()=>{
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,businessEstablishedOrExpandedDate:"2027-01-01"}).eligible,true,"last day of six-month period");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,businessEstablishedOrExpandedDate:"2027-01-02"}).eligible,false,"day after six-month period");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,businessEstablishedOrExpandedDate:"2026-06-30"}).eligible,false,"business predates donation");
});

Deno.test("article 34 business donation cap aggregates gifts from eligible donors",()=>{
  const result=calculateDonationForBusinessCreationExpansion({
    ...businessDonation,
    donationCents:30000000n,
    taxableBaseCents:30000000n,
    amountAppliedExclusivelyToBusinessCents:30000000n,
    priorQualifiedBaseCents:85000000n,
  });
  if(result.eligibleBaseCents!==15000000n||result.reductionCents!==14850000n) throw new Error("Article 34 aggregate 1,000,000 EUR cap was not applied.");
});


const individualBusinessTransfer = {
  date:"2026-07-01",
  qualifyingNetValueCents:50000000n,
  taxableBaseCents:50000000n,
  recipientGroup:"II" as const,
  donorExercisedActivityHabituallyPersonallyAndDirectly:true,
  donorReceivedActivityIncome:true,
  donorRetiredOrAbsolutelyIncapacitated:false,
  eligibleRelativeContinuesActivityHabituallyPersonallyAndDirectlyWithIncomeIfDonorRetired:false,
  recipientMaintainsAcquiredAssetsForThreeYears:true,
  valuationReviewedUnderArticle11WealthTaxLaw:true,
  groupIVEmploymentOrServiceContractCurrent:false,
  groupIVEmploymentOrServiceSeniorityYears:0,
  groupIVManagementResponsibilityYears:0,
  groupIVManagementEvidenceReviewed:false,
};

Deno.test("article 35 inter vivos business transfer applies 99% only to reviewed net necessary assets",()=>{
  const result=calculateDonationOfIndividualBusiness(individualBusinessTransfer);
  expect(result.eligible,true,"qualifying business transfer");
  if(result.eligibleBaseCents!==50000000n||result.reductionCents!==49500000n) throw new Error("Article 35 99% reduction was not applied to reviewed net value.");
  expect(calculateDonationOfIndividualBusiness({...individualBusinessTransfer,donorExercisedActivityHabituallyPersonallyAndDirectly:false}).eligible,false,"donor did not personally operate business");
  expect(calculateDonationOfIndividualBusiness({...individualBusinessTransfer,donorReceivedActivityIncome:false}).eligible,false,"no activity income");
  expect(calculateDonationOfIndividualBusiness({...individualBusinessTransfer,recipientMaintainsAcquiredAssetsForThreeYears:false}).eligible,false,"assets not maintained three years");
  expect(calculateDonationOfIndividualBusiness({...individualBusinessTransfer,valuationReviewedUnderArticle11WealthTaxLaw:false}).eligible,false,"net valuation not reviewed");
  expect(calculateDonationOfIndividualBusiness({...individualBusinessTransfer,taxableBaseCents:49999999n}).eligible,false,"qualifying value exceeds total taxable base");
  expect(calculateDonationOfIndividualBusiness({...individualBusinessTransfer,donorRetiredOrAbsolutelyIncapacitated:true,donorExercisedActivityHabituallyPersonallyAndDirectly:false,donorReceivedActivityIncome:false,eligibleRelativeContinuesActivityHabituallyPersonallyAndDirectlyWithIncomeIfDonorRetired:true}).eligible,true,"retired donor exception with eligible relative operating activity");
  expect(calculateDonationOfIndividualBusiness({...individualBusinessTransfer,donorRetiredOrAbsolutelyIncapacitated:true,eligibleRelativeContinuesActivityHabituallyPersonallyAndDirectlyWithIncomeIfDonorRetired:false}).eligible,false,"retired donor exception not evidenced");
});

Deno.test("article 35 group IV requires current contract, five years seniority and three years management",()=>{
  const groupIV={...individualBusinessTransfer,recipientGroup:"IV" as const,groupIVEmploymentOrServiceContractCurrent:true,groupIVEmploymentOrServiceSeniorityYears:5,groupIVManagementResponsibilityYears:3,groupIVManagementEvidenceReviewed:true};
  expect(calculateDonationOfIndividualBusiness(groupIV).eligible,true,"qualified group IV employee or manager");
  expect(calculateDonationOfIndividualBusiness({...groupIV,groupIVEmploymentOrServiceSeniorityYears:4}).eligible,false,"insufficient seniority");
  expect(calculateDonationOfIndividualBusiness({...groupIV,groupIVManagementResponsibilityYears:2}).eligible,false,"insufficient management tenure");
  expect(calculateDonationOfIndividualBusiness({...groupIV,groupIVManagementEvidenceReviewed:false}).eligible,false,"management proof not reviewed");
});


const entityParticipationDonation = {
  date:"2026-07-01",
  qualifyingNetParticipationValueCents:40000000n,
  taxableBaseCents:40000000n,
  recipientGroup:"II" as const,
  donorIndividualParticipationBasisPoints:500,
  familyGroupParticipationBasisPoints:500,
  familyGroupRelationshipUpToSixthDegreeReviewed:false,
  donorOrFamilyMemberPerformsPaidManagement:true,
  entityNotPrimarilyAssetManagement:true,
  recipientMaintainsParticipationForThreeYears:true,
  valuationReviewedUnderArticle36:true,
  groupIVEmploymentOrServiceContractCurrent:false,
  groupIVEmploymentOrServiceSeniorityYears:0,
  groupIVManagementResponsibilityYears:0,
  groupIVManagementEvidenceReviewed:false,
};

Deno.test("article 36 entity participation donation applies 99% to reviewed qualifying net value",()=>{
  const result=calculateDonationOfEntityParticipation(entityParticipationDonation);
  expect(result.eligible,true,"individual 5% ownership threshold");
  if(result.eligibleBaseCents!==40000000n||result.reductionCents!==39600000n) throw new Error("Article 36 99% reduction was not applied to qualifying net participation value.");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,donorIndividualParticipationBasisPoints:499}).eligible,false,"individual share below 5% without family threshold");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,donorIndividualParticipationBasisPoints:0,familyGroupParticipationBasisPoints:2000,familyGroupRelationshipUpToSixthDegreeReviewed:true}).eligible,true,"family group 20% threshold and degree reviewed");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,donorIndividualParticipationBasisPoints:0,familyGroupParticipationBasisPoints:2000,familyGroupRelationshipUpToSixthDegreeReviewed:false}).eligible,false,"family relationship not verified");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,donorOrFamilyMemberPerformsPaidManagement:false}).eligible,false,"no remunerated management functions");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,entityNotPrimarilyAssetManagement:false}).eligible,false,"asset-management entity");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,recipientMaintainsParticipationForThreeYears:false}).eligible,false,"shares not maintained three years");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,valuationReviewedUnderArticle36:false}).eligible,false,"valuation not reviewed");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,taxableBaseCents:39999999n}).eligible,false,"qualifying share value exceeds total taxable base");
});

Deno.test("donation reduction engines reject malformed enum, percentage and tenure inputs",()=>{
  expect(calculateDonationForHabitualHomePurchase({...homePurchase,recipientCondition:"unknown" as any}).eligible,false,"unknown personal qualification");
  expect(calculateDonationForBusinessCreationExpansion({...businessDonation,recipientGroup:"unknown" as any}).eligible,false,"unknown donor group");
  expect(calculateDonationOfIndividualBusiness({...individualBusinessTransfer,groupIVEmploymentOrServiceSeniorityYears:Number.POSITIVE_INFINITY}).eligible,false,"infinite employment tenure");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,donorIndividualParticipationBasisPoints:10001}).eligible,false,"participation over 100 percent");
  expect(calculateDonationOfEntityParticipation({...entityParticipationDonation,recipientGroup:"unknown" as any}).eligible,false,"unknown recipient group");
});

Deno.test("article 36 group IV donee requires current contract, five years seniority and three years management",()=>{
  const groupIV={...entityParticipationDonation,recipientGroup:"IV" as const,groupIVEmploymentOrServiceContractCurrent:true,groupIVEmploymentOrServiceSeniorityYears:5,groupIVManagementResponsibilityYears:3,groupIVManagementEvidenceReviewed:true};
  expect(calculateDonationOfEntityParticipation(groupIV).eligible,true,"qualified group IV employee or manager");
  expect(calculateDonationOfEntityParticipation({...groupIV,groupIVEmploymentOrServiceSeniorityYears:4}).eligible,false,"insufficient employment seniority");
  expect(calculateDonationOfEntityParticipation({...groupIV,groupIVManagementResponsibilityYears:2}).eligible,false,"insufficient management tenure");
  expect(calculateDonationOfEntityParticipation({...groupIV,groupIVManagementEvidenceReviewed:false}).eligible,false,"management proof not reviewed");
});
