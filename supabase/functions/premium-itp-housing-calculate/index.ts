import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","Pragma":"no-cache","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2048){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("Invalid request");return data as Record<string,unknown>;}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==SITE_ORIGIN)return reply({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 if(!URL||!KEY)return reply({error:"Backend configuration unavailable"},503);
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer "))return reply({error:"Authentication required"},401);
 const supabase=createClient(URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:auth}}});
 const {data:userResult,error:authError}=await supabase.auth.getUser(auth.slice(7));if(authError||!userResult.user)return reply({error:"Invalid session"},401);
 const {data:profile,error:profileError}=await supabase.from("perfiles").select("nivel,es_admin").eq("id",userResult.user.id).maybeSingle();
 if(profileError||!profile)return reply({error:"Entitlement unavailable"},403);
 if(profile.es_admin===true){const {data:assurance,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel(auth.slice(7));if(error||assurance?.currentLevel!=="aal2")return reply({error:"Administrator MFA required",mfa_required:true},403);}
 else if(profile.nivel!=="premium")return reply({error:"Premium subscription required"},403);
 let x:Record<string,unknown>;try{x=await readBody(req);}catch(e){const msg=e instanceof Error?e.message:"Invalid request";return reply({error:msg},msg==="Request too large"?413:400);}
 try{
  const base=x.base;if(typeof base!=="number"||!Number.isFinite(base)||base<=0||base>1000000000)throw new Error("Introduce una base imponible válida.");
  const use=String(x.use),profileType=String(x.profile);
  if(!["habitual","other"].includes(use))throw new Error("Destino del inmueble no válido.");
  if(!["none","under35","violence","rural","disability","family"].includes(profileType))throw new Error("Circunstancia del adquirente no válida.");
  let rate=.07,reason="Tipo general del 7 %";
  if(use==="habitual"){
   if(["under35","violence","rural"].includes(profileType)&&base<=150000){rate=.035;reason="Tipo reducido del 3,5 % sujeto a acreditación de requisitos.";}
   else if(["disability","family"].includes(profileType)&&base<=250000){rate=.035;reason="Tipo reducido del 3,5 % sujeto a acreditación de requisitos.";}
   else if(base<=150000){rate=.06;reason="Tipo reducido del 6 % para vivienda habitual hasta 150.000 €.";}
  }
  const tax=Math.round(base*rate*100)/100;
  return reply({status:"calculated",base,rate,tax,reason,note:"Estimación del tipo general y reducidos de Andalucía. Comprueba vivienda habitual, límites, requisitos personales, valor de referencia catastral y exclusiones antes del Modelo 600."});
 }catch(e){return reply({error:e instanceof Error?e.message:"Invalid calculation input"},400);}
});
