import { donationBonusEligible } from "./donation-rules.ts";

const common = {
  date: "2026-01-01",
  base: 500000n,
  giftCash: false,
  giftArt12: false,
  giftDeferredInstallments: false,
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

Deno.test("deferred instalments and conflicting asset categories are blocked", () => {
  let deferred = false, conflict = false;
  try { donationBonusEligible({...common,giftCash:true,giftDeferredInstallments:true}); } catch { deferred = true; }
  try { donationBonusEligible({...common,giftCash:true,giftArt12:true}); } catch { conflict = true; }
  expect(deferred, true, "deferred instalments");
  expect(conflict, true, "conflicting categories");
});

Deno.test("prior qualifying gifts count toward the separate Andalusian 5,000 EUR documentation threshold", () => {
  expect(donationBonusEligible({...common,base:400000n,giftCash:true}), true, "current 4,000 EUR alone");
  expect(donationBonusEligible({...common,base:400000n,thresholdPriorCents:200000n,giftCash:true}), false, "4,000 current plus 2,000 prior without deed");
  expect(donationBonusEligible({...common,base:400000n,thresholdPriorCents:200000n,giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, "combined threshold with timely deed and origin");
});
