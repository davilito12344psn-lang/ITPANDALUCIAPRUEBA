(() => {
"use strict";
const URL="https://mlfdqdroqtzptfjbgbjt.supabase.co";
const KEY="sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
const money=c=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(Number(c||0)/100);
const $=id=>document.getElementById(id);
const labels={pending:"Pendiente de verificación",paid:"Pagado · acceso permanente",rejected:"Rechazada",refunded:"Reembolsada",cancelled:"Cancelada"};
let client=null,catalog=[];
const selectedKey=new URLSearchParams(window.location.search).get("modulo")||"";
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function message(id,text,kind=""){const n=$(id);if(n){n.textContent=text;n.className="status "+kind;}}
async function waitClient(){for(let i=0;i<60;i++){if(window.supabaseClient)return window.supabaseClient;if(window.supabase?.createClient)return window.supabase.createClient(URL,KEY);await new Promise(r=>setTimeout(r,200));}throw new Error("No se pudo inicializar el acceso. Recarga la página.");}
async function loadCatalog(){
 const grid=$("module-store-grid");if(!grid)return;
 const {data,error}=await client.rpc("listar_modulos_compra");
 if(error||!Array.isArray(data)){
  const {data:sessionData}=await client.auth.getSession();
  message("module-store-status",sessionData?.session?"No se pudo cargar el catálogo. Recarga la página para volver a intentarlo.":"Inicia sesión para solicitar una compra individual. Los precios públicos están publicados en el apartado superior.","error");
  return;
 }
 catalog=data;grid.replaceChildren();
 const ordered=[...catalog].sort((a,b)=>(a.module_key===selectedKey?-1:0)-(b.module_key===selectedKey?-1:0));
 for(const item of ordered){
  const selected=item.module_key===selectedKey;
  const card=el("article",selected?"plan featured-price":"plan");
  if(selected)card.append(el("span","state","Tu calculadora seleccionada"));
  card.append(el("h2","",item.module_name),el("p","module-meta",item.description),el("div","price",money(item.price_cents)),el("small","module-meta","Pago único · acceso permanente"));
  const button=el("button","btn btn-primary","Solicitar compra");button.type="button";button.addEventListener("click",()=>requestPurchase(item,button));card.append(button);grid.append(card);
 }
 const selectedItem=catalog.find(x=>x.module_key===selectedKey);
 message("module-store-status",selectedItem?"Has elegido "+selectedItem.module_name+". Precio: "+money(selectedItem.price_cents)+". Solicita la compra para iniciar la verificación del pago.":catalog.length+" módulos disponibles. No hay renovación ni cobro automático.","success");
}
async function requestPurchase(item,button){
 try{
  const {data:sessionData}=await client.auth.getSession();if(!sessionData?.session){message("module-store-status","Inicia sesión para solicitar la compra. No se concede acceso a visitantes.","error");document.querySelector(".login-open")?.click();return;}
  button.disabled=true;button.textContent="Registrando…";
  const {data,error}=await client.rpc("crear_solicitud_compra_modulo",{p_module_key:item.module_key,p_payment_method:"manual",p_payment_reference:null});
  if(error)throw error;
  message("module-store-status","Solicitud registrada ("+data+"). Sigue pendiente: aún no se ha cobrado ni desbloqueado.","success");await loadMyPurchases();
 }catch(e){message("module-store-status",String(e?.message||"No se pudo registrar la solicitud.").includes("MODULE_ALREADY_UNLOCKED")?"Tu plan ya incluye este módulo o ya tienes acceso permanente.":e?.message||"No se pudo registrar la solicitud.","error");}
 finally{button.disabled=false;button.textContent="Solicitar compra";}
}
async function loadMyPurchases(){
 const target=$("module-my-purchases");if(!target)return;
 const {data:sessionData}=await client.auth.getSession();
 if(!sessionData?.session){target.textContent="Inicia sesión para consultar las solicitudes vinculadas a tu cuenta.";return;}
 const {data,error}=await client.rpc("mis_compras_modulos");
 if(error){target.textContent="No se pudieron consultar tus compras.";return;}
 target.replaceChildren();
 if(!data?.length){target.textContent="Todavía no tienes solicitudes de compra individual.";return;}
 for(const item of data){
  const module=catalog.find(x=>x.module_key===item.module_key);
  const row=el("div","module-purchase-row"),info=el("div");
  info.append(el("strong","",module?.module_name||item.module_key),el("small","",money(item.amount_cents)+" · "+new Date(item.created_at).toLocaleString("es-ES")));
  row.append(info,el("span","module-status",labels[item.status]||item.status));target.append(row);
 }
}
async function adminCall(payload){
 const {data}=await client.auth.getSession();const token=data?.session?.access_token;if(!token)throw new Error("Sesión no disponible.");
 const res=await fetch(URL+"/functions/v1/module-purchase-admin",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(payload),cache:"no-store",credentials:"omit"});
 const out=await res.json().catch(()=>({}));if(!res.ok)throw new Error(out.error||"No autorizado.");return out;
}
async function loadAdmin(){
 const panel=$("module-purchase-admin"),list=$("module-admin-list");if(!panel||!list)return;
 try{
  const out=await adminCall({action:"list"});panel.hidden=false;message("module-admin-status","Solicitudes registradas: "+(out.requests?.length||0));
  list.replaceChildren();if(!out.requests?.length){list.textContent="No hay solicitudes registradas.";return;}
  for(const item of out.requests){
   const row=el("div","module-purchase-row"),info=el("div"),actions=el("div","module-purchase-actions");
   info.append(el("strong","",(item.module_name||item.module_key)+" · "+money(item.amount_cents)),el("small","",(item.email||item.user_id)+" · "+new Date(item.created_at).toLocaleString("es-ES")),el("span","module-status",labels[item.status]||item.status));
   if(item.payment_reference)info.append(el("small","","Referencia: "+item.payment_reference));
   if(item.review_note)info.append(el("small","","Nota: "+item.review_note));
   row.append(info);
   if(item.status==="pending"){
    const note=document.createElement("textarea");note.className="module-admin-note";note.rows=2;note.maxLength=1000;note.placeholder="Nota de verificación del pago (obligatoria para aprobar)";
    const approve=el("button","btn btn-primary","Confirmar pago");approve.type="button";const reject=el("button","btn btn-secondary","Rechazar");reject.type="button";
    approve.addEventListener("click",()=>review(item.id,"paid",note.value,approve,reject));reject.addEventListener("click",()=>review(item.id,"rejected",note.value,reject,approve));actions.append(note,approve,reject);row.append(actions);
   }else if(item.status==="paid"){
    const refund=el("button","btn btn-secondary","Registrar reembolso y revocar");refund.type="button";refund.addEventListener("click",()=>review(item.id,"refunded","Reembolso comprobado por el propietario.",refund));row.append(refund);
   }
   list.append(row);
  }
 }catch(e){if(String(e?.message||"").includes("No autorizado"))panel.hidden=true;else{panel.hidden=true;message("module-admin-status","Panel reservado al propietario con MFA AAL2.");}}
}
async function review(id,decision,note,button,other){
 if(decision==="paid"&&String(note).trim().length<5){message("module-admin-status","Documenta cómo se verificó el pago antes de aprobar.","error");return;}
 button.disabled=true;if(other)other.disabled=true;
 try{const out=await adminCall({action:"review",id,decision,note});if(!out.updated)throw new Error("No se aplicó el cambio; comprueba el estado actual.");message("module-admin-status","Revisión guardada.","success");await loadAdmin();await loadMyPurchases();}
 catch(e){message("module-admin-status",e.message||"No se pudo guardar la revisión.","error");button.disabled=false;if(other)other.disabled=false;}
}
async function init(){
 try{client=await waitClient();await loadCatalog();await loadMyPurchases();await loadAdmin();client.auth.onAuthStateChange(()=>{void loadCatalog();void loadMyPurchases();void loadAdmin();});}
 catch(e){message("module-store-status",e.message||"No se pudo iniciar el catálogo.","error");}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();