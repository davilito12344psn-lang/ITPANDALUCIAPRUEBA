(() => {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const labels = {recibido:"Recibido",documentacion_pendiente:"Documentación pendiente",en_revision:"En revisión",presentado:"Presentado",resuelto:"Resuelto",archivado:"Archivado"};
  const states = Object.keys(labels);
  let client, user, profile, isAdmin = false, isProfessional = false, cases = [];
  const node = (tag, cls, text) => { const e=document.createElement(tag); if(cls)e.className=cls; if(text!==undefined)e.textContent=text; return e; };
  const field = (label, control) => { const e=node("label","case-form-field"); e.append(node("span","",label),control); return e; };
  const status = (id, message, error=false) => { const e=document.getElementById(id); if(e){e.textContent=message;e.dataset.type=error?"error":"success";} };
  const stateSelect = value => { const s=document.createElement("select"); s.setAttribute("aria-label","Estado del expediente"); states.forEach(k=>s.add(new Option(labels[k],k,false,k===value))); return s; };

  async function loadClientChoices(){
    const select=$("#case-workflow-client"); if(!select)return;
    select.replaceChildren(new Option("Selecciona un cliente",""));
    let people=[];
    if(isAdmin){
      const r=await client.from("perfiles").select("id,email,rango").order("email").limit(1000);
      if(!r.error)people=(r.data||[]).filter(p=>p.id!==user.id&&p.rango!=="propietario"&&p.rango!=="administrador"&&p.rango!=="profesional");
    }else{
      const r=await client.from("directorio_usuarios").select("user_id,alias").eq("visible",true).order("alias").limit(1000);
      if(!r.error)people=(r.data||[]).filter(p=>p.user_id!==user.id).map(p=>({id:p.user_id,email:p.alias||"Cliente"}));
    }
    people.forEach(p=>select.add(new Option(p.email||"Cliente",p.id||p.user_id)));
    if(!people.length)select.add(new Option("No hay clientes disponibles; deben tener alias visible",""));
  }
  async function loadProfessionalChoices(){
    const wrap=$("#case-workflow-professional-wrap"),select=$("#case-workflow-professional");
    if(!wrap||!select)return; wrap.hidden=!isAdmin; if(!isAdmin)return;
    select.replaceChildren(new Option("Sin asignar",""));
    const r=await client.from("perfiles").select("id,email").eq("rango","profesional").order("email").limit(500);
    if(!r.error)(r.data||[]).forEach(p=>select.add(new Option(p.email||p.id,p.id)));
  }
  async function fetchCases(){
    let all=[];
    for(let offset=0;;offset+=500){
      const r=await client.from("expedientes").select("id,cliente_id,profesional_id,creado_por,codigo,titulo,area,estado,resumen,fecha_apertura,fecha_actualizacion,deleted_at,deleted_by,deletion_reason").order("fecha_actualizacion",{ascending:false}).range(offset,offset+499);
      if(r.error)throw r.error;
      all.push(...(r.data||[]));
      if(!r.data||r.data.length<500)break;
    }
    const actorIds=[...new Set(all.filter(x=>x.deleted_by).map(x=>x.deleted_by))];
    if(actorIds.length){const actors=await client.from("perfiles").select("id,email").in("id",actorIds);if(!actors.error){const names=new Map((actors.data||[]).map(x=>[x.id,x.email]));all.forEach(x=>{if(x.deleted_by)x.deleted_by_email=names.get(x.deleted_by)||x.deleted_by;});}}
    cases=all; return cases;
  }
  async function loadMessages(caseId,box){
    box.replaceChildren(node("p","case-muted","Cargando conversación…"));
    const r=await client.from("expediente_mensajes").select("id,sender_id,cuerpo,creado_en").eq("expediente_id",caseId).order("creado_en",{ascending:true}).limit(100);
    box.replaceChildren();
    if(r.error){box.append(node("p","case-error","No se pudo cargar la conversación."));return;}
    if(!r.data?.length)box.append(node("p","case-muted","Todavía no hay mensajes en este expediente."));
    (r.data||[]).forEach(m=>{const item=node("article","case-message"+(m.sender_id===user.id?" is-mine":""));item.append(node("p","case-message-body",m.cuerpo),node("small","case-muted",(m.sender_id===user.id?"Tú":"Participante")+" · "+new Date(m.creado_en).toLocaleString("es-ES")));box.append(item);});
  }
  async function sendMessage(caseId,form,feedback){
    const body=String(new FormData(form).get("cuerpo")||"").trim();if(!body)return;
    const button=form.querySelector('button[type="submit"]');button.disabled=true;
    const r=await client.from("expediente_mensajes").insert({expediente_id:caseId,sender_id:user.id,cuerpo:body});
    button.disabled=false;
    if(r.error){feedback.textContent="No se pudo enviar. Comprueba que sigues siendo participante del expediente.";feedback.dataset.type="error";return;}
    form.reset();feedback.textContent="Mensaje enviado.";feedback.dataset.type="success";
    await loadMessages(caseId,form.parentElement.querySelector(".case-message-list"));
  }
  async function renderCard(item,staff){
    const card=node("article","case-workflow-card"),head=node("div","case-workflow-card-head");
    head.append(node("h4","",item.titulo+" · "+item.codigo),node("span","case-status",labels[item.estado]||item.estado));
    card.append(head,node("p","case-workflow-meta",(item.area||"General")+" · Actualizado "+new Date(item.fecha_actualizacion).toLocaleString("es-ES")));
    if(item.deleted_at){card.classList.add("is-deleted");card.append(node("p","case-workflow-deleted","ELIMINADO · "+new Date(item.deleted_at).toLocaleString("es-ES")+(item.deleted_by?" · Eliminado por: "+(item.deleted_by_email||item.deleted_by):"")+(item.deletion_reason?" · "+item.deletion_reason:"")));}
    if(staff){
      if(isAdmin){const actions=node("div","case-workflow-admin-actions");const action=node("button","btn btn-secondary",item.deleted_at?"Restaurar expediente":"Eliminar expediente");action.type="button";action.addEventListener("click",async()=>{if(item.deleted_at){if(!confirm("¿Restaurar este expediente?"))return;action.disabled=true;const r=await client.rpc("restaurar_expediente",{p_expediente_id:item.id});if(r.error){alert("No se pudo restaurar: "+r.error.message);action.disabled=false;return;}}else{if(!confirm("¿Enviar a la papelera? Se conservarán el expediente, sus mensajes, documentos vinculados e historial."))return;action.disabled=true;const r=await client.from("expedientes").delete().eq("id",item.id);if(r.error){alert("No se pudo eliminar: "+r.error.message);action.disabled=false;return;}}await refresh();});actions.append(action);card.append(actions);}
      card.append(node("p","case-workflow-meta","Cliente: "+item.cliente_id+(item.profesional_id?" · Profesional asignado":" · Sin profesional asignado")));
      const form=document.createElement("form");form.className="case-update-form";
      const select=stateSelect(item.estado),note=document.createElement("textarea");
      const titleInput=document.createElement("input");titleInput.value=item.titulo||"";titleInput.maxLength=180;titleInput.required=true;
      const areaSelect=document.createElement("select");
      ["ITP","IRPF","Agraria","Extranjeria","Sociedades","Sucesiones","general"].forEach(area=>areaSelect.add(new Option(area,area,false,area===item.area)));
      note.name="nota";note.maxLength=2000;note.required=true;note.placeholder="Avance, documentación solicitada o actuación realizada. Será visible para el cliente.";
      form.append(field("Título",titleInput),field("Área",areaSelect),field("Cambiar estado",select),field("Nota para el cliente",note));
      const submit=node("button","btn btn-primary","Guardar estado y enviar actualización");submit.type="submit";form.append(submit);
      const feedback=node("p","case-form-status");form.append(feedback);
      form.addEventListener("submit",async ev=>{
        ev.preventDefault();const text=note.value.trim();if(!text)return;submit.disabled=true;
        const u=await client.from("expedientes").update({titulo:titleInput.value.trim(),area:areaSelect.value,estado:select.value,resumen:text,fecha_actualizacion:new Date().toISOString()}).eq("id",item.id);
        if(u.error){feedback.textContent="No se pudo actualizar el expediente.";feedback.dataset.type="error";submit.disabled=false;return;}
        const movement=await client.from("expediente_movimientos").insert({expediente_id:item.id,estado:select.value,nota:text,visible_cliente:true,creado_por:user.id});
        const notice=await client.from("notificaciones_cliente").insert({usuario_id:item.cliente_id,titulo:"Actualización de expediente "+item.codigo,cuerpo:text,expediente_id:item.id,creado_por:user.id});
        feedback.textContent=movement.error||notice.error?"El estado se guardó, pero falló el historial o el aviso. Contacta con administración antes de repetir.":"Estado actualizado y aviso enviado al cliente.";
        feedback.dataset.type=movement.error||notice.error?"error":"success";submit.disabled=false;await refresh();
      });
      card.append(form);
    }else{
      card.append(node("p","case-workflow-meta","Estado: "+(labels[item.estado]||item.estado)));
      if(item.resumen)card.append(node("p","case-workflow-summary",item.resumen));
    }
    const convo=node("section","case-conversation");convo.append(node("h5","",staff?"Conversación privada con el cliente":"Conversación privada con tu profesional"));
    const messages=node("div","case-message-list");convo.append(messages);await loadMessages(item.id,messages);
    const form=document.createElement("form");form.className="case-message-compose";
    const area=document.createElement("textarea");area.name="cuerpo";area.required=true;area.maxLength=5000;area.placeholder="Escribe un mensaje…";form.append(area);
    const send=node("button","btn btn-secondary","Enviar mensaje");send.type="submit";form.append(send);
    const feedback=node("p","case-form-status");form.append(feedback);
    form.addEventListener("submit",ev=>{ev.preventDefault();sendMessage(item.id,form,feedback);});
    convo.append(form);card.append(convo);return card;
  }
  async function renderStaff(){
    const box=$("#case-workflow-list");if(!box)return;box.replaceChildren();
    if(!cases.length){box.append(node("p","case-muted","No hay expedientes visibles para esta cuenta."));return;}
    for(const item of cases)box.append(await renderCard(item,true));
  }
  async function renderClient(){
    const box=$("#my-case-list");if(!box)return;
    const r=await client.from("expedientes").select("id,cliente_id,profesional_id,creado_por,codigo,titulo,area,estado,resumen,fecha_apertura,fecha_actualizacion,deleted_at,deleted_by,deletion_reason").eq("cliente_id",user.id).order("fecha_actualizacion",{ascending:false}).limit(100);
    box.replaceChildren();
    if(r.error){box.append(node("p","case-error","No se pudieron cargar tus expedientes."));return;}
    if(!r.data?.length){box.append(node("p","case-muted","Todavía no tienes expedientes asociados a esta cuenta."));return;}
    for(const item of r.data)box.append(await renderCard(item,false));
  }
  async function refresh(){
    try{if(isAdmin||isProfessional){await fetchCases();await renderStaff();}else await renderClient();}
    catch(e){const box=$("#case-workflow-list");if(box)box.textContent="No se pudieron cargar los expedientes. "+(e?.message||"");}
  }
  async function createCase(ev){
    ev.preventDefault();const form=ev.currentTarget,data=new FormData(form);
    const cliente=String(data.get("cliente_id")||""),codigo=String(data.get("codigo")||"").trim(),titulo=String(data.get("titulo")||"").trim();
    if(!cliente||!codigo||!titulo)return;
    const button=form.querySelector('button[type="submit"]');button.disabled=true;
    const assigned=isProfessional?user.id:(String(data.get("profesional_id")||"")||null);
    const r=await client.from("expedientes").insert({cliente_id:cliente,codigo,titulo,area:String(data.get("area")||"general"),resumen:String(data.get("resumen")||"").trim(),creado_por:user.id,profesional_id:assigned});
    button.disabled=false;
    if(r.error){status("case-workflow-create-status","No se pudo crear. Comprueba el código, el cliente y los permisos de tu cuenta.",true);return;}
    form.reset();status("case-workflow-create-status","Expediente creado correctamente.");await refresh();
  }
  async function initialize(){
    client=window.supabaseClient;if(!client)return;
    const auth=await client.auth.getUser();user=auth.data?.user;
    const panel=$("#case-professional-workspace");
    if(auth.error||!user||!panel){if(panel)panel.hidden=true;return;}
    const r=await client.from("perfiles").select("id,rango,es_admin,email").eq("id",user.id).maybeSingle();
    if(r.error||!r.data)return;profile=r.data;
    const role=String(profile.rango||"");
    isAdmin=profile.es_admin===true||role==="administrador"||role==="propietario";
    isProfessional=role==="profesional";
    panel.hidden=!isAdmin&&!isProfessional;
    const form=$("#case-workflow-create-form");if(form){form.hidden=!isAdmin&&!isProfessional;form.onsubmit=createCase;}
    if(isAdmin||isProfessional){await Promise.all([loadClientChoices(),loadProfessionalChoices()]);await refresh();}
    else await renderClient();
  }
  let running=false;
  async function start(){if(running)return;running=true;try{await initialize();}catch(e){console.error("Área de expedientes:",e);}finally{running=false;}}
  window.addEventListener("itprf-case-workspace-ready",start);
  window.addEventListener("itprf-auth-ready",start);
  window.addEventListener("itprf-auth-initialized",start);
  $("#case-workflow-refresh")?.addEventListener("click",refresh);
  if(window.ITPRF_AUTH_INITIALIZED)start();
})();