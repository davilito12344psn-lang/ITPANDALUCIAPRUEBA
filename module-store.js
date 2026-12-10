(() => {
"use strict";
const URL="https://mlfdqdroqtzptfjbgbjt.supabase.co";
const KEY="sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
const money=c=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(Number(c||0)/100);
const statusNames={pending:"Pendiente de verificación",paid:"Pagado · acceso permanente",rejected:"Rechazada",refunded:"Reembolsada",cancelled:"Cancelada"};
let client=null,catalog=[];
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function message(id,text,kind=""){const n=document.getElementById(id);if(n){n.textContent=text;n.className="status "+kind;}}
async function loadCatalog(){
 const grid=document.getElementById("module-store-grid");if(!grid)return;
 const {data,error}=await client.rpc("listar_modulos_compra");
 if(error||!Array.isArray(data)){message("module-store-status","No se pudo cargar el catálogo. Inténtalo más tarde.","error");return;}
 catalog=data;grid.replaceChildren();
 for(const item of catalog){
  const card=el("article","plan");card.append(el("h2","",item.module_name),el("p","module-meta",item.description),el("div","price",money(item.price_cents)),el("small","module-meta","Pago único · acceso permanente"));
  const button=el("button","btn btn-primary","Solicitar desbloqueo");button.type="button";button.dataset.module=item.module_key;
  button.addEventListener("click",()=>requestPurchase(item,button));card.append(button);grid.append(card);
 }
 message("module-store-status",catalog.length+" módulos disponibles. Los precios se pueden modificar desde el catálogo seguro de la base de datos.");
}
async function requestPurchase(item,button){
 if(!client){message("module-store-status","Inicia sesión para solicitar la compra.","error");return;}
 const {data:sessionData}=await client.auth.getSession();if(!sessionData?.session){message("module-store-status","Inicia sesión para comprar un módulo. El acceso no se concede a visitantes.","error");return;}
 button.disabled=true;button.textContent="Registrando solicitud…";
 try{
  const {data,error}=await client.rpc("crear_solicitud_compra_modulo",{p_module_key:item.module_key,p_payment_method:"manual",p_payment_reference:null});
  if(error)throw error;
  message("module-store-status","Solicitud registrada. El propietario revisará el pago antes de activar el acceso permanente.","success");
  await loadMyPurchases();
 }catch(e){message("module-store-status",e?.message==="MODULE_ALREADY_UNLOCKED"?"Tu plan ya incluye este módulo o ya lo has comprado.":e?.message||"No se pudo registrar la solicitud.","error");}
 finally{button.disabled=false;button.textContent="Solicitar desbloqueo";}
}
async function loadMyPurchases(){
 const target=document.getElementById("module-my-purchases");if(!target)return;
 const {data:sessionData}=await client.auth.getSession();
 if(!sessionData?.session){target.textContent="Inicia sesión para ver las solicitudes vinculadas a tu cuenta.";return;}
 const {data,error}=await client.rpc("mis_solicitudes_compra_modulo");
 if(error){target.textContent="No se pudieron consultar tus compras.";return;}
 target.replaceChildren();
 if(!data?.length){target.textContent="Todavía no tienes solicitudes de compra individual.";return;}
 for(const item of data){
  const module=catalog.find(x=>x.module_key===item.module_key);
  const row=el("div","module-purchase-row");const info=el("div");info.append(el("strong","",module?.module_name||item.module_key),el("small","",money(item.amount_cents)+" · "+new Date(item.created_at).toLocaleString("es-ES")));
  const state=el("span","module-status",statusNames[item.status]||item.status);row.append(info,state);target.append(row);
 }
}
async function loadAdmin(){
 const panel=document.getElementById("module-purchase-admin");if(!panel)return;
 const {data:sessionData}=await client.auth.getSession();const token=sessionData?.session?.access_token;
 if(!token){panel.hidden=true;return;}
 try{
  const res=await fetch(URL+"/functions/v1/module-purchase-admin",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({action:"list"}),cache:"no-store",credentials:"omit"});
  const out=await res.json().catch(()=>({}));
  if(res.status===403){panel.hidden=true;return;}
  if(!res.ok)throw new Error(out.error||"No se pudo cargar la revisión.");
  panel.hidden=false;message("module-admin-status","Solicitudes: "+out.requests.length);
  const list=document.getElementById("module-admin-list");list.replaceChildren();
  if(!out.requests.length){list.textContent="No hay solicitudes registradas.";return;}
  for(const item of out.requests){
   const row=el("article","module-purchase-row"),info=el("div");
   info.append(el("strong","",item.module_name+" · "+money(item.amount_cents)),el("small","",(item.email||item.user_id)+" · "+new Date(item.created_at).toLocaleString("es-ES")));
   info.append(el("div","module-status",statusNames[item.status]||item.status));
   if(item.payment_reference)info.append(el("small","", "Referencia: "+item.payment_reference));
   if(item.review_note)info.append(el("small","", "Nota: "+item.review_note));
   row.append(info);
   if(item.status==="pending"){
    const actions=el("div","module-purchase-actions"),note=document.createElement("textarea");note.className="module-admin-note";note.rows=2;note.maxLength=1000;note.placeholder="Nota de verificación del pago (obligatoria para aprobar)";
    const approve=el("button","btn btn-primary","Confirmar pago");approve.type="button";
    const reject=el("button","btn btn-secondary","Rechazar");reject.type="button";
    approve.addEventListener("click",()=>review(item.id,"paid",note.value,approve,reject));
    reject.addEventListener("click",()=>review(item.id,"rejected",note.value,reject,approve));
    actions.append(note,approve,reject);row.append(actions);
   } else if(item.status==="paid"){
    const refund=el("button","btn btn-secondary","Revocar por reembolso");refund.type="button";refund.addEventListener("click",()=>review(item.id,"refunded","Reembolso comprobado por el propietario.",refund));row.append(refund);
   }
   list.append(row);
  }
 }catch(e){panel.hidden=false;message("module-admin-status",e.message||"Error al cargar las solicitudes.","error");}
}
async function review(id,decision,note,button,other){
 if(decision==="paid"&&String(note).trim().length<5){message("module-admin-status","Para aprobar, documenta cómo se verificó el ingreso.","error");return;}
 button.disabled=true;if(other)other.disabled=true;
 try{
  const {data}=await client.auth.getSession();const token=data?.session?.access_token;
  const res=await fetch(URL+"/functions/v1/module-purchase-admin",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({action:"review",id,decision,note}),cache:"no-store",credentials:"omit"});
  const out=await res.json().catch(()=>({}));if(!res.ok)throw new Error(out.error||"No se pudo guardar la resolución.");
  message("module-admin-status","Resolución guardada.","success");await loadAdmin();
 }catch(e){message("module-admin-status",e.message||"Error al guardar.","error");button.disabled=false;if(other)other.disabled=false;}
}
function start(){
 client=window.supabaseClient||null;
 if(!client&&window.supabase?.createClient)client=window.supabase.createClient(URL,KEY);
 if(!client)return false;
 loadCatalog();loadMyPurchases();loadAdmin();
 client.auth.onAuthStateChange(()=>{loadMyPurchases();loadAdmin();});
 return true;
}
function init(){
 if(start())return;
 let attempts=0;const timer=window.setInterval(()=>{attempts++;if(start()||attempts>=40)window.clearInterval(timer);},250);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();