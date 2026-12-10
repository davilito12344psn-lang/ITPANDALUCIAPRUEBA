import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { calculateSimplifiedVat } from "./s303.ts";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const MAX_BODY=4096;
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Invalid request");return data as Record<string,unknown>;}
function n(v:unknown,name:string,min=0,max=1000000000){if(typeof v!=="number"||!Number.isFinite(v)||v<min||v>max)throw new Error("Importe no válido: "+name);return Math.round(v*100)/100;}
const flag=(v:unknown)=>v===true;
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
 let x:Record<string,unknown>;try{x=await readBody(req);}catch(e){const msg=e instanceof Error?e.message:"Invalid request";return reply({error:msg},msg==="Request too large"?413:400);}
 try{
  const mode=String(x.mode);
  if(mode==="m131"){
   const year=n(x.year,"ejercicio",2026,2027),quarter=n(x.quarter,"trimestre",1,4);
   if(!Number.isInteger(year)||!Number.isInteger(quarter))throw new Error("Ejercicio o trimestre no válido.");
   const type=String(x.activity);if(!["modules","nodata","agri"].includes(type))throw new Error("Tipo de actividad no válido.");
   const staff=n(x.staff,"personal asalariado");
   const moduleNet=n(x.moduleNet,"rendimiento neto anual de módulos");
   const manualRate=n(x.manualRate,"porcentaje de pago fraccionado",0,4);
   const noBaseIncome=n(x.noBaseIncome,"ingresos sin datos-base");
   const agriClass=String(x.agriClass);if(!["agri","forest"].includes(agriClass))throw new Error("Clase de actividad agraria no válida.");
   const agriIncome=n(x.agriIncome,"ingresos agrarios");
   const retentionRate=n(x.agriRetentionRate,"porcentaje de retenciones",0,100);
   const youngFarmer=flag(x.youngFarmer);
   const ceuta=flag(x.ceuta),palma=flag(x.palma);
   const withheld=n(x.withheld,"retenciones");
   const prevNet=n(x.prevNet,"rendimiento neto anterior");
   const prevNetProvided=flag(x.prevNetProvided);
   const negativeInput=n(x.negative,"resultados negativos anteriores");
   const homeInput=n(x.home,"deducción por vivienda");
   const homePrior=n(x.homePrior,"deducción por vivienda ya aplicada");
   const previous=n(x.previous,"autoliquidación anterior");
   let base=0,rate=0,payment=0;
   if(type==="modules"){
    rate=String(x.moduleRate)==="auto"?(staff<=0?2:staff<=1?3:4):manualRate;
    if(![2,3,4].includes(rate))throw new Error("El porcentaje de pago fraccionado debe ser 2 %, 3 % o 4 %.");
    const reduction=year===2026?(quarter===4?0.10:0.05):0.05;
    base=moduleNet*(1-reduction);payment=base*rate/100;
   }else if(type==="nodata"){base=noBaseIncome;rate=2;payment=base*0.02;}
   else{
    if(youngFarmer&&agriClass!=="agri")throw new Error("La reducción de agricultor joven no se aplica a actividades forestales.");
    base=agriIncome;
    const noRetentionObligation=agriClass==="agri"&&retentionRate>=70;
    if(noRetentionObligation){rate=0;payment=0;}
    else{rate=youngFarmer?1.5:2;payment=base*rate/100;}
   }
   const palmaEligible=year===2026&&quarter>=3&&palma;
   if(ceuta||palmaEligible)payment*=0.4;
   const minoration=prevNetProvided?(prevNet<=9000?100:prevNet<=10000?75:prevNet<=11000?50:prevNet<=12000?25:0):0;
   const beforeNegative=payment-withheld-minoration;
   const negative=Math.min(Math.max(0,beforeNegative),negativeInput);
   const afterNegative=beforeNegative-negative;
   const home=Math.min(Math.max(0,afterNegative),homeInput,Math.max(0,660.14-homePrior));
   const final=afterNegative-home-previous;
   const noObligation=type==="agri"&&agriClass==="agri"&&retentionRate>=70;
   return reply({status:"calculated",mode,base:Math.round(base*100)/100,rate,payment:Math.round(payment*100)/100,withheld,minoration,negativeApplied:negative,homeApplied:home,previous,amount:Math.round(final*100)/100,noObligation,
    message:noObligation?"No habría obligación de presentar el pago fraccionado por esta actividad si el porcentaje de retenciones está correctamente calculado y se cumplen los requisitos.":final>0?"Estimación positiva a ingresar.":final<0?(quarter===4?"Resultado negativo: el cuarto trimestre se declara como negativo, no como importe a deducir en el siguiente ejercicio.":"Resultado negativo: podría quedar a deducir en pagos posteriores del mismo ejercicio."):"Resultado cero.",
    note:"Simulación orientativa del Modelo 131. Comprueba los datos-base, índices, reducciones, exclusiones y requisitos de vivienda y territoriales con las instrucciones oficiales."});
  }
  if(mode==="s303"){
   const year=n(x.year,"ejercicio",2026,2027),period=n(x.period,"período",1,4);
   if(!Number.isInteger(year)||!Number.isInteger(period))throw new Error("Ejercicio o período no válido.");
   const annual=n(x.annual,"cuota devengada por módulos"),percent=n(x.percent,"porcentaje de ingreso a cuenta",0,100),seasonIndex=n(x.seasonIndex,"índice corrector de temporada",0.01,10),seasonDaysPrior=n(x.seasonDaysPrior,"días de temporada ejercicio anterior",0,180),seasonDaysCurrent=n(x.seasonDaysCurrent,"días de temporada trimestre actual",0,92),seasonDaysAnnual=n(x.seasonDaysAnnual,"días de temporada ejercicio actual",0,180);
   const input=n(x.input,"cuotas soportadas por operaciones corrientes"),paid=n(x.paid,"ingresos a cuenta anteriores"),minimum=n(x.minimum,"cuota mínima"),foreignRefund=n(x.foreignRefund,"devoluciones de cuotas soportadas en otros países");
   const investmentInput=n(x.investmentInput,"IVA deducible de activos fijos");
   const intraCommunityQuota=n(x.intraCommunityQuota,"cuotas intracomunitarias");
   const fixedAssetOutputQuota=n(x.fixedAssetOutputQuota,"cuotas por entrega de activos fijos");
   const reverseChargeQuota=n(x.reverseChargeQuota,"cuotas por inversión del sujeto pasivo");
   const regularization=n(x.adjust,"regularización de bienes de inversión",-1000000000);
   const calculated=calculateSimplifiedVat({period,annual,percent,seasonIndex,seasonDaysPrior,seasonDaysCurrent,seasonDaysAnnual,currentInput:input,paid,minimum,foreignRefund,regularization,investmentInput,intraCommunityQuota,fixedAssetOutputQuota,reverseChargeQuota});
   const additionalOutputQuotas=Math.round((intraCommunityQuota+fixedAssetOutputQuota+reverseChargeQuota)*100)/100;
   return reply({
    status:"calculated",mode,year,period,...calculated,additionalOutputQuotas,
    message:calculated.amount>0?"Estimación positiva a ingresar.":calculated.amount<0?"Resultado negativo estimado; revisa el destino (compensar/devolver) según el período y tus circunstancias.":"Resultado estimado cero.",
    note:"Cálculo orientativo del régimen simplificado. En 1T–3T no se descuentan las cuotas soportadas corrientes; en 4T se añade automáticamente el 1 % de difícil justificación y se aplica la cuota mínima. El índice de temporada Z se aplica al ingreso a cuenta en 1T–3T y a la cuota derivada en 4T. Introduce los módulos, porcentajes, días de temporada y mínimos correctos del epígrafe. No se automatizan todos los supuestos especiales."
   });
  }
  if(mode==="annual"){
   const year=n(x.year,"ejercicio",2026,2027);if(!Number.isInteger(year))throw new Error("Ejercicio no válido.");
   const type=String(x.activity);if(!["general","agri","forest"].includes(type))throw new Error("Tipo de actividad no válido.");
   const prior=n(x.prior,"rendimiento neto previo"),amortInput=n(x.amortization,"amortizaciones"),index=n(x.index,"índice corrector",0,100);
   const dieselInput=n(x.diesel,"gasóleo agrícola"),fertilizerInput=n(x.fertilizer,"fertilizantes");
   const amort=type==="forest"?0:amortInput;
   const eligibleAgri=year===2026&&type==="agri";
   const diesel=eligibleAgri?dieselInput*0.35:0;
   const fertilizer=eligibleAgri?fertilizerInput*0.15:0;
   const beforeIndex=Math.max(0,prior-diesel-fertilizer-amort);
   const moduleNet=beforeIndex*index;
   const reduction=year===2026?0.10:0.05;
   const result=moduleNet*(1-reduction);
   return reply({status:"calculated",mode,result:Math.round(result*100)/100,diesel:Math.round(diesel*100)/100,fertilizer:Math.round(fertilizer*100)/100,amort:Math.round(amort*100)/100,amortIgnored:type==="forest"&&amortInput>0,agriInputsIgnored:!eligibleAgri&&(dieselInput>0||fertilizerInput>0),moduleNet:Math.round(moduleNet*100)/100,reduction,note:"Estimación orientativa antes de integrar otros ajustes, reducciones personales y el resto de componentes de la declaración anual. Verifica importes, índices y orden de aplicación con el anexo oficial."});
  }
  throw new Error("Modo de cálculo no válido.");
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation input"},400);}
});
