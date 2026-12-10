import { moneyToCents,centsToMoney,percentOfCents } from "../shared/sociedades-money.mjs";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const MAX_BODY=4096;
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large")}chunks.push(value)}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Invalid request");return data as Record<string,unknown>}
function n(v:unknown,name:string,max=1000000000){if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>max)throw new Error("Importe no válido: "+name);return centsToMoney(moneyToCents(v))}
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
  if(String(x.mode)!=="40.3")throw new Error("El cálculo Premium de este endpoint corresponde a la modalidad 40.3.");
  const period=n(x.period,"período",3);if(![1,2,3].includes(period))throw new Error("Selecciona el período 1/P, 2/P o 3/P.");if(x.foral===true)throw new Error("La tributación conjunta con Hacienda Foral requiere un cálculo específico de reparto territorial.");if(x.noncalendar===true)throw new Error("Este simulador no cubre períodos impositivos que no coinciden con el año natural.");
  const turnover=n(x.turnover,"INCN");const base=n(x.base403,"base imponible acumulada");const rate=n(x.rate,"tipo de gravamen",35);
  const credits=n(x.credits,"bonificaciones");const withheld=n(x.withheld,"retenciones e ingresos a cuenta");const prior=n(x.prior,"pagos previos");const accounting=n(x.accounting,"resultado contable");
  if(rate<=0)throw new Error("El tipo de gravamen debe ser superior a cero.");
  if(x.special===true)throw new Error("El régimen especial, grupo fiscal o exclusión indicada requiere un cálculo individual y no se liquida aquí.");
  if(turnover>6000000&&String(x.mode)!=="40.3")throw new Error("Con INCN igual o superior a 6 millones de euros, debe aplicarse la modalidad 40.3.");
  if(turnover<=6000000&&x.opted403!==true)throw new Error("Para INCN igual o inferior a 6 millones, acredita que la entidad ha optado válidamente por la modalidad 40.3.");
  const highTurnover=turnover>=10000000;
  const ratePercent=highTurnover?Math.ceil(rate*19/20):Math.floor(rate*5/7);
  const grossCents=percentOfCents(moneyToCents(base),ratePercent);
  const creditsCents=moneyToCents(credits),withheldCents=moneyToCents(withheld),priorCents=moneyToCents(prior),accountingCents=moneyToCents(accounting);
  const afterBonificationsCents=Math.max(0,grossCents-creditsCents-withheldCents);
  const percentagePaymentCents=Math.max(0,afterBonificationsCents-priorCents);
  const minimumPaymentCents=highTurnover?Math.max(0,percentOfCents(accountingCents,23)-priorCents):0;
  const dueCents=Math.max(percentagePaymentCents,minimumPaymentCents);
  const gross=centsToMoney(grossCents),afterBonifications=centsToMoney(afterBonificationsCents),percentagePayment=centsToMoney(percentagePaymentCents),minimumPayment=centsToMoney(minimumPaymentCents),due=centsToMoney(dueCents);
  return reply({status:"calculated",mode:"Artículo 40.3 LIS",period,turnover,base,rate,ratePercent,credits,withheld,prior,accounting,gross,afterBonifications,percentagePayment,minimumPayment,due,note:highTurnover?"INCN ≥ 10 millones: se ha aplicado el porcentaje 19/20 redondeado por exceso y el mínimo del 23% del resultado contable positivo, minorado por pagos previos. Debes presentar además el anexo de datos adicionales del Modelo 202. No se han modelado exclusiones del resultado contable ni regímenes especiales.":"INCN inferior a 10 millones: se ha aplicado el porcentaje 5/7 redondeado por defecto. No se aplica el mínimo específico de grandes empresas. Comprueba el tipo de gravamen y la base imponible acumulada conforme a la LIS."});
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation data"},400)}
});