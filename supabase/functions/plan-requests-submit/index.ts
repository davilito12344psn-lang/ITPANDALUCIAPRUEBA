import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const ORIGIN = "https://davilito12344psn-lang.github.io";
const OWNER_EMAIL = Deno.env.get("OWNER_NOTIFICATION_EMAIL") ?? "";
const URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const RESEND_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = Deno.env.get("RESEND_FROM_EMAIL") ?? "";
const ENABLED = Deno.env.get("PLAN_REQUESTS_ENABLED") === "true";
const PLANS: Record<string, { monthly: number; yearly: number }> = {
  particular: { monthly: 3.50, yearly: 42.00 },
  premium: { monthly: 6.29, yearly: 69.19 },
  autonomo: { monthly: 12.99, yearly: 129.90 },
  profesional: { monthly: 22.00, yearly: 242.00 },
  gestoria: { monthly: 35.00, yearly: 385.00 }
};
const LABELS: Record<string,string> = { particular:"Particular", premium:"Premium", autonomo:"Autónomo", profesional:"Profesional", gestoria:"Gestoría" };
const esc = (s:string) => s.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c] ?? c));
async function hashClientIp(value:string){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(SERVICE),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const digest=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value));return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");}
async function consumePersistentIpLimit(ipHash:string){
 const response=await fetch(URL+"/rest/v1/rpc/consume_plan_request_ip_rate_limit",{method:"POST",headers:{"apikey":SERVICE,"Authorization":"Bearer "+SERVICE,"Content-Type":"application/json"},body:JSON.stringify({p_ip_hash:ipHash,p_limit:5,p_window_seconds:3600}),signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw new Error("Rate-limit service unavailable.");
 return await response.json()===true;
}
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readJson(req:Request,max=10000){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}const parsed=JSON.parse(new TextDecoder().decode(bytes));if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Invalid request");return parsed as Record<string,unknown>;}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")??"";if(origin!==ORIGIN)return reply({error:"Origen no permitido."},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin"}});
 if(req.method!=="POST")return reply({error:"Método no permitido."},405);
 if(!ENABLED)return reply({error:"El formulario está en preparación. El titular debe completar y publicar la información legal y de privacidad antes de habilitar la recepción de datos."},503);
 if(!URL||!SERVICE)return reply({error:"Servicio de solicitudes no configurado."},503);
 const clientIp=(req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||"").trim();
 if(!clientIp||clientIp.length>80)return reply({error:"No se pudo verificar el origen de la solicitud."},503);
 try{if(!await consumePersistentIpLimit(await hashClientIp(clientIp)))return reply({error:"Se ha alcanzado el límite de solicitudes desde esta conexión. Inténtalo más tarde."},429);}
 catch{return reply({error:"No se pudo verificar el límite de seguridad. Inténtalo más tarde."},503);}
 if(Number(req.headers.get("content-length")??"0")>10000)return reply({error:"Solicitud demasiado grande."},413);
 let input:Record<string,unknown>;try{input=await readJson(req);}catch(e){const msg=e instanceof Error?e.message:"Solicitud no válida.";return reply({error:msg},msg==="Request too large"?413:400);}
 if(typeof input.website==="string"&&input.website.trim())return reply({success:true},200);
 const name=typeof input.fullName==="string"?input.fullName.trim().replace(/\s+/g," "):"";
 const username=typeof input.username==="string"?input.username.trim():"";
 const email=typeof input.email==="string"?input.email.trim().toLowerCase():"";
 const phone=typeof input.phone==="string"?input.phone.trim():"";
 const plan=typeof input.plan==="string"?input.plan:"";
 const period=typeof input.period==="string"?input.period:"";
 const message=typeof input.message==="string"?input.message.trim():"";
 if(name.length<2||name.length>120||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||phone.length<6||phone.length>30||!/^[-+()\d\s.]{6,30}$/.test(phone)||!(plan in PLANS)||!["monthly","yearly"].includes(period)||message.length>2000||input.privacyAccepted!==true|| (username && (username.length<2||username.length>40)))return reply({error:"Revisa los datos obligatorios y acepta la información de privacidad."},400);
 const price=period==="monthly"?PLANS[plan].monthly:PLANS[plan].yearly;
 const admin=createClient(URL,SERVICE,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const {count,error:rateError}=await admin.from("plan_requests").select("id",{count:"exact",head:true}).eq("email",email).gte("created_at",new Date(Date.now()-24*60*60*1000).toISOString());
 if(rateError)return reply({error:"No se pudo validar la solicitud. Inténtalo más tarde."},503);
 if((count??0)>=3)return reply({error:"Ya has enviado varias solicitudes con este correo. Inténtalo de nuevo más tarde."},429);
 const {data:created,error:insertError}=await admin.from("plan_requests").insert({full_name:name,username:username||null,email,phone,plan,billing_period:period,amount_eur:price,message,privacy_accepted:true,privacy_version:"2026-12-10"}).select("id,created_at").single();
 if(insertError||!created)return reply({error:"No se pudo registrar la solicitud. Inténtalo de nuevo más tarde."},500);
 let emailSent=false;
 if(RESEND_KEY&&FROM&&OWNER_EMAIL){
   const safeMessage=esc(message).replace(/\n/g,"<br>");
   const periodLabel=period==="monthly"?"Mensual":"Anual";
   const payload={from:FROM,to:[OWNER_EMAIL],reply_to:email,subject:"Nueva solicitud "+LABELS[plan]+" · ITPRF Andalucía",html:"<h2>Nueva solicitud de plan</h2><p><b>Plan:</b> "+esc(LABELS[plan])+" ("+periodLabel+")</p><p><b>Importe publicado:</b> "+price.toFixed(2)+" €</p><p><b>Nombre:</b> "+esc(name)+"</p><p><b>Usuario:</b> "+esc(username||"No indicado")+"</p><p><b>Correo:</b> "+esc(email)+"</p><p><b>Teléfono:</b> "+esc(phone)+"</p><p><b>Mensaje:</b><br>"+safeMessage+"</p><p><b>Fecha:</b> "+new Date(created.created_at).toLocaleString("es-ES")+"</p><p>Solicitud registrada como pendiente. No implica cobro ni activación automática.</p>",text:"Nueva solicitud de plan\nPlan: "+LABELS[plan]+" ("+periodLabel+")\nImporte: "+price.toFixed(2)+" EUR\nNombre: "+name+"\nUsuario: "+(username||"No indicado")+"\nCorreo: "+email+"\nTeléfono: "+phone+"\nMensaje: "+message+"\nID: "+created.id};
   try{const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+RESEND_KEY,"Content-Type":"application/json","Idempotency-Key":"plan-request-"+created.id},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)});emailSent=sent.ok;}catch(_){emailSent=false;}
 }
 return reply({success:true,requestId:created.id,emailSent,message:emailSent?"Solicitud registrada y notificación enviada.":"Solicitud registrada. La notificación por correo está pendiente de configuración o reintento."},201);
});