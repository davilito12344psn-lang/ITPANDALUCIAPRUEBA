import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const SITE_ORIGIN="https://davilito12344psn-lang.github.io";
const OWNER_EMAIL="davilito12344psn@gmail.com";
const URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
const RESEND_KEY=Deno.env.get("RESEND_API_KEY")??"";
const FROM=Deno.env.get("RESEND_FROM_EMAIL")??"";
async function readEmailJson(req:Request,max=8192){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}const parsed=JSON.parse(new TextDecoder().decode(bytes));if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Invalid request");return parsed as Record<string,unknown>;}
const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]??c));
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==SITE_ORIGIN)return reply({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 if(!URL||!KEY)return reply({error:"Backend not configured"},503);
 if(!RESEND_KEY||!FROM)return reply({error:"Email service not configured. Add RESEND_API_KEY and RESEND_FROM_EMAIL in Supabase Edge Function Secrets."},503);
 if(Number(req.headers.get("content-length")??"0")>8192)return reply({error:"Request too large"},413);
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer "))return reply({error:"Inicia sesión para enviar una consulta identificada."},401);
 const supabase=createClient(URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:auth}}});
 const {data:userResult,error:authError}=await supabase.auth.getUser(auth.slice(7));const user=userResult?.user;
 if(authError||!user||!user.email||!user.email_confirmed_at)return reply({error:"Necesitas una cuenta con correo verificado."},401);
 let input:Record<string,unknown>;try{input=await readEmailJson(req,8192);}catch(e){const message=e instanceof Error?e.message:"Formato de consulta no válido.";return reply({error:message},message==="Request too large"?413:400)}
 const subject=typeof input.subject==="string"?input.subject.replace(/[\u0000-\u001f\u007f]/g," ").trim():"";
 const message=typeof input.message==="string"?input.message.replace(/\u0000/g,"").trim():"";
 if(subject.length<4||subject.length>120||message.length<15||message.length>5000||input.consent!==true)return reply({error:"Revisa el asunto, el mensaje y la aceptación de privacidad."},400);
 const {data:rank,error:rankError}=await supabase.rpc("mi_rango");if(rankError)return reply({error:"No se pudo verificar tu rango."},403);
 const {error:limitError}=await supabase.from("email_rate_events").insert({user_id:user.id});if(limitError){const limited=String(limitError.message??"").includes("Email rate limit exceeded");return reply({error:limited?"Has alcanzado el límite temporal de consultas. Inténtalo más tarde.":"No se pudo registrar la solicitud de forma segura."},limited?429:500);}
 const safeSubject=escapeHtml(subject),safeMessage=escapeHtml(message).replace(/\n/g,"<br>");
 const payload={from:FROM,to:[OWNER_EMAIL],reply_to:user.email,subject:"Consulta web · "+String(rank)+" · "+subject.slice(0,100),html:"<h2>Nueva consulta desde ITPRF Andalucía</h2><p><b>Rango:</b> "+escapeHtml(String(rank))+"</p><p><b>Cuenta:</b> "+escapeHtml(user.email)+"</p><p><b>Asunto:</b> "+safeSubject+"</p><p>"+safeMessage+"</p><hr><p>Enviado desde el formulario autenticado de la web.</p>",text:"Nueva consulta desde ITPRF Andalucía\nRango: "+String(rank)+"\nCuenta: "+user.email+"\nAsunto: "+subject+"\n\n"+message};
 const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+RESEND_KEY,"Content-Type":"application/json","Idempotency-Key":crypto.randomUUID()},body:JSON.stringify(payload)});
 const result=await sent.json().catch(()=>({}));
 if(!sent.ok)return reply({error:"No se ha podido enviar el correo. Comprueba el dominio remitente y la configuración del proveedor."},502);
 return reply({sent:true,rank,email_id:result.id??null});
});