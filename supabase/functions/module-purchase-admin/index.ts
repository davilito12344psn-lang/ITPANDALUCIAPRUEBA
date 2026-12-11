import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const ANON=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const SERVICE=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readJson(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>4096){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}const parsed=JSON.parse(new TextDecoder().decode(bytes));if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Invalid request");return parsed as Record<string,unknown>;}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==ORIGIN)return reply({error:"Origen no permitido."},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Método no permitido."},405);
 if(!URL||!ANON||!SERVICE)return reply({error:"Configuración del servidor incompleta."},503);
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer "))return reply({error:"Inicia sesión como propietario."},401);
 const token=auth.slice(7);const caller=createClient(URL,ANON,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:auth}}});
 const {data:userData,error:userError}=await caller.auth.getUser(token);const user=userData?.user;
 if(userError||!user)return reply({error:"Sesión no válida."},401);
 const {data:aal,error:aalError}=await caller.auth.mfa.getAuthenticatorAssuranceLevel(token);
 if(aalError||aal?.currentLevel!=="aal2")return reply({error:"El propietario debe completar MFA AAL2."},403);
 const service=createClient(URL,SERVICE,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const {data:owner,error:ownerError}=await service.from("owner_registry").select("user_id").eq("user_id",user.id).maybeSingle();
 if(ownerError||!owner)return reply({error:"Solo el propietario puede revisar compras de módulos."},403);
 const {data:ownSuspensions,error:ownSuspensionError}=await service.from("admin_user_suspensions")
  .select("suspension_type,starts_at,ends_at").eq("user_id",user.id).is("lifted_at",null);
 if(ownSuspensionError)return reply({error:"No se pudo verificar el estado de la cuenta propietaria."},503);
 const now=Date.now();
 const suspended=(ownSuspensions??[]).some(s=>
  (!s.starts_at||new Date(s.starts_at).getTime()<=now) &&
  (s.suspension_type==="permanent"||(s.ends_at&&new Date(s.ends_at).getTime()>now))
 );
 if(suspended)return reply({error:"La cuenta propietaria está suspendida y no puede revisar compras."},403);
 let input:Record<string,unknown>;try{input=await readJson(req);}catch(_){return reply({error:"Solicitud no válida."},400);}
 if(input.action==="list"){
  const {data,error}=await service.schema("private").from("module_purchase_requests").select("id,user_id,module_key,amount_cents,currency,status,payment_method,payment_reference,created_at,paid_at,verified_by,reviewed_at,review_note").order("created_at",{ascending:false}).limit(200);
  if(error)return reply({error:"No se pudieron cargar las solicitudes."},500);
  const rows=data??[];
  const keys=[...new Set(rows.map((x:Record<string,unknown>)=>String(x.module_key)))];
  const users=[...new Set(rows.map((x:Record<string,unknown>)=>String(x.user_id)))];
  const {data:catalog}=keys.length?await service.schema("private").from("module_catalog").select("module_key,module_name").in("module_key",keys):{data:[]};
  const {data:profiles}=users.length?await service.from("perfiles").select("id,email").in("id",users):{data:[]};
  const names=new Map((catalog??[]).map((x:Record<string,unknown>)=>[x.module_key,x.module_name]));
  const emails=new Map((profiles??[]).map((x:Record<string,unknown>)=>[x.id,x.email]));
  return reply({success:true,requests:rows.map((x:Record<string,unknown>)=>({...x,module_name:names.get(x.module_key)??x.module_key,email:emails.get(x.user_id)??null}))});
 }
 if(input.action==="review"){
  const id=typeof input.id==="string"?input.id:"";const decision=typeof input.decision==="string"?input.decision:"";
  const note=typeof input.note==="string"?input.note.trim().slice(0,1000):"";
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)||!["paid","rejected","refunded"].includes(decision))return reply({error:"Revisión no válida."},400);
  const {data,error}=await service.schema("private").rpc("revisar_compra_modulo",{p_purchase_id:id,p_decision:decision,p_verified_by:user.id,p_note:note||null});
  if(error)return reply({error:"No se pudo registrar la revisión."},409);
  return reply({success:true,updated:data===true});
 }
 return reply({error:"Acción no reconocida."},400);
});