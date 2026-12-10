(()=> {
"use strict";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(n);
const calc=$("free-irpf-calc"); if(!calc)return;
const state=[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[300000,.225],[Infinity,.245]];
const regional={
"Andalucía":[[13000,.095],[21100,.12],[35200,.15],[60000,.185],[Infinity,.225]],
"Aragón":[[13072.5,.095],[21210,.12],[36960,.15],[52500,.185],[60000,.205],[80000,.23],[90000,.24],[130000,.25],[Infinity,.255]],
"Asturias":[[12450,.09],[17707.2,.12],[33007.2,.14],[53407.2,.192],[70000,.215],[90000,.225],[175000,.25],[Infinity,.26]],
"Illes Balears":[[10000,.09],[18000,.1125],[30000,.1425],[48000,.175],[70000,.19],[90000,.2175],[120000,.2275],[175000,.2375],[Infinity,.2475]],
"Canarias":[[13748,.09],[19422,.115],[35924,.14],[57566,.185],[93268,.235],[123745,.25],[Infinity,.26]],
"Cantabria":[[13000,.085],[21000,.11],[35200,.145],[60000,.18],[90000,.225],[Infinity,.245]],
"Castilla-La Mancha":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]],
"Castilla y León":[[12450,.09],[20200,.12],[35200,.14],[53407.2,.185],[Infinity,.215]],
"Cataluña":[[12500,.095],[22000,.125],[33000,.16],[53000,.19],[90000,.215],[120000,.235],[175000,.245],[Infinity,.255]],
"Extremadura":[[12450,.08],[20200,.10],[24200,.16],[35200,.175],[60000,.21],[80200,.235],[99200,.24],[120200,.245],[Infinity,.25]],
"Galicia":[[12985.35,.09],[21068.6,.1165],[35200,.149],[60000,.184],[Infinity,.225]],
"Comunidad de Madrid":[[13362.22,.085],[19004.63,.107],[35425.68,.128],[57320.4,.174],[Infinity,.205]],
"Región de Murcia":[[12450,.095],[20200,.112],[34000,.133],[60000,.179],[Infinity,.225]],
"La Rioja":[[12450,.08],[20200,.106],[35200,.136],[40000,.178],[50000,.183],[60000,.19],[120000,.245],[Infinity,.27]],
"Comunitat Valenciana":[[12000,.09],[22000,.12],[32000,.15],[42000,.175],[52000,.20],[62000,.225],[72000,.25],[100000,.265],[150000,.275],[200000,.285],[Infinity,.295]],
"Ceuta":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]],
"Melilla":[[12450,.095],[20200,.12],[35200,.15],[60000,.185],[Infinity,.225]]
};
const regionalMinimum={"Andalucía":5790,"Aragón":5550,"Asturias":6105,"Illes Balears":5550,"Canarias":5606,"Cantabria":5550,"Castilla-La Mancha":5550,"Castilla y León":5550,"Cataluña":5550,"Extremadura":5550,"Galicia":5789,"Comunidad de Madrid":5956.65,"Región de Murcia":5550,"La Rioja":5550,"Comunitat Valenciana":6105,"Ceuta":5550,"Melilla":5550};
const round2=value=>Math.sign(value)*Math.round((Math.abs(value)+Number.EPSILON)*100)/100;
const progressive=(base,scale)=>{let total=0,lower=0;for(const [upper,rate] of scale){const slice=Math.max(0,Math.min(base,upper)-lower);total+=slice*rate;if(base<=upper)break;lower=upper;}return total;};
const reduction=rnt=>rnt<=14852?7302:rnt<=17673.52?round2(7302-1.75*(rnt-14852)):rnt<19747.5?round2(2364.34-1.14*(rnt-17673.52)):0;
calc.addEventListener("click",()=>{
 const community=$("free-irpf-community").value;
 if(!community||!regional[community]){alert("Selecciona tu comunidad autónoma.");return;}
 if(!$("free-irpf-scope-confirm").checked){alert("Confirma que tu situación coincide con el alcance del simulador.");return;}
 const salary=Number($("free-irpf-salary").value),ss=Number($("free-irpf-ss").value),withheld=Number($("free-irpf-withheld").value),age=Number($("free-irpf-age").value),aragonDonations=Number($("free-irpf-aragon-donations")?.value||0),aragonDonationEligible=$("free-irpf-aragon-donations-ok")?.checked===true,aragonMabNif1=($("free-irpf-aragon-mab-nif1")?.value||"").trim().toUpperCase(),aragonMabAmount1=Number($("free-irpf-aragon-mab-amount1")?.value||0),aragonMabNif2=($("free-irpf-aragon-mab-nif2")?.value||"").trim().toUpperCase(),aragonMabAmount2=Number($("free-irpf-aragon-mab-amount2")?.value||0),aragonMabEligible=$("free-irpf-aragon-mab-ok")?.checked===true;
 if([salary,ss,withheld,age,aragonDonations,aragonMabAmount1,aragonMabAmount2].some(v=>!Number.isFinite(v)||v<0)||salary<=0||ss>salary||!Number.isInteger(age)||age<18||age>64){alert("Introduce datos válidos. El simulador solo cubre edades de 18 a 64 años y cotizaciones que no superen el salario.");return;}
 const rnt=round2(salary-ss),expenses=round2(Math.min(2000,rnt)),net=round2(Math.max(0,rnt-expenses)),workReduction=reduction(rnt),taxable=round2(Math.max(0,net-workReduction));
 const stateMinimum=Math.min(5550,taxable),regionMinimum=Math.min(regionalMinimum[community],taxable);
 const stateQuota=round2(Math.max(0,progressive(taxable,state)-progressive(stateMinimum,state)));
 const regionalQuota=round2(Math.max(0,progressive(taxable,regional[community])-progressive(regionMinimum,regional[community])));
 const gross=round2(stateQuota+regionalQuota),cityWork=(community==="Ceuta"||community==="Melilla")&&$("free-irpf-city-work")?.checked===true;
 if((aragonDonations>0||aragonMabAmount1>0||aragonMabAmount2>0)&&community!=="Aragón"){alert("Las deducciones aragonesas solo se aplican a residentes en Aragón.");return;}if(aragonDonations>0&&!aragonDonationEligible){alert("Confirma que las donaciones son dinerarias puras y simples a entidades beneficiarias elegibles.");return;}if((aragonMabAmount1>0||aragonMabAmount2>0)&&(!aragonMabEligible||(aragonMabAmount1>0&&!/^[A-Z0-9]{9}$/.test(aragonMabNif1)) || (aragonMabAmount2>0&&!/^[A-Z0-9]{9}$/.test(aragonMabNif2)) || (aragonMabAmount2>0&&aragonMabAmount1<=0) || (aragonMabAmount1>0&&aragonMabAmount2>0&&aragonMabNif1===aragonMabNif2))){alert("La deducción MAB exige confirmar los requisitos y consignar NIF válidos y distintos para cada entidad.");return;}
 const aragonEcologicalDonationDeduction=community==="Aragón"&&aragonDonationEligible?round2(Math.min(aragonDonations*.20,regionalQuota*.10)):0;const aragonMabDeduction=community==="Aragón"&&aragonMabEligible?round2(Math.min((aragonMabAmount1+aragonMabAmount2)*.20,10000)):0;const aragonDeductionsTotal=round2(aragonEcologicalDonationDeduction+aragonMabDeduction);if(aragonDeductionsTotal>regionalQuota){alert("Las deducciones aragonesas introducidas superan la cuota íntegra autonómica disponible; no se calcula un reparto parcial.");return;}
 const ceutaMelillaDeduction=cityWork?round2(gross*.60):0;
 const workIncomeDeductionRaw=salary<=16576?340:salary<18276?round2(340-.2*(salary-16576)):0;
 const workIncomeDeduction=round2(Math.min(workIncomeDeductionRaw,Math.max(0,gross-ceutaMelillaDeduction-aragonDeductionsTotal)));
 const balance=round2(gross-ceutaMelillaDeduction-aragonEcologicalDonationDeduction-workIncomeDeduction-withheld),box=$("free-irpf-result");
 box.replaceChildren();
 const lines=[["Territorio de residencia habitual",community],["Rendimiento íntegro del trabajo",money(salary)],["Seguridad Social", "−"+money(ss)],["Otros gastos deducibles aplicados", "−"+money(expenses)],["Reducción por rendimientos del trabajo", "−"+money(workReduction)],["Base liquidable general utilizada",money(taxable)],["Cuota íntegra estatal",money(stateQuota)],["Cuota íntegra autonómica",money(regionalQuota)],["Cuota íntegra general estimada",money(gross)],["Deducción Aragón · donaciones ecológicas e I+D (casilla 0870)", "−"+money(aragonEcologicalDonationDeduction)],["Deducción Aragón · inversión MAB (casilla 0872)", "−"+money(aragonMabDeduction)],["Deducción por rentas obtenidas en Ceuta/Melilla", "−"+money(ceutaMelillaDeduction)],["Deducción por obtención de rendimientos del trabajo (DA 61 LIRPF)", "−"+money(workIncomeDeduction)],["Retenciones soportadas","−"+money(withheld)],["Resultado orientativo",money(Math.abs(balance))+" "+(balance>=0?"a ingresar":"a devolver")]];
 for(const [label,value] of lines){const p=document.createElement("p");p.textContent=label+": "+value;box.append(p);}
 const note=document.createElement("p");note.className="tax-small";note.textContent="Estimación limitada de IRPF 2025 para contribuyente individual de 18 a 64 años, sin descendientes, ascendientes ni discapacidad, con rendimientos dinerarios del trabajo como única renta. Si el territorio de residencia es Ceuta/Melilla, se aplica su escala especial 2025. La deducción del 60% por rendimientos del trabajo obtenidos allí solo se calcula para contribuyentes residentes en Ceuta o Melilla y cuando todos los rendimientos proceden de trabajos efectivamente realizados en esas ciudades. Los no residentes no pueden aplicar esta deducción a rendimientos del trabajo. No se calcula el prorrateo de rentas mixtas ni la extensión por residencia de tres años para otras rentas. Se incluye la nueva deducción estatal de 2025 por obtención de rendimientos del trabajo (DA 61 LIRPF), aplicable en este supuesto de salario como única renta, con el límite de cuota correspondiente. En Aragón puede incluir la deducción por donaciones ecológicas/I+D (20%, máximo 10% de la cuota íntegra autonómica, casilla 0870) y la inversión MAB (20%, máximo 10.000 €, casilla 0872). No incluye base del ahorro, otras deducciones ni Modelo 100 completo.";box.append(note);box.hidden=false;
});
const cityWrap=$("free-irpf-city-work-wrap"),communitySelect=$("free-irpf-community"),aragonDonationsWrap=$("free-irpf-aragon-donations-wrap");const syncTerritory=()=>{if(cityWrap)cityWrap.hidden=!(communitySelect.value==="Ceuta"||communitySelect.value==="Melilla");if(cityWrap&&cityWrap.hidden&&$("free-irpf-city-work"))$("free-irpf-city-work").checked=false;if(aragonDonationsWrap)aragonDonationsWrap.hidden=communitySelect.value!=="Aragón";if(aragonDonationsWrap&&aragonDonationsWrap.hidden){$("free-irpf-aragon-donations").value="0";$("free-irpf-aragon-donations-ok").checked=false;["free-irpf-aragon-mab-nif1","free-irpf-aragon-mab-nif2"].forEach(id=>$(id).value="");["free-irpf-aragon-mab-amount1","free-irpf-aragon-mab-amount2"].forEach(id=>$(id).value="0");$("free-irpf-aragon-mab-ok").checked=false;}};communitySelect.addEventListener("change",syncTerritory);syncTerritory();
$("free-irpf-reset")?.addEventListener("click",()=>{["free-irpf-salary","free-irpf-ss","free-irpf-withheld","free-irpf-aragon-donations","free-irpf-aragon-mab-amount1","free-irpf-aragon-mab-amount2"].forEach(id=>$(id).value="0");$("free-irpf-age").value="35";$("free-irpf-community").value="";syncTerritory();$("free-irpf-scope-confirm").checked=false;if($("free-irpf-city-work"))$("free-irpf-city-work").checked=false;if($("free-irpf-aragon-donations-ok"))$("free-irpf-aragon-donations-ok").checked=false;["free-irpf-aragon-mab-nif1","free-irpf-aragon-mab-nif2"].forEach(id=>$(id).value="");if($("free-irpf-aragon-mab-ok"))$("free-irpf-aragon-mab-ok").checked=false;$("free-irpf-result").hidden=true;});
})();