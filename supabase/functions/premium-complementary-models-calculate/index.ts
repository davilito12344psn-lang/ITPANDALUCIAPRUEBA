import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const URL=Deno.env.get("SUPABASE_URL")??"";
const ANON=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const ORIGIN="https://davilito12344psn-lang.github.io";
const MAX_BODY=12000;
const MODULES=new Set(["modelo111","modelo115","modelo180","modelo190","modelo390","modelo347","modelo720","modelo349"]);
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}const parsed=JSON.parse(new TextDecoder().decode(bytes));if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Invalid request");return parsed as Record<string,unknown>;}
function n(v:unknown,label:string,min=0,max=1000000000){const x=typeof v==="number"?v:typeof v==="string"&&v.trim()!==""?Number(v):NaN;if(!Number.isFinite(x)||x<min||x>max)throw new Error(label+" no válido.");return x;}
function arr(v:unknown,label:string,maxLength=200){if(!Array.isArray(v)||v.length<1||v.length>maxLength)throw new Error(label+" no válido.");return v.map((x,i)=>n(x,label+" "+(i+1)));}
const round=(x:number)=>Math.round((x+Number.EPSILON)*100)/100;
function calc(moduleKey:string,x:Record<string,unknown>){
 switch(moduleKey){
 case "modelo111":{
  const base=n(x.workBase,"Base de trabajo")+n(x.profBase,"Base profesional")+n(x.otherBase,"Otras bases");
  const ret=n(x.workRetention,"Retención de trabajo")+n(x.profRetention,"Retención profesional")+n(x.otherRetention,"Otras retenciones");
  return {moduleKey,base:round(base),retentions:round(ret),effectiveRate:base?round(ret/base*100):0};
 }
 case "modelo115":{
  const base=n(x.base,"Base de alquiler"),rate=n(x.rate,"Tipo de retención",0,100),adjust=n(x.adjustments,"Ajustes"),exempt=x.exempt===true;
  const gross=exempt?0:round(base*rate/100),due=round(Math.max(0,gross-adjust));
  return {moduleKey,base,rate,exempt,grossRetention:gross,adjustments:adjust,amountDue:due};
 }
 case "modelo180":{
  const bases=arr(x.bases,"Bases trimestrales",4),retentions=arr(x.retentions,"Retenciones trimestrales",4);
  if(bases.length!==4||retentions.length!==4)throw new Error("El Modelo 180 requiere cuatro trimestres completos.");
  return {moduleKey,annualBase:round(bases.reduce((a,b)=>a+b,0)),annualRetentions:round(retentions.reduce((a,b)=>a+b,0)),quarterlyBase:bases.map(round),quarterlyRetentions:retentions.map(round)};
 }
 case "modelo190":{
  const workCount=n(x.workCount,"Perceptores de trabajo",0,1000000),workBase=n(x.workBase,"Base de trabajo"),workRet=n(x.workRetention,"Retenciones de trabajo"),profCount=n(x.profCount,"Perceptores profesionales",0,1000000),profBase=n(x.profBase,"Base profesional"),profRet=n(x.profRetention,"Retenciones profesionales");
  if(!Number.isInteger(workCount)||!Number.isInteger(profCount))throw new Error("Revisa el número de perceptores.");
  return {moduleKey,workCount,workBase:round(workBase),workRetentions:round(workRet),professionalCount:profCount,professionalBase:round(profBase),professionalRetentions:round(profRet),totalBase:round(workBase+profBase),totalRetentions:round(workRet+profRet),notice:"Resumen agregado orientativo; no genera los registros individualizados exigidos para presentar el Modelo 190."};
 }
 case "modelo390":{
  const output=n(x.output,"IVA devengado"),input=n(x.input,"IVA deducible"),paid=n(x.paid,"Resultados de los modelos 303",-1000000000,1000000000),carry=n(x.carry,"Compensaciones");
  const net=round(output-input-carry);
  return {moduleKey,output,input,carry,annualBasicResult:net,model303Results:round(paid),reconciliationDifference:round(net-paid),notice:"Conciliación básica; no cubre todos los regímenes, sectores diferenciados, prorrata u operaciones especiales."};
 }
 case "modelo347":{
  const amounts=arr(x.amounts,"Importes por tercero",200),threshold=3005.06;
  return {moduleKey,threshold,thirdParties:amounts.map((amount,index)=>({number:index+1,amount:round(amount),exceedsGeneralThreshold:amount>threshold})),notice:"Comprobación orientativa del umbral general; revisa exclusiones, imputación trimestral y operaciones especiales."};
 }
 case "modelo720":{
  const blocks=[
   {name:"Cuentas",current:Math.max(n(x.bankEnd,"Saldo de cuentas a 31/12"),n(x.bankAverage,"Saldo medio de cuentas del último trimestre")),previous:n(x.previousBank,"Valor anterior de cuentas")},
   {name:"Valores, derechos y seguros",current:n(x.assets,"Valores, derechos y seguros"),previous:n(x.previousAssets,"Valor anterior de valores")},
   {name:"Inmuebles",current:n(x.property,"Inmuebles"),previous:n(x.previousProperty,"Valor anterior de inmuebles")}
  ];
  return {moduleKey,blocks:blocks.map(b=>({name:b.name,current:round(b.current),previous:round(b.previous),result:b.previous===0?(b.current>50000?"Supera 50.000 €: posible obligación inicial":"No supera 50.000 €"):(b.current-b.previous>20000?"Incremento superior a 20.000 €: revisar nueva declaración":"No supera incremento de 20.000 €")})),notice:"Comprueba titularidad, porcentajes, exoneraciones y reglas específicas de cada bloque."};
 }
 case "modelo349":{
  const previous=arr(x.previousQuarters,"Trimestres anteriores",4),months=arr(x.currentMonths,"Meses del trimestre actual",3);
  if(previous.length!==4||months.length!==3)throw new Error("Se requieren cuatro trimestres anteriores y los tres meses del trimestre actual.");
  const threshold=50000,total=months.reduce((a,b)=>a+b,0),priorMonthly=previous.some(v=>v>threshold);
  const crossIndex=months.findIndex((_,i)=>months.slice(0,i+1).reduce((a,b)=>a+b,0)>threshold);
  let result;
  if(total===0)result="No hay operaciones intracomunitarias en el período indicado: en general no se presenta Modelo 349 sin operaciones.";
  else if(priorMonthly)result="Debe presentarse con periodicidad mensual por superar 50.000 € en alguno de los cuatro trimestres anteriores.";
  else if(total>threshold)result="El umbral se supera en el mes "+(crossIndex+1)+" del trimestre actual. Debe revisarse el inicio de la periodicidad mensual y el período truncado.";
  else result="Con los importes indicados no se supera el umbral de 50.000 € en el trimestre actual ni en los cuatro anteriores: puede mantenerse la periodicidad trimestral si se cumplen los demás requisitos.";
  return {moduleKey,currentQuarter:round(total),threshold,result};
 }
 default: throw new Error("Módulo complementario no disponible.");
 }
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==ORIGIN)return reply({error:"Origen no permitido."},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Método no permitido."},405);
 if(!URL||!ANON)return reply({error:"Backend no configurado."},503);
 const authorization=req.headers.get("authorization")??"";if(!authorization.startsWith("Bearer "))return reply({error:"Authentication required"},401);
 const supabase=createClient(URL,ANON,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:authorization}}});
 const {data:userResult,error:authError}=await supabase.auth.getUser(authorization.slice(7));if(authError||!userResult.user)return reply({error:"Invalid session"},401);
 const {data:profile,error:profileError}=await supabase.from("perfiles").select("nivel,es_admin").eq("id",userResult.user.id).maybeSingle();
 if(profileError||!profile)return reply({error:"Entitlement unavailable"},403);
 if(profile.es_admin===true){const {data:assurance,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel(authorization.slice(7));if(error||assurance?.currentLevel!=="aal2")return reply({error:"Administrator MFA required",mfa_required:true},403);}
 let input:Record<string,unknown>;try{input=await readBody(req);}catch(e){const msg=e instanceof Error?e.message:"Invalid request";return reply({error:msg},msg==="Request too large"?413:400);}
 const moduleKey=String(input.moduleKey??"");if(!MODULES.has(moduleKey))return reply({error:"Módulo no permitido."},400);
 const {data:allowed,error:accessError}=await supabase.rpc("puede_usar_modulo",{p_module_key:moduleKey});
 if(accessError)return reply({error:"Module authorization unavailable",code:"ACCESS_CHECK_FAILED"},503);
 if(allowed!==true)return reply({error:"Este modelo requiere un plan activo que lo incluya o una compra individual verificada.",code:"MODULE_ACCESS_REQUIRED",module:moduleKey},403);
 try{return reply(calc(moduleKey,input));}catch(e){return reply({error:e instanceof Error?e.message:"Datos no válidos."},400);}
});