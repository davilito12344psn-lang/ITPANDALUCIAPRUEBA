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

Deno.test("pre-2026 cash gifts require public deed within one month and origin", () => {
  expect(donationBonusEligible({...common,date:"2025-12-31",giftCash:true}), false, "no deed");
  expect(donationBonusEligible({...common,date:"2025-12-31",giftCash:true,publicDeed:true,giftDeedTimely:true}), false, "cash origin missing");
  expect(donationBonusEligible({...common,date:"2025-12-31",giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true,voluntary:false}), true, "pre-2026 has no spontaneity requirement");
});

Deno.test("pre-2026 non-cash gifts require public deed and simultaneous delivery regardless of 5000 EUR", () => {
  expect(donationBonusEligible({...common,date:"2025-12-31",base:100000n}), false, "no deed");
  expect(donationBonusEligible({...common,date:"2025-12-31",base:100000n,publicDeed:true,giftDeliverySimultaneous:true}), true, "deed and simultaneous delivery");
  expect(donationBonusEligible({...common,date:"2025-12-31",base:100000n,giftArt12:true,publicDeed:true,giftDeliverySimultaneous:true,fundsOrigin:true,voluntary:false}), true, "article 12 asset with origin and no spontaneity condition");
});

Deno.test("2026 cash and article 12 gifts apply the 5000 EUR threshold", () => {
  expect(donationBonusEligible({...common,giftCash:true}), true, "cash <= 5000");
  expect(donationBonusEligible({...common,giftArt12:true}), true, "article 12 assets <= 5000");
  expect(donationBonusEligible({...common,base:500001n,giftCash:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, "cash > 5000");
  expect(donationBonusEligible({...common,base:500001n,giftCash:true,publicDeed:true,giftDeedTimely:true}), false, "cash source not justified");
  expect(donationBonusEligible({...common,base:500001n,giftArt12:true,publicDeed:true,giftDeedTimely:true,fundsOrigin:true}), true, "article 12 assets > 5000");
  expect(donationBonusEligible({...common,base:500001n,giftArt12:true,publicDeed:true,giftDeedTimely:true}), false, "article 12 source not justified");
  expect(donationBonusEligible({...common,base:500001n,giftCash:true,publicDeed:true,giftDeedTimely:false,fundsOrigin:true}), false, "late deed");
});

Deno.test("2026 other assets use the deed and simultaneous delivery threshold", () => {
  expect(donationBonusEligible({...common}), true, "other asset <= 5000");
  expect(donationBonusEligible({...common,base:500001n}), false, "other asset > 5000 no deed");
  expect(donationBonusEligible({...common,base:500001n,publicDeed:true,giftDeliverySimultaneous:true}), true, "other asset > 5000 deed and simultaneous");
  expect(donationBonusEligible({...common,giftRequiresDeed:true}), false, "asset requiring deed without deed");
  expect(donationBonusEligible({...common,giftRequiresDeed:true,publicDeed:true}), true, "asset requiring deed with deed");
});

Deno.test("deferred instalments and conflicting asset categories are blocked", () => {
  let deferred = false, conflict = false;
  try { donationBonusEligible({...common,giftCash:true,giftDeferredInstallments:true}); } catch { deferred = true; }
  try { donationBonusEligible({...common,giftCash:true,giftArt12:true}); } catch { conflict = true; }
  expect(deferred, true, "deferred instalments");
  expect(conflict, true, "conflicting categories");
});

Deno.test("non-spontaneous donation is never bonified", () => {
  expect(donationBonusEligible({...common,voluntary:false}), false, "2026 not spontaneous");
  expect(donationBonusEligible({...common,date:"2025-12-31",base:100000n,publicDeed:true,giftDeliverySimultaneous:true,voluntary:false}), true, "pre-2026 no spontaneity requirement");
});
