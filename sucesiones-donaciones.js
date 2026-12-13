(()=>{const $=id=>document.getElementById(id);const now=new Date();if($("isd-659-request")&&!$("isd-659-request").value)$("isd-659-request").value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");const fmt=n=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(n);const fields=["assets","household","added","charges","debts","expenses","exemptions","legacies","share","insurance","gift-value","gift-charges","previous-donations"];const get=id=>Number($("isd-"+id).value||0);const tariff=base=>{const brackets=[[8000,560,.07],[15000,1120,.08],[30000,2620,.10],[50000,5020,.12],[70000,7820,.14],[100000,12620,.16],[150000,21620,.18],[200000,31620,.20],[400000,75620,.22],[800000,171620,.24],[Infinity,0,.26]];let lower=0,quota=0;for(const [upper,nextQuota,rate] of brackets){if(base<=upper)return quota+Math.max(0,base-lower)*rate;lower=upper;quota=nextQuota;}return quota+Math.max(0,base-lower)*.26;};const calc=()=>{const op=$("isd-operation").value,group=$("isd-group").value;if(Number(($("isd-date").value||"0000").slice(0,4))<2022)throw new Error("Este simulador cubre hechos imponibles desde 2022.");if(get("previous-donations")>0)throw new Error("Las donaciones anteriores pueden acumularse legalmente y requieren cálculo específico.");if($("isd-disability").checked)throw new Error("No se calcula: las reducciones por discapacidad requieren un supuesto específico. Solicita revisión.");let base=0,model="",mass=0,individual=0,reduction=0,reason="";if(op==="inheritance"){const beforeLegacies=Math.max(0,get("assets")+get("household")+get("added")-get("charges")-get("debts")-get("expenses")-get("exemptions"));mass=Math.max(0,beforeLegacies-get("legacies"));individual=mass*get("share")/100+get("insurance");base=individual;reduction=group==="I"||group==="II"?1000000:group==="III"?10000:0;model="Modelos 660 y 650";reason="Masa hereditaria neta × participación + seguros de vida; reducción ordinaria por parentesco."; }else{base=Math.max(0,get("gift-value")-get("gift-charges"));model="Modelo 651";reason="Valor neto de la adquisición gratuita inter vivos; sin reducciones especiales.";if(base===0)throw new Error("Introduce el valor de la donación.");}const taxable=Math.max(0,base-reduction),gross=tariff(taxable),coefficient=group==="I"||group==="II"?1:group==="III"?1.5:1.9,preBonus=gross*coefficient;const is2026=$("isd-date").value>="2026-01-01";const smallCashException=op==="donation"&&is2026&&$("isd-gift-cash").checked&&base<=5000;const noDeedSmallGift=op==="donation"&&is2026&&!$("isd-gift-cash").checked&&!$("isd-gift-requires-deed").checked&&base<=5000;const formalized=smallCashException||noDeedSmallGift||($("isd-public-deed").checked&&(!$("isd-gift-cash").checked||!is2026||base<=5000||$("isd-gift-deed-timely").checked));const fundsOk=!$("isd-gift-cash").checked||(is2026&&base<=5000)||$("isd-funds-origin").checked;const bonus=group==="I"||group==="II"?(op==="inheritance"||(formalized&&(!is2026||$("isd-voluntary").checked)&&fundsOk)?0.99:0):0;const due=preBonus*(1-bonus);return {op,group,model,mass,estateBeforeLegacies:op==="inheritance"?Math.max(0,get("assets")+get("household")+get("added")-get("charges")-get("debts")-get("expenses")):0,individual,base,reduction,taxable,gross,coefficient,preBonus,bonus,due,reason};};const show=(box,r)=>{box.replaceChildren();const lines=r.op==="inheritance"?[["Modelo",r.model],["Caudal hereditario neto antes de legados · Modelo 660",fmt(r.estateBeforeLegacies)],["Masa neta a disposición de herederos · Modelo 660",fmt(r.mass)],["Adquisición individual + seguro de vida · Modelo 650",fmt(r.base)],["Reducción ordinaria por parentesco",fmt(r.reduction)],["Base liquidable estimada",fmt(r.taxable)],["Cuota íntegra según tarifa andaluza",fmt(r.gross)],["Coeficiente por parentesco",r.coefficient.toLocaleString("es-ES")],["Cuota tributaria antes de bonificación",fmt(r.preBonus)],["Bonificación aplicada", (r.bonus*100).toLocaleString("es-ES")+" %"],["Cuota estimada",fmt(r.due)]]:[["Modelo",r.model],["Base imponible estimada",fmt(r.base)],["Base liquidable estimada",fmt(r.taxable)],["Cuota íntegra según tarifa andaluza",fmt(r.gross)],["Coeficiente por parentesco",r.coefficient.toLocaleString("es-ES")],["Cuota tributaria antes de bonificación",fmt(r.preBonus)],["Bonificación aplicada", (r.bonus*100).toLocaleString("es-ES")+" %"],["Cuota estimada",fmt(r.due)]];for(const [label,value] of lines){const p=document.createElement("p");p.textContent=label+": "+value;box.append(p);}const strong=document.createElement("strong");strong.textContent=fmt(r.due);box.append(strong);const note=document.createElement("p");note.className="isd-small";note.textContent=r.reason+" Se aplican tarifa 7–26 %, coeficientes 1 / 1,5 / 1,9 y bonificación del 99 % para grupos I y II cuando proceda. No se incluyen beneficios especiales ni supuestos complejos.";box.append(note);box.hidden=false;};$("isd-free-calc")?.addEventListener("click",()=>{try{if(fields.some(id=>!Number.isFinite(get(id))||get(id)<0))throw new Error("Revisa los importes: deben ser números válidos y no negativos.");if(get("share")>100)throw new Error("La participación no puede superar el 100 %.");if($("isd-operation").value==="donation"&&get("gift-value")===0)throw new Error("Introduce el valor del bien o dinero donado.");const r=calc();show($("isd-free-result"),r);}catch(e){const box=$("isd-free-result");box.hidden=false;box.textContent=e.message;}});$("isd-operation")?.addEventListener("change",()=>{$("isd-free-result").hidden=true;});$("isd-reset")?.addEventListener("click",()=>{fields.forEach(id=>$("isd-"+id).value=id==="share"?100:0);["isd-public-deed","isd-funds-origin","isd-gift-cash","isd-gift-requires-deed","isd-voluntary","isd-gift-deed-timely","isd-disability"].forEach(id=>$(id).checked=false);$("isd-operation").value="inheritance";$("isd-group").value="I";$("isd-date").value="2026-12-08";$("isd-free-result").hidden=true;$("isd-premium-result").hidden=true;});$("isd-659-check")?.addEventListener("click",()=>{const death=$("isd-659-death").value,request=$("isd-659-request").value,box=$("isd-659-result");if(!death||!request){box.hidden=false;box.textContent="Introduce las dos fechas.";return;}const addMonths=(iso,months)=>{const [y,m,d]=iso.split("-").map(Number);const target=new Date(y,m-1+months,1);const last=new Date(target.getFullYear(),target.getMonth()+1,0).getDate();target.setDate(Math.min(d,last));return target;};const fmtDate=d=>new Intl.DateTimeFormat("es-ES").format(d);const req=new Date(request+"T12:00:00"),deathDate=new Date(death+"T12:00:00"),lastRequest=addMonths(death,5),deadline=addMonths(death,6),extended=addMonths(death,12);const timely=req>=deathDate&&req<=lastRequest;box.replaceChildren();for(const line of ["Último día orientativo para solicitar prórroga: "+fmtDate(lastRequest),"Fin del plazo inicial de seis meses: "+fmtDate(deadline),"Fin del plazo ampliado si se concede: "+fmtDate(extended),timely?"La fecha indicada está dentro de los cinco primeros meses.":"La fecha indicada no está dentro del plazo ordinario para solicitar la prórroga."]){const p=document.createElement("p");p.textContent=line;box.append(p);}const note=document.createElement("p");note.className="isd-small";note.textContent="Comprobación de calendario orientativa. Revisa cómputo de plazos, días inhábiles, documentación y resolución de la Administración.";box.append(note);box.hidden=false;});document.addEventListener("click",async event=>{
 const button=event.target.closest("#isd-premium-calc");
 if(!button)return;
 event.preventDefault();
 const box=$("isd-premium-result");
 box.hidden=false;
 box.textContent="Verificando acceso Premium y calculando en servidor…";
 button.disabled=true;
 try{
  const operation=$("isd-operation").value;
  if(operation!=="donation")throw new Error("El cálculo Premium de herencias está temporalmente bloqueado hasta integrar el inventario individualizado de bienes y el reparto completo de todos los herederos. No se realizará una estimación incompleta.");
  if(get("previous-donations")>0)throw new Error("Hay transmisiones anteriores. El motor necesita cada operación por separado (fecha, partes, importe, base y naturaleza); el formulario actual solo recoge un total y no permite calcular correctamente la acumulación.");
  if($("isd-disability").checked)throw new Error("La discapacidad puede generar reducciones especiales. Este formulario ordinario no recoge su acreditación ni el resto de datos necesarios; solicita revisión individual.");
  if(!$("isd-territory-reviewed").checked)throw new Error("Confirma el punto de conexión territorial antes de calcular.");
  if(!$("isd-special-reductions-reviewed").checked)throw new Error("Confirma que no solicitas reducciones especiales no integradas en este formulario.");
  if(!$("isd-history-reviewed").checked)throw new Error("Confirma que has revisado el historial completo y que no existen transmisiones anteriores.");
  const {data,error}=await window.supabaseClient?.auth.getSession()??{};
  const token=data?.session?.access_token;
  if(error||!token)throw new Error("Inicia sesión con una cuenta Premium.");
  const giftCash=$("isd-gift-cash").checked;
  const giftArt12=$("isd-gift-art12").checked;
  if(giftCash&&giftArt12)throw new Error("Selecciona solo una categoría: dinero o bienes/derechos del artículo 12.");
  const date=$("isd-date").value;
  const firstDelivery=$("isd-gift-first-delivery").value||date;
  const deedDate=$("isd-gift-deed-date").value;
  const validIso=value=>/^\\d{4}-\\d{2}-\\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value+"T00:00:00Z").toISOString().slice(0,10)===value;
  const oneMonthAfter=value=>{
   const [year,month,day]=value.split("-").map(Number);
   const target=new Date(Date.UTC(year,month-1,1));
   target.setUTCMonth(target.getUTCMonth()+1);
   const lastDay=new Date(Date.UTC(target.getUTCFullYear(),target.getUTCMonth()+1,0)).getUTCDate();
   target.setUTCDate(Math.min(day,lastDay));
   return target.toISOString().slice(0,10);
  };
  const deedTimely=validIso(firstDelivery)&&validIso(deedDate)&&deedDate>=firstDelivery&&deedDate<=oneMonthAfter(firstDelivery);
  const payload={
   operation:"donation",group:$("isd-group").value,date,
   territoryReviewed:true,specialReductionsReviewed:true,historyReviewed:true,
   currentDonorReference:"current-donor",currentRecipientReference:"current-recipient",transferHistory:[],
   giftValue:get("gift-value"),giftCharges:get("gift-charges"),
   giftCash,giftArt12,
   giftDeferredInstallments:$("isd-gift-deferred").checked,
   giftDeedIncludesAllInstallments:$("isd-gift-deed-all-installments").checked,
   giftFirstDeliveryDate:firstDelivery,giftDeedDate:deedDate,
   giftRequiresDeed:$("isd-gift-requires-deed").checked,
   giftDeliverySimultaneous:$("isd-gift-delivery-simultaneous").checked,
   giftDeedTimely:deedTimely,
   publicDeed:$("isd-public-deed").checked,
   fundsOrigin:$("isd-funds-origin").checked,
   voluntary:$("isd-voluntary").checked
  };
  const response=await fetch(SUPABASE_URL+"/functions/v1/premium-isd-calculate",{
   method:"POST",mode:"cors",credentials:"omit",cache:"no-store",
   headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+token},
   body:JSON.stringify(payload)
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||"No se pudo calcular.");
  show(box,result);
 }catch(e){box.textContent=e instanceof Error?e.message:"Error de cálculo.";}
 finally{button.disabled=false;}
});})();