import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const ORIGIN = "https://davilito12344psn-lang.github.io";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const MAX_BODY = 24 * 1024;
const STATUSES = new Set(["not_started","requested","received","expired","needs_correction","not_applicable"]);

function reply(body: unknown, status=200) {
  return new Response(JSON.stringify(body), { status, headers: {
    "Content-Type":"application/json; charset=utf-8",
    "Access-Control-Allow-Origin":ORIGIN,
    "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":"authorization, apikey, content-type",
    "Access-Control-Max-Age":"600","Vary":"Origin","Cache-Control":"no-store, max-age=0",
    "X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer",
    "Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"
  }});
}
async function body(req:Request) {
  const reader=req.body?.getReader(); if(!reader) throw new Error("Request body required");
  const chunks:Uint8Array[]=[]; let total=0;
  while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BODY){await reader.cancel();throw new Error("Request too large");}chunks.push(value);}
  const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
  const value=JSON.parse(new TextDecoder().decode(bytes));
  if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Invalid request");
  return value as Record<string,unknown>;
}
function validId(value:unknown){return typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(value);}
function safeText(value:unknown,max:number){return typeof value==="string"?value.slice(0,max):"";}
function conditionMet(condition:unknown,answers:Record<string,unknown>):boolean{
 if(!condition||typeof condition!=="object"||Array.isArray(condition)||!Object.keys(condition).length)return true;
 const c=condition as Record<string,unknown>;
 if(Array.isArray(c.all))return c.all.every(item=>conditionMet(item,answers));
 if(Array.isArray(c.any))return c.any.some(item=>conditionMet(item,answers));
 if(typeof c.key!=="string")return false;
 const value=answers[c.key];
 if(Object.prototype.hasOwnProperty.call(c,"equals"))return String(value??"")===String(c.equals);
 if(Array.isArray(c.in))return c.in.map(String).includes(String(value??""));
 if(Object.prototype.hasOwnProperty.call(c,"not_equals"))return String(value??"")!==String(c.not_equals);
 return false;
}

Deno.serve(async(req:Request)=>{
  const origin=req.headers.get("origin");
  if(origin&&origin!==ORIGIN)return reply({error:"Origin not allowed"},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{
    "Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":"authorization, apikey, content-type","Vary":"Origin"
  }});
  if(!["GET","POST"].includes(req.method))return reply({error:"Method not allowed"},405);
  if(!SUPABASE_URL||!KEY)return reply({error:"Backend configuration unavailable"},503);
  const authorization=req.headers.get("authorization")??"";
  if(!authorization.startsWith("Bearer "))return reply({error:"Authentication required",code:"AUTH_REQUIRED"},401);
  const token=authorization.slice(7);
  const supabase=createClient(SUPABASE_URL,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:authorization}}});
  const {data:userData,error:userError}=await supabase.auth.getUser(token);
  const user=userData?.user;if(userError||!user)return reply({error:"Invalid session",code:"AUTH_INVALID"},401);
  const {data:profile,error:profileError}=await supabase.from("perfiles").select("nivel,es_admin").eq("id",user.id).maybeSingle();
  if(profileError||!profile)return reply({error:"Account entitlement unavailable",code:"ENTITLEMENT_UNAVAILABLE"},403);
  const previewRequested=req.method==="GET"&&new URLSearchParams(new URL(req.url).search).get("preview")==="1";
  if(previewRequested){
    const {data:procedures,error}=await supabase.from("ext_procedures").select("*").eq("legal_review_status","draft").eq("enabled",false).order("name");
    if(error)return reply({error:"Unable to load draft preview"},500);
    const result=[];
    for(const p of procedures??[]){
      const [questions,steps,documents,citations]=await Promise.all([
        supabase.from("ext_requirements").select("*").eq("procedure_id",p.id).order("sort_order"),
        supabase.from("ext_steps").select("*").eq("procedure_id",p.id).order("step_order"),
        supabase.from("ext_documents").select("*").eq("procedure_id",p.id).order("sort_order"),
        supabase.from("ext_citations").select("*").eq("procedure_id",p.id).order("created_at")
      ]);
      result.push({...p,questions:questions.data??[],steps:steps.data??[],documents:documents.data??[],citations:citations.data??[]});
    }
    return reply({procedures:result,notice:"Vista previa de borradores: no están aprobados, no constituyen orientación jurídica validada y no permiten crear expedientes."});
  }
  let admin=false;
  if(profile.es_admin===true){const {data:aal,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel(token);admin=!error&&aal?.currentLevel==="aal2";}
  if(profile.es_admin===true&&!admin)return reply({error:"Administrator MFA required",code:"MFA_REQUIRED",mfa_required:true},403);
  const {data:serviceAllowed,error:serviceAccessError}=await supabase.rpc("puede_usar_servicio",{p_service_key:"immigration_casework",p_action:"create"});
  if(serviceAccessError)return reply({error:"Service authorization unavailable",code:"ACCESS_CHECK_FAILED"},503);
  if(serviceAllowed!==true&&!admin)return reply({error:"Your plan does not include this service",code:"SERVICE_ACCESS_REQUIRED"},403);

  if(req.method==="GET"){
    const params=new URLSearchParams(new URL(req.url).search);
    if(params.get("sessions")==="1"){
      const {data:sessions,error:sessionsError}=await supabase.from("ext_sessions").select("id,procedure_id,procedure_version,answers,assessment,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(30);
      if(sessionsError)return reply({error:"Unable to load saved cases"},500);
      const ids=[...new Set((sessions??[]).map(x=>x.procedure_id))];
      const {data:procedures}=ids.length?await supabase.from("ext_procedures").select("id,name,slug").in("id",ids):{data:[]};
      const names=new Map((procedures??[]).map(p=>[p.id,p.name]));
      return reply({sessions:(sessions??[]).map(x=>({...x,procedure_name:names.get(x.procedure_id)??"Procedimiento anterior"}))});
    }
    const sessionId=params.get("session_id");
    if(sessionId){
      if(!validId(sessionId))return reply({error:"Invalid session id"},400);
      const {data:session,error}=await supabase.from("ext_sessions").select("id,user_id,procedure_id,procedure_version,answers,assessment,created_at").eq("id",sessionId).eq("user_id",user.id).maybeSingle();
      if(error||!session)return reply({error:"Session not found"},404);
      const {data:statuses}=await supabase.from("ext_document_status").select("document_id,status,notes,expires_on,updated_at,file_path,file_name,file_size,file_mime,uploaded_at").eq("session_id",sessionId).eq("user_id",user.id);
      return reply({session,documents:statuses??[]});
    }
    const {data:procedures,error}=await supabase.from("ext_procedures").select("*").order("name");
    if(error)return reply({error:"Unable to load procedures"},500);
    const result=[];
    for(const p of procedures??[]){
      const [requirements,steps,citations,documents]=await Promise.all([
        supabase.from("ext_requirements").select("*").eq("procedure_id",p.id).eq("active",true).order("sort_order"),
        supabase.from("ext_steps").select("*").eq("procedure_id",p.id).eq("active",true).order("step_order"),
        supabase.from("ext_citations").select("*").eq("procedure_id",p.id).eq("legal_review_status","approved"),
        supabase.from("ext_documents").select("*").eq("procedure_id",p.id).eq("review_status","approved").eq("active",true).order("sort_order")
      ]);
      result.push({...p,legal_advice_requirements:requirements.data??[],legal_advice_steps:steps.data??[],legal_advice_citations:citations.data??[],legal_advice_documents:documents.data??[]});
    }
    return reply({procedures:result,notice:"Solo se muestran procedimientos activados tras revisión jurídica. La orientación no predice ni garantiza una resolución."});
  }

  let input:Record<string,unknown>;
  try{input=await body(req);}catch(e){const msg=e instanceof Error?e.message:"Invalid request";return reply({error:msg},msg==="Request too large"?413:400);}
  if(input.action==="attach_document"){
    if(!validId(input.session_id)||!validId(input.document_id))return reply({error:"Invalid session or document id"},400);
    const path=safeText(input.file_path,500),name=safeText(input.file_name,150),mime=safeText(input.file_mime,120),size=Number(input.file_size);
    const allowedMime=new Set(["application/pdf","text/plain","text/csv","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"]);
    if(!path.startsWith(user.id+"/")||path.includes("..")||path.includes("\\")||!name||!allowedMime.has(mime)||!Number.isInteger(size)||size<1||size>10*1024*1024)return reply({error:"Invalid private document metadata"},400);
    const extension=name.split(".").pop()?.toLowerCase();
    const mimeByExtension:Record<string,string>={pdf:"application/pdf",txt:"text/plain",csv:"text/csv",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
    if(!extension||mimeByExtension[extension]!==mime)return reply({error:"File extension and MIME type do not match"},400);
    const {data:session,error:sessionError}=await supabase.from("ext_sessions").select("id,procedure_id").eq("id",input.session_id).eq("user_id",user.id).maybeSingle();
    if(sessionError||!session)return reply({error:"Session not found"},404);
    const {data:doc,error:docError}=await supabase.from("ext_documents").select("id,procedure_id").eq("id",input.document_id).eq("procedure_id",session.procedure_id).maybeSingle();
    if(docError||!doc)return reply({error:"Document does not belong to this procedure"},404);
    const storage=supabase.storage.from("immigration-case-documents");
    const {data:file,error:fileError}=await storage.download(path);
    if(fileError||!file||file.size!==size)return reply({error:"The uploaded private file could not be verified"},400);
    const header=new Uint8Array(await file.slice(0,8).arrayBuffer());
    const starts=(values:number[])=>values.every((value,index)=>header[index]===value);
    if(extension==="pdf"&&!starts([0x25,0x50,0x44,0x46,0x2d]))return reply({error:"The file content does not match PDF format"},400);
    if((extension==="docx"||extension==="xlsx")&&!starts([0x50,0x4b,0x03,0x04]))return reply({error:"The file content does not match Office Open XML format"},400);
    if(extension==="txt"||extension==="csv"){const sample=new Uint8Array(await file.slice(0,4096).arrayBuffer());if(sample.includes(0))return reply({error:"Text file contains binary data"},400);}
    const {data:current}=await supabase.from("ext_document_status").select("status,notes,expires_on").eq("session_id",session.id).eq("document_id",doc.id).eq("user_id",user.id).maybeSingle();
    const {data:saved,error:saveError}=await supabase.from("ext_document_status").upsert({
      session_id:session.id,document_id:doc.id,user_id:user.id,status:current?.status??"not_started",notes:current?.notes??"",expires_on:current?.expires_on??null,
      file_path:path,file_name:name,file_size:size,file_mime:mime,uploaded_at:new Date().toISOString(),updated_at:new Date().toISOString()
    },{onConflict:"session_id,document_id"}).select("document_id,file_name,file_size,file_mime,uploaded_at").single();
    if(saveError)return reply({error:"Could not attach the private document"},500);
    return reply({success:true,document:saved});
  }
  if(input.action==="delete_document_file"){
    if(!validId(input.session_id)||!validId(input.document_id))return reply({error:"Invalid session or document id"},400);
    const {data:current,error:currentError}=await supabase.from("ext_document_status").select("id,file_path").eq("session_id",input.session_id).eq("document_id",input.document_id).eq("user_id",user.id).maybeSingle();
    if(currentError||!current)return reply({error:"Document status not found"},404);
    if(current.file_path){const {error:removeError}=await supabase.storage.from("immigration-case-documents").remove([current.file_path]);if(removeError)return reply({error:"Could not remove the private file"},500);}
    const {error:updateError}=await supabase.from("ext_document_status").update({file_path:null,file_name:null,file_size:null,file_mime:null,uploaded_at:null,updated_at:new Date().toISOString()}).eq("id",current.id);
    if(updateError)return reply({error:"Could not clear private file metadata"},500);
    return reply({success:true});
  }
  if(input.action==="update_document_status"){
    if(!validId(input.session_id)||!validId(input.document_id))return reply({error:"Invalid session or document id"},400);
    if(typeof input.status!=="string"||!STATUSES.has(input.status))return reply({error:"Invalid document status"},400);
    const notes=safeText(input.notes,1000);
    const expires= input.expires_on===null||input.expires_on===""?null:input.expires_on;
    if(expires!==null&&(typeof expires!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(expires)||Number.isNaN(Date.parse(expires))))return reply({error:"Invalid expiry date"},400);
    const {data:session,error:sessionError}=await supabase.from("ext_sessions").select("id,procedure_id").eq("id",input.session_id).eq("user_id",user.id).maybeSingle();
    if(sessionError||!session)return reply({error:"Session not found"},404);
    const {data:doc,error:docError}=await supabase.from("ext_documents").select("id,procedure_id").eq("id",input.document_id).eq("procedure_id",session.procedure_id).maybeSingle();
    if(docError||!doc)return reply({error:"Document does not belong to this procedure"},404);
    const {data:current}=await supabase.from("ext_document_status").select("file_path,file_name,file_size,file_mime,uploaded_at").eq("session_id",session.id).eq("document_id",doc.id).eq("user_id",user.id).maybeSingle();
    const payload={session_id:session.id,document_id:doc.id,user_id:user.id,status:input.status,notes,expires_on:expires,updated_at:new Date().toISOString(),file_path:current?.file_path??null,file_name:current?.file_name??null,file_size:current?.file_size??null,file_mime:current?.file_mime??null,uploaded_at:current?.uploaded_at??null};
    const {data:saved,error}=await supabase.from("ext_document_status").upsert(payload,{onConflict:"session_id,document_id"}).select("id,session_id,document_id,status,notes,expires_on,updated_at").single();
    if(error)return reply({error:"Could not save document status"},500);
    return reply({success:true,document:saved});
  }

  if(!validId(input.procedure_id))return reply({error:"Procedure id is required"},400);
  if(input.disclaimer_acknowledged!==true)return reply({error:"The information disclaimer must be accepted"},400);
  if(!input.answers||typeof input.answers!=="object"||Array.isArray(input.answers))return reply({error:"Answers are required"},400);
  const {data:procedure,error:procedureError}=await supabase.from("ext_procedures").select("id,slug,name,version,enabled,legal_review_status").eq("id",input.procedure_id).maybeSingle();
  if(procedureError||!procedure||!procedure.enabled||procedure.legal_review_status!=="approved")return reply({error:"This procedure is not published"},409);
  const {data:requirements,error:reqError}=await supabase.from("ext_requirements").select("requirement_key,question,required_for_assessment,answer_type,options,visibility_condition").eq("procedure_id",procedure.id).eq("active",true).order("sort_order");
  if(reqError)return reply({error:"Unable to validate answers"},500);
  const submitted=input.answers as Record<string,unknown>;
  const known=new Set((requirements??[]).map(r=>r.requirement_key));
  if(Object.keys(submitted).some(k=>!known.has(k)))return reply({error:"Unknown answer field"},400);
  const visible=(requirements??[]).filter(r=>conditionMet(r.visibility_condition,submitted));
  const missing=visible.filter(r=>r.required_for_assessment&&!(typeof submitted[r.requirement_key]==="string"&&String(submitted[r.requirement_key]).trim())).map(r=>r.question);
  if(missing.length)return reply({error:"Complete the required questions",missing},422);
  for(const r of visible){
   const value=submitted[r.requirement_key];if(value===undefined||value==="")continue;
   if(typeof value!=="string"||value.length>2000)return reply({error:"Invalid answer value",field:r.requirement_key},400);
   if(r.answer_type==="yes_no"&&!["yes","no"].includes(value))return reply({error:"Invalid yes/no answer",field:r.requirement_key},400);
   if(r.answer_type==="select"&&!(Array.isArray(r.options)&&r.options.some((option:any)=>String(typeof option==="string"?option:option?.value)===value)))return reply({error:"Invalid selection",field:r.requirement_key},400);
   if(r.answer_type==="date"&&!/^\d{4}-\d{2}-\d{2}$/.test(value))return reply({error:"Invalid date answer",field:r.requirement_key},400);
   if(r.answer_type==="number"&&(!/^\d+(?:[.,]\d+)?$/.test(value)||!Number.isFinite(Number(value.replace(",",".")))))return reply({error:"Invalid numeric answer",field:r.requirement_key},400);
  }
  const cleanAnswers=Object.fromEntries(visible.filter(r=>typeof submitted[r.requirement_key]==="string").map(r=>[r.requirement_key,submitted[r.requirement_key]]));
  const {data:steps}=await supabase.from("ext_steps").select("step_order,title,instructions,responsible_party,official_destination,deadline_rule,warning").eq("procedure_id",procedure.id).eq("active",true).order("step_order");
  const {data:documents}=await supabase.from("ext_documents").select("id,document_code,document_name,purpose,provided_by,applicability,how_to_obtain,format_validity,legal_basis,risk_if_missing,evidence_notes,official_url").eq("procedure_id",procedure.id).eq("active",true).eq("review_status","approved").order("sort_order");
  const {data:citations}=await supabase.from("ext_citations").select("article_ref,legal_effect,source_url").eq("procedure_id",procedure.id).eq("legal_review_status","approved");
  const assessment={
    disclaimer:"Orientación informativa. No determina elegibilidad, no comprueba registros oficiales ni sustituye una revisión individual del expediente.",
    flags:["La respuesta no acredita por sí sola el cumplimiento de los requisitos. Verifica cada dato con documentos y normativa vigente."],
    positive_indicators:[],
    next_steps:(steps??[]).map(s=>s.title),
    route_steps:steps??[],
    document_checklist:documents??[],
    citations:citations??[],
    review_status:"information_only"
  };
  const {data:session,error:saveError}=await supabase.from("ext_sessions").insert({
    user_id:user.id,procedure_id:procedure.id,procedure_version:procedure.version,answers:cleanAnswers,assessment,disclaimer_acknowledged:true
  }).select("id,procedure_id,procedure_version,created_at").single();
  if(saveError)return reply({error:"Could not create private case file"},500);
  return reply({session,assessment});
});
