/* Motor Modelo 100 — ejercicio 2025, módulo verificable de rendimientos del trabajo.
 * Fuente de escalas y reglas: Manual práctico AEAT Renta 2025, capítulos 3, 14 y 15.
 * Cobertura de este módulo: tributación individual, contribuyente menor de 65 años,
 * sin descendientes/ascendientes/discapacidad, exclusivamente rendimientos ordinarios del trabajo.
 * No extrapolar a otros supuestos ni al ejercicio 2026.
 */
(() => {
"use strict";
const form=document.getElementById("modelo100-form");
if(!form)return;
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(n);
const num=id=>Math.max(0,Number($(id)?.value)||0);
const stateScale=[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[300000,.225],[Infinity,.245]];
const regional={
"Andalucía": [[13000,.095],[21100,.12],[35200,.15],[60000,.185],[Infinity,.225]],
"Aragón": [[13072.5,.095],[21210,.12],[36960,.15],[52500,.185],[60000,.205],[80000,.23],[90000,.24],[130000,.25],[Infinity,.255]],
"Asturias": [[12450,.09],[17707.2,.12],[33007.2,.14],[53407.2,.192],[70000,.215],[90000,.225],[175000,.25],[Infinity,.26]],
"Illes Balears": [[10000,.09],[18000,.1125],[30000,.1425],[48000,.175],[70000,.19],[90000,.2175],[120000,.2275],[175000,.2375],[Infinity,.2475]],
"Canarias": [[13748,.09],[19422,.115],[35924,.14],[57566,.185],[93268,.235],[123745,.25],[Infinity,.26]],
"Cantabria": [[13000,.085],[21000,.11],[35200,.145],[60000,.18],[90000,.225],[Infinity,.245]],
"Castilla-La Mancha": [[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]],
"Castilla y León": [[12450,.09],[20200,.12],[35200,.14],[53407.2,.185],[Infinity,.215]],
"Cataluña": [[12500,.095],[22000,.125],[33000,.16],[53000,.19],[90000,.215],[120000,.235],[175000,.245],[Infinity,.255]],
"Extremadura": [[12450,.08],[20200,.10],[24200,.16],[35200,.175],[60000,.21],[80200,.235],[99200,.24],[120200,.245],[Infinity,.25]],
"Galicia": [[12985.35,.09],[21068.6,.1165],[35200,.149],[60000,.184],[Infinity,.225]],
"Comunidad de Madrid": [[13362.22,.085],[19004.63,.107],[35425.68,.128],[57320.4,.174],[Infinity,.205]],
"Región de Murcia": [[12450,.095],[20200,.112],[34000,.133],[60000,.179],[Infinity,.225]],
"La Rioja": [[12450,.08],[20200,.106],[35200,.136],[40000,.178],[50000,.183],[60000,.19],[120000,.245],[Infinity,.27]],
"Comunitat Valenciana": [[12000,.09],[22000,.12],[32000,.15],[42000,.175],[52000,.20],[62000,.225],[72000,.25],[100000,.265],[150000,.275],[200000,.285],[Infinity,.295]]
};
const regionalMinimum={"Andalucía":5790,"Asturias":6105,"Canarias":5606,"Galicia":5789,"Comunidad de Madrid":5956.65,"Comunitat Valenciana":6105};
const baseMinimum=5550;
function progressive(base,scale){
 let total=0,lower=0;
 for(const [upper,rate] of scale){const slice=Math.max(0,Math.min(base,upper)-lower);total+=slice*rate;if(base<=upper)break;lower=upper;}
 return total;
}
function workReduction(rnt){
 if(rnt<=14852)return 7302;
 if(rnt<=17673.52)return 7302-1.75*(rnt-14852);
 if(rnt<19747.5)return 2364.34-1.14*(rnt-17673.52);
 return 0;
}
function unsupported(){
 const year=$("ejercicio").value;
 if(year!=="2025")return "El ejercicio 2026 aún no dispone aquí de un módulo anual completo verificado por la AEAT. No se reutilizan automáticamente las reglas de 2025.";
 const community=$("comunidad").value;
 if(!community)return "Selecciona tu comunidad autónoma.";
 if(!Object.prototype.hasOwnProperty.call(regionalMinimum,community))return "Este módulo aún no tiene verificado el mínimo personal autonómico de esta comunidad. No se calcula un resultado parcial con el mínimo estatal como sustituto.";
 if(!Number.isFinite(Number($("edad").value)) || Number($("edad").value)<18 || Number($("edad").value)>=65)return "Este módulo solo cubre contribuyentes de 18 a 64 años. Los mínimos por edad requieren un cálculo adicional.";
 if($("situacion").value!=="individual")return "Este módulo aún no calcula tributación conjunta.";
 if(num("hijos")!==0 || $("discapacidad").value!=="no")return "Este módulo no aplica todavía mínimos por descendientes ni discapacidad. No muestra un resultado parcial como si fuera definitivo.";
 if(["capital","alquileres","actividad","ganancias","aportaciones","donativos"].some(id=>num(id)!==0))return "Para calcular correctamente estos conceptos hacen falta sus reglas de integración, compensación, reducciones y deducciones. Este módulo solo admite rendimientos del trabajo.";
 if(num("especie")!==0)return "Las retribuciones en especie requieren valoración fiscal e ingreso a cuenta. Este módulo admite de momento solo retribución dineraria.";
 if(num("salario")===0)return "Introduce rendimientos dinerarios del trabajo para calcular.";
 return "";
}
function update(){
 const total=num("salario")+num("especie")+num("capital")+num("alquileres")+num("actividad")+num("ganancias");
 $("resumen-ingresos").textContent=money(total);
 $("resumen-texto").textContent="Suma de importes introducidos. El cálculo fiscal se habilita únicamente cuando el supuesto coincide con el alcance legal implementado.";
 let panel=$("resultado-fiscal");
 if(!panel){panel=document.createElement("div");panel.id="resultado-fiscal";panel.className="irpf-status";$("resumen-ingresos").parentElement.appendChild(panel);}
 const issue=unsupported();
 if(issue){panel.innerHTML="<strong>Resultado fiscal no calculado</strong><p>"+issue+"</p><p>El motor no completa ni estima los datos que aún no cubre.</p>";return;}
 const community=$("comunidad").value;
 const gross=num("salario");
 const ss=num("ss");
 const rnt=Math.max(0,gross-ss);
 const otherExpenses=Math.min(2000,rnt);
 const net=Math.max(0,rnt-otherExpenses);
 // Art. 20 LIRPF: la reducción exige rentas distintas del trabajo no superiores a 6.500 €.
 const reduction=workReduction(rnt);
 const taxable=Math.max(0,net-reduction);
 const minState=Math.min(baseMinimum,taxable);
 const minRegion=Math.min(regionalMinimum[community]??baseMinimum,taxable);
 const stateQuota=Math.max(0,progressive(taxable,stateScale)-progressive(minState,stateScale));
 const regionalQuota=Math.max(0,progressive(taxable,regional[community])-progressive(minRegion,regional[community]));
 const grossQuota=stateQuota+regionalQuota;
 const withheld=num("retenciones");
 const balance=grossQuota-withheld;
 panel.innerHTML="<strong>Cálculo IRPF 2025 · supuesto de nómina simple</strong>"+
 "<p>Rendimiento íntegro del trabajo: "+money(gross)+"</p>"+
 "<p>Seguridad Social deducible: −"+money(ss)+"</p>"+
 "<p>Otros gastos art. 19.2.f LIRPF: −"+money(otherExpenses)+"</p>"+
 "<p>Rendimiento neto del trabajo: "+money(net)+"</p>"+
 "<p>Reducción art. 20 LIRPF: −"+money(reduction)+"</p>"+
 "<p><strong>Base liquidable general utilizada: "+money(taxable)+"</strong></p>"+
 "<p>Cuota íntegra estatal (escala art. 63 y mínimo estatal): "+money(stateQuota)+"</p>"+
 "<p>Cuota íntegra autonómica ("+community+", escala art. 74 y mínimo autonómico): "+money(regionalQuota)+"</p>"+
 "<p>Cuota íntegra general conjunta: "+money(grossQuota)+"</p>"+
 "<p>Retenciones introducidas: −"+money(withheld)+"</p>"+
 "<p class='irpf-result'>"+(balance>=0?"Diferencia estimada a ingresar: ":"Diferencia estimada a devolver: ")+money(Math.abs(balance))+"</p>"+
 "<p>Alcance: cálculo de cuota íntegra general para contribuyente individual menor de 65 años, sin descendientes, ascendientes ni discapacidad, con salario dinerario como única renta. No incluye deducciones estatales/autonómicas, cuota del ahorro, pagos fraccionados, tributación conjunta ni otras especialidades. No es una declaración Modelo 100 completa.</p>";
}
form.addEventListener("input",update);
form.addEventListener("change",update);
form.addEventListener("submit",e=>{e.preventDefault();update();});
form.addEventListener("reset",()=>setTimeout(update,0));
$("ejercicio").addEventListener("change",update);
update();
})();