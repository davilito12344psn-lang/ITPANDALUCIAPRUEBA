import { assessTransferHistory, type PriorTransfer } from "./transfer-history.ts";
const record=(overrides:Partial<PriorTransfer>={}):PriorTransfer=>({date:"2024-06-01",donorReference:"D1",recipientReference:"R1",amount:250000n,taxableBase:200000n,kind:"donation",requiresPublicDeed:false,...overrides});
Deno.test("donation history matches same parties within three calendar years",()=>{
 const r=assessTransferHistory({operation:"donation",date:"2026-06-01",currentDonorReference:"D1",currentRecipientReference:"R1",records:[record()]});
 if(r.matching.length!==1||r.thresholdPriorCents!==250000n||r.matching[0].taxableBase!==200000n)throw new Error("Expected prior taxable base and 2,500 EUR threshold value to remain separate");
});
Deno.test("three-year boundary is inclusive and earlier transfers are outside window",()=>{
 const r=assessTransferHistory({operation:"donation",date:"2026-06-01",currentDonorReference:"D1",currentRecipientReference:"R1",records:[record({date:"2023-06-01"}),record({date:"2023-05-31"})]});
 if(r.matching.length!==1)throw new Error("Expected only the exact three-year boundary to match");
});
Deno.test("deed-required prior transfer is still accumulated but excluded from Andalusian 5,000 EUR threshold subtotal",()=>{
 const r=assessTransferHistory({operation:"donation",date:"2026-06-01",currentDonorReference:"D1",currentRecipientReference:"R1",records:[record({requiresPublicDeed:true}),record({date:"2025-01-01",amount:100000n})]});
 if(r.matching.length!==2||r.thresholdPriorCents!==100000n)throw new Error("Incorrect distinction between LISD accumulation and art. 40 threshold subtotal");
});
Deno.test("inheritance history matches same decedent and each heir within four years",()=>{
 const r=assessTransferHistory({operation:"inheritance",date:"2026-06-01",currentDonorReference:"D1",beneficiaryReferences:["R1","R2"],records:[record({date:"2022-06-01",recipientReference:"R2"}),record({date:"2022-05-31",recipientReference:"R1"})]});
 if(r.matching.length!==1)throw new Error("Expected only the exact four-year boundary to match");
});
Deno.test("unrelated parties and transfers outside period do not match",()=>{
 const r=assessTransferHistory({operation:"donation",date:"2026-06-01",currentDonorReference:"D1",currentRecipientReference:"R1",records:[record({donorReference:"D2"}),record({recipientReference:"R2"}),record({date:"2023-05-31"})]});
 if(r.matching.length!==0)throw new Error("Unrelated/out-of-window operation matched");
});
Deno.test("invalid and future history dates are rejected",()=>{
 let rejected=false;try{assessTransferHistory({operation:"donation",date:"2026-06-01",currentDonorReference:"D1",currentRecipientReference:"R1",records:[record({date:"2026-06-02"})]});}catch{rejected=true;}
 if(!rejected)throw new Error("Future transaction was accepted");
});

Deno.test("current donor and recipient references must be distinct",()=>{
 let rejected=false;try{assessTransferHistory({operation:"donation",date:"2026-06-01",currentDonorReference:"D1",currentRecipientReference:"D1",records:[]});}catch{rejected=true;}
 if(!rejected)throw new Error("Self-transfer references were accepted");
});
Deno.test("inheritance beneficiary references must be unique",()=>{
 let rejected=false;try{assessTransferHistory({operation:"inheritance",date:"2026-06-01",currentDonorReference:"D1",beneficiaryReferences:["H1","H1"],records:[]});}catch{rejected=true;}
 if(!rejected)throw new Error("Duplicate heir references were accepted");
});

Deno.test("same-day matching transfers are blocked because the form has date-only precision",()=>{
 let rejected=false;
 try{assessTransferHistory({operation:"donation",date:"2026-06-01",currentDonorReference:"D1",currentRecipientReference:"R1",records:[record({date:"2026-06-01"})]});}catch{rejected=true;}
 if(!rejected)throw new Error("Same-day prior transaction was accepted without time ordering evidence");
});

Deno.test("prior taxable base is mandatory and cannot be negative",()=>{
 let rejected=false;
 try{assessTransferHistory({operation:"donation",date:"2026-06-01",currentDonorReference:"D1",currentRecipientReference:"R1",records:[record({taxableBase:-1n})]});}catch{rejected=true;}
 if(!rejected)throw new Error("Negative prior taxable base was accepted");
});
