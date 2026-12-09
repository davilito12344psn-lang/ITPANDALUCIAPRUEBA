import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const ORIGIN="https://davilito12344psn-lang.github.io";
const SUPABASE_URL=Deno.env.get("SUPABASE_URL")??"";
const KEY=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
function reply(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}})}
async function readBody(req:Request){const reader=req.body?.getReader();if(!reader)throw new Error("Request body required");const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>12000){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}const parsed=JSON.parse(new TextDecoder().decode(bytes));if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Invalid request");return parsed as Record<string,unknown>;}
const idOk=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(v);
const text=(v:unknown,max=5000)=>typeof v==="string"?v.trim().slice(0,max):"";
async function adminClient(req:Request){
 const auth=req.headers.get("authorization")??"";if(!auth.startsWith("Bearer "))throw Object.assign(new Error("Authentication required"),{status:401});
 const token=auth.slice(7);const client=createClient(SUPABASE_URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:auth}}});
 const {data:userData,error:userError}=await client.auth.getUser(token);if(userError||!userData.user)throw Object.assign(new Error("Invalid session"),{status:401});
 const {data:profile,error}=await client.from("perfiles").select("es_admin").eq("id",userData.user.id).maybeSingle();
 if(error||profile?.es_admin!==true)throw Object.assign(new Error("Administrator access required"),{status:403});
 const {data:aal,error:aalError}=await client.auth.mfa.getAuthenticatorAssuranceLevel(token);
 if(aalError||aal?.currentLevel!=="aal2")throw Object.assign(new Error("Administrator MFA AAL2 required"),{status:403,code:"MFA_REQUIRED"});
 return {client,userId:userData.user.id};
}
async function load(client:any){
 const [events,citations,documents,procedures,requirements,steps,sources,runs]=await Promise.all([
  client.from("ext_legal_events").select("*").order("detected_at",{ascending:false}).limit(100),
  client.from("ext_citations").select("*").order("created_at"),
  client.from("ext_documents").select("*").order("sort_order"),
  client.from("ext_procedures").select("*").order("name"),
  client.from("ext_requirements").select("*").order("sort_order"),
  client.from("ext_steps").select("*").order("step_order"),
  client.from("ext_sources").select("*").order("title"),
  client.from("ext_monitor_runs").select("*").order("started_at",{ascending:false}).limit(20)
 ]);
 const errors=[events,citations,documents,procedures,requirements,steps,sources,runs].find(x=>x.error);
 if(errors)throw new Error("No se pudo cargar el panel jurídico: "+errors.error.message);
 const docRows=(documents.data??[]);const docIds=docRows.map((x:any)=>x.id);
 let docCitations:any[]=[];
 if(docIds.length){const {data,error}=await client.from("ext_citations").select("*").in("document_id",docIds);if(error)throw new Error("No se pudieron cargar las citas documentales.");docCitations=data??[];}
 const documentsWithCitations=docRows.map((d:any)=>({...d,citations:docCitations.filter((c:any)=>c.document_id===d.id)}));
 return {events:events.data??[],citations:(citations.data??[]).filter((c:any)=>!c.document_id),documents:documentsWithCitations,procedures:procedures.data??[],requirements:requirements.data??[],steps:steps.data??[],sources:sources.data??[],runs:runs.data??[]};
}
async function updateCitation(client:any,id:string,status:string,userId:string){
 const {data:c,error}=await client.from("ext_citations").select("id,exact_quote,source_url,source_id,hash_current,quote_current,verified_source_hash").eq("id",id).single();
 if(error||!c)throw new Error("Cita no encontrada.");
 if(status==="approved"){
  const {data:source}=await client.from("ext_sources").select("last_content_hash").eq("id",c.source_id).maybeSingle();
  if(!c.exact_quote||c.exact_quote.trim().length<15||!c.source_url||!c.hash_current||!c.quote_current||!c.verified_source_hash||!source?.last_content_hash||c.verified_source_hash!==source.last_content_hash)throw new Error("No se puede aprobar: el extracto literal no está cotejado con la última huella monitorizada de su fuente.");
  const response=await fetch(c.source_url,{headers:{"User-Agent":"ITPRF-Legal-Review/1.0","Accept":"text/html,application/xml"},redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error("No se pudo volver a verificar la fuente oficial antes de aprobar.");
  const raw=await response.text();if(raw.length>2*1024*1024)throw new Error("La fuente supera el límite de verificación.");
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));
  const currentHash=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const normalize=(v:string)=>v.replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;|&#xA0;/gi," ").replace(/&quot;/gi,'"').replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/[\s\u00a0]+/g," ").trim().toLocaleLowerCase("es");
  if(currentHash!==source.last_content_hash||!normalize(raw).includes(normalize(c.exact_quote))){
   await client.from("ext_citations").update({hash_current:false,quote_current:false,verified_source_hash:null,legal_review_status:"pending_review"}).eq("id",id);
   throw new Error("La fuente o el extracto ha cambiado. La cita vuelve a pendiente y debe cotejarse de nuevo.");
  }
 }
 const {error:updateError}=await client.from("ext_citations").update({legal_review_status:status,reviewed_by:userId,reviewed_at:new Date().toISOString()}).eq("id",id);
 if(updateError)throw new Error("No se pudo actualizar la cita.");
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==ORIGIN)return reply({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"}});
 if(!["GET","POST"].includes(req.method))return reply({error:"Method not allowed"},405);
 if(!SUPABASE_URL||!KEY)return reply({error:"Backend configuration unavailable"},503);
 let ctx;try{ctx=await adminClient(req);}catch(e){const err=e as Error&{status?:number;code?:string};return reply({error:err.message,code:err.code},err.status??401);}
 const {client,userId}=ctx;
 if(req.method==="GET"){try{return reply(await load(client));}catch(e){return reply({error:e instanceof Error?e.message:"Load failed"},500);}}
 let input:Record<string,unknown>;try{input=await readBody(req);}catch(e){return reply({error:e instanceof Error?e.message:"Invalid request"},400);}
 const action=text(input.action,50),id=text(input.id,80);
 try{
  if(action==="run_monitor"){
   const {data:sources,error:sourceError}=await client.from("ext_sources").select("*").eq("enabled",true).limit(12);
   if(sourceError)throw new Error("No se pudieron cargar las fuentes.");
   const {data:run,error:runError}=await client.from("ext_monitor_runs").insert({status:"running",sources_checked:0,sources_changed:0,errors:[]}).select("id").single();
   if(runError||!run)throw new Error("No se pudo iniciar el registro de monitorización.");
   let checked=0,changed=0;const errors:string[]=[];
   for(const source of sources??[]){
    try{
     const parsed=new URL(source.source_url);
     if(parsed.protocol!=="https:"||!["boe.es","www.boe.es","inclusion.gob.es","www.inclusion.gob.es","sede.administracionespublicas.gob.es","www.mjusticia.gob.es","mjusticia.gob.es"].includes(parsed.hostname))throw new Error("Dominio fuera de la lista permitida.");
     const response=await fetch(source.source_url,{headers:{"User-Agent":"ITPRF-Legal-Monitor/1.0","Accept":"text/html,application/xml,application/json;q=0.9,*/*;q=0.5"},signal:AbortSignal.timeout(12000),redirect:"error"});
     checked++;
     if(!response.ok)throw new Error("HTTP "+response.status);
     const reader=response.body?.getReader();let total=0;const chunks:Uint8Array[]=[];
     if(reader){while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2*1024*1024){await reader.cancel();throw new Error("Fuente supera el límite de 2 MB.");}chunks.push(value);}}
     const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
     const monitorBytes=new TextEncoder().encode(new TextDecoder().decode(bytes));
     const digest=await crypto.subtle.digest("SHA-256",monitorBytes);
     const hash=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
     const previous=source.last_content_hash;
     const update={last_checked_at:new Date().toISOString(),last_http_status:response.status,last_error:null,last_content_hash:hash,last_etag:response.headers.get("etag"),last_modified:response.headers.get("last-modified")};
     const {error:updateError}=await client.from("ext_sources").update(update).eq("id",source.id);if(updateError)throw updateError;
     if(previous&&previous!==hash){
      changed++;
      await client.from("ext_citations").update({hash_current:false,quote_current:false,verified_source_hash:null,legal_review_status:"pending_review"}).eq("source_id",source.id);
      const {error:eventError}=await client.from("ext_legal_events").insert({source_id:source.id,title:"Cambio detectado en fuente oficial: "+source.title,summary:"El contenido público de la fuente ha cambiado desde la última comprobación. Este detector compara huellas del documento completo; no determina el alcance jurídico ni actualiza procedimientos. Requiere revisión manual.",source_url:source.source_url,review_status:"pending_review"});
      if(eventError)throw eventError;
     }
    }catch(e){
     const message=e instanceof Error?e.message:"Error de consulta";errors.push(source.id+": "+message);
     await client.from("ext_sources").update({last_checked_at:new Date().toISOString(),last_error:message}).eq("id",source.id);
    }
   }
   await client.from("ext_monitor_runs").update({finished_at:new Date().toISOString(),status:errors.length?"completed_with_errors":"completed",sources_checked:checked,sources_changed:changed,errors}).eq("id",run.id);
  }else if(action==="review_event"){
   if(!idOk(id)||!["reviewed","not_relevant","pending_review"].includes(text(input.status)))throw new Error("Invalid event review.");
   const {error}=await client.from("ext_legal_events").update({review_status:input.status}).eq("id",id);if(error)throw error;
  }else if(action==="save_citation"){
   if(!idOk(id))throw new Error("Invalid citation id.");
   const payload={article_ref:text(input.article_ref,300),exact_quote:text(input.exact_quote,5000),legal_effect:text(input.legal_effect,3000),source_url:text(input.source_url,1000),legal_review_status:"pending_review",hash_current:false,quote_current:false,verified_source_hash:null,reviewed_by:null,reviewed_at:null};
   if(!payload.article_ref||!payload.exact_quote||!/^https:\/\//.test(payload.source_url))throw new Error("Completa artículo, extracto literal y URL oficial HTTPS.");
   const parsed=new URL(payload.source_url);
   const sourceId=payload.source_url.includes("BOE-A-2026-19632")?"boe-ts-2026-19632":payload.source_url.includes("/rd/2026/04/14/316")?"boe-rd316-2026":payload.source_url.includes("BOE-A-2024-24099")?"boe-reglamento":payload.source_url.includes("BOE-A-1889-4763")?"boe-codigo-civil":parsed.hostname.endsWith("mjusticia.gob.es")?"justicia-nacionalidad":parsed.hostname.endsWith("inclusion.gob.es")&&payload.source_url.includes("instrucciones")?"sem-instrucciones":parsed.hostname.endsWith("inclusion.gob.es")?"ministerio-migraciones":parsed.hostname==="sede.administracionespublicas.gob.es"?"sede-extranjeria":null;
   if(!sourceId)throw new Error("La fuente debe pertenecer al registro oficial monitorizado.");
   const {data:source,error:sourceError}=await client.from("ext_sources").select("source_url").eq("id",sourceId).maybeSingle();
   if(sourceError||!source||source.source_url!==payload.source_url)throw new Error("Usa la URL canónica exacta de la fuente monitorizada para que la huella pueda verificarse.");
   const {error}=await client.from("ext_citations").update({...payload,source_id:sourceId}).eq("id",id);if(error)throw error;
  }else if(action==="verify_citation"){
   if(!idOk(id)||input.confirmed!==true)throw new Error("Confirma el cotejo manual con la publicación oficial.");
   const {data:c,error}=await client.from("ext_citations").select("exact_quote,source_url,source_id").eq("id",id).single();
   if(error||!c?.exact_quote||c.exact_quote.trim().length<15||!/^https:\/\//.test(c.source_url))throw new Error("Guarda primero el artículo, el extracto y la fuente oficial.");
   const parsed=new URL(c.source_url);
   if(!["boe.es","www.boe.es","inclusion.gob.es","www.inclusion.gob.es","sede.administracionespublicas.gob.es","www.mjusticia.gob.es","mjusticia.gob.es"].includes(parsed.hostname))throw new Error("La fuente no pertenece a un dominio oficial permitido.");
   const response=await fetch(c.source_url,{headers:{"User-Agent":"ITPRF-Legal-Review/1.0","Accept":"text/html,application/xml"},redirect:"error",signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw new Error("La fuente oficial no responde correctamente: HTTP "+response.status);
   const raw=await response.text();if(raw.length>2*1024*1024)throw new Error("La fuente supera el límite de verificación.");
   const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));
   const hash=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
   const normalize=(v:string)=>v.replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;|&#xA0;/gi," ").replace(/&quot;/gi,'"').replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/[\s\u00a0]+/g," ").trim().toLocaleLowerCase("es");
   if(!normalize(raw).includes(normalize(c.exact_quote)))throw new Error("El extracto literal no aparece en la fuente consultada. Comprueba artículo, texto y URL; no se ha marcado como vigente.");
   const {data:source,error:sourceError}=await client.from("ext_sources").select("last_content_hash").eq("id",c.source_id).maybeSingle();
   if(sourceError||!source)throw new Error("No se encuentra la fuente en el registro de monitorización.");
   if(source.last_content_hash&&source.last_content_hash!==hash){
    await client.from("ext_citations").update({hash_current:false,quote_current:false,verified_source_hash:null,legal_review_status:"pending_review"}).eq("source_id",c.source_id);
    await client.from("ext_sources").update({last_content_hash:hash,last_checked_at:new Date().toISOString(),last_http_status:response.status,last_error:null}).eq("id",c.source_id);
    await client.from("ext_legal_events").insert({source_id:c.source_id,title:"Cambio detectado durante el cotejo de una cita",summary:"La huella de la fuente difiere de la última monitorización. Las citas de esta fuente se han devuelto a revisión.",source_url:c.source_url,review_status:"pending_review"});
    throw new Error("La fuente ha cambiado desde la última monitorización. Se han invalidado las citas vinculadas; vuelve a revisarlas.");
   }
   if(!source.last_content_hash){const {error:baselineError}=await client.from("ext_sources").update({last_content_hash:hash,last_checked_at:new Date().toISOString(),last_http_status:response.status,last_error:null}).eq("id",c.source_id);if(baselineError)throw baselineError;}
   const {error:updateError}=await client.from("ext_citations").update({hash_current:true,quote_current:true,verified_source_hash:hash,review_note:text(input.note,1000),reviewed_by:userId,reviewed_at:new Date().toISOString()}).eq("id",id);if(updateError)throw updateError;
  }else if(action==="review_citation"||action==="review_document_citation"){
   if(!idOk(id)||!["approved","rejected","superseded","pending_review"].includes(text(input.status)))throw new Error("Invalid citation review.");
   await updateCitation(client,id,String(input.status),userId);
  }else if(action==="save_document"){
   if(!idOk(id))throw new Error("Invalid document id.");
   const payload={document_name:text(input.document_name,300),purpose:text(input.purpose,2000),provided_by:text(input.provided_by,300),applicability:text(input.applicability,1000),how_to_obtain:text(input.how_to_obtain,2000),format_validity:text(input.format_validity,1000),legal_basis:text(input.legal_basis,1000),risk_if_missing:text(input.risk_if_missing,1000),evidence_notes:text(input.evidence_notes,2000),official_url:text(input.official_url,1000),review_status:"pending_review"};
   if(!payload.document_name||!payload.purpose)throw new Error("Indica nombre y finalidad del documento.");
   if(payload.official_url&&!/^https:\/\//.test(payload.official_url))throw new Error("La URL debe usar HTTPS.");
   const {error}=await client.from("ext_documents").update(payload).eq("id",id);if(error)throw error;
  }else if(action==="review_document"){
   if(!idOk(id)||!["approved","rejected","pending_review"].includes(text(input.status)))throw new Error("Invalid document review.");
   if(input.status==="approved"&&input.confirmed!==true)throw new Error("Confirma la revisión documental.");
   const {data:d,error}=await client.from("ext_documents").select("id,procedure_id").eq("id",id).single();if(error||!d)throw new Error("Documento no encontrado.");
   if(input.status==="approved"){
    const {data:citations,error:ce}=await client.from("ext_citations").select("id,legal_review_status,hash_current,quote_current,exact_quote").eq("document_id",id);
    if(ce||!citations?.length||citations.some((c:any)=>c.legal_review_status!=="approved"||!c.hash_current||!c.quote_current||!c.exact_quote))throw new Error("Bloqueado: el documento necesita al menos una cita propia cotejada y aprobada.");
   }
   const {error:updateError}=await client.from("ext_documents").update({review_status:input.status,reviewed_by:userId,reviewed_at:new Date().toISOString(),review_note:text(input.review_note,1000)}).eq("id",id);if(updateError)throw updateError;
  }else if(action==="review_procedure"){
   if(!idOk(id)||!["approve","suspend","draft"].includes(text(input.decision)))throw new Error("Invalid procedure decision.");
   if(input.confirmed!==true)throw new Error("La confirmación de revisión es obligatoria.");
   if(input.decision==="approve"){
    const [c,d,r,s]=await Promise.all([
     client.from("ext_citations").select("id,legal_review_status,hash_current,quote_current,exact_quote").eq("procedure_id",id),
     client.from("ext_documents").select("id,review_status").eq("procedure_id",id).eq("active",true),
     client.from("ext_requirements").select("id").eq("procedure_id",id).eq("active",true),
     client.from("ext_steps").select("id").eq("procedure_id",id).eq("active",true)
    ]);
    if(c.error||d.error||r.error||s.error)throw new Error("No se pudieron verificar los elementos del procedimiento.");
    if(!c.data?.length||c.data.some((x:any)=>x.legal_review_status!=="approved"||!x.hash_current||!x.quote_current||!x.exact_quote))throw new Error("Bloqueado: todas las citas, incluidas las documentales, deben estar cotejadas y aprobadas.");
    if(!d.data?.length||d.data.some((x:any)=>x.review_status!=="approved"))throw new Error("Bloqueado: todos los documentos activos deben estar aprobados.");
    if(!r.data?.length||!s.data?.length)throw new Error("Bloqueado: faltan preguntas o pasos activos.");
    const {data:currentProcedure,error:procedureError}=await client.from("ext_procedures").select("version").eq("id",id).single();if(procedureError||!currentProcedure)throw new Error("No se pudo leer la versión jurídica actual.");const reviewedAt=new Date().toISOString();const {error}=await client.from("ext_procedures").update({legal_review_status:"approved",enabled:true,version:(currentProcedure.version||0)+1,legal_reviewed_at:reviewedAt,legal_reviewed_by:userId,legal_review_note:text(input.review_note,2000),updated_at:reviewedAt}).eq("id",id);if(error)throw error;
   }else{
    const status=input.decision==="suspend"?"suspended":"draft";
    const {error}=await client.from("ext_procedures").update({legal_review_status:status,enabled:false,updated_at:new Date().toISOString()}).eq("id",id);if(error)throw error;
   }
  }else throw new Error("Unknown action.");
  return reply({success:true,data:await load(client)});
 }catch(e){return reply({error:e instanceof Error?e.message:"Review action failed"},400);}
});
