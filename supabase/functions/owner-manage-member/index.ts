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
 const {data:ownSuspensions,error:suspensionError}=await admin.from("admin_user_suspensions")
  .select("suspension_type,starts_at,ends_at").eq("user_id",user.id).is("lifted_at",null);
 if(suspensionError)return reply({error:"No se pudo verificar el estado de la cuenta propietaria."},503);
 const now=Date.now();
 const suspended=(ownSuspensions??[]).some(s=>
  (!s.starts_at||new Date(s.starts_at).getTime()<=now) &&
  (s.suspension_type==="permanent"||(s.ends_at&&new Date(s.ends_at).getTime()>now))
 );
 if(suspended)return reply({error:"La cuenta propietaria está suspendida y no puede modificar roles."},403);
 const plan=typeof input.plan==="string"?input.plan:"keep";
 const planStatus=typeof input.planStatus==="string"?input.planStatus:"pending";
 const paymentVerified=input.paymentVerified===true;
 if(!["keep","free","particular","premium","autonomo","profesional","gestoria"].includes(plan))return reply({error:"Plan no válido."},400);
 if(plan!=="keep"&&plan!=="free"&&!["pending","active","suspended","cancelled","expired"].includes(planStatus))return reply({error:"Estado de plan no válido."},400);
 if(plan!=="keep"&&plan!=="free"&&planStatus==="active"&&!paymentVerified)return reply({error:"Verifica el pago antes de activar el plan."},400);
 const {data:assignment,error:assignmentError}=await admin.rpc("owner_assign_member_access",{
   p_actor_user_id:user.id,p_target_user_id:target,p_rank:rank,
   p_plan_code:plan,p_plan_status:planStatus,p_payment_verified:paymentVerified
 });
 if(assignmentError)return reply({error:assignmentError.message||"No se pudo asignar el rol y el plan."},assignmentError.code==="42501"?403:assignmentError.code==="P0002"?409:400);
 return reply({success:true,rank,assignment});
});