import { donationBonusEligible } from "./donation-rules.ts";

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

Deno.test("5,000 EUR documentary threshold and spontaneity apply consistently before and from 2026", () => {
  for (const date of ["2025-12-31", "2026-01-01"]) {
    expect(donationBonusEligible({...common,date,base:500000n,giftCash:true}), true, date+" cash at threshold");
    expect(donationBonusEligible({...common,date,base:500001n,giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, date+" cash above threshold");
    expect(donationBonusEligible({...common,date,base:500001n,giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:false}), false, date+" cash source missing");
    expect(donationBonusEligible({...common,date,base:500000n}), true, date+" non-cash at threshold");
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
  expect(donationBonusEligible({...base,fundsOrigin:false}),false,"origin of funds missing above threshold");
  let nonCash=false;
  try{donationBonusEligible({...base,giftCash:false,giftArt12:true});}catch{nonCash=true;}
  expect(nonCash,true,"deferred art 12 asset rejected");
});

Deno.test("2026 deferred cash deed rule respects the 5,000 EUR threshold",()=>{
  expect(donationBonusEligible({...common,date:"2026-01-01",base:400000n,giftCash:true,giftDeferredInstallments:true}),true,"under-threshold deferred cash without mandatory deed");
  expect(donationBonusEligible({...common,date:"2026-01-01",base:400000n,giftCash:true,giftDeferredInstallments:true,giftRequiresDeed:true}),false,"separately required deed not supplied");
  expect(donationBonusEligible({...common,date:"2026-01-01",base:400000n,giftCash:true,giftDeferredInstallments:true,giftDeedIncludesAllInstallments:true,giftFirstDeliveryDate:"2026-01-01",giftDeedDate:"2026-01-01",publicDeed:true,giftDeedTimely:true}),true,"under-threshold deferred cash with deed");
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
