
(function(){
const ids=["out0","out165Base","out165Rate","out153Base","out153Rate","out21","out10","out4","euBase","euOutput","reverseBase","reverseOutput","modBase","modQuota","recargo05Base","recargo14Base","recargo52Base","recargo175Base","recargo16Base","recargo16Rate","recargoModBase","recargoModQuota","in21","in10","in4","deductiblePercent","investmentInputBase","investmentInputQuota","importsBase","imports","importsInvestmentBase","importsInvestmentQuota","euInputBase","euInput","euInvestmentBase","euInvestmentQuota","dedCorrectionBase","dedCorrectionQuota","agriCompensation","investmentRegularization","prorataRegularization","carry","importPending","art80Adjustment","territoryPercent","annualAdjustment","fuelAdvance"];
const n=id=>Number(document.getElementById(id)?.value)||0;
const signed=id=>Number(document.getElementById(id)?.value)||0;
const money=x=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(x);
const r2=x=>Math.sign(x)*Math.round((Math.abs(x)+Number.EPSILON)*100)/100;
function calc(){
 const invalid=[...document.querySelectorAll("#out0,#out165Base,#out165Rate,#out153Base,#out153Rate,#out21,#out10,#out4,#euBase,#euOutput,#reverseBase,#reverseOutput,#modBase,#modQuota,#recargo05Base,#recargo14Base,#recargo52Base,#recargo175Base,#recargo16Base,#recargo16Rate,#recargoModBase,#recargoModQuota,#in21,#in10,#in4,#deductiblePercent,#investmentInputBase,#investmentInputQuota,#importsBase,#imports,#importsInvestmentBase,#importsInvestmentQuota,#euInputBase,#euInput,#euInvestmentBase,#euInvestmentQuota,#dedCorrectionBase,#dedCorrectionQuota,#agriCompensation,#investmentRegularization,#prorataRegularization,#carry,#importPending,#art80Adjustment,#annualAdjustment,#fuelAdvance")].find(x=>x&&!x.checkValidity());
 if(invalid){invalid.reportValidity();return;}
 if(document.getElementById("sinActividad").checked){
  const activityIds=["out0","out165Base","out165Rate","out153Base","out153Rate","out21","out10","out4","euBase","euOutput","reverseBase","reverseOutput","modBase","modQuota","recargo05Base","recargo14Base","recargo52Base","recargo175Base","recargo16Base","recargo16Rate","recargoModBase","recargoModQuota","in21","in10","in4","investmentInputBase","investmentInputQuota","importsBase","imports","importsInvestmentBase","importsInvestmentQuota","euInputBase","euInput","euInvestmentBase","euInvestmentQuota","dedCorrectionBase","dedCorrectionQuota","agriCompensation","investmentRegularization","prorataRegularization","importPending","art80Adjustment","annualAdjustment","fuelAdvance"];
  if(activityIds.some(id=>n(id)!==0)){document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";document.getElementById("status303").textContent="No marques «sin actividad» si has introducido bases, cuotas, importaciones, regularizaciones o pagos a cuenta.";return;}
  document.getElementById("result303").hidden=false;document.getElementById("total303").textContent=money(0);document.getElementById("status303").textContent="Sin actividad: no se han devengado ni soportado cuotas durante el período.";return;
 }
 if(document.getElementById("regime").value!=="general"){
  document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";
  document.getElementById("status303").textContent=document.getElementById("regime").value==="simplified"?"Para régimen simplificado utiliza el simulador de módulos, no esta liquidación general.":document.getElementById("regime").value==="reda"?"Para el régimen anual REDA utiliza la sección C y comprueba los requisitos de elegibilidad.":"Este simulador no cubre el régimen seleccionado. Revisa las instrucciones específicas de la AEAT.";return;
 }
 const o21=r2(n("out21")*.21),o10=r2(n("out10")*.10),o4=r2(n("out4")*.04);
 const deductiblePercent=Math.min(100,n("deductiblePercent"));
 const i21=r2(n("in21")*.21*deductiblePercent/100),i10=r2(n("in10")*.10*deductiblePercent/100),i4=r2(n("in4")*.04*deductiblePercent/100);
 const output165=r2(n("out165Base")*n("out165Rate")/100),output153=r2(n("out153Base")*n("out153Rate")/100);
 const recargo05=r2(n("recargo05Base")*.005),recargo14=r2(n("recargo14Base")*.014),recargo52=r2(n("recargo52Base")*.052),recargo175=r2(n("recargo175Base")*.0175),recargo16=r2(n("recargo16Base")*n("recargo16Rate")/100);
 document.getElementById("qout165").textContent=money(output165);document.getElementById("qout153").textContent=money(output153);document.getElementById("qrecargo16").textContent=money(recargo16);
 document.getElementById("qout21").textContent=money(o21);document.getElementById("qout10").textContent=money(o10);document.getElementById("qout4").textContent=money(o4);
 document.getElementById("qrecargo05").textContent=money(recargo05);document.getElementById("qrecargo14").textContent=money(recargo14);document.getElementById("qrecargo52").textContent=money(recargo52);document.getElementById("qrecargo175").textContent=money(recargo175);
 document.getElementById("qin21").textContent=money(i21);document.getElementById("qin10").textContent=money(i10);document.getElementById("qin4").textContent=money(i4);
 const dev=r2(output165+output153+o21+o10+o4+n("euOutput")+n("reverseOutput")+signed("modQuota")+recargo05+recargo14+recargo52+recargo175+recargo16+signed("recargoModQuota"));
 const ded=r2(i21+i10+i4+n("investmentInputQuota")+n("imports")+n("importsInvestmentQuota")+n("euInput")+n("euInvestmentQuota")+signed("dedCorrectionQuota")+n("agriCompensation")+signed("investmentRegularization")+signed("prorataRegularization"));
 const general=r2(dev-ded),total64=r2(general+signed("art80Adjustment")),attributed=r2(total64*Math.min(100,n("territoryPercent"))/100),carryApplied=r2(Math.min(n("carry"),Math.max(0,attributed+n("importPending")))),carryRemaining=r2(Math.max(0,n("carry")-carryApplied));
 const total69=r2(attributed+n("importPending")-carryApplied+signed("annualAdjustment")),result=total69;
 if(n("territoryPercent")<100&&!document.getElementById("jointTerritory").checked){document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";document.getElementById("status303").textContent="Confirma la tributación conjunta con una Hacienda Foral para aplicar un porcentaje inferior al 100 %.";return;}
 if(n("fuelAdvance")>0&&!document.getElementById("fuelAdvanceEligible").checked){document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";document.getElementById("status303").textContent="Confirma que tienes derecho a consignar la casilla 112.";return;}
 if(n("fuelAdvance")>0&&Number(document.getElementById("year").value)===2026&&["1T","M01"].includes(document.getElementById("period").value)){document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";document.getElementById("status303").textContent="La casilla 112 se incorpora desde febrero o el segundo trimestre de 2026.";return;}
 if(signed("annualAdjustment")!==0&&n("territoryPercent")===100){document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";document.getElementById("status303").textContent="La casilla 68 corresponde a regularizaciones por tributación conjunta territorial; revisa la casilla 65.";return;}
 if(signed("prorataRegularization")!==0&&!["4T","M12"].includes(document.getElementById("period").value)){document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";document.getElementById("status303").textContent="La casilla 44 solo se cumplimenta en el último período del ejercicio en este simulador.";return;}
 if(signed("annualAdjustment")!==0&&!["4T","M12"].includes(document.getElementById("period").value)){document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";document.getElementById("status303").textContent="La casilla 68 solo puede cumplimentarse en el último período del ejercicio.";return;}
 if(n("importPending")>0&&!document.getElementById("importPendingEligible").checked){document.getElementById("result303").hidden=false;document.getElementById("total303").textContent="—";document.getElementById("status303").textContent="Confirma que cumples los requisitos del artículo 74.1 del Reglamento del IVA antes de aplicar la casilla 77.";return;}
 document.getElementById("total303").textContent=money(result);
 document.getElementById("break303").innerHTML="<div><span>IVA devengado</span><strong>"+money(dev)+"</strong></div><div><span>IVA deducible</span><strong>"+money(ded)+"</strong></div><div><span>Cuotas de períodos anteriores aplicadas (casilla 78)</span><strong>"+money(carryApplied)+"</strong></div><div><span>Saldo pendiente (casilla 87)</span><strong>"+money(carryRemaining)+"</strong></div>";
 document.getElementById("status303").textContent=result>0?"Resultado aritmético positivo: previsiblemente a ingresar, sujeto a las reglas del modelo y del período.":result<0?"Resultado aritmético negativo: podría quedar a compensar o, si se cumplen los requisitos del período, a devolver.":"Resultado aritmético cero.";
 document.getElementById("result303").hidden=false;
}
document.getElementById("calc303").addEventListener("click",calc);
document.getElementById("reset303").addEventListener("click",()=>{
 document.querySelectorAll(".tax-shell input[type=number]").forEach(x=>x.value="0");
 document.querySelectorAll(".tax-shell input[type=checkbox]").forEach(x=>x.checked=false);
 document.querySelectorAll(".tax-shell select").forEach(x=>x.selectedIndex=0);
 document.getElementById("year").value="2026";document.getElementById("redaAllNatural").checked=false;
 document.getElementById("result303").hidden=true;document.getElementById("resultReda").hidden=true;
 document.querySelectorAll(".tax-table td[id]").forEach(x=>x.textContent="0,00 €");
});
ids.forEach(id=>document.getElementById(id)?.addEventListener("input",()=>{if(!document.getElementById("result303").hidden)calc();}));
document.querySelectorAll("#redaVolume,#redaPrevious,#redaCurrent,#redaHolder,#redaSimplified,#redaGroup,#redaCash,#redaMonthly,#redaRedemeOnly,#redaCurrentAccount,#redaAllNatural,#redaAction,#redaStartedPrev,#redaStartedCurrent,#redaAnnualizedVolumeEligible,#importPendingEligible,#jointTerritory,#fuelAdvanceEligible,#sinActividad,#year").forEach(x=>{x.addEventListener("input",()=>{document.getElementById("resultReda").hidden=true;});x.addEventListener("change",()=>{document.getElementById("resultReda").hidden=true;});});
})();

document.getElementById("calcReda").addEventListener("click",()=>{
 const invalid=[...document.querySelectorAll("#redaVolume,#redaPrevious,#redaCurrent,#redaAnnualizedVolume")].find(x=>!x.checkValidity());if(invalid){invalid.reportValidity();return;}
 const val=id=>Number(document.getElementById(id).value)||0;
 const checked=id=>document.getElementById(id).checked;
 const year=val("year"),startedPrev=checked("redaStartedPrev"),startedCurrent=checked("redaStartedCurrent");
 if(year!==2027||startedPrev&&startedCurrent){document.getElementById("totalReda").textContent="No calculado";document.getElementById("statusReda").textContent="REDA solo es aplicable desde 2027 y debes indicar una única situación de inicio de actividad.";return;}
 const volume=startedCurrent?0:startedPrev?val("redaAnnualizedVolume"):val("redaVolume"), entity=document.getElementById("redaHolder").value==="entity";
 const excluded=checked("redaSimplified")||checked("redaGroup")||checked("redaCash")||(checked("redaMonthly")&&!checked("redaRedemeOnly"))||checked("redaCurrentAccount");
 const eligible=(startedCurrent||volume<=85000)&&(!entity||checked("redaAllNatural"))&&!excluded;
 const box=document.getElementById("resultReda");box.hidden=false;
 const status=document.getElementById("statusReda");
 if(!eligible){document.getElementById("totalReda").textContent="No elegible";status.textContent="Con los datos indicados no se cumplen los requisitos del régimen anual REDA. Comprueba el volumen de operaciones, la forma jurídica y las incompatibilidades del artículo 163 tricies de la Ley del IVA.";return;}
 const previous=Math.max(0,val("redaPrevious"));
 const payment=startedCurrent?0:previous/4;
 const action=document.getElementById("redaAction").value;
 const result=action==="annual"?val("redaCurrent")-payment*3:payment;
 document.getElementById("totalReda").textContent=new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(result);
 status.textContent=action==="annual"?"Cierre anual estimado: resultado anual actual menos los tres pagos a cuenta del ejercicio. Verifica los datos anuales y las operaciones excluidas.":"Pago a cuenta estimado: una cuarta parte de la cuota anual de referencia del ejercicio anterior. Si la referencia no fue positiva o se inicia actividad, el pago será cero.";
});
