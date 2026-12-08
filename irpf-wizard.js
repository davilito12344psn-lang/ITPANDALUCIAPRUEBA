/* Navegación y maquetación documental del Modelo 100 */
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
const codes=["01","02","03","04","05","06"];
pages.forEach((page,i)=>{
 page.classList.add("irpf-document-page");
 const heading=page.querySelector("h2");
 const title=heading?.textContent.replace(/^\d+\.\s*/,"")||names[i];
 const header=document.createElement("div");
 header.className="irpf-document-heading";
 header.innerHTML='<div class="irpf-document-brand"><strong>MINISTERIO DE HACIENDA · AGENCIA TRIBUTARIA</strong><span>IMPUESTO SOBRE LA RENTA DE LAS PERSONAS FÍSICAS</span></div><div class="irpf-document-model"><strong>MODELO</strong><b>100</b></div>';
 const titlebar=document.createElement("div");
 titlebar.className="irpf-document-title";
 titlebar.innerHTML='<span>APARTADO '+codes[i]+'</span><strong>'+title+'</strong><span>EJERCICIO <b class="irpf-year-stamp">2025</b></span>';
 page.insertBefore(header,page.firstChild);
 if(heading)heading.replaceWith(titlebar);
 else page.insertBefore(titlebar,header.nextSibling);
 page.querySelectorAll(".irpf-field").forEach((field,j)=>{
  field.classList.add("irpf-document-field");
  const label=field.querySelector("label");
  if(label){
   const ref=document.createElement("span");
   ref.className="irpf-field-ref";
   const official=field.dataset.casilla;
   if(official){ref.textContent="CASILLA "+official;field.insertBefore(ref,label);}
  }
 });
 const foot=document.createElement("div");
 foot.className="irpf-document-foot";
 foot.innerHTML='<span>RECREACIÓN INTERACTIVA · NO ES EL IMPRESO OFICIAL</span><span>PÁGINA '+(i+1)+' / '+pages.length+'</span>';
 page.appendChild(foot);
});
const intro=document.createElement("section");
intro.className="irpf-wizard";
intro.setAttribute("aria-label","Progreso de la declaración");
intro.innerHTML='<div class="irpf-wizard-top"><div><span class="irpf-kicker">DECLARACIÓN INTERACTIVA · MODELO 100</span><strong id="wizard-count">Página 1 de '+pages.length+'</strong></div><span id="wizard-percent">17 %</span></div><div class="irpf-progress"><span id="wizard-progress-fill"></span></div><nav class="irpf-steps" aria-label="Páginas de la declaración"></nav>';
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
controls.innerHTML='<button type="button" class="btn btn-secondary" id="wizard-back">← Anterior</button><span id="wizard-hint">Página 1 · '+names[0]+'</span><button type="button" class="btn btn-primary" id="wizard-next">Siguiente →</button>';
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
 next.textContent=current===pages.length-1?"Calcular →":"Siguiente →";
 controls.querySelector("#wizard-hint").textContent="PÁGINA "+(current+1)+" · "+names[current].toUpperCase();
 document.querySelectorAll(".irpf-year-stamp").forEach(x=>x.textContent=document.getElementById("ejercicio").value);
 window.scrollTo({top:intro.getBoundingClientRect().top+window.scrollY-90,behavior:"smooth"});
}
back.addEventListener("click",()=>show(current-1));
next.addEventListener("click",()=>{
 if(current===0 && !document.getElementById("comunidad").value){
  document.getElementById("comunidad").focus();
  document.getElementById("comunidad").setCustomValidity("Selecciona tu comunidad autónoma para continuar.");
  document.getElementById("comunidad").reportValidity();return;
 }
 document.getElementById("comunidad").setCustomValidity("");
 if(current<pages.length-1)show(current+1);
 else if(form.reportValidity())form.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));
});
document.getElementById("comunidad").addEventListener("change",e=>e.target.setCustomValidity(""));
document.getElementById("ejercicio").addEventListener("change",()=>document.querySelectorAll(".irpf-year-stamp").forEach(x=>x.textContent=document.getElementById("ejercicio").value));
form.addEventListener("reset",()=>setTimeout(()=>show(0),0));
form.addEventListener("submit",()=>{if(current!==pages.length-1)show(pages.length-1);});
show(0);
})();