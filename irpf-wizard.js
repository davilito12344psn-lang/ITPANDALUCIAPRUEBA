/* Navegación multipágina del asistente Modelo 100 */
(() => {
"use strict";
const form=document.getElementById("modelo100-form");
if(!form)return;
const main=document.querySelector("main");
const first=main.querySelector(":scope > section.irpf-section");
if(first && !form.contains(first))form.insertBefore(first,form.firstChild);
const pages=[...form.querySelectorAll(":scope > section.irpf-section")];
if(!pages.length)return;
const names=["Ejercicio y residencia","Datos personales y familiares","Rendimientos del trabajo","Otras rentas","Reducciones y deducciones","Resultado"];
const intro=document.createElement("section");
intro.className="irpf-wizard";
intro.setAttribute("aria-label","Progreso de la declaración");
intro.innerHTML='<div class="irpf-wizard-top"><div><span class="irpf-kicker">ASISTENTE DE DECLARACIÓN</span><strong id="wizard-count">Página 1 de '+pages.length+'</strong></div><span id="wizard-percent">17 % completado</span></div><div class="irpf-progress"><span id="wizard-progress-fill"></span></div><nav class="irpf-steps" aria-label="Apartados de la declaración"></nav>';
form.parentNode.insertBefore(intro,form);
const stepNav=intro.querySelector(".irpf-steps");
names.forEach((name,i)=>{
 const b=document.createElement("button");
 b.type="button";b.className="irpf-step";b.innerHTML='<span class="irpf-step-number">'+(i+1)+'</span><span class="irpf-step-name">'+name+'</span>';
 b.addEventListener("click",()=>{if(i<=current)show(i);});
 stepNav.appendChild(b);
});
const controls=document.createElement("div");
controls.className="irpf-page-controls";
controls.innerHTML='<button type="button" class="btn btn-secondary" id="wizard-back">Anterior</button><span id="wizard-hint">Completa los apartados paso a paso. Puedes volver para corregirlos.</span><button type="button" class="btn btn-primary" id="wizard-next">Siguiente</button>';
form.appendChild(controls);
let current=0;
const back=controls.querySelector("#wizard-back");
const next=controls.querySelector("#wizard-next");
function show(index){
 current=Math.max(0,Math.min(pages.length-1,index));
 pages.forEach((page,i)=>{page.hidden=i!==current;page.setAttribute("aria-hidden",String(i!==current));});
 const pct=Math.round(((current+1)/pages.length)*100);
 intro.querySelector("#wizard-count").textContent="Página "+(current+1)+" de "+pages.length;
 intro.querySelector("#wizard-percent").textContent=pct+" %";
 intro.querySelector("#wizard-progress-fill").style.width=pct+"%";
 [...stepNav.children].forEach((b,i)=>{b.classList.toggle("is-current",i===current);b.classList.toggle("is-done",i<current);b.setAttribute("aria-current",i===current?"step":"false");b.disabled=i>current;});
 back.disabled=current===0;
 next.textContent=current===pages.length-1?"Calcular declaración":"Siguiente";
 controls.querySelector("#wizard-hint").textContent=current===pages.length-1?"Revisa los datos y pulsa calcular. El motor indicará si el supuesto está dentro de su cobertura.":"Apartado "+(current+1)+": "+names[current]+".";
 if(current===pages.length-1)next.setAttribute("aria-label","Calcular declaración");
 else next.setAttribute("aria-label","Ir al siguiente apartado");
 window.scrollTo({top:intro.getBoundingClientRect().top+window.scrollY-90,behavior:"smooth"});
}
back.addEventListener("click",()=>show(current-1));
next.addEventListener("click",()=>{
 if(current===0 && !document.getElementById("comunidad").value){
  document.getElementById("comunidad").focus();
  document.getElementById("comunidad").setCustomValidity("Selecciona tu comunidad autónoma para continuar.");
  document.getElementById("comunidad").reportValidity();
  return;
 }
 document.getElementById("comunidad").setCustomValidity("");
 if(current<pages.length-1)show(current+1);
 else {form.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));}
});
document.getElementById("comunidad").addEventListener("change",e=>e.target.setCustomValidity(""));
form.addEventListener("reset",()=>setTimeout(()=>show(0),0));
form.addEventListener("submit",()=>{if(current!==pages.length-1)show(pages.length-1);});
show(0);
})();