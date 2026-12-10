(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const labels = {pendiente:"Pendiente",en_curso:"En curso",esperando_usuario:"Esperando respuesta",resuelto:"Resuelto",cerrado:"Cerrado"};
  const categoryLabels = {fiscal:"Fiscal",itp:"ITP",irpf:"IRPF",agraria:"Agraria",extranjeria:"Extranjería",expedientes:"Expedientes",cuenta:"Mi cuenta",general:"General"};
  let client,user,profile,isAdmin=false,isAdminAccount=false,adminMfaRequired=false,isProfessional=false,isPremium=false,people=[],refreshing=false;
  const expandedConversations=new Set();
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  const setStatus=(id,msg,error=false)=>{const n=$("#"+id);if(n){n.textContent=msg;n.dataset.type=error?"error":"success";}};
  const date=v=>v?new Date(v).toLocaleString("es-ES"):"—";
  async function loadProfessionals(){
    if(!isAdmin)return;
    const r=await client.from("perfiles").select("id,email").eq("rango","profesional").order("email").limit(500);
    if(!r.error)people=r.data||[];
  }
  async function loadMessages(conversationId,box){
    box.replaceChildren(el("p","case-muted","Cargando mensajes…"));
    const r=await client.from("priority_messages").select("id,sender_id,body,created_at").eq("conversation_id",conversationId).order("created_at",{ascending:true}).limit(250);
    box.replaceChildren();
    if(r.error){box.append(el("p","case-error","No se pudo consultar la conversación."));return;}
    if(!r.data?.length){box.append(el("p","case-muted","Todavía no hay mensajes. Escribe el primero para iniciar la atención."));return;}
    for(const m of r.data){
      const item=el("article","priority-message"+(m.sender_id===user.id?" mine":""));
      item.append(el("strong","",m.sender_id===user.id?"Tú":"Equipo de atención"),el("p","",m.body),el("time","",date(m.created_at)));
      box.append(item);
    }
  }
  async function sendReply(conversationId,form,feedback){
    const body=String(new FormData(form).get("body")||"").trim();if(!body)return;
    const button=form.querySelector('button[type="submit"]');button.disabled=true;
    const r=await client.from("priority_messages").insert({conversation_id:conversationId,sender_id:user.id,body});
    button.disabled=false;
    if(r.error){feedback.textContent="No se pudo enviar. Comprueba que la conversación siga asignada a tu cuenta.";feedback.dataset.type="error";return;}
    form.reset();feedback.textContent="Mensaje enviado.";feedback.dataset.type="success";
    await refresh();
  }
  async function changeStatus(id,value,feedback){
    const r=await client.rpc("priority_set_status",{p_conversation_id:id,p_status:value});
    if(r.error){feedback.textContent="No se pudo cambiar el estado: "+r.error.message;feedback.dataset.type="error";return;}
    feedback.textContent="Estado actualizado.";feedback.dataset.type="success";await refresh();
  }
  async function assign(id,professionalId,feedback){
    const r=await client.rpc("priority_assign_professional",{p_conversation_id:id,p_professional_id:professionalId||null});
    if(r.error){feedback.textContent="No se pudo asignar: "+r.error.message;feedback.dataset.type="error";return;}
    feedback.textContent="Asignación guardada.";feedback.dataset.type="success";await refresh();
  }
  async function renderConversation(c){
    const details=el("details","priority-conversation");
    const summary=document.createElement("summary");
    const title=el("div","priority-conversation-title");
    title.append(el("strong","",c.subject),el("small","",(categoryLabels[c.category]||"General")+" · "+date(c.last_message_at)));
    const pill=el("span","priority-status-pill",labels[c.status]||c.status);pill.dataset.status=c.status;
    summary.append(title,pill);details.append(summary);
    const body=el("div","priority-conversation-body");
    const meta=el("div","priority-meta");
    meta.append(el("span","", "Solicitante: "+(c.requester_id===user.id?"Tú":(isAdmin?(c.requester_email||c.requester_id):"Usuario Premium/Profesional"))));
    meta.append(el("span","", "Creada: "+date(c.created_at)));
    if(c.assigned_professional_id)meta.append(el("span","", "Profesional asignado: "+(c.assigned_email|| (c.assigned_professional_id===user.id?"Tú":"Asignado"))));
    else meta.append(el("span","","Pendiente de asignación"));
    body.append(meta);
    const feedback=el("p","priority-inline-status");
    if(isAdmin){
      const controls=el("div","priority-admin-controls");
      const label=el("label","","Profesional responsable");
      const select=document.createElement("select");select.add(new Option("Sin asignar",""));
      people.forEach(p=>select.add(new Option(p.email||p.id,p.id,false,p.id===c.assigned_professional_id)));
      label.append(select);
      const assignButton=el("button","btn btn-secondary","Guardar asignación");assignButton.type="button";
      assignButton.addEventListener("click",()=>assign(c.id,select.value,feedback));
      controls.append(label,assignButton);
      body.append(controls);
    }
    if(isAdmin||(isProfessional&&c.assigned_professional_id===user.id)){
      const statusWrap=el("div","priority-status");
      const statusLabel=el("label","","Estado de la consulta");
      const statusSelect=document.createElement("select");
      Object.entries(labels).forEach(([v,l])=>statusSelect.add(new Option(l,v,false,v===c.status)));
      statusLabel.append(statusSelect);
      const save=el("button","btn btn-secondary","Actualizar estado");save.type="button";
      save.addEventListener("click",()=>changeStatus(c.id,statusSelect.value,feedback));
      statusWrap.append(statusLabel,save);body.append(statusWrap);
    }
    const messages=el("div","priority-message-stack");body.append(messages);
    details.addEventListener("toggle",()=>{
      if(details.open){
        expandedConversations.add(c.id);
        if(messages.dataset.loaded!=="true"){messages.dataset.loaded="true";loadMessages(c.id,messages);}
      }else expandedConversations.delete(c.id);
    });
    details.open=expandedConversations.has(c.id);
    const form=document.createElement("form");form.className="priority-reply";
    const area=document.createElement("textarea");area.name="body";area.required=true;area.maxLength=5000;area.placeholder="Escribe una respuesta…";
    const send=el("button","btn btn-primary","Enviar respuesta");send.type="submit";
    form.append(area,send);
    form.addEventListener("submit",ev=>{ev.preventDefault();sendReply(c.id,form,feedback);});
    body.append(form,feedback);details.append(body);return details;
  }
  async function refresh(){
    if(refreshing||!client||!user)return;refreshing=true;
    const box=$("#priority-conversation-list"),filter=$("#priority-filter")?.value||"";
    if(!box){refreshing=false;return;}
    box.replaceChildren();
    if(adminMfaRequired)box.append(el("p","priority-inline-status","Para consultar y gestionar la bandeja global como CREADOR/ADMINISTRADOR, verifica primero la autenticación de doble factor (MFA). Mientras tanto, solo se muestran las conversaciones propias permitidas por tu cuenta."));
    const r=await client.from("priority_conversations").select("id,requester_id,requester_role,subject,category,status,assigned_professional_id,created_at,updated_at,last_message_at").order("last_message_at",{ascending:false}).limit(200);
    if(r.error){box.replaceChildren(el("p","case-error",r.error.message.includes("MFA")?"Para supervisar todas las consultas, verifica MFA y vuelve a actualizar.":"No se pudo cargar la bandeja prioritaria. Comprueba tu sesión y permisos."));refreshing=false;return;}
    let rows=r.data||[];
    if(filter)rows=rows.filter(c=>c.status===filter);
    if(isAdmin&&rows.length){
      const ids=[...new Set(rows.flatMap(c=>[c.requester_id,c.assigned_professional_id]).filter(Boolean))];
      const p=await client.from("perfiles").select("id,email").in("id",ids);
      if(!p.error){const map=new Map((p.data||[]).map(x=>[x.id,x.email]));rows.forEach(c=>{c.requester_email=map.get(c.requester_id);c.assigned_email=map.get(c.assigned_professional_id);});}
    }
    box.replaceChildren();
    if(!rows.length)box.append(el("p","case-muted","No hay consultas prioritarias en esta bandeja o con el filtro seleccionado."));
    else for(const c of rows)box.append(await renderConversation(c));
    refreshing=false;
  }
  async function createConversation(ev){
    ev.preventDefault();const form=ev.currentTarget,fd=new FormData(form);
    const subject=String(fd.get("subject")||"").trim(),category=String(fd.get("category")||"general");
    if(subject.length<4)return;
    const button=form.querySelector('button[type="submit"]');button.disabled=true;
    const r=await client.from("priority_conversations").insert({requester_id:user.id,requester_role:isProfessional?"profesional":"premium",subject,category}).select("id").single();
    button.disabled=false;
    if(r.error){setStatus("priority-create-status","No se pudo abrir la consulta. El canal requiere Premium o rango Profesional.",true);return;}
    form.reset();setStatus("priority-create-status","Consulta prioritaria creada. Ya puedes enviar tu primer mensaje.");
    await refresh();
    const card=[...$("#priority-conversation-list").querySelectorAll(".priority-conversation")].find(x=>x.querySelector(".priority-conversation-title strong")?.textContent===subject);
    if(card){card.open=true;card.scrollIntoView({behavior:"smooth",block:"center"});}
  }
  async function initialize(){
    client=window.supabaseClient;if(!client)return;
    const auth=await client.auth.getUser();user=auth.data?.user;
    const panel=$("#priority-communications");
    if(auth.error||!user||!panel){if(panel)panel.hidden=true;return;}
    const p=await client.from("perfiles").select("id,rango,nivel,es_admin").eq("id",user.id).maybeSingle();
    if(p.error||!p.data){panel.hidden=true;return;}
    profile=p.data;
    const rank=String(profile.rango||"").toLowerCase();
    isAdminAccount=profile.es_admin===true||rank==="administrador"||rank==="propietario";
    let aal2=false;
    if(isAdminAccount){
      try{const assurance=await client.auth.mfa.getAuthenticatorAssuranceLevel();aal2=!assurance.error&&assurance.data?.currentLevel==="aal2";}catch(_){}
    }
    isAdmin=isAdminAccount&&aal2;
    adminMfaRequired=isAdminAccount&&!aal2;
    isProfessional=rank==="profesional";
    isPremium=String(profile.nivel||"").toLowerCase()==="premium";
    panel.hidden=!(isAdminAccount||isProfessional||isPremium);
    if(panel.hidden)return;
    $("#priority-new-panel").hidden=!(isAdmin||isProfessional||isPremium);
    $("#priority-create-form").onsubmit=createConversation;
    $("#priority-refresh").onclick=refresh;
    $("#priority-filter").onchange=refresh;
    if(isAdmin)await loadProfessionals();
    await refresh();
  }
  let started=false;
  async function start(){if(started)return;started=true;try{await initialize();}catch(e){console.error("Canal prioritario:",e);}finally{started=false;}}
  window.addEventListener("itprf-auth-ready",start);
  window.addEventListener("itprf-auth-initialized",start);
  window.addEventListener("itprf-case-workspace-ready",start);
  if(window.ITPRF_AUTH_INITIALIZED)start();
  window.setInterval(()=>{if(!document.hidden)refresh();},30000);
})();