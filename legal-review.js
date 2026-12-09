(() => {
 const API="https://mlfdqdroqtzptfjbgbjt.supabase.co/functions/v1/legal-review-admin";
 const $=id=>document.getElementById(id);
 const status=(message,type="")=>{const el=$("legal-admin-status");if(el){el.textContent=message;el.className="legal-status "+type;}};
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
 const link=(url,label)=>{const a=el("a","",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
 async function api(method="GET",payload){
  const {data,error}=await supabaseClient.auth.getSession();
  const token=data?.session?.access_token;
  if(error||!token)throw new Error("Tu sesión ha caducado. Inicia sesión de nuevo.");
  const response=await fetch(API,{method,headers:{apikey:"sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL",Authorization:"Bearer "+token,"Content-Type":"application/json"},body:payload?JSON.stringify(payload):undefined,cache:"no-store",credentials:"omit"});
  const result=await response.json().catch(()=>({}));
  if(!response.ok){const e=new Error(result.error||"No se pudo completar la operación.");e.code=result.code||"";throw e;}
  return result;
 }
 function actionButton(parent,label,fn,primary=false){const b=el("button",primary?"primary":"",label);b.type="button";b.addEventListener("click",fn);parent.append(b);return b;}
 async function reviewEvent(id,review_status){try{await api("POST",{action:"review_event",id,status:review_status});await load();}catch(e){status(e.message,"error");}}
 async function reviewCitation(id,review_status){try{await api("POST",{action:"review_citation",id,status:review_status});await load();}catch(e){status(e.message,"error");}}
 async function reviewDocumentCitation(id,review_status){try{await api("POST",{action:"review_document_citation",id,status:review_status});await load();}catch(e){status(e.message,"error");}}
 async function reviewDocument(id,review_status){const confirmed=review_status!=="approved"||confirm("¿Has comprobado que el documento es aplicable, que su fundamento legal está vigente y que la fuente oficial respalda su exigencia?");if(!confirmed)return;try{await api("POST",{action:"review_document",id,status:review_status,confirmed:review_status==="approved"});await load();}catch(e){status(e.message,"error");}}
 async function reviewProcedure(id,decision){const confirmText=decision==="approve"?"¿Confirmas que has revisado todas las citas, requisitos, excepciones y vigencia de este procedimiento?":"¿Confirmas que deseas cambiar el estado de este procedimiento?";if(!confirm(confirmText))return;try{await api("POST",{action:"review_procedure",id,decision});await load();}catch(e){status(e.message,"error");}}
 function renderEvents(items){
  const box=$("legal-events");box.replaceChildren();
  if(!items?.length){box.append(el("div","legal-empty","No hay novedades registradas."));return;}
  for(const item of items){
   const card=el("article","legal-item"),meta=el("div","legal-meta",new Date(item.detected_at).toLocaleString("es-ES")+" · "+item.source_id+" · "+item.review_status),h=el("h3","",item.title),p=el("p","",item.summary);
   card.append(meta,h,p);
   if(item.source_url)card.append(link(item.source_url,"Abrir publicación oficial"));
   const actions=el("div","legal-actions");
   actionButton(actions,"Marcar revisado",()=>reviewEvent(item.id,"reviewed"));
   actionButton(actions,"No relevante",()=>reviewEvent(item.id,"not_relevant"));
   actionButton(actions,"Pendiente",()=>reviewEvent(item.id,"pending_review"));
   card.append(actions);box.append(card);
  }
 }
 function renderCitations(items){
  const box=$("legal-citations");box.replaceChildren();
  const pending=(items||[]).filter(x=>x.legal_review_status!=="approved");
  if(!pending.length){box.append(el("div","legal-empty","No hay citas pendientes. Las referencias aprobadas se muestran en el detalle del procedimiento."));return;}
  for(const item of pending){
   const card=el("article","legal-item"),meta=el("div","legal-meta",item.procedure_id+" · "+item.source_id+" · "+item.legal_review_status),h=el("h3","",item.article_ref),p=el("p","",item.legal_effect);
   card.append(meta,h,p,el("div",item.hash_current&&item.quote_current?"legal-status success":"legal-status error",item.hash_current&&item.quote_current?"Texto vigente: huella y cita coinciden con el último artículo monitorizado.":"ATENCIÓN: no coincide con el último texto monitorizado; no aprobar hasta actualizar la cita."));
   if(item.exact_quote)card.append(el("blockquote","",item.exact_quote));
   card.append(link(item.source_url,"Consultar fuente oficial"));
   const actions=el("div","legal-actions");
   actionButton(actions,"Aprobar cita",()=>reviewCitation(item.id,"approved"),true);
   actionButton(actions,"Rechazar",()=>reviewCitation(item.id,"rejected"));
   actionButton(actions,"Marcar sustituida",()=>reviewCitation(item.id,"superseded"));
   card.append(actions);box.append(card);
  }
 }
 function renderDocuments(items){
  const box=$("legal-documents");box.replaceChildren();
  const pending=(items||[]).filter(x=>x.review_status!=="approved");
  if(!pending.length){box.append(el("div","legal-empty","No hay documentos pendientes de revisión."));return;}
  for(const item of pending){
   const card=el("article","legal-item"),meta=el("div","legal-meta",item.procedure_id+" · "+item.document_code+" · "+item.review_status),h=el("h3","",item.document_name),p=el("p","",item.purpose);
   card.append(meta,h,p,el("p","","Quién lo aporta: "+item.provided_by),el("p","","Aplicabilidad: "+item.applicability));
   if(item.how_to_obtain)card.append(el("p","","Cómo conseguirlo: "+item.how_to_obtain));
   if(item.format_validity)card.append(el("p","","Formato: "+item.format_validity));
   if(item.legal_basis)card.append(el("p","","Fundamento propuesto: "+item.legal_basis));
   if(item.risk_if_missing)card.append(el("p","","Riesgo: "+item.risk_if_missing));
   if(item.evidence_notes)card.append(el("p","","Notas: "+item.evidence_notes));
   if(item.official_url)card.append(link(item.official_url,"Abrir fuente indicada"));
   const citationHeading=el("h4","","Citas legales vinculadas (requieren revisión individual)");
   card.append(citationHeading);
   for(const citation of item.citations||[]){
    const citationBox=el("div","legal-citation-review");
    citationBox.append(el("div","legal-meta",citation.article_ref+" · "+citation.review_status+" · "+citation.source_id));
    citationBox.append(el("div",citation.hash_current&&citation.quote_current?"legal-status success":"legal-status error",citation.hash_current&&citation.quote_current?"Texto vigente: huella y cita coinciden con el último artículo monitorizado.":"ATENCIÓN: cita desactualizada o extracto distinto al texto monitorizado."));
    citationBox.append(el("blockquote","",citation.exact_quote));
    citationBox.append(el("p","",citation.legal_effect||""));
    if(citation.source_url)citationBox.append(link(citation.source_url,"Abrir artículo en el BOE"));
    const citationActions=el("div","legal-actions");
    actionButton(citationActions,"Aprobar cita",()=>reviewDocumentCitation(citation.id,"approved"),true);
    actionButton(citationActions,"Rechazar cita",()=>reviewDocumentCitation(citation.id,"rejected"));
    actionButton(citationActions,"Devolver a pendiente",()=>reviewDocumentCitation(citation.id,"pending_review"));
    citationBox.append(citationActions);card.append(citationBox);
   }
   if(!(item.citations||[]).length)card.append(el("p","legal-status error","Bloqueado: no hay citas normativas vinculadas."));
   const actions=el("div","legal-actions");
   actionButton(actions,"Aprobar documento",()=>reviewDocument(item.id,"approved"),true);
   actionButton(actions,"Rechazar",()=>reviewDocument(item.id,"rejected"));
   actionButton(actions,"Devolver a pendiente",()=>reviewDocument(item.id,"pending_review"));
   card.append(actions);box.append(card);
  }
 }
 function renderProcedures(items,citations,requirements,steps,documents){
  const box=$("legal-procedures");box.replaceChildren();
  for(const item of items||[]){
   const related=(citations||[]).filter(c=>c.procedure_id===item.id),approved=related.filter(c=>c.legal_review_status==="approved").length,reqs=(requirements||[]).filter(x=>x.procedure_id===item.id),activeReqs=reqs.filter(x=>x.active),procedureSteps=(steps||[]).filter(x=>x.procedure_id===item.id),docs=(documents||[]).filter(x=>x.procedure_id===item.id),approvedDocs=docs.filter(x=>x.review_status==="approved").length;
   const card=el("article","legal-item"),h=el("h3","",item.name),p=el("p","",item.description||"Sin descripción"),meta=el("div","legal-meta","Estado: "+item.legal_review_status+" · "+(item.enabled?"ACTIVO":"DESACTIVADO")+" · Citas: "+approved+"/"+related.length+" · Preguntas activas: "+activeReqs.length+"/"+reqs.length+" · Pasos: "+procedureSteps.length+" · Documentos aprobados: "+approvedDocs+"/"+docs.length+" · Versión "+item.version);
   card.append(h,p,meta);
   const rq=el("details","legal-review-detail"),rqTitle=el("summary","","Ver requisitos y preguntas ("+reqs.length+")");rq.append(rqTitle);
   for(const q of reqs){const line=el("div","legal-review-line");line.append(el("strong","",q.sort_order+". "+q.question),el("span","legal-pill",q.active?"Activa":"Inactiva"),el("p","",q.explanation||"Sin explicación"),el("small","legal-meta","Clave: "+q.requirement_key+" · Tipo: "+q.answer_type+" · Obligatoria para evaluación: "+(q.required_for_assessment?"Sí":"No")));rq.append(line);}card.append(rq);
   const st=el("details","legal-review-detail"),stTitle=el("summary","","Ver pasos del procedimiento ("+procedureSteps.length+")");st.append(stTitle);
   for(const step of procedureSteps){const line=el("div","legal-review-line");line.append(el("strong","",step.step_order+". "+step.title),el("p","",step.instructions),el("small","legal-meta","Responsable: "+(step.responsible_party||"No indicado")+" · Destino: "+(step.official_destination||"No indicado")+" · Plazo: "+(step.deadline_rule||"No indicado")));if(step.warning)line.append(el("p","legal-status error",step.warning));st.append(line);}card.append(st);
   const actions=el("div","legal-actions");
   actionButton(actions,"Aprobar y activar",()=>reviewProcedure(item.id,"approve"),true);
   actionButton(actions,"Suspender",()=>reviewProcedure(item.id,"suspend"));
   actionButton(actions,"Devolver a borrador",()=>reviewProcedure(item.id,"draft"));
   card.append(actions);box.append(card);
  }
 }
 function renderSources(items){
  const box=$("legal-sources");box.replaceChildren();
  for(const s of items||[]){
   const card=el("article","legal-source"),h=el("strong","",s.title),state=el("span","legal-pill",s.enabled?"Monitor activo":"Desactivado"),small=el("small","", "Última consulta: "+(s.last_checked_at?new Date(s.last_checked_at).toLocaleString("es-ES"):"Sin consulta")+" · HTTP "+(s.last_http_status||"—")+" · intervalo "+s.check_interval_minutes+" min");
   card.append(h,el("p","",s.source_group+" · "+s.source_type),state,small);
   if(s.last_error)card.append(el("small","legal-status error",s.last_error));
   card.append(link(s.source_url.includes("{fecha}")?"https://www.boe.es/datosabiertos/api/api.php?lang=es":s.source_url,"Abrir fuente"));
   box.append(card);
  }
 }
 function renderRuns(items){
  const box=$("legal-runs");box.replaceChildren();
  for(const run of items||[]){
   const card=el("article","legal-item"),meta=el("div","legal-meta",new Date(run.started_at).toLocaleString("es-ES")+" · "+run.status),p=el("p","", "Fuentes consultadas: "+run.sources_checked+" · cambios detectados: "+run.sources_changed);
   card.append(meta,p);
   if(run.errors?.length)card.append(el("p","legal-status error",run.errors.join(" | ")));
   box.append(card);
  }
 }
 async function load(){
  status("Cargando novedades y revisiones jurídicas…");
  try{
   const data=await api("GET");
   $("legal-admin-content").hidden=false;
   const pendingEvents=(data.events||[]).filter(x=>x.review_status==="pending_review").length;
   const pendingCitations=(data.citations||[]).filter(x=>x.legal_review_status==="pending_review").length;
   const pendingDocumentCitations=(data.documents||[]).flatMap(x=>x.citations||[]).filter(x=>x.review_status==="pending_review").length;
   const pendingDocuments=(data.documents||[]).filter(x=>x.review_status!=="approved").length;
   const activeProcedures=(data.procedures||[]).filter(x=>x.enabled).length;
   const stats=$("legal-admin-stats");stats.replaceChildren();
   [[pendingEvents,"Novedades pendientes"],[pendingCitations,"Citas de procedimientos pendientes"],[pendingDocumentCitations,"Citas documentales pendientes"],[pendingDocuments,"Documentos pendientes"],[activeProcedures,"Procedimientos activos"],[(data.sources||[]).filter(x=>x.enabled).length,"Fuentes monitorizadas"]].forEach(([n,t])=>{const card=el("div","legal-stat");card.append(el("strong","",n),el("span","",t));stats.append(card);});
   renderEvents(data.events);renderCitations(data.citations);renderDocuments(data.documents);renderProcedures(data.procedures,data.citations,data.requirements,data.steps,data.documents);renderSources(data.sources);renderRuns(data.runs);
   status("Acceso de administración verificado con autenticación multifactor (AAL2). No se publica ningún cambio automáticamente.","success");
  }catch(e){
   $("legal-admin-content").hidden=true;
   if(e.code==="MFA_REQUIRED")status("Tu cuenta tiene permisos de administración, pero esta zona exige autenticación multifactor AAL2. Activa un método MFA en tu cuenta y vuelve a iniciar sesión.","error");
   else status(e.message,"error");
  }
 }
 window.addEventListener("itprf-auth-ready",event=>{
  const profile=event.detail?.profile;
  if(!profile){status("Inicia sesión con la cuenta de administración para acceder a este panel.");return;}
  if(profile.es_admin!==true){status("Esta zona está reservada a la administración.");return;}
  load();
 });
 if(typeof supabaseClient!=="undefined"&&supabaseClient){supabaseClient.auth.getSession().then(({data})=>{if(data?.session){supabaseClient.auth.getUser().then(({data:userData})=>{if(userData?.user)load();});}}).catch(()=>{});}
})();