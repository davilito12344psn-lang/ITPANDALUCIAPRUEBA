(() => {
"use strict";
const URL="https://mlfdqdroqtzptfjbgbjt.supabase.co",KEY="sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
const $=id=>document.getElementById(id);
const fmt=n=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(Number(n||0));
let client=null,m347Count=3;
function valid(){return [...document.querySelectorAll('input[type="number"]')].every(x=>Number.isFinite(Number(x.value))&&(!x.min||Number(x.value)>=Number(x.min)));}
function show(id,lines){const box=$(id);if(!box)return;box.replaceChildren();for(const line of lines){const p=document.createElement("p");p.textContent=line;box.append(p);}box.hidden=false;}
function showAccess(id,text){const box=$(id);if(!box)return;box.replaceChildren();const p=document.createElement("p");p.textContent=text;box.append(p);const a=document.createElement("a");a.href="planes.html#modulos-individuales";a.textContent="Ver compra individual de modelos";box.append(a);box.hidden=false;}
async function waitClient(){for(let i=0;i<60;i++){if(window.supabaseClient)return window.supabaseClient;if(window.supabase?.createClient)return window.supabase.createClient(URL,KEY);await new Promise(r=>setTimeout(r,200));}throw new Error("No se pudo inicializar la sesión. Recarga la página.");}
async function calculate(moduleKey,payload,resultId,render){
 if(!client)client=await waitClient();
 const box=$(resultId);if(box){box.hidden=false;box.textContent="Comprobando sesión y permisos…";}
 try{
  const {data,error}=await client.auth.getSession();if(error)throw error;
  const token=data?.session?.access_token;
  if(!token){showAccess(resultId,"Inicia sesión para utilizar este modelo. Los visitantes mantienen el acceso a las herramientas públicas gratuitas.");document.querySelector(".login-open")?.click();return;}
  const response=await fetch(URL+"/functions/v1/premium-complementary-models-calculate",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({moduleKey,...payload}),cache:"no-store",credentials:"omit"});
  const result=await response.json().catch(()=>({}));
  if(response.status===403&&result.code==="MODULE_ACCESS_REQUIRED"){showAccess(resultId,"Este modelo requiere un plan activo que lo incluya o una compra individual verificada. La solicitud de compra no activa el acceso hasta que se compruebe el pago.");return;}
  if(!response.ok)throw new Error(result.error||"No se pudo realizar el cálculo.");
  show(resultId,render(result));
 }catch(e){show(resultId,[e.message||"No se pudo conectar con el servicio de cálculo."]);}
}
const v=id=>Number($(id)?.value||0);
function bind(id,moduleKey,payload,render){$(id)?.addEventListener("click",()=>{if(!valid()){show(id.replace("-calc","-result"),["Revisa los importes introducidos."]);return;}void calculate(moduleKey,payload(),id.replace("-calc","-result"),render);});}
function init(){
 void waitClient().then(c=>{client=c;}).catch(()=>{});
 bind("m111-calc","modelo111",()=>({workBase:v("m111-work-base"),workRetention:v("m111-work-ret"),profBase:v("m111-prof-base"),profRetention:v("m111-prof-ret"),otherBase:v("m111-other-base"),otherRetention:v("m111-other-ret")}),r=>["Bases totales: "+fmt(r.base),"Retenciones a ingresar: "+fmt(r.retentions),"Tipo efectivo sobre bases: "+r.effectiveRate+" %"]);
 bind("m115-calc","modelo115",()=>({base:v("m115-base"),rate:v("m115-rate"),adjustments:v("m115-adjust"),exempt:$("m115-exempt")?.checked===true}),r=>["Base sujeta: "+fmt(r.base),"Tipo indicado: "+r.rate+" %","Exención indicada: "+(r.exempt?"Sí":"No"),"Retención calculada: "+fmt(r.grossRetention),"A ingresar tras ajustes: "+fmt(r.amountDue)]);
 bind("m180-calc","modelo180",()=>({bases:[1,2,3,4].map(q=>v("m180-b"+q)),retentions:[1,2,3,4].map(q=>v("m180-r"+q))}),r=>["Base anual declarada: "+fmt(r.annualBase),"Retenciones anuales: "+fmt(r.annualRetentions),"Comprueba que coincide con los registros por arrendador y con los cuatro modelos 115."]);
 bind("m190-calc","modelo190",()=>({workCount:v("m190-work-count"),workBase:v("m190-work-base"),workRetention:v("m190-work-ret"),profCount:v("m190-prof-count"),profBase:v("m190-prof-base"),profRetention:v("m190-prof-ret")}),r=>["Perceptores trabajo: "+r.workCount,"Base trabajo: "+fmt(r.workBase),"Retenciones trabajo: "+fmt(r.workRetentions),"Perceptores profesionales: "+r.professionalCount,"Base profesionales: "+fmt(r.professionalBase),"Retenciones profesionales: "+fmt(r.professionalRetentions),"Total base: "+fmt(r.totalBase),"Total retenciones: "+fmt(r.totalRetentions),r.notice]);
 bind("m390-calc","modelo390",()=>({output:v("m390-output"),input:v("m390-input"),paid:v("m390-paid"),carry:v("m390-carry")}),r=>["IVA devengado: "+fmt(r.output),"IVA deducible: "+fmt(r.input),"Compensaciones aplicadas: "+fmt(r.carry),"Resultado anual básico: "+fmt(r.annualBasicResult),"Suma de resultados de los 303: "+fmt(r.model303Results),"Diferencia de conciliación: "+fmt(r.reconciliationDifference),r.notice]);
 $("m347-add")?.addEventListener("click",()=>{const label=document.createElement("label");label.textContent="Tercero "+(++m347Count)+" · importe anual (€)";const input=document.createElement("input");input.type="number";input.min="0";input.step=".01";input.value="0";input.setAttribute("data-m347-value","");label.append(input);$("m347-rows")?.append(label);});
 $("m347-calc")?.addEventListener("click",()=>{const amounts=[...($("m347-rows")?.querySelectorAll("[data-m347-value]")||[])].map(x=>Number(x.value||0));if(!amounts.length||amounts.some(x=>!Number.isFinite(x)||x<0)){show("m347-result",["Revisa los importes de los terceros."]);return;}void calculate("modelo347",{amounts},"m347-result",r=>[...r.thirdParties.map(x=>"Tercero "+x.number+": "+fmt(x.amount)+" · "+(x.exceedsGeneralThreshold?"supera el umbral general":"no supera el umbral general")),r.notice]);});
 bind("m720-calc","modelo720",()=>({bankEnd:v("m720-bank-end"),bankAverage:v("m720-bank-avg"),previousBank:v("m720-prev-bank"),assets:v("m720-assets"),previousAssets:v("m720-prev-assets"),property:v("m720-property"),previousProperty:v("m720-prev-property")}),r=>r.blocks.map(x=>x.name+": "+fmt(x.current)+" · "+x.result).concat(r.notice));
 bind("m349-calc","modelo349",()=>({previousQuarters:[1,2,3,4].map(q=>v("m349-q"+q)),currentMonths:[1,2,3].map(m=>v("m349-m"+m))}),r=>["Operaciones trimestre actual: "+fmt(r.currentQuarter),"Umbral general: "+fmt(r.threshold),r.result]);
 // Se conserva el checklist informativo ya existente, sin alterar sus reglas.
 $("m036-calc")?.addEventListener("click",()=>{const action=$("m036-action").value,entity=$("m036-entity").value;const items=action==="alta"?["Identificación y domicilio fiscal","Fecha de inicio y actividad/es económicas (IAE)","Régimen de IVA e IRPF / Impuesto sobre Sociedades","Retenciones que se van a practicar","Lugar de realización de la actividad y locales","Representantes y titulares reales, si procede"]:action==="modify"?["Datos censales que cambian y fecha efectiva","Actividades/epígrafes y locales afectados","Regímenes fiscales, obligaciones periódicas y retenciones","Domicilio fiscal y notificaciones","Representación y titularidad real, si procede"]:["Fecha efectiva de cese","Baja de todas las actividades y locales","Obligaciones periódicas pendientes y declaraciones finales","Conservar libros y documentación durante los plazos legales"];const box=$("m036-result");box.replaceChildren();const h=document.createElement("strong");h.textContent=(action==="alta"?"Alta":action==="modify"?"Modificación":"Baja")+" censal · "+(entity==="individual"?"persona física":"entidad");box.append(h);for(const item of items){const p=document.createElement("p");p.textContent="☐ "+item;box.append(p);}box.hidden=false;});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();