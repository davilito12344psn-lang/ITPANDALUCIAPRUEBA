import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { n, divRound, asEuros, tariff } from "./money.ts";
import { donationBonusEligible, calculateDonationForHabitualHomePurchase, calculateDonationOfHabitualHome, calculateDonationForBusinessCreationExpansion, calculateDonationOfIndividualBusiness, calculateDonationOfEntityParticipation } from "./donation-rules.ts";
import { calculateEstateInventory, calculateInheritanceDistribution } from "./inheritance-rules.ts";
import { assessTransferHistory, type PriorTransfer } from "./transfer-history.ts";
import { calculateAccumulatedTax } from "./accumulation.ts";
import { calculateStandardConsolidation } from "./consolidation.ts";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const MAX_BODY=65536;
function finiteYears(value:unknown,label:string){const years=Number(value);if(!Number.isFinite(years)||years<0||years>100)throw new Error("Antigüedad no válida: "+label);return years;}
function percentageBasisPoints(value:unknown,label:string){const percent=Number(value),scaled=percent*100;if(!Number.isFinite(percent)||percent<0||percent>100||Math.abs(scaled-Math.round(scaled))>1e-8)throw new Error("Porcentaje no válido (usa hasta dos decimales): "+label);return Math.round(scaled);}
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
 const {data:moduleAllowed,error:moduleAccessError}=await supabase.rpc("puede_usar_modulo",{p_module_key:"isd_650_651"});
 if(moduleAccessError)return reply({error:"Module authorization unavailable",code:"ACCESS_CHECK_FAILED"},503);
 if(moduleAllowed!==true)return reply({error:"This module requires an active plan or a verified one-time purchase.",code:"MODULE_ACCESS_REQUIRED",module:"isd_650_651"},403);
 let x:Record<string,unknown>;try{x=await readBody(req)}catch(e){const msg=e instanceof Error?e.message:"Invalid request";return reply({error:msg},msg==="Request too large"?413:400)}
 try{
  if(String(x.operation)==="consolidation"){
   const consolidation=calculateStandardConsolidation({
    initialTitle:String(x.initialTitle) as "inheritance"|"gift"|"onerous",
    extinctionCause:String(x.extinctionCause) as "death"|"term_expiry"|"other",
    originalUsufructValue:n(x.originalUsufructValue,"valor original del usufructo"),
    unusedReduction:n(x.unusedReduction,"reducción pendiente de aplicar"),
    effectiveAverageRateBasisPoints:BigInt(percentageBasisPoints(x.effectiveAverageRatePercent,"tipo medio efectivo")),
    initialDeclarationReference:String(x.initialDeclarationReference??""),
    initialDeclarationDate:String(x.initialDeclarationDate??""),
    constitutionDate:String(x.constitutionDate??""),
    extinctionDate:String(x.extinctionDate??""),
    firstBareOwner:x.firstBareOwner===true,
    singleUsufruct:x.singleUsufruct===true,
    bareOwnershipTransferred:x.bareOwnershipTransferred===true,
    acceptedUsufructRenounced:x.acceptedUsufructRenounced===true,
    legalPersonUsufruct:x.legalPersonUsufruct===true,
    jointSpouseUsufruct:x.jointSpouseUsufruct===true,
    lastSurvivingSpouseDied:x.lastSurvivingSpouseDied===true,
    originalUsufructValueReviewed:x.originalUsufructValueReviewed===true,
    unusedReductionReviewed:x.unusedReductionReviewed===true,
    effectiveAverageRateReviewed:x.effectiveAverageRateReviewed===true,
    initialDeclarationReviewed:x.initialDeclarationReviewed===true,
   });
   return reply({
    operation:"consolidation",
    originalUsufructValue:asEuros(consolidation.originalUsufructValue),
    unusedReduction:asEuros(consolidation.unusedReduction),
    consolidationTaxableAmount:asEuros(consolidation.consolidationTaxableAmount),
    effectiveAverageRatePercent:Number(consolidation.effectiveAverageRateBasisPoints)/100,
    estimatedQuota:asEuros(consolidation.estimatedQuota),
    isFinalLiquidation:consolidation.isFinalLiquidation,
    notes:consolidation.notes,
   });
  }
  const operation=String(x.operation),group=String(x.group),date=String(x.date??"");
  if(!["inheritance","donation"].includes(operation))throw new Error("Selecciona herencia o donación.");
  if(!["I","II","III","IV"].includes(group))throw new Error("Grupo de parentesco no válido.");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number(date.slice(0,4))<2022||date>new Date().toISOString().slice(0,10)||Number.isNaN(Date.parse(date))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)throw new Error("Introduce una fecha válida entre el 1 de enero de 2022 y hoy.");
  if(x.territoryReviewed!==true)throw new Error("Confirma que has verificado que el punto de conexión atribuye la competencia a Andalucía. Deben revisarse residencia habitual, ubicación de inmuebles, residencia del donante o causante y posibles elementos internacionales o forales.");
  if(x.specialReductionsReviewed!==true)throw new Error("Confirma que has revisado otros beneficios especiales que aún requieren análisis individual (por ejemplo, explotaciones agrarias, usufructos y supuestos no contemplados). En herencias, los artículos 30 y 31 se declaran por activo y los beneficios por vivienda y discapacidad por heredero; en donaciones, los artículos 35 y 36 se declaran en apartados específicos.");
  if(x.historyReviewed!==true)throw new Error("Confirma que has revisado y declarado el historial completo de transmisiones gratuitas anteriores.");
  const transferRecordsRaw=x.transferHistory??[];
  if(!Array.isArray(transferRecordsRaw)||transferRecordsRaw.length>100)throw new Error("El historial debe contener como máximo 100 operaciones.");
  const transferRecords:PriorTransfer[]=transferRecordsRaw.map((item,index)=>{
   if(!item||typeof item!=="object"||Array.isArray(item))throw new Error("Operación previa no válida en la posición "+(index+1)+".");
   const record=item as Record<string,unknown>;
   if(typeof record.date!=="string"||typeof record.donorReference!=="string"||typeof record.recipientReference!=="string"||typeof record.kind!=="string"||typeof record.requiresPublicDeed!=="boolean")throw new Error("La operación previa "+(index+1)+" debe incluir fecha, referencias de partes, naturaleza y requisito documental.");
   return {date:record.date,donorReference:record.donorReference,recipientReference:record.recipientReference,amount:n(record.amount,"base o valor de operación previa"),taxableBase:n(record.taxableBase,"base liquidable acreditada de operación previa"),kind:record.kind as PriorTransfer["kind"],requiresPublicDeed:record.requiresPublicDeed};
  });
  const donorReference=String(x.currentDonorReference??"");
  const beneficiaryReferences=operation==="inheritance"&&Array.isArray(x.beneficiaries)?x.beneficiaries.map((item)=>{if(!item||typeof item!=="object"||Array.isArray(item))throw new Error("Identificación de heredero no válida.");return String((item as Record<string,unknown>).referenceId??"");}):[];
  const history=assessTransferHistory({operation:operation as "donation"|"inheritance",date,currentDonorReference:donorReference,currentRecipientReference:String(x.currentRecipientReference??""),beneficiaryReferences,records:transferRecords});
  const matchingHistory=history.matching;
  let mass=0n,estateBeforeLegacies=0n,individual=0n,base=0n,reduction=0n,model="",reason="",effectiveRate:number|null=null,accumulatedBase:number|null=null,theoreticalQuota:number|null=null;let estateInventory:ReturnType<typeof calculateEstateInventory>["assets"]=[];let beneficiaryResults:Array<Record<string,unknown>>=[];let inheritanceTaxable=0n,inheritanceGross=0n,inheritancePreBonus=0n,inheritanceDue=0n;
  if(operation==="inheritance"){
   if(!Array.isArray(x.estateAssets))throw new Error("El inventario hereditario individualizado es obligatorio. Añade cada bien y el porcentaje que pertenecía al causante.");
   const inventory=calculateEstateInventory(x.estateAssets.map((item,index)=>{
    if(!item||typeof item!=="object"||Array.isArray(item))throw new Error("Bien hereditario no válido en la posición "+(index+1)+".");
    const asset=item as Record<string,unknown>;
    if(typeof asset.description!=="string"||typeof asset.kind!=="string")throw new Error("Cada bien debe incluir descripción y tipo.");
    const businessReliefRaw=asset.businessRelief;
    let businessRelief:Record<string,unknown>|undefined;
    if(businessReliefRaw!==undefined){
     if(!businessReliefRaw||typeof businessReliefRaw!=="object"||Array.isArray(businessReliefRaw))throw new Error("Datos de reducción por empresa familiar no válidos en el bien "+(index+1)+".");
     businessRelief=businessReliefRaw as Record<string,unknown>;
    }
    const relief=businessRelief?{
     reviewed:businessRelief.reviewed===true,qualifies:businessRelief.qualifies===true,
     qualifyingNetValue:n(businessRelief.qualifyingNetValue,"valor neto cualificado de empresa familiar"),
     valuationReviewed:businessRelief.valuationReviewed===true,maintenanceConfirmed:businessRelief.maintenanceConfirmed===true,allocationReviewed:businessRelief.allocationReviewed===true,commonMaritalProperty:businessRelief.commonMaritalProperty===true,commonMaritalPropertyUsedInActivity:businessRelief.commonMaritalPropertyUsedInActivity===true,
     deceasedActiveDirect:businessRelief.deceasedActiveDirect===true,deceasedReceivesIncome:businessRelief.deceasedReceivesIncome===true,
     deceasedRetiredOrDisabled:businessRelief.deceasedRetiredOrDisabled===true,
     qualifyingRelativeContinuesActivity:businessRelief.qualifyingRelativeContinuesActivity===true,
     qualifyingRelativeReceivesIncome:businessRelief.qualifyingRelativeReceivesIncome===true,
     individualParticipationBasisPoints:n(businessRelief.individualParticipationPercent??0,"participación individual",100),
     familyParticipationBasisPoints:n(businessRelief.familyParticipationPercent??0,"participación familiar",100),
     familyRelationshipReviewed:businessRelief.familyRelationshipReviewed===true,
     paidManagement:businessRelief.paidManagement===true,
     entityNotPrimarilyAssetManagement:businessRelief.entityNotPrimarilyAssetManagement===true,
     groupIVQualifiedBeneficiaryReferences:Array.isArray(businessRelief.groupIVQualifiedBeneficiaryReferences)?businessRelief.groupIVQualifiedBeneficiaryReferences:[],
     groupIVEvidenceReviewed:businessRelief.groupIVEvidenceReviewed===true,
    }:undefined;
    return {description:asset.description,kind:asset.kind as "real_estate"|"bank_account"|"vehicle"|"shares"|"business"|"other",grossValue:n(asset.grossValue,"valor bruto del bien"),ownership:n(asset.ownership,"porcentaje de titularidad",100),isDeceasedPrincipalResidence:asset.isDeceasedPrincipalResidence===true,businessRelief:relief};
   }));
   estateInventory=inventory.assets;
   if(inventory.assets.some(asset=>asset.isDeceasedPrincipalResidence)&&x.housingAllocationReviewed!==true)throw new Error("Confirma que la vivienda habitual se adjudica en la misma proporción que la participación hereditaria global. Si el reparto del inmueble es distinto, requiere cálculo individualizado.");
   if(!Array.isArray(x.beneficiaries))throw new Error("El reparto individualizado de herederos es obligatorio. Identifica a cada heredero, su grupo y su porcentaje.");
   const distribution=calculateInheritanceDistribution({
    assets:inventory.total,housingResidenceOwnedValue:inventory.assets.find(asset=>asset.isDeceasedPrincipalResidence)?.ownedValue??0n,businessReliefAssets:inventory.assets,household:n(x.household,"ajuar"),added:n(x.added,"bienes adicionables"),
    charges:n(x.charges,"cargas"),debts:n(x.debts,"deudas"),expenses:n(x.expenses,"gastos deducibles"),
    exemptions:n(x.exemptions,"exenciones comunes"),legacies:n(x.legacies,"legados"),
    insurance:n(x.insurance,"seguros de vida"),householdReviewed:x.householdReviewed===true,
    ownershipReviewed:x.estateOwnershipReviewed===true,usufructReviewed:x.usufructReviewed===true,
    beneficiaries:x.beneficiaries.map((item,index)=>{
     if(!item||typeof item!=="object"||Array.isArray(item))throw new Error("Heredero no válido en la posición "+(index+1)+".");
     const beneficiary=item as Record<string,unknown>;
     if(typeof beneficiary.name!=="string"||typeof beneficiary.group!=="string")throw new Error("Cada heredero debe incluir nombre y grupo de parentesco.");
     const disabilityGrade=beneficiary.disabilityGrade;
     if(disabilityGrade!==0&&disabilityGrade!==33&&disabilityGrade!==65)throw new Error("Cada heredero debe indicar un grado de discapacidad válido (0, 33 o 65).");
     if(typeof beneficiary.disabilityEvidenceReviewed!=="boolean")throw new Error("Cada heredero debe indicar si dispone de acreditación de discapacidad revisada.");
     if(typeof beneficiary.housingResidenceEligible!=="boolean"||typeof beneficiary.housingMaintenanceConfirmed!=="boolean")throw new Error("Cada heredero debe confirmar los requisitos individuales de vivienda habitual.");
     return {name:beneficiary.name,referenceId:String(beneficiary.referenceId??""),group:beneficiary.group as "I"|"II"|"III"|"IV",share:n(beneficiary.share,"participación del heredero",100),disabilityGrade,disabilityEvidenceReviewed:beneficiary.disabilityEvidenceReviewed,housingResidenceEligible:beneficiary.housingResidenceEligible,housingMaintenanceConfirmed:beneficiary.housingMaintenanceConfirmed};
    }),
   });
   estateBeforeLegacies=inventory.total;mass=inventory.total;
   individual=distribution.individual;base=distribution.individual;reduction=distribution.reduction;
   inheritanceTaxable=distribution.taxable;inheritanceGross=distribution.gross;
   inheritancePreBonus=distribution.preBonus;inheritanceDue=distribution.due;
   const inputBeneficiaries=x.beneficiaries as Array<Record<string,unknown>>;
   beneficiaryResults=distribution.beneficiaries.map((beneficiary,index)=>{
    const reference=String(inputBeneficiaries[index]?.referenceId??"");
    const priorBases=matchingHistory.filter(record=>record.recipientReference===reference).map(record=>record.taxableBase);
    const accumulated=priorBases.length&&(beneficiary.taxable>0n||priorBases.some(value=>value>0n))?calculateAccumulatedTax({currentTaxableBase:beneficiary.taxable,priorTaxableBases:priorBases,group:beneficiary.group}):null;
    const effectivePreBonus=accumulated?.currentTaxQuota??beneficiary.preBonus;
    const effectiveDue=beneficiary.bonus===99?divRound(effectivePreBonus,100n):effectivePreBonus;
    inheritancePreBonus+=effectivePreBonus-beneficiary.preBonus;
    inheritanceDue+=effectiveDue-beneficiary.due;
    return {
     name:beneficiary.name,group:beneficiary.group,share:Number(beneficiary.share)/100,
     individual:asEuros(beneficiary.individual),reduction:asEuros(beneficiary.reduction),
     kinshipReduction:asEuros(beneficiary.kinshipReduction),disabilityReduction:asEuros(beneficiary.disabilityReduction),housingResidenceReduction:asEuros(beneficiary.housingResidenceReduction),businessReliefReduction:asEuros(beneficiary.businessReliefReduction),
     disabilityGrade:inputBeneficiaries[index]?.disabilityGrade??0,
     taxable:asEuros(beneficiary.taxable),gross:asEuros(beneficiary.gross),
     coefficient:beneficiary.coefficient,preBonus:asEuros(effectivePreBonus),
     bonus:beneficiary.bonus/100,due:asEuros(effectiveDue),
     accumulated:!!accumulated,effectiveRate:accumulated?Number(accumulated.effectiveRateBasisPoints)/100:null,accumulatedBase:accumulated?asEuros(accumulated.theoreticalTaxableBase):null,theoreticalQuota:accumulated?asEuros(accumulated.theoreticalTaxQuota):null,
    };
   });
   model="Modelos 660 y 650";reason="Masa hereditaria inventariada y reparto individual por heredero, con reducción, coeficiente y bonificación calculados separadamente.";
  }else{
   const gift=n(x.giftValue,"valor de la donación"),giftCharges=n(x.giftCharges,"cargas y deudas asumidas");
   const giftNet=gift-giftCharges;base=giftNet>0n?giftNet:0n;if(base<=0n)throw new Error("La base imponible de la donación debe ser positiva.");
   model="Modelo 651";reason="Adquisición lucrativa inter vivos. No se han aplicado reducciones especiales.";
   const selectedBusinessBenefits=[x.giftHousingPurchase,x.giftHousingProperty,x.giftBusinessCreation,x.giftBusinessTransfer,x.giftEntityParticipation].filter(value=>value===true).length;
   if(selectedBusinessBenefits>1)throw new Error("Selecciona una sola reducción especial por donación. Los artículos 32, 33, 34, 35 y 36 no se combinan entre sí en este simulador.");
   if(x.giftHousingPurchase===true){
    if(x.giftCash!==true)throw new Error("La reducción del artículo 32 solo se aplica a donaciones de dinero.");
    if(group!=="I"&&group!=="II")throw new Error("La reducción del artículo 32 exige parentesco de ascendiente a descendiente o equiparado (grupos I o II).");
    const condition=x.housingRecipientQualifies!==true?"none":x.housingRecipientDisability===true?"disability":"other_qualifying_condition";
    const housing=calculateDonationForHabitualHomePurchase({
     date,
     donationCents:gift,
     taxableBaseCents:base,
     priorQualifiedBaseCents:n(x.housingPriorBase,"donaciones anteriores para el límite de vivienda"),
     donorIsAscendantOrEquivalent:x.housingDonorAscendant===true,
     recipientCondition:condition,
     preexistingWealthCents:n(x.housingPreexistingWealth,"patrimonio preexistente"),
     amountAppliedToPurchaseCents:n(x.housingAppliedAmount,"importe aplicado a la compra"),
     propertyInAndalusia:x.housingPropertyAndalusia===true,
     purchaseDate:typeof x.housingPurchaseDate==="string"?x.housingPurchaseDate:"",
     purchaseDeedIdentifiesDonationAndApplication:x.housingDeedRecordsDonation===true,
     recipientMaintainsHabitualResidenceForThreeYears:x.housingMaintenanceThreeYears===true,
    });
    if(!housing.eligible)throw new Error("No se cumplen todos los requisitos declarados del artículo 32 o se ha superado el límite agregado. Revisa los datos y la documentación de la reducción por vivienda habitual.");
    reduction=housing.reductionCents;
    reason="Reducción del 99% por donación de dinero para adquisición de vivienda habitual (artículo 32 Ley 5/2021), sujeta a comprobación documental.";
   }
   if(x.giftHousingProperty===true){
    if(x.giftHousingPurchase===true)throw new Error("Selecciona solo una modalidad de reducción por vivienda: dinero para compra (art. 32) o donación del inmueble (art. 33).");
    if(x.giftCash===true||x.giftArt12===true||x.giftRequiresDeed!==true||x.publicDeed!==true)throw new Error("La reducción del artículo 33 exige donación de inmueble formalizada en escritura pública.");
    if(group!=="I"&&group!=="II")throw new Error("La reducción del artículo 33 exige parentesco de ascendiente a descendiente o equiparado (grupos I o II).");
    const condition=x.housingPropertyRecipientQualifies!==true?"none":x.housingPropertyRecipientDisability===true?"disability":"other_qualifying_condition";
    const housingProperty=calculateDonationOfHabitualHome({
     date,
     donatedPropertyValueCents:gift,
     taxableBaseCents:base,
     priorQualifiedBaseCents:n(x.housingPropertyPriorBase,"donaciones anteriores para el límite de vivienda"),
     donorIsAscendantOrEquivalent:x.housingPropertyDonorAscendant===true,
     recipientCondition:condition,
     preexistingWealthCents:n(x.housingPropertyPreexistingWealth,"patrimonio preexistente"),
     recipientReceivesFullOwnership:x.housingPropertyFullOwnership===true,
     propertyInAndalusia:x.housingPropertyInAndalusia===true,
     propertyBecomesRecipientHabitualResidence:x.housingPropertyHabitualUse===true,
     publicDeed:x.publicDeed===true&&x.housingPropertyPublicDeed===true,
     publicDeedStatesHabitualUseAndThreeYearCommitment:x.housingPropertyDeedCommitment===true,
     recipientMaintainsHabitualResidenceForThreeYears:x.housingPropertyMaintenance===true,
    });
    if(!housingProperty.eligible)throw new Error("No se cumplen todos los requisitos declarados del artículo 33 o se ha superado el límite agregado. Revisa los datos y la documentación de la reducción por vivienda habitual.");
    reduction=housingProperty.reductionCents;
    reason="Reducción del 99% por donación de vivienda habitual a descendiente (artículo 33 Ley 5/2021), sujeta a comprobación documental.";
   }
   if(x.giftBusinessCreation===true){
    if(x.giftHousingPurchase===true||x.giftHousingProperty===true)throw new Error("Selecciona solo un beneficio especial por donación para esta operación.");
    if(x.giftCash!==true||x.giftArt12===true)throw new Error("La reducción del artículo 34 exige una donación de dinero.");
    if(group==="IV")throw new Error("La reducción del artículo 34 exige que el donatario pertenezca a los grupos I, II o III o esté equiparado.");
    if(x.publicDeed!==true)throw new Error("La reducción del artículo 34 exige escritura pública con destino exclusivo del dinero.");
    const business=calculateDonationForBusinessCreationExpansion({
     date,
     donationCents:gift,
     taxableBaseCents:base,
     priorQualifiedBaseCents:n(x.businessDonationPriorBase,"donaciones anteriores para el límite de empresa"),
     recipientGroup:group as "I"|"II"|"III"|"IV",
     amountAppliedExclusivelyToBusinessCents:n(x.businessDonationAppliedAmount,"importe aplicado a la empresa o negocio"),
     businessManagementAndDirectionInAndalusia:x.businessDonationManagementAndalusia===true,
     managementAndDirectionMaintainedForThreeYears:x.businessDonationMaintenanceThreeYears===true,
     businessEstablishedOrExpandedDate:typeof x.businessDonationEstablishmentDate==="string"?x.businessDonationEstablishmentDate:"",
     publicDeedExpresslyStatesExclusiveBusinessPurpose:x.businessDonationDeedExclusivePurpose===true,
     businessNotPrimarilyAssetManagement:x.businessDonationNotAssetManagement===true,
    });
    if(!business.eligible)throw new Error("No se cumplen todos los requisitos declarados del artículo 34 o se ha superado el límite agregado. Revisa los datos y la documentación de la reducción por empresa o negocio.");
    reduction=business.reductionCents;
    reason="Reducción del 99% por donación de dinero para constituir o ampliar empresa o negocio (artículo 34 Ley 5/2021), sujeta a comprobación documental.";
   }
   if(x.giftBusinessTransfer===true){
    if(x.giftCash===true)throw new Error("La reducción del artículo 35 exige la adquisición de una empresa individual, negocio profesional o bienes y derechos afectos; no una donación exclusivamente dineraria.");
    const businessTransfer=calculateDonationOfIndividualBusiness({date,qualifyingNetValueCents:n(x.businessTransferNetValue,"valor neto cualificado de empresa o negocio"),taxableBaseCents:base,recipientGroup:group as "I"|"II"|"III"|"IV",donorExercisedActivityHabituallyPersonallyAndDirectly:x.businessTransferDonorActive===true,donorReceivedActivityIncome:x.businessTransferDonorIncome===true,donorRetiredOrAbsolutelyIncapacitated:x.businessTransferDonorRetired===true,eligibleRelativeContinuesActivityHabituallyPersonallyAndDirectlyWithIncomeIfDonorRetired:x.businessTransferRelativeContinues===true,recipientMaintainsAcquiredAssetsForThreeYears:x.businessTransferMaintenance===true,valuationReviewedUnderArticle11WealthTaxLaw:x.businessTransferValuationReviewed===true,groupIVEmploymentOrServiceContractCurrent:x.businessTransferGroup4Contract===true,groupIVEmploymentOrServiceSeniorityYears:finiteYears(x.businessTransferSeniorityYears,"artículo 35"),groupIVManagementResponsibilityYears:finiteYears(x.businessTransferManagementYears,"artículo 35"),groupIVManagementEvidenceReviewed:x.businessTransferGroup4Evidence===true});
    if(!businessTransfer.eligible)throw new Error("No se cumplen todos los requisitos del artículo 35 o el valor neto cualificado supera la base imponible. Revisa parentesco, actividad, mantenimiento y valoración conforme al artículo 11 de la Ley 19/1991.");
    reduction=businessTransfer.reductionCents;
    reason="Reducción del 99% del valor neto cualificado de empresa individual o negocio profesional (artículo 35 Ley 5/2021), sujeta a revisión documental.";
   }
   if(x.giftEntityParticipation===true){
    if(x.giftCash===true)throw new Error("La reducción del artículo 36 exige la adquisición de participaciones en una entidad, no una donación exclusivamente dineraria.");
    const entityParticipation=calculateDonationOfEntityParticipation({date,qualifyingNetParticipationValueCents:n(x.businessParticipationNetValue,"valor neto cualificado de participaciones"),taxableBaseCents:base,recipientGroup:group as "I"|"II"|"III"|"IV",donorIndividualParticipationBasisPoints:percentageBasisPoints(x.businessParticipationIndividualPercent,"participación individual del donante"),familyGroupParticipationBasisPoints:percentageBasisPoints(x.businessParticipationFamilyPercent,"participación del grupo familiar"),familyGroupRelationshipUpToSixthDegreeReviewed:x.businessParticipationFamilyRelationshipReviewed===true,donorOrFamilyMemberPerformsPaidManagement:x.businessParticipationPaidManagement===true,entityNotPrimarilyAssetManagement:x.businessParticipationNotAssetManagement===true,recipientMaintainsParticipationForThreeYears:x.businessParticipationMaintenance===true,valuationReviewedUnderArticle36:x.businessParticipationValuationReviewed===true,groupIVEmploymentOrServiceContractCurrent:x.businessParticipationGroup4Contract===true,groupIVEmploymentOrServiceSeniorityYears:finiteYears(x.businessParticipationSeniorityYears,"artículo 36"),groupIVManagementResponsibilityYears:finiteYears(x.businessParticipationManagementYears,"artículo 36"),groupIVManagementEvidenceReviewed:x.businessParticipationGroup4Evidence===true});
    if(!entityParticipation.eligible)throw new Error("No se cumplen todos los requisitos del artículo 36 o el valor neto cualificado supera la base imponible. Revisa porcentajes de participación, parentesco, dirección remunerada, entidad y mantenimiento.");
    reduction=entityParticipation.reductionCents;
    reason="Reducción del 99% del valor neto cualificado de participaciones en entidades (artículo 36 Ley 5/2021), sujeta a revisión documental.";
   }
  }
  const taxable=operation==="inheritance"?inheritanceTaxable:(base>reduction?base-reduction:0n),gross=operation==="inheritance"?inheritanceGross:tariff(taxable),coefficientTenths=group==="I"||group==="II"?10n:group==="III"?15n:19n,coefficient=operation==="inheritance"?null:Number(coefficientTenths)/10;
  let preBonus=operation==="inheritance"?inheritancePreBonus:divRound(gross*coefficientTenths,10n);
  const publicDeed=x.publicDeed===true,fundsOrigin=x.fundsOrigin===true,giftCash=x.giftCash===true,giftArt12=x.giftArt12===true,giftDeferredInstallments=x.giftDeferredInstallments===true,giftDeedIncludesAllInstallments=x.giftDeedIncludesAllInstallments===true,giftFirstDeliveryDate=typeof x.giftFirstDeliveryDate==="string"?x.giftFirstDeliveryDate:"",giftDeedDate=typeof x.giftDeedDate==="string"?x.giftDeedDate:"",giftRequiresDeed=x.giftRequiresDeed===true,giftDeliverySimultaneous=x.giftDeliverySimultaneous===true,voluntary=x.voluntary===true,giftDeedTimely=x.giftDeedTimely===true;
  if(operation==="donation"&&matchingHistory.length){
    const priorBases=matchingHistory.map(record=>record.taxableBase);
    const accumulated=calculateAccumulatedTax({currentTaxableBase:taxable,priorTaxableBases:priorBases,group:group as "I"|"II"|"III"|"IV"});
    preBonus=accumulated.currentTaxQuota;
    effectiveRate=Number(accumulated.effectiveRateBasisPoints)/100;
    accumulatedBase=asEuros(accumulated.theoreticalTaxableBase);
    theoreticalQuota=asEuros(accumulated.theoreticalTaxQuota);
  }
  const donationEligible=operation==="donation"&&donationBonusEligible({date,base,giftCash,giftArt12,giftDeferredInstallments,giftDeedIncludesAllInstallments,giftFirstDeliveryDate,giftDeedDate,giftRequiresDeed,publicDeed,giftDeliverySimultaneous,giftDeedTimely,fundsOrigin,voluntary,thresholdPriorCents:history.thresholdPriorCents});
  const bonus=operation==="inheritance"?null:(group==="I"||group==="II"?(donationEligible?0.99:0):0);
  const due=operation==="inheritance"?inheritanceDue:(bonus===0.99?divRound(preBonus,100n):preBonus);
  return reply({status:"calculated",op:operation,group,model,mass:asEuros(mass),estateBeforeLegacies:asEuros(estateBeforeLegacies),estateInventory:estateInventory.map(asset=>({description:asset.description,kind:asset.kind,grossValue:asEuros(asset.grossValue),ownership:Number(asset.ownership)/100,ownedValue:asEuros(asset.ownedValue)})),beneficiaries:beneficiaryResults,individual:asEuros(individual),base:asEuros(base),reduction:asEuros(reduction),taxable:asEuros(taxable),gross:asEuros(gross),coefficient,preBonus:asEuros(preBonus),bonus,due:asEuros(due),effectiveRate,accumulatedBase,theoreticalQuota,reason,note:"Estimación del régimen ordinario andaluz para hechos imponibles desde 2022. La acumulación del artículo 30 LISD usa las bases liquidables anteriores declaradas y el tipo medio teórico; no se deducen automáticamente cuotas previas. Incluye la reducción por discapacidad individual de los herederos cuando se declara revisada la acreditación (sin verificación documental automática) y, en donaciones, la reducción del artículo 32 para dinero destinado a comprar vivienda habitual cuando se declara y acredita cada requisito. Incluye también, en donaciones, la reducción del artículo 33 por donación de vivienda habitual cuando se declaran sus requisitos. Incluye también, en donaciones, la reducción del artículo 34 para dinero destinado a constituir o ampliar empresa o negocio cuando se declaran sus requisitos. Incluye, en donaciones, las reducciones de los artículos 35 y 36 cuando se declaran sus requisitos y se aporta una valoración fiscal revisada. No incluye otras reducciones especiales, explotaciones agrarias fuera de los supuestos integrados, usufructo/nuda propiedad, seguros con reglas especiales, no residentes, bienes en varias comunidades ni otros beneficios. La bonificación del 99% en donaciones de grupos I y II exige cumplir los requisitos de formalización y justificación de fondos; se ha aplicado de forma conservadora."});
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation data"},400)}
});