document.addEventListener("DOMContentLoaded",()=>{"use strict";
const $=id=>document.getElementById(id);
const monitorStatus=$("boe-monitor-status");
if(monitorStatus){
 const publicKey="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sZmRxZHJvcXR6cHRmamJnYmp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NzYxNzQsImV4cCI6MjExMjI1MjE3NH0.c5wV4estwbJLYdUs7WR5IZVoTr7pVEAcA6uVbM2FQJg";
 fetch("https://mlfdqdroqtzptfjbgbjt.supabase.co/rest/v1/rpc/modelo303_normative_status",{
  method:"POST",headers:{apikey:publicKey,Authorization:"Bearer "+publicKey,"Content-Type":"application/json"},body:"{}"
 }).then(response=>{if(!response.ok)throw new Error("No se pudo consultar el estado");return response.json();})
 .then(status=>{
  if(!status?.last_checked_at){monitorStatus.textContent="Sistema de vigilancia activado. La primera revisión diaria está programada; todavía no hay un historial de comprobaciones.";return;}
  const date=new Date(status.last_checked_at);
  const formatted=new Intl.DateTimeFormat("es-ES",{dateStyle:"medium",timeStyle:"short",timeZone:"Europe/Madrid"}).format(date);
  if(status.last_status==="error"){monitorStatus.textContent="Última revisión "+formatted+": el BOE no pudo consultarse correctamente. El sistema volverá a intentarlo en la siguiente ejecución.";return;}
  const pending=Number(status.pending_review_count)||0;
  monitorStatus.textContent="Última revisión completada: "+formatted+". Documentos generales examinados: "+(Number(status.documents_scanned)||0)+". "+pending+" coincidencia(s) normativa(s) pendiente(s) de revisión.";
 }).catch(()=>{monitorStatus.textContent="La revisión diaria está programada en el servidor. No ha sido posible consultar ahora el estado de la última ejecución.";});
}

const money=n=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(Number(n)||0);
const num=id=>Math.max(0,Number($(id)?.value)||0);
$("free-run")?.addEventListener("click",()=>{
 const out21=num("free-out21")*.21,out10=num("free-out10")*.10,out4=num("free-out4")*.04;
 const in21=num("free-in21")*.21,in10=num("free-in10")*.10,in4=num("free-in4")*.04;
 const output=Math.round((out21+out10+out4)*100)/100;
 const input=Math.round((in21+in10+in4)*100)/100;
 const result=Math.round((output-input)*100)/100;
 $("free-output-total").textContent=money(output);
 $("free-input-total").textContent=money(input);
 $("free-result-total").textContent=money(result);
});
$("print303-preview")?.addEventListener("click",()=>window.print());
const map=[
 ["box303-01","out4"],["box303-03","qout4"],["box303-04","out10"],["box303-06","qout10"],["box303-07","out21"],["box303-09","qout21"],["box303-150","out0"],["box303-165","out165Base"],["box303-166","out165Rate"],["box303-153","out153Base"],["box303-154","out153Rate"],["box303-16","recargo16Base"],["box303-17","recargo16Rate"],["box303-168","recargo05Base"],["box303-19","recargo14Base"],["box303-22","recargo52Base"],["box303-156","recargo175Base"],["box303-10","euBase"],["box303-11","euOutput"],["box303-12","reverseBase"],["box303-13","reverseOutput"],["box303-14","modBase"],["box303-15","modQuota"],["box303-170","qrecargo05"],["box303-21","qrecargo14"],["box303-24","qrecargo52"],["box303-158","qrecargo175"],["box303-18","qrecargo16"],["box303-25","recargoModBase"],["box303-26","recargoModQuota"],["box303-167","qout165"],["box303-155","qout153"],["box303-30","investmentInputBase"],["box303-31","investmentInputQuota"],["box303-32","importsBase"],["box303-33","imports"],["box303-34","importsInvestmentBase"],["box303-35","importsInvestmentQuota"],["box303-36","euInputBase"],["box303-37","euInput"],["box303-38","euInvestmentBase"],["box303-39","euInvestmentQuota"],["box303-40","dedCorrectionBase"],["box303-41","dedCorrectionQuota"],["box303-42","agriCompensation"],["box303-43","investmentRegularization"],["box303-44","prorataRegularization"]
];
const updateForm=()=>{
 const put=(id,value)=>{if($(id))$(id).textContent=value;};
 for(const [target,source] of map){
  const value=source.startsWith("q")?$(source)?.textContent:money(["modBase","modQuota","recargoModBase","recargoModQuota","dedCorrectionBase","dedCorrectionQuota","investmentRegularization","prorataRegularization"].includes(source)?(Number($(source)?.value)||0):num(source));
  put(target,value||"—");
 }
 const round2=value=>Math.sign(value)*Math.round((Math.abs(value)+Number.EPSILON)*100)/100;
 const dedBases=round2(num("in21")+num("in10")+num("in4"));
 const deductionFactor=Math.min(100,num("deductiblePercent"))/100;
 const i21=round2(num("in21")*.21*deductionFactor);
 const i10=round2(num("in10")*.10*deductionFactor);
 const i4=round2(num("in4")*.04*deductionFactor);
 const dedQuotas=round2(i21+i10+i4+num("investmentInputQuota")+num("imports")+num("importsInvestmentQuota")+num("euInput")+num("euInvestmentQuota")+Number($("dedCorrectionQuota")?.value||0)+num("agriCompensation")+Number($("investmentRegularization")?.value||0)+Number($("prorataRegularization")?.value||0));
 put("qin21",money(i21));put("qin10",money(i10));put("qin4",money(i4));
 const output165=round2(num("out165Base")*num("out165Rate")/100),output153=round2(num("out153Base")*num("out153Rate")/100);
 const recargo05=round2(num("recargo05Base")*.005),recargo14=round2(num("recargo14Base")*.014),recargo52=round2(num("recargo52Base")*.052),recargo175=round2(num("recargo175Base")*.0175),recargo16=round2(num("recargo16Base")*num("recargo16Rate")/100);
 put("qout165",money(output165));put("qout153",money(output153));put("qrecargo16",money(recargo16));
 const dev=round2(output165+output153+round2(num("out21")*.21)+round2(num("out10")*.10)+round2(num("out4")*.04)+num("euOutput")+num("reverseOutput")+Number($("modQuota")?.value||0)+recargo05+recargo14+recargo52+recargo175+recargo16+Number($("recargoModQuota")?.value||0));
 const general=round2(dev-dedQuotas);
 const carry=num("carry"),importPending=num("importPending"),annualAdjustment=Number($("annualAdjustment")?.value||0),art80Adjustment=Number($("art80Adjustment")?.value||0),territoryPercent=Math.min(100,num("territoryPercent"));
 const total64=round2(general+art80Adjustment),attributed=round2(total64*territoryPercent/100);
 const carryApplied=round2(Math.min(carry,Math.max(0,attributed+importPending)));
 const carryRemaining=round2(Math.max(0,carry-carryApplied));
 const total69=round2(attributed+importPending-carryApplied+annualAdjustment),total=total69;
 put("box303-28",money(dedBases));
 put("box303-29",money(round2(i21+i10+i4)));
 put("box303-27",money(dev));
 put("box303-45",money(dedQuotas));
 put("box303-46",money(general));
 put("box303-64",money(total64));
 put("box303-76",money(art80Adjustment));
 
 put("box303-65",territoryPercent.toFixed(2).replace(".",",")+" %");
 put("box303-66",money(attributed));
 put("box303-77",money(importPending));
 put("box303-110",money(carry));
 put("box303-112",money(num("fuelAdvance")));
 put("box303-78",money(carryApplied));
 put("box303-87",money(carryRemaining));
 put("box303-68",money(annualAdjustment));
 put("box303-69",money(total69));
 put("box303-71",money(total));
 if($("form303-year")&&$("year"))$("form303-year").value=$("year").value;
 if($("form303-period")&&$("period"))$("form303-period").value=$("period").value;
};
const result=$("result303");
if(result&&window.MutationObserver){new MutationObserver(updateForm).observe(result,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["hidden"]});}
["out0","out165Base","out165Rate","out153Base","out153Rate","out21","out10","out4","euBase","euOutput","reverseBase","reverseOutput","modBase","modQuota","recargo05Base","recargo14Base","recargo52Base","recargo175Base","recargo16Base","recargo16Rate","recargoModBase","recargoModQuota","in21","in10","in4","deductiblePercent","investmentInputBase","investmentInputQuota","importsBase","imports","importsInvestmentBase","importsInvestmentQuota","euInputBase","euInput","euInvestmentBase","euInvestmentQuota","dedCorrectionBase","dedCorrectionQuota","agriCompensation","investmentRegularization","prorataRegularization","carry","importPending","art80Adjustment","territoryPercent","annualAdjustment","fuelAdvance","year","period"].forEach(id=>$(id)?.addEventListener("input",updateForm));
updateForm();
});