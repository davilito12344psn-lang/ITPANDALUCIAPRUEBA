import { calculateInheritance } from "./inheritance-rules.ts";
import { n } from "./money.ts";

function expect(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + String(expected) + ", got " + String(actual));
}
function input(overrides: Partial<Parameters<typeof calculateInheritance>[0]> = {}) {
  return {
    assets:n(300000,"assets"),household:0n,added:0n,charges:0n,debts:0n,expenses:0n,
    exemptions:0n,legacies:0n,share:n(50,"share",100),insurance:0n,
    householdReviewed:true,ownershipReviewed:true,group:"II" as const,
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
