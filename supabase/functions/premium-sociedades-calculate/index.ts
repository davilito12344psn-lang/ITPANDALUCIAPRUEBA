import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const MAX_BODY=4096;
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large")}chunks.push(value)}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Invalid request");return data as Record<string,unknown>}
function n(v:unknown,name:string,min=0,max=1000000000){if(typeof v!=="number"||!Number.isFinite(v)||v<min||v>max)throw new Error("Importe no válido: "+name);return Math.round(v*100)/100}
function isoDay(value:unknown,name:string){if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error("Indica una fecha válida de "+name+".");const [y,m,d]=value.split("-").map(Number);const stamp=Date.UTC(y,m-1,d);const date=new Date(stamp);if(date.getUTCFullYear()!==y||date.getUTCMonth()!==m-1||date.getUTCDate()!==d)throw new Error("La fecha de "+name+" no existe.");return stamp}
function periodDayCount(start:unknown,end:unknown){const first=isoDay(start,"inicio del período"),last=isoDay(end,"fin del período");if(last<first)throw new Error("La fecha final no puede ser anterior a la inicial.");const [y,m,d]=String(start).split("-").map(Number);if(y!==2026)throw new Error("Este simulador aplica los tipos de gravamen para períodos iniciados en 2026.");const anniversary=Date.UTC(y+1,m-1,d);if(last>=anniversary)throw new Error("El período impositivo no puede superar 12 meses.");return Math.floor((last-first)/86400000)+1}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==SITE_ORIGIN)return reply({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);if(!URL||!KEY)return reply({error:"Backend configuration unavailable"},503);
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
  const companyName=typeof x.companyName==="string"?x.companyName.trim().slice(0,160):"";const entityNif=typeof x.entityNif==="string"?x.entityNif.trim().slice(0,16):"";const accountingResult=n(x.accountingResult,"resultado contable",-1000000000,1000000000);
  const otherIncreases=n(x.increases,"otros aumentos");const otherDecreases=n(x.decreases,"otras disminuciones");const nonDeductible=n(x.nonDeductible,"gastos no deducibles");const amortizationIncrease=n(x.amortizationIncrease,"diferencias de amortización positivas");const provisionsIncrease=n(x.provisionsIncrease,"provisiones no deducibles");const exemptIncome=n(x.exemptIncome,"rentas exentas");const amortizationDecrease=n(x.amortizationDecrease,"diferencias de amortización negativas");const increases=otherIncreases+nonDeductible+amortizationIncrease+provisionsIncrease;const decreases=otherDecreases+exemptIncome+amortizationDecrease;
  const reserve=n(x.capitalizationReserve,"reserva");const losses=n(x.lossesApplied,"BIN compensadas");
  const credits=n(x.credits,"deducciones");const withheld=n(x.withheld,"retenciones");const installments=n(x.installments,"pagos fraccionados");
  const turnover=n(x.turnover,"INCN de referencia");const periodDays=periodDayCount(x.periodStartDate,x.periodEndDate);const periodFraction=Math.min(1,periodDays/365);const type=String(x.rateType);const regime=String(x.entityRegime??"ordinary");if(regime!=="ordinary")throw new Error("Este simulador no liquida regímenes patrimoniales, cooperativas, grupos fiscales ni regímenes especiales. Requiere revisión específica.");if(x.minimumTax!=="no")throw new Error("Confirma expresamente que no resulta aplicable la tributación mínima del artículo 30 bis LIS; si no lo sabes, requiere revisión profesional.");
  const preBase=Math.round((accountingResult+increases-decreases)*100)/100;
  const reserveLimitPercent=turnover<1000000?0.25:0.20;const reserveLimit=Math.round(Math.max(0,preBase)*reserveLimitPercent*100)/100;
  if(reserve>reserveLimit)throw new Error("La reserva de capitalización supera el límite legal estimado del "+(reserveLimitPercent*100)+" % de la base previa ("+reserveLimit.toLocaleString("es-ES")+" €). Comprueba además los requisitos del artículo 25 LIS y el incremento de fondos propios.");
  const afterReserve=Math.max(0,preBase-reserve);
  const binLimitPercent=turnover>=60000000?0.25:turnover>=20000000?0.50:0.70;
  const binMinimum=1000000*periodFraction;
  const binLimit=Math.min(afterReserve,Math.max(binMinimum,preBase*binLimitPercent));
  if(losses>binLimit)throw new Error("La compensación de BIN supera el límite estimado de "+(binLimitPercent*100)+" % con mínimo de "+binMinimum.toLocaleString("es-ES")+" €. Revisa las excepciones legales.");
  const taxableBase=Math.max(0,Math.round((afterReserve-losses)*100)/100);
  let grossRaw=0,rateLabel="";
  if(type==="general"){grossRaw=taxableBase*.25;rateLabel="Tipo general · 25 %";}
  else if(type==="micro"){if(turnover>=1000000)throw new Error("La INCN de referencia no cumple el umbral de microempresa inferior a 1.000.000 €. Revisa también las reglas de grupo y vinculación.");const microThreshold=Math.min(taxableBase,50000*periodDays/365);grossRaw=microThreshold*.19+Math.max(0,taxableBase-microThreshold)*.21;rateLabel="Microempresa · 19 % hasta "+microThreshold.toLocaleString("es-ES")+" € y 21 % sobre el exceso (umbral prorrateado por "+periodDays+" días)";}
  else if(type==="small"){if(turnover>=10000000)throw new Error("La INCN de referencia supera el umbral general de entidad de reducida dimensión. Revisa las reglas de grupo y exclusiones.");grossRaw=taxableBase*.23;rateLabel="Entidad de reducida dimensión · 23 %";}
  else if(type==="new"){grossRaw=taxableBase*.15;rateLabel="Entidad de nueva creación · 15 % (requisitos legales pendientes de comprobación)";}
  else if(type==="manual"){const mr=n(x.manualRate,"tipo manual",0,35);grossRaw=taxableBase*mr/100;rateLabel="Tipo manual introducido · "+mr.toLocaleString("es-ES")+" %";}
  else throw new Error("Tipo impositivo no válido.");
  const gross=Math.round(grossRaw*100)/100;const creditsApplied=Math.min(gross,credits);const liquid=Math.max(0,Math.round((gross-creditsApplied)*100)/100);
  const balance=Math.round((liquid-withheld-installments)*100)/100;
  return reply({status:"calculated",companyName,entityNif,periodDays,accountingResult,increases,decreases,otherIncreases,otherDecreases,nonDeductible,amortizationIncrease,provisionsIncrease,exemptIncome,amortizationDecrease,preBase,reserve,capitalizationReserve:reserve,lossesApplied:losses,binLimitPercent,binLimit,taxableBase,gross,creditsApplied,liquid,withheld,installments,balance,rateLabel,note:"Simulación orientativa del esquema común del Modelo 200. Aplica límites generales estimados de BIN según INCN y duración del período. No determina excepciones a esos límites, la reserva de capitalización, límites de deducciones, tributación mínima, gastos financieros, operaciones vinculadas ni regímenes especiales. Contrasta los datos y casillas con el Manual AEAT del ejercicio y con asesoramiento profesional."});
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation data"},400)}
});