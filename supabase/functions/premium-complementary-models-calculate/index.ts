import { calc } from "./calculations.ts";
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