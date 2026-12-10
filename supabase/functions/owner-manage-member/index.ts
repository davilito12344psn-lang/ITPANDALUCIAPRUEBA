import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const ORIGIN="https://davilito12344psn-lang.github.io";
const URL=Deno.env.get("SUPABASE_URL")??"";
const ANON=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const SERVICE=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readJson(req:Request,max=2048){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}const parsed=JSON.parse(new TextDecoder().decode(bytes));if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Invalid request");return parsed as Record<string,unknown>;}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==ORIGIN)return reply({error:"Origen no permitido."},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Método no permitido."},405);
 if(!URL||!ANON||!SERVICE)return reply({error:"Configuración del servidor incompleta."},503);
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer "))return reply({error:"Sesión requerida."},401);
 const caller=createClient(URL,ANON,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:auth}}});
 const {data:userData,error:userError}=await caller.auth.getUser(auth.slice(7));const user=userData?.user;if(userError||!user)return reply({error:"Sesión no válida."},401);
 const {data:assurance,error:assuranceError}=await caller.auth.mfa.getAuthenticatorAssuranceLevel(auth.slice(7));
 if(assuranceError||assurance?.currentLevel!=="aal2")return reply({error:"El propietario debe completar MFA antes de gestionar rangos."},403);
 let input:Record<string,unknown>;try{input=await readJson(req);}catch(e){const msg=e instanceof Error?e.message:"Solicitud no válida.";return reply({error:msg},msg==="Request too large"?413:400);}
 const target=typeof input.userId==="string"?input.userId:"";const rank=typeof input.rank==="string"?input.rank:"";
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(target)||target===user.id)return reply({error:"Cuenta de destino no válida."},400);
 if(!["registrado","usuario","cliente","premium","profesional","administrador"].includes(rank))return reply({error:"Rango no permitido. Gestoría se asigna mediante una cuenta empresarial aprobada."},400);
 const admin=createClient(URL,SERVICE,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const {data:owner,error:ownerError}=await admin.from("owner_registry").select("user_id").eq("user_id",user.id).maybeSingle();
 if(ownerError||!owner)return reply({error:"Solo el propietario designado puede asignar rangos."},403);
 const {data:targetProfile,error:targetError}=await admin.from("perfiles").select("id").eq("id",target).maybeSingle();
 if(targetError||!targetProfile)return reply({error:"No se ha encontrado la cuenta seleccionada."},404);
 if(rank==="profesional"){
  const {data:application,error:applicationError}=await admin.from("professional_applications").select("id,status").eq("user_id",target).order("submitted_at",{ascending:false}).limit(1).maybeSingle();
  if(applicationError)return reply({error:"No se pudo verificar la solicitud profesional."},503);
  if(!application)return reply({error:"La persona debe presentar primero una solicitud Profesional."},409);
  if(application.status!=="approved"){
   const {error:reviewError}=await admin.from("professional_applications").update({status:"approved",reviewed_by:user.id,reviewed_at:new Date().toISOString(),review_note:"Aprobación realizada por el propietario desde el panel de rangos."}).eq("id",application.id);
   if(reviewError)return reply({error:"No se pudo aprobar la solicitud profesional."},500);
  }
 }
 const level=rank==="premium"?"premium":rank==="usuario"||rank==="cliente"?"cliente":"registrado";
 const update={es_admin:rank==="administrador",nivel:level,rango:rank==="cliente"?"usuario":rank};
 const {error:updateError}=await admin.from("perfiles").update(update).eq("id",target);
 if(updateError)return reply({error:"No se pudo actualizar el rango."},500);
 return reply({success:true,rank});
});