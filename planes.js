(() => {
"use strict";
const prices={particular:{label:"Particular",monthly:3.50,yearly:42.00},premium:{label:"Premium",monthly:6.29,yearly:69.19},autonomo:{label:"Autónomo",monthly:12.99,yearly:129.90},profesional:{label:"Profesional",monthly:22.00,yearly:242.00},gestoria:{label:"Gestoría",monthly:35.00,yearly:385.00}};
const euro=n=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(n);
let cartPlan=null;
function setupCart(){
 const content=document.getElementById("cart-content"),controls=document.getElementById("cart-controls"),period=document.getElementById("cart-period"),total=document.getElementById("cart-total"),summary=document.getElementById("checkout-summary");
 if(!content||!controls)return;
 const render=()=>{
  if(!cartPlan){content.innerHTML='<div class="cart-empty">Tu carrito está vacío. Añade un plan para continuar.</div>';controls.hidden=true;summary.innerHTML='<p>Selecciona un plan en el carrito para ver aquí el resumen.</p>';return;}
  const p=prices[cartPlan],annual=period.value==="yearly",amount=annual?p.yearly:p.monthly,frequency=annual?"año":"mes";
  content.innerHTML='<div class="cart-line"><div><strong>'+p.label+'</strong><small>Suscripción '+(annual?"anual":"mensual")+'</small></div><strong>'+euro(amount)+' / '+frequency+'</strong></div>';
  total.textContent=euro(amount)+(annual?" / año":" / mes");
  controls.hidden=false;
  summary.innerHTML='<p><b>Plan:</b> '+p.label+'</p><p><b>Periodicidad:</b> '+(annual?"Anual":"Mensual")+'</p><p><b>Total orientativo:</b> '+euro(amount)+'</p><p><small>Compra de demostración. No se realizará ningún cargo.</small></p>';
 };
 document.querySelectorAll(".plan-select").forEach(button=>button.addEventListener("click",()=>{cartPlan=button.dataset.plan;period.value="monthly";render();document.getElementById("carrito").scrollIntoView({behavior:"smooth",block:"center"});}));
 period.addEventListener("change",render);
 document.getElementById("cart-clear").addEventListener("click",()=>{cartPlan=null;render();});
 document.getElementById("cart-checkout").addEventListener("click",()=>{document.getElementById("pasarela").scrollIntoView({behavior:"smooth",block:"start"});});
 render();
}
function init(){
 setupCart();\n const form=document.getElementById("plan-request-form");if(!form)return;
 const plan=document.getElementById("plan-request-plan"),period=document.getElementById("plan-request-period"),price=document.getElementById("plan-request-price"),status=document.getElementById("plan-request-status"),submit=document.getElementById("plan-request-submit");
 const refresh=()=>{const p=prices[plan.value];const annual=period.value==="yearly";price.textContent=p.label+" · "+euro(annual?p.yearly:p.monthly)+(annual?" al año":" al mes");};
 plan.addEventListener("change",refresh);period.addEventListener("change",refresh);refresh();
 document.querySelectorAll(".plan-select").forEach(button=>button.addEventListener("click",()=>{plan.value=button.dataset.plan;period.value="monthly";refresh();document.getElementById("solicitud").scrollIntoView({behavior:"smooth",block:"start"});}));
 form.addEventListener("submit",async event=>{
  event.preventDefault();status.className="status";status.textContent="";
  if(!form.reportValidity())return;
  const data=new FormData(form);const payload={plan:String(data.get("plan")),period:String(data.get("period")),fullName:String(data.get("fullName")||"").trim(),username:String(data.get("username")||"").trim(),email:String(data.get("email")||"").trim(),phone:String(data.get("phone")||"").trim(),message:String(data.get("message")||"").trim(),privacyAccepted:data.get("privacyAccepted")==="on",website:String(data.get("website")||"")};
  submit.disabled=true;submit.textContent="Enviando solicitud…";
  try{
   const response=await fetch("https://mlfdqdroqtzptfjbgbjt.supabase.co/functions/v1/plan-requests-submit",{method:"POST",headers:{"Content-Type":"application/json","apikey":"sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL"},body:JSON.stringify(payload),cache:"no-store",credentials:"omit"});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(result.error||"No se pudo enviar la solicitud.");
   status.className="status success";
   status.textContent=result.emailSent?"Solicitud registrada y notificación enviada al equipo. Recibirás respuesta en tu correo.":"Solicitud registrada correctamente. La notificación por correo está pendiente de configuración; el propietario puede consultar la solicitud en su panel.";
   form.reset();plan.value=payload.plan;period.value=payload.period;refresh();
  }catch(error){status.className="status error";status.textContent=error.message||"No se pudo enviar la solicitud. Inténtalo más tarde.";}
  finally{submit.disabled=false;submit.textContent="Enviar solicitud";}
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();