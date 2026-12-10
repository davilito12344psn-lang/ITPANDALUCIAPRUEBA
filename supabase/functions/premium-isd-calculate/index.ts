import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { n, divRound, asEuros, tariff } from "./money.ts";
import { donationBonusEligible } from "./donation-rules.ts";
import { calculateEstateInventory, calculateInheritance, validateBeneficiaryAllocation } from "./inheritance-rules.ts";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const MAX_BODY=4096;
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large")}chunks.push(value)}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Invalid request");return data as Record<string,unknown>}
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
  const operation=String(x.operation),group=String(x.group),date=String(x.date??"");
  if(!["inheritance","donation"].includes(operation))throw new Error("Selecciona herencia o donación.");
  if(!["I","II","III","IV"].includes(group))throw new Error("Grupo de parentesco no válido.");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number(date.slice(0,4))<2022||date>new Date().toISOString().slice(0,10)||Number.isNaN(Date.parse(date))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)throw new Error("Introduce una fecha válida entre el 1 de enero de 2022 y hoy.");
  if(x.territoryReviewed!==true)throw new Error("Confirma que has verificado que el punto de conexión atribuye la competencia a Andalucía. Deben revisarse residencia habitual, ubicación de inmuebles, residencia del donante o causante y posibles elementos internacionales o forales.");
  const disability=x.disability===true;if(x.specialReductionsReviewed!==true)throw new Error("Confirma que has revisado las reducciones especiales y que no se aplica ninguna no contemplada por este simulador. Si puede aplicarse una reducción por vivienda habitual, empresa, participaciones, explotaciones agrarias, discapacidad u otra, solicita revisión individual.");if(disability)throw new Error("El supuesto de discapacidad requiere aplicar reducciones específicas y queda fuera de este cálculo.");
  n(x.previousDonations,"donaciones anteriores");if(x.noPriorGiftsConfirmed!==true)throw new Error("Confirma que no existen donaciones anteriores acumulables del mismo donante al mismo adquirente: tres años para donaciones y cuatro años para herencias. Si existen, el cálculo automático queda bloqueado.");if(Number(x.previousDonations)>0)throw new Error("Hay donaciones anteriores que pueden acumularse legalmente. Requiere cálculo específico.");
  let mass=0n,estateBeforeLegacies=0n,individual=0n,base=0n,reduction=0n,model="",reason="";let estateInventory:ReturnType<typeof calculateEstateInventory>["assets"]=[];let beneficiaryResults:Array<Record<string,unknown>>=[];let inheritanceTaxable=0n,inheritanceGross=0n,inheritancePreBonus=0n,inheritanceDue=0n;
  if(operation==="inheritance"){
   if(!Array.isArray(x.estateAssets))throw new Error("El inventario hereditario individualizado es obligatorio. Añade cada bien y el porcentaje que pertenecía al causante.");
   const inventory=calculateEstateInventory(x.estateAssets.map((item,index)=>{
    if(!item||typeof item!=="object"||Array.isArray(item))throw new Error("Bien hereditario no válido en la posición "+(index+1)+".");
    const asset=item as Record<string,unknown>;
    if(typeof asset.description!=="string"||typeof asset.kind!=="string")throw new Error("Cada bien debe incluir descripción y tipo.");
    return {description:asset.description,kind:asset.kind as "real_estate"|"bank_account"|"vehicle"|"shares"|"business"|"other",grossValue:n(asset.grossValue,"valor bruto del bien"),ownership:n(asset.ownership,"porcentaje de titularidad",100)};
   }));
   estateInventory=inventory.assets;
   if(!Array.isArray(x.beneficiaries))throw new Error("El reparto individualizado de herederos es obligatorio. Identifica a cada heredero, su grupo y su porcentaje.");
   const allocations=validateBeneficiaryAllocation(x.beneficiaries.map((item,index)=>{
    if(!item||typeof item!=="object"||Array.isArray(item))throw new Error("Heredero no válido en la posición "+(index+1)+".");
    const beneficiary=item as Record<string,unknown>;
    if(typeof beneficiary.name!=="string"||typeof beneficiary.group!=="string")throw new Error("Cada heredero debe incluir nombre y grupo de parentesco.");
    return {name:beneficiary.name,group:beneficiary.group as "I"|"II"|"III"|"IV",share:n(beneficiary.share,"participación del heredero",100)};
   }));
   estateBeforeLegacies=inventory.total;
   mass=inventory.total;
   for(const beneficiary of allocations){
    const result=calculateInheritance({
     assets:inventory.total,household:n(x.household,"ajuar"),added:n(x.added,"bienes adicionables"),
     charges:n(x.charges,"cargas"),debts:n(x.debts,"deudas"),expenses:n(x.expenses,"gastos deducibles"),
     exemptions:n(x.exemptions,"exenciones comunes"),legacies:n(x.legacies,"legados"),share:beneficiary.share,
     insurance:n(x.insurance,"seguros de vida"),householdReviewed:x.householdReviewed===true,
     ownershipReviewed:x.estateOwnershipReviewed===true,group:beneficiary.group,
    });
    const taxablePart=result.individual>result.reduction?result.individual-result.reduction:0n;
    const grossPart=tariff(taxablePart);
    const coefficientTenths=beneficiary.group==="I"||beneficiary.group==="II"?10n:beneficiary.group==="III"?15n:19n;
    const preBonusPart=divRound(grossPart*coefficientTenths,10n);
    const bonusPart=beneficiary.group==="I"||beneficiary.group==="II"?0.99:0;
    const duePart=bonusPart===0.99?divRound(preBonusPart,100n):preBonusPart;
    individual+=result.individual;base+=result.individual;reduction+=result.reduction;
    inheritanceTaxable+=taxablePart;inheritanceGross+=grossPart;inheritancePreBonus+=preBonusPart;inheritanceDue+=duePart;
    beneficiaryResults.push({name:beneficiary.name,group:beneficiary.group,share:Number(beneficiary.share)/100,individual:asEuros(result.individual),reduction:asEuros(result.reduction),taxable:asEuros(taxablePart),gross:asEuros(grossPart),coefficient:Number(coefficientTenths)/10,preBonus:asEuros(preBonusPart),bonus:bonusPart,due:asEuros(duePart)});
   }
   model="Modelos 660 y 650";reason="Masa hereditaria inventariada y reparto individual por heredero, con reducción, coeficiente y bonificación calculados separadamente.";
  }else{
   const gift=n(x.giftValue,"valor de la donación"),giftCharges=n(x.giftCharges,"cargas y deudas asumidas");
   const giftNet=gift-giftCharges;base=giftNet>0n?giftNet:0n;if(base<=0n)throw new Error("La base imponible de la donación debe ser positiva.");
   model="Modelo 651";reason="Adquisición lucrativa inter vivos. No se han aplicado reducciones especiales.";
  }
  const taxable=operation==="inheritance"?inheritanceTaxable:(base>reduction?base-reduction:0n),gross=operation==="inheritance"?inheritanceGross:tariff(taxable),coefficientTenths=group==="I"||group==="II"?10n:group==="III"?15n:19n,coefficient=operation==="inheritance"?null:Number(coefficientTenths)/10,preBonus=operation==="inheritance"?inheritancePreBonus:divRound(gross*coefficientTenths,10n);
  const publicDeed=x.publicDeed===true,fundsOrigin=x.fundsOrigin===true,giftCash=x.giftCash===true,giftArt12=x.giftArt12===true,giftDeferredInstallments=x.giftDeferredInstallments===true,giftRequiresDeed=x.giftRequiresDeed===true,giftDeliverySimultaneous=x.giftDeliverySimultaneous===true,voluntary=x.voluntary===true,giftDeedTimely=x.giftDeedTimely===true;
  const donationEligible=operation==="donation"&&donationBonusEligible({date,base,giftCash,giftArt12,giftDeferredInstallments,giftRequiresDeed,publicDeed,giftDeliverySimultaneous,giftDeedTimely,fundsOrigin,voluntary});
  const bonus=operation==="inheritance"?null:(group==="I"||group==="II"?(donationEligible?0.99:0):0);
  const due=operation==="inheritance"?inheritanceDue:(bonus===0.99?divRound(preBonus,100n):preBonus);
  return reply({status:"calculated",op:operation,group,model,mass:asEuros(mass),estateBeforeLegacies:asEuros(estateBeforeLegacies),estateInventory:estateInventory.map(asset=>({description:asset.description,kind:asset.kind,grossValue:asEuros(asset.grossValue),ownership:Number(asset.ownership)/100,ownedValue:asEuros(asset.ownedValue)})),beneficiaries:beneficiaryResults,individual:asEuros(individual),base:asEuros(base),reduction:asEuros(reduction),taxable:asEuros(taxable),gross:asEuros(gross),coefficient,preBonus:asEuros(preBonus),bonus,due:asEuros(due),reason,note:"Estimación del régimen ordinario andaluz para hechos imponibles desde 2022. No incluye discapacidad, vivienda habitual, empresa familiar, explotaciones agrarias, usufructo/nuda propiedad, acumulación de donaciones, seguros con reglas especiales, no residentes, bienes en varias comunidades ni otros beneficios. La bonificación del 99% en donaciones de grupos I y II exige cumplir los requisitos de formalización y justificación de fondos; se ha aplicado de forma conservadora."});
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation data"},400)}
});