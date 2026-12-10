(() => {
"use strict";
const URL="https://mlfdqdroqtzptfjbgbjt.supabase.co",KEY="sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
const money=c=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(Number(c||0)/100);
const $=id=>document.getElementById(id);
const names={pending:"Pendiente de verificación",paid:"Pagado · acceso permanente",rejected:"Rechazada",refunded:"Reembolsada",cancelled:"Cancelada"};
let catalog=[];
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function status(text,kind=""){const n=$("module-store-account-status");if(n){n.textContent=text;n.className="status "+kind;}}
async function waitClient(){for(let i=0;i<80;i++){if(typeof supabaseClient!=="undefined"&&supabaseClient)return supabaseClient;await new Promise(r=>setTimeout(r,150));}throw new Error("No se pudo inicializar el módulo de autenticación.");}
async function getSession(){const c=await waitClient();const {data,error}=await c.auth.getSession();if(error)throw error;return {c,session:data.session};}
async function loadCatalog(){
 const box=$("module-store-list");if(!box)return;box.replaceChildren(el("p","","Cargando catálogo…"));
 const {c}=await getSession();const {data,error}=await c.rpc("listar_modulos_compra");if(error)throw error;
 catalog=Array.isArray(data)?data:[];box.replaceChildren();
 for(const m of catalog){const card=el("article","plan");card.append(el("h3","",m.module_name),el("p","",m.description),el("div","price",money(m.price_cents)),el("small","","Pago único · sin renovación"));
 const btn=el("button","btn btn-primary","Solicitar acceso");btn.type="button";btn.addEventListener("click",()=>requestPurchase(m,btn));card.append(btn);box.append(card);}
 if(!catalog.length)box.textContent="No hay módulos disponibles.";
}
async function requestPurchase(m,button){
 try{const {c,session}=await getSession();if(!session){status("Inicia sesión para solicitar este módulo.");document.querySelector(".login-open")?.click();return;}
 button.disabled=true;const {data,error}=await c.rpc("crear_solicitud_compra_modulo",{p_module_key:m.module_key,p_payment_method:"manual",p_payment_reference:null});
 if(error)throw error;status("Solicitud "+data+" registrada. Está pendiente: no se ha cobrado ni desbloqueado todavía.","success");await loadHistory();
 }catch(e){status(e.message==="MODULE_ALREADY_UNLOCKED"?"Tu plan ya incluye este módulo o ya tienes acceso permanente.":e.message||"No se pudo registrar la solicitud.","error");}finally{button.disabled=false;}
}
async function loadHistory(){
 const box=$("module-store-history");if(!box)return;box.replaceChildren();
 try{const {c,session}=await getSession();if(!session){status("Inicia sesión para comprar módulos y consultar tu historial.");return;}
 const {data,error}=await c.rpc("mis_compras_modulos");if(error)throw error;
 if(!data?.length){box.textContent="Todavía no tienes solicitudes de compra individual.";return;}
 data.forEach(x=>{const row=el("div","cart-line"),left=el("div",""),right=el("strong","",money(x.amount_cents)+" · "+(names[x.status]||x.status));left.append(el("strong","",x.module_name),el("small","",new Date(x.created_at).toLocaleString("es-ES")));row.append(left,right);box.append(row);});
 }catch(e){status(e.message||"No se pudo consultar el historial.","error");}
}
async function adminCall(payload){
 const {c,session}=await getSession();if(!session)throw new Error("Sesión no disponible.");
 const res=await fetch(URL+"/functions/v1/module-purchase-admin",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+session.access_token,"Content-Type":"application/json"},body:JSON.stringify(payload),cache:"no-store",credentials:"omit"});
 const out=await res.json().catch(()=>({}));if(!res.ok)throw new Error(out.error||"No autorizado.");return out;
}
async function loadAdmin(){
 const panel=$("module-store-admin"),box=$("module-store-admin-list");if(!panel||!box)return;
 try{const out=await adminCall({action:"list"});panel.hidden=false;box.replaceChildren();
 if(!out.requests?.length){box.textContent="No hay solicitudes pendientes ni anteriores.";return;}
 out.requests.forEach(x=>{const row=el("div","cart-line"),left=el("div",""),right=el("div","");left.append(el("strong","",(x.module_name||x.module_key)+" · "+money(x.amount_cents)),el("small","", "Usuario: "+x.user_id+" · "+new Date(x.created_at).toLocaleString("es-ES")),el("small","", "Referencia: "+(x.payment_reference||"No aportada")+" · "+(names[x.status]||x.status)));if(x.review_note)left.append(el("small","",x.review_note));
 if(x.status==="pending"){const note=document.createElement("textarea");note.maxLength=1000;note.placeholder="Documenta la comprobación del ingreso";const approve=el("button","btn btn-primary","Confirmar pago verificado"),reject=el("button","btn btn-secondary","Rechazar");approve.type=reject.type="button";approve.addEventListener("click",()=>review(x.id,"paid",note.value,approve));reject.addEventListener("click",()=>review(x.id,"rejected",note.value,reject));right.append(note,approve,reject);}
 if(x.status==="paid"){const refund=el("button","btn btn-secondary","Registrar reembolso y revocar");refund.type="button";refund.addEventListener("click",()=>review(x.id,"refunded","Reembolso comprobado por el propietario.",refund));right.append(refund);}
 row.append(left,right);box.append(row);});
 }catch(_){panel.hidden=true;}
}
async function review(id,decision,note,button){
 if(decision==="paid"&&String(note).trim().length<5){status("Documenta cómo se verificó el pago antes de aprobar.","error");return;}
 button.disabled=true;try{const out=await adminCall({action:"review",id,decision,note});if(!out.updated)throw new Error("No se aplicó el cambio; comprueba el estado actual.");status("Revisión guardada.","success");await loadAdmin();await loadHistory();}catch(e){status(e.message||"No se pudo guardar la revisión.","error");button.disabled=false;}
}
async function init(){try{await loadCatalog();await loadHistory();await loadAdmin();const {c}=await getSession();c.auth.onAuthStateChange(()=>{void loadHistory();void loadAdmin();});}catch(e){status(e.message||"No se pudo iniciar el catálogo.","error");}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();