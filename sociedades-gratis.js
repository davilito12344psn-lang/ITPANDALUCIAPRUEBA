(()=>{
const money=globalThis.SociedadesMoney;if(!money)throw new Error("No se ha cargado el módulo de cálculo monetario.");
const $=id=>document.getElementById(id);
const fmt=n=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(n);
function dayStamp(value,label){
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error("Indica una fecha válida de "+label+".");
 const [y,m,d]=value.split("-").map(Number),stamp=Date.UTC(y,m-1,d),date=new Date(stamp);
 if(date.getUTCFullYear()!==y||date.getUTCMonth()!==m-1||date.getUTCDate()!==d)throw new Error("La fecha de "+label+" no existe.");
 return {stamp,year:y,month:m,day:d};
}
function getPeriodDays(start,end){
 const first=dayStamp(start,"inicio del período"),last=dayStamp(end,"fin del período");
 if(first.year!==2026)throw new Error("Esta calculadora aplica los tipos de gravamen para períodos iniciados en 2026.");
 if(last.stamp<first.stamp)throw new Error("La fecha final no puede ser anterior a la inicial.");
 if(last.stamp>=Date.UTC(first.year+1,first.month-1,first.day))throw new Error("El período no puede superar 12 meses.");
 return Math.floor((last.stamp-first.stamp)/86400000)+1;
}
$("free-soc-calc")?.addEventListener("click",()=>{
 try{
  const p=Number($("free-soc-profit").value),a=Number($("free-soc-add").value),s=Number($("free-soc-sub").value),rate=$("free-soc-rate").value;
  if([p,a,s].some(v=>!Number.isFinite(v))||a<0||s<0)throw new Error("Revisa los importes introducidos.");
  const days=getPeriodDays($("free-soc-start")?.value,$("free-soc-end")?.value),baseCents=Math.max(0,money.addCents(money.moneyToCents(p),money.moneyToCents(a),-money.moneyToCents(s))),base=money.centsToMoney(baseCents);
  let quota,rateLabel;
  if(rate==="micro"){
   const thresholdCents=Math.min(baseCents,money.ratioOfCents(5000000,days,365));
   quota=money.centsToMoney(money.microCompanyQuotaCents(baseCents,days));
   const threshold=money.centsToMoney(thresholdCents);
   rateLabel="Microempresa · 19 % hasta "+fmt(threshold)+" y 21 % sobre el exceso";
  }else{
   const pct=Number(rate);
   if(!Number.isFinite(pct)||pct<=0||pct>0.35)throw new Error("Selecciona un tipo de gravamen válido.");
   quota=money.centsToMoney(money.percentOfCents(baseCents,pct*100));rateLabel=(pct*100).toLocaleString("es-ES")+" %";
  }
  quota=money.roundMoney(quota);
  const box=$("free-soc-result");box.replaceChildren();
  for(const [k,v] of [["Resultado contable",fmt(p)],["Aumentos fiscales",fmt(a)],["Disminuciones fiscales",fmt(s)],["Base positiva simplificada",fmt(base)],["Duración del período",days+" días"],["Tipo aplicado",rateLabel],["Cuota íntegra orientativa",fmt(quota)]]){
   const row=document.createElement("p");row.textContent=k+": "+v;box.append(row);
  }
  const note=document.createElement("p");note.textContent="No aplica BIN, reservas, deducciones, tributación mínima ni ajustes especiales. El tramo de microempresa se prorratea por días/365. Comprueba los requisitos de tipo y las reglas de grupo.";box.append(note);box.hidden=false;
 }catch(error){const box=$("free-soc-result");box.hidden=false;box.textContent=error instanceof Error?error.message:"Error de cálculo.";}
});
$("free-soc-reset")?.addEventListener("click",()=>{
 ["free-soc-profit","free-soc-add","free-soc-sub"].forEach(id=>{const el=$(id);if(el)el.value="0";});
 if($("free-soc-rate"))$("free-soc-rate").value=".25";
 if($("free-soc-start"))$("free-soc-start").value="2026-01-01";
 if($("free-soc-end"))$("free-soc-end").value="2026-12-31";
 if($("free-soc-result"))$("free-soc-result").hidden=true;
});
})();