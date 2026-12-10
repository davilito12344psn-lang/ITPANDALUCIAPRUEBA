import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const MAX_BODY=4096;
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large")}chunks.push(value)}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Invalid request");return data as Record<string,unknown>}
function n(v:unknown,name:string,max=1000000000):bigint{if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>max)throw new Error("Importe no válido: "+name);const raw=String(v).toLowerCase(),m=/^(\d+)(?:\.(\d*))?(?:e([+-]?\d+))?$/.exec(raw);if(!m)throw new Error("Importe no válido: "+name);const digits=(m[1]+(m[2]??"")).replace(/^0+(?=\d)/,""),scale=2+Number(m[3]??0)-(m[2]??"").length,pos=digits.length+scale;if(scale>=0)return BigInt(digits+"0".repeat(scale));const cut=pos,whole=cut>0?digits.slice(0,cut):"0",roundDigit=cut>=0?(digits[cut]??"0"):(("0".repeat(-cut)+digits)[0]??"0");return BigInt(whole||"0")+(roundDigit>="5"?1n:0n)}
function divRound(a:bigint,b:bigint){return (a+b/2n)/b}
function asEuros(c:bigint){return Number(c)/100}
function tariff(base:bigint){const rows:Array<[bigint|null,bigint,bigint]>=[[800000n,56000n,7n],[1500000n,112000n,8n],[3000000n,262000n,10n],[5000000n,502000n,12n],[7000000n,782000n,14n],[10000000n,1262000n,16n],[15000000n,2162000n,18n],[20000000n,3162000n,20n],[40000000n,7562000n,22n],[80000000n,17162000n,24n],[null,0n,26n]];let lower=0n,quota=0n;for(const [upper,nextQuota,rate] of rows){if(upper===null||base<=upper)return quota+divRound((base>lower?base-lower:0n)*rate,100n);lower=upper;quota=nextQuota;}return quota}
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
  const disability=x.disability===true;if(disability)throw new Error("El supuesto de discapacidad requiere aplicar reducciones específicas y queda fuera de este cálculo.");
  const previous=n(x.previousDonations,"donaciones anteriores");if(operation==="donation"&&previous>0n)throw new Error("Hay donaciones anteriores que pueden acumularse legalmente. Requiere cálculo específico.");
  let mass=0n,estateBeforeLegacies=0n,individual=0n,base=0n,reduction=0n,model="",reason="";
  if(operation==="inheritance"){
   const assets=n(x.assets,"bienes y derechos"),household=n(x.household,"ajuar"),added=n(x.added,"bienes adicionables"),charges=n(x.charges,"cargas"),debts=n(x.debts,"deudas"),expenses=n(x.expenses,"gastos deducibles"),exemptions=n(x.exemptions,"exenciones comunes"),legacies=n(x.legacies,"legados"),share=n(x.share,"participación",100),insurance=n(x.insurance,"seguros de vida");
   if(x.householdReviewed!==true)throw new Error("Confirma la revisión del ajuar doméstico. Si existe ajuar sujeto a presunción o cálculo, el supuesto queda fuera del simulador.");
   if(household>0n)throw new Error("El ajuar doméstico requiere análisis de titularidad, bienes incluidos y prueba en contrario. El simulador no lo calcula.");
   if(exemptions>0n)throw new Error("No se admiten exenciones globales del caudal. Identifica las reducciones por adquirente en un cálculo individual.");
   if(legacies>0n)throw new Error("Los legados requieren identificar legatario, bien adjudicado y cargas. No se admite una resta global.");
    if(insurance>0n)throw new Error("Los seguros de vida pueden tener reglas de acumulación, reducción y liquidación propias. No se integran en la adquisición hereditaria ordinaria.");
   if(share>10000n)throw new Error("La participación no puede superar el 100%.");
   const estateRaw=assets+household+added-charges-debts-expenses-exemptions;
   estateBeforeLegacies=estateRaw>0n?estateRaw:0n;
   mass=estateBeforeLegacies>legacies?estateBeforeLegacies-legacies:0n;
   individual=divRound(mass*share,10000n);base=individual;
   reduction=group==="I"||group==="II"?100000000n:group==="III"?1000000n:0n;
   model="Modelos 660 y 650";reason="Masa hereditaria neta y participación individual; los seguros de vida se liquidan separadamente.";
  }else{
   const gift=n(x.giftValue,"valor de la donación"),giftCharges=n(x.giftCharges,"cargas y deudas asumidas");
   const giftNet=gift-giftCharges;base=giftNet>0n?giftNet:0n;if(base<=0n)throw new Error("La base imponible de la donación debe ser positiva.");
   model="Modelo 651";reason="Adquisición lucrativa inter vivos. No se han aplicado reducciones especiales.";
  }
  const taxable=base>reduction?base-reduction:0n,gross=tariff(taxable),coefficientTenths=group==="I"||group==="II"?10n:group==="III"?15n:19n,coefficient=Number(coefficientTenths)/10,preBonus=divRound(gross*coefficientTenths,10n);
  const publicDeed=x.publicDeed===true,fundsOrigin=x.fundsOrigin===true,giftCash=x.giftCash===true,giftRequiresDeed=x.giftRequiresDeed===true,giftDeliverySimultaneous=x.giftDeliverySimultaneous===true,voluntary=x.voluntary===true,giftDeedTimely=x.giftDeedTimely===true;
  const cashSmallException=operation==="donation"&&giftCash&&base<=500000n;
  const noDeedSmallGift=operation==="donation"&&!giftCash&&!giftRequiresDeed&&base<=500000n;
  const formalized=cashSmallException||noDeedSmallGift||(publicDeed&&(giftCash?giftDeedTimely:(giftRequiresDeed||giftDeliverySimultaneous)));
  const fundsOk=!giftCash||base<=500000n||fundsOrigin;
  const bonus=group==="I"||group==="II"?(operation==="inheritance"?0.99:(formalized&&(voluntary)&&fundsOk?0.99:0)):0;
  const due=bonus===0.99?divRound(preBonus,100n):preBonus;
  return reply({status:"calculated",op:operation,group,model,mass:asEuros(mass),estateBeforeLegacies:asEuros(estateBeforeLegacies),individual:asEuros(individual),base:asEuros(base),reduction:asEuros(reduction),taxable:asEuros(taxable),gross:asEuros(gross),coefficient,preBonus:asEuros(preBonus),bonus,due:asEuros(due),reason,note:"Estimación del régimen ordinario andaluz para hechos imponibles desde 2022. No incluye discapacidad, vivienda habitual, empresa familiar, explotaciones agrarias, usufructo/nuda propiedad, acumulación de donaciones, seguros con reglas especiales, no residentes, bienes en varias comunidades ni otros beneficios. La bonificación del 99% en donaciones de grupos I y II exige cumplir los requisitos de formalización y justificación de fondos; se ha aplicado de forma conservadora."});
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation data"},400)}
});