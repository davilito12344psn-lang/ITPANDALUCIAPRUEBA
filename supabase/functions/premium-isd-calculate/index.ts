import { calculateCantabriaIsd } from "./cantabria-rules.ts";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const MAX_BODY=4096;
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large")}chunks.push(value)}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Invalid request");return data as Record<string,unknown>}
function n(v:unknown,name:string,max=1000000000){if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>max)throw new Error("Importe no válido: "+name);return Math.round(v*100)/100}
function tariff(base:number){const rows:[[number,number,number],...Array<[number,number,number]>]=[[8000,560,.07],[15000,1120,.08],[30000,2620,.10],[50000,5020,.12],[70000,7820,.14],[100000,12620,.16],[150000,21620,.18],[200000,31620,.20],[400000,75620,.22],[800000,171620,.24],[Infinity,0,.26]];let lower=0,quota=0;for(const [upper,nextQuota,rate] of rows){if(base<=upper)return Math.round((quota+Math.max(0,base-lower)*rate)*100)/100;lower=upper;quota=nextQuota;}return Math.round((quota+Math.max(0,base-lower)*.26)*100)/100;}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==SITE_ORIGIN)return reply({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 if(!URL||!KEY)return reply({error:"Backend configuration unavailable"},503);
 if(Number(req.headers.get("content-length")??"0")>MAX_BODY)return reply({error:"Request too large"},413);
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer "))return reply({error:"Authentication required"},401);
 const supabase=createClient(URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:auth}}});
 const {data:userResult,error:authError}=await supabase.auth.getUser(auth.slice(7));if(authError||!userResult.user)return reply({error:"Invalid session"},401);
 const {data:profile,error:profileError}=await supabase.from("perfiles").select("nivel,es_admin").eq("id",userResult.user.id).maybeSingle();
 if(profileError||!profile)return reply({error:"Entitlement unavailable"},403);
 if(profile.es_admin===true){const {data:assurance,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel(auth.slice(7));if(error||assurance?.currentLevel!=="aal2")return reply({error:"Administrator MFA required",mfa_required:true},403);}
 else if(profile.nivel!=="premium")return reply({error:"Premium subscription required"},403);
 let x:Record<string,unknown>;try{x=await readBody(req)}catch(e){const msg=e instanceof Error?e.message:"Invalid request";return reply({error:msg},msg==="Request too large"?413:400)}
 try{
  const region=String(x.region??"andalucia");
  if(region==="cantabria"){
   const operation=String(x.operation),group=String(x.group);
   const result=calculateCantabriaIsd({
    operation: operation as "inheritance"|"donation",
    group: group as "I"|"II"|"III"|"IV",
    taxableAcquisition:n(x.taxableAcquisition,"adquisición individual"),
    preExistingWealth:n(x.preExistingWealth,"patrimonio preexistente"),
    territorialJurisdictionConfirmed:x.territorialJurisdictionConfirmed===true,
    devengoDate:String(x.devengoDate??""),
    specialCasesChecked:x.specialCasesChecked===true,
    lifeInsuranceChecked:x.lifeInsuranceChecked===true,
    disabilityChecked:x.disabilityChecked===true,
    ageAtDevengo:typeof x.ageAtDevengo==="number"?x.ageAtDevengo:undefined,
    groupIIISecondDegreeConsanguinity:x.groupIIISecondDegreeConsanguinity===true,
    lifeInsuranceBenefit:n(x.lifeInsuranceBenefit??0,"seguro de vida"),
    disabilityPercent:typeof x.disabilityPercent==="number"?x.disabilityPercent:0,
    habitualResidenceValue:n(x.habitualResidenceValue??0,"vivienda habitual"),habitualResidenceEligibilityConfirmed:x.habitualResidenceEligibilityConfirmed===true,
    habitualResidenceMaintainedFiveYears:x.habitualResidenceMaintainedFiveYears===true,collateralRelativeAgeAtDevengo:typeof x.collateralRelativeAgeAtDevengo==="number"?x.collateralRelativeAgeAtDevengo:undefined,
    livedWithDeceasedTwoYears:x.livedWithDeceasedTwoYears===true,familyBusinessValue:n(x.familyBusinessValue??0,"empresa familiar"),
    familyBusinessWealthTaxExemptionConfirmed:x.familyBusinessWealthTaxExemptionConfirmed===true,familyBusinessBeneficiaryEligibilityConfirmed:x.familyBusinessBeneficiaryEligibilityConfirmed===true,
    donorAgeAtDevengo:typeof x.donorAgeAtDevengo==="number"?x.donorAgeAtDevengo:undefined,donorAbsolutePermanentDisability:x.donorAbsolutePermanentDisability===true,
    donationRecipientEligibilityConfirmed:x.donationRecipientEligibilityConfirmed===true,specialAssetsMaintainedFiveYears:x.specialAssetsMaintainedFiveYears===true,
    specialAssetsNoSubstantialDisposal:x.specialAssetsNoSubstantialDisposal===true,historicHeritageValue:n(x.historicHeritageValue??0,"patrimonio histórico"),
    historicHeritageEligibilityConfirmed:x.historicHeritageEligibilityConfirmed===true,historicHeritageMaintainedFiveYears:x.historicHeritageMaintainedFiveYears===true,
    protectedPatrimonyReversionValue:n(x.protectedPatrimonyReversionValue??0,"reversión patrimonio protegido"),protectedPatrimonyReversionConfirmed:x.protectedPatrimonyReversionConfirmed===true,
    protectedPatrimonyContributionExcessOfEmploymentIncome:n(x.protectedPatrimonyContributionExcessOfEmploymentIncome??0,"aportación patrimonio protegido"),
    protectedPatrimonyContributionFormalitiesConfirmed:x.protectedPatrimonyContributionFormalitiesConfirmed===true,
    specialReductionsNonOverlappingConfirmed:x.specialReductionsNonOverlappingConfirmed===true,
    priorValuationFeeAmount:n(x.priorValuationFeeAmount??0,"tasa de valoración previa"),priorValuationFeePaid:x.priorValuationFeePaid===true,
    priorValuationFeeRefundDue:x.priorValuationFeeRefundDue===true,sameTaxpayerForFeeAndCurrentTax:x.sameTaxpayerForFeeAndCurrentTax===true,
    declaredValueAtLeastAdminValuation:x.declaredValueAtLeastAdminValuation===true,cantabriaManagesAndReceivesCurrentTax:x.cantabriaManagesAndReceivesCurrentTax===true,
    operationDeclaredAndPaidWithinValuationValidity:x.operationDeclaredAndPaidWithinValuationValidity===true,
    hasUnsupportedSpecialReduction:x.hasUnsupportedSpecialReduction===true,hasAccumulatedDonationOrInheritance:x.hasAccumulatedDonationOrInheritance===true,
    hasUsufructOrBareOwnership:x.hasUsufructOrBareOwnership===true,nonResidentOrMultiRegion:x.nonResidentOrMultiRegion===true,
    
    hasAccumulatedDonationOrInheritance:x.accumulatedDonationOrInheritance===true,
    hasUsufructOrBareOwnership:x.usufructOrBareOwnership===true,
    nonResidentOrMultiRegion:x.nonResidentOrMultiRegion===true,
   });
   return reply({status:"calculated",...result});
  }
  
  if(region!=="andalucia")throw new Error("Esta pantalla solo permite Andalucía o Cantabria. El resto de comunidades se habilitará cuando tenga su normativa implementada.");
  const operation=String(x.operation),group=String(x.group),date=String(x.date??"");
  if(!["inheritance","donation"].includes(operation))throw new Error("Selecciona herencia o donación.");
  if(!["I","II","III","IV"].includes(group))throw new Error("Grupo de parentesco no válido.");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number(date.slice(0,4))<2022||date>new Date().toISOString().slice(0,10)||Number.isNaN(Date.parse(date))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)throw new Error("Introduce una fecha válida entre el 1 de enero de 2022 y hoy.");
  const disability=x.disability===true;if(disability)throw new Error("El supuesto de discapacidad requiere aplicar reducciones específicas y queda fuera de este cálculo.");
  const previous=n(x.previousDonations,"donaciones anteriores");if(previous>0)throw new Error("Hay donaciones anteriores que pueden acumularse legalmente. Requiere cálculo específico.");
  let mass=0,estateBeforeLegacies=0,individual=0,base=0,reduction=0,model="",reason="";
  if(operation==="inheritance"){
   const assets=n(x.assets,"bienes y derechos"),household=n(x.household,"ajuar"),added=n(x.added,"bienes adicionables"),charges=n(x.charges,"cargas"),debts=n(x.debts,"deudas"),expenses=n(x.expenses,"gastos deducibles"),exemptions=n(x.exemptions,"exenciones comunes"),legacies=n(x.legacies,"legados"),share=n(x.share,"participación",100),insurance=n(x.insurance,"seguros de vida");
   if(share>100)throw new Error("La participación no puede superar el 100%.");
   estateBeforeLegacies=Math.max(0,assets+household+added-charges-debts-expenses-exemptions);
   mass=Math.max(0,estateBeforeLegacies-legacies);
   individual=Math.round((mass*share/100+insurance)*100)/100;base=individual;
   reduction=group==="I"||group==="II"?1000000:group==="III"?10000:0;
   model="Modelos 660 y 650";reason="Masa hereditaria neta, participación individual y seguros de vida; reducción ordinaria por parentesco.";
  }else{
   const gift=n(x.giftValue,"valor de la donación"),giftCharges=n(x.giftCharges,"cargas y deudas asumidas");
   base=Math.max(0,gift-giftCharges);if(base<=0)throw new Error("La base imponible de la donación debe ser positiva.");
   model="Modelo 651";reason="Adquisición lucrativa inter vivos. No se han aplicado reducciones especiales.";
  }
  const taxable=Math.max(0,base-reduction),gross=tariff(taxable),coefficient=group==="I"||group==="II"?1:group==="III"?1.5:1.9,preBonus=Math.round(gross*coefficient*100)/100;
  const publicDeed=x.publicDeed===true,fundsOrigin=x.fundsOrigin===true,giftCash=x.giftCash===true,giftRequiresDeed=x.giftRequiresDeed===true,voluntary=x.voluntary===true,giftDeedTimely=x.giftDeedTimely===true;
  const is2026=date>="2026-01-01";
  const cashSmallException=operation==="donation"&&is2026&&giftCash&&base<=5000;
  const noDeedSmallGift=operation==="donation"&&is2026&&!giftCash&&!giftRequiresDeed&&base<=5000;
  const formalized=cashSmallException||noDeedSmallGift||(publicDeed&&(!giftCash||!is2026||base<=5000||giftDeedTimely));
  const fundsOk=!giftCash||(is2026&&base<=5000)||fundsOrigin;
  const bonus=group==="I"||group==="II"?(operation==="inheritance"?0.99:(formalized&&(!is2026||voluntary)&&fundsOk?0.99:0)):0;
  const due=Math.round(preBonus*(1-bonus)*100)/100;
  return reply({status:"calculated",op:operation,group,model,mass,estateBeforeLegacies,individual,base,reduction,taxable,gross,coefficient,preBonus,bonus,due,reason,note:"Estimación del régimen ordinario andaluz para hechos imponibles desde 2022. No incluye discapacidad, vivienda habitual, empresa familiar, explotaciones agrarias, usufructo/nuda propiedad, acumulación de donaciones, seguros con reglas especiales, no residentes, bienes en varias comunidades ni otros beneficios. La bonificación del 99% en donaciones de grupos I y II exige cumplir los requisitos de formalización y justificación de fondos; se ha aplicado de forma conservadora."});
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation data"},400)}
});