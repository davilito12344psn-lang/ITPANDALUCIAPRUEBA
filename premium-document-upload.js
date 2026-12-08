(()=>{"use strict";
const BUCKET="premium-calculator-documents";
const MAX=10*1024*1024;
const ACCEPT=".pdf,.docx,.xlsx,.csv,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,text/plain";
const MIME={pdf:"application/pdf",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",csv:"text/csv",txt:"text/plain"};
const ORIGIN="https://mlfdqdroqtzptfjbgbjt.supabase.co";
const $=id=>document.getElementById(id);
function parseLocaleNumber(raw){let s=raw.replace(/[^0-9,.-]/g,"");if(!s)return null;if(s.includes(",")&&s.includes(".")){if(s.lastIndexOf(",")>s.lastIndexOf("."))s=s.replace(/\./g,"").replace(",",".");else s=s.replace(/,/g,"");}else if(s.includes(",")){s=s.replace(/\./g,"").replace(",",".");}else if(s.includes(".")&&!/\.\d{1,2}$/.test(s)){s=s.replace(/\./g,"");}const n=Number(s);return Number.isFinite(n)?n:null;}
function suggestFields(text){const maps=[
{id:"soc-profit",labels:["resultado contable antes de impuestos","resultado contable","beneficio antes de impuestos"]},
{id:"soc-turnover",labels:["importe neto de la cifra de negocios","cifra de negocios","incn"]},
{id:"soc-nondeductible",labels:["gastos no deducibles","sanciones y multas no deducibles"]},
{id:"soc-amortization-increase",labels:["diferencias de amortización positivas","amortización fiscal inferior"]},
{id:"soc-provisions-increase",labels:["provisiones no deducibles","deterioros no deducibles"]},
{id:"soc-exempt-income",labels:["rentas exentas","exención sobre dividendos"]},
{id:"soc-amortization-decrease",labels:["diferencias de amortización negativas","amortización fiscal superior"]},
{id:"soc-increases",labels:["otros aumentos extracontables","otros ajustes positivos"]},
{id:"soc-decreases",labels:["otras disminuciones extracontables","otros ajustes negativos"]},
{id:"soc-reserve",labels:["reserva de capitalización"]},
{id:"soc-losses",labels:["bases imponibles negativas","bin compensadas"]},
{id:"soc-credits",labels:["deducciones y bonificaciones","deducciones aplicables"]},
{id:"soc-withheld",labels:["retenciones e ingresos a cuenta","retenciones soportadas"]},
{id:"soc-prepaid",labels:["pagos fraccionados modelo 202","pagos fraccionados"]},
{id:"income130",labels:["ingresos computables","ingresos íntegros","ingresos de la actividad"]},
{id:"expenses130",labels:["gastos deducibles","gastos de la actividad"]},
{id:"extra130",labels:["gastos difícil justificación","otros gastos deducibles"]},
{id:"agriIncome130",labels:["ingresos agrarios","ingresos agrícolas y ganaderos"]},
{id:"agriWithheld130",labels:["retenciones agrarias","retenciones soportadas agrarias"]},
{id:"withheld130",labels:["retenciones soportadas","retenciones practicadas"]},
{id:"paid130",labels:["pagos fraccionados anteriores","pagos fraccionados"]},
{id:"prevnet130",labels:["rendimiento neto previo","rendimiento neto del ejercicio anterior"]},
{id:"turnoverPrev130",labels:["cifra de negocios del ejercicio anterior","importe neto de cifra de negocios anterior"]},
{id:"out21",labels:["base imponible al 21","base iva repercutido 21"]},
{id:"qout21",labels:["cuota devengada al 21","cuota iva repercutido 21"]},
{id:"out10",labels:["base imponible al 10","base iva repercutido 10"]},
{id:"qout10",labels:["cuota devengada al 10","cuota iva repercutido 10"]},
{id:"out4",labels:["base imponible al 4","base iva repercutido 4"]},
{id:"qout4",labels:["cuota devengada al 4","cuota iva repercutido 4"]},
{id:"in21",labels:["base deducible al 21","base iva soportado 21"]},
{id:"qin21",labels:["cuota deducible al 21","cuota iva soportado 21"]},
{id:"in10",labels:["base deducible al 10","base iva soportado 10"]},
{id:"qin10",labels:["cuota deducible al 10","cuota iva soportado 10"]},
{id:"in4",labels:["base deducible al 4","base iva soportado 4"]},
{id:"qin4",labels:["cuota deducible al 4","cuota iva soportado 4"]},
{id:"imports",labels:["iva importación","cuotas de importación"]},
{id:"euInput",labels:["adquisiciones intracomunitarias","iva soportado intracomunitario"]},
{id:"euOutput",labels:["entregas intracomunitarias","iva repercutido intracomunitario"]},
{id:"otherInput",labels:["otras cuotas deducibles","iva soportado otras operaciones"]},
{id:"otherOutput",labels:["otras cuotas devengadas","iva repercutido otras operaciones"]},
{id:"agriIncome",labels:["ingresos agrarios","ingresos de agricultura y ganadería"]},
{id:"agriWithheld",labels:["retenciones de actividades agrarias","retenciones agrarias"]},
{id:"m131withheld",labels:["retenciones soportadas","retenciones del trimestre"]},
{id:"m131prevnet",labels:["rendimiento neto del año anterior","rendimiento neto previo"]},
{id:"moduleNet",labels:["rendimiento neto por módulos","rendimiento neto módulos"]},
{id:"employees",labels:["personal empleado","número de trabajadores"]},
{id:"moduleRate",labels:["porcentaje de pago fraccionado","porcentaje de rendimiento"]},
{id:"annualModulePrev",labels:["rendimiento neto previo módulos","rendimiento anual previo"]},
{id:"annualModuleAmort",labels:["amortización anual","amortizaciones"]},
{id:"annualDiesel",labels:["gasto en gasóleo","consumo gasóleo agrícola"]},
{id:"annualFertilizer",labels:["gasto en fertilizantes","fertilizantes"]},
{id:"s303input",labels:["iva soportado anual","cuotas soportadas anuales"]},
{id:"s303paid",labels:["pagos a cuenta iva","pagos fraccionados iva"]},
{id:"salario",labels:["rendimientos íntegros del trabajo","salario bruto","retribuciones dinerarias"]},
{id:"especie",labels:["retribuciones en especie","rendimientos en especie"]},
{id:"ss",labels:["cotizaciones a la seguridad social","seguridad social"]},
{id:"retenciones",labels:["retenciones irpf","retenciones del trabajo"]},
{id:"capital",labels:["rendimientos del capital mobiliario","intereses bancarios"]},
{id:"alquileres",labels:["rendimientos del alquiler","ingresos por alquiler"]},
{id:"actividad",labels:["rendimiento de actividades económicas","rendimiento neto actividad"]},
{id:"ganancias",labels:["ganancias patrimoniales","ganancia por venta"]},
{id:"aportaciones",labels:["aportaciones a planes de pensiones","aportaciones reducibles"]},
{id:"donativos",labels:["donativos y donaciones","donativos deducibles"]},
{id:"house-base",labels:["valor de referencia","base imponible vivienda","precio de compraventa"]},
{id:"itp-precio",labels:["precio de compra","precio de compraventa","importe de adquisición"]},
{id:"itp-declarado",labels:["valor declarado","importe declarado"]},
{id:"itp-tabla",labels:["valor fiscal","valor tabla","valor de referencia del vehículo"]},
{id:"itp-tabla-inicial",labels:["valor tabla inicial","valor medio oficial"]},
{id:"itp-potencia",labels:["potencia fiscal","caballos fiscales","cvf"]}
];;const lower=text.toLocaleLowerCase("es");const found=[];for(const item of maps){const input=document.getElementById(item.id);if(!input||input.tagName!=="INPUT"||input.type!=="number")continue;let match=null;for(const label of item.labels){const idx=lower.indexOf(label);if(idx<0)continue;const tail=text.slice(idx+label.length,idx+label.length+100);const m=/(?:[:=\s]|€)*(-?\d[\d.,\s]*\d|-?\d)(?:\s*€)?/i.exec(tail);if(m){const value=parseLocaleNumber(m[1]);if(value!==null){match={id:item.id,label,value};break;}}}if(match)found.push(match);}return found;}
function renderSuggestions(text){const box=document.getElementById("premium-document-suggestions");if(!box)return;box.replaceChildren();const items=suggestFields(text);const heading=document.createElement("h3");heading.textContent="Datos que podrían encajar en esta calculadora";box.append(heading);if(!items.length){const p=document.createElement("p");p.textContent="No hemos podido asociar importes con suficiente confianza a los campos de esta página. Usa el texto extraído como referencia y completa los campos manualmente.";box.append(p);return;}items.forEach(item=>{const row=document.createElement("div");row.className="premium-document-suggestion";const label=document.createElement("span");label.textContent=item.label+" · "+item.value.toLocaleString("es-ES");const button=document.createElement("button");button.type="button";button.className="btn btn-secondary";button.textContent="Aplicar";button.addEventListener("click",()=>{const input=document.getElementById(item.id);if(input){input.value=String(item.value);input.dispatchEvent(new Event("input",{bubbles:true}));input.dispatchEvent(new Event("change",{bubbles:true}));button.textContent="Aplicado";button.disabled=true;}});row.append(label,button);box.append(row);});}
function makePanel(){if($("premium-document-box"))return $("premium-document-box");const box=document.createElement("section");box.id="premium-document-box";box.className="premium-document-box";box.hidden=true;box.innerHTML='<div class="premium-document-head"><div><p class="eyebrow">DOCUMENTOS · PREMIUM</p><h2>Leer documentos para tu simulación</h2><p>Sube un PDF, Word, Excel, CSV o TXT. Extraemos el texto en el servidor para que puedas revisar y copiar los datos a la calculadora.</p></div><span class="premium-document-lock">Solo Premium y administradores</span></div><label class="premium-document-input">Seleccionar documento<input id="premium-document-file" type="file" accept="'+ACCEPT+'"></label><p class="premium-document-hint">Máximo 10 MB por archivo. El archivo se guarda temporalmente en un espacio privado y se elimina tras la extracción. No se admiten macros ni archivos ejecutables.</p><button id="premium-document-extract" class="btn btn-primary" type="button" disabled>Extraer texto</button><p id="premium-document-status" role="status" aria-live="polite"></p><div id="premium-document-output" hidden><div id="premium-document-suggestions"></div><label>Texto extraído · revisa los datos antes de utilizarlos<textarea id="premium-document-text" rows="10" maxlength="50000"></textarea></label><div class="premium-document-actions"><button id="premium-document-copy" class="btn btn-secondary" type="button">Copiar texto</button><button id="premium-document-clear" class="btn btn-secondary" type="button">Borrar resultado</button></div><p class="premium-document-hint">La extracción no equivale a una validación fiscal y no rellena automáticamente casillas: comprueba cada cifra y su ejercicio antes de incorporarla.</p></div>';const style=document.createElement("style");style.textContent='.premium-document-box{margin:24px 0;padding:22px;border:2px solid #d5b879;border-radius:18px;background:#fffdf7;color:#203744}.premium-document-box h2{margin:5px 0}.premium-document-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start}.premium-document-lock{font-size:.75rem;font-weight:800;border:1px solid #d5b879;border-radius:99px;padding:7px 10px;white-space:nowrap}.premium-document-input{display:grid;gap:8px;margin:16px 0;font-weight:700}.premium-document-input input{padding:12px;border:1px solid #b8c5cb;border-radius:9px;background:#fff}.premium-document-hint{font-size:.85rem;color:#596970}.premium-document-actions{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.premium-document-box textarea{width:100%;margin-top:8px;padding:12px;border:1px solid #b8c5cb;border-radius:9px;font:inherit;line-height:1.5}.premium-document-box button:disabled{opacity:.55;cursor:not-allowed}.premium-document-suggestion{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #dce3e6}.premium-document-suggestion span{font-size:.92rem}@media(max-width:600px){.premium-document-head{display:block}.premium-document-lock{display:inline-block;margin:8px 0}}';document.head.append(style);const main=document.querySelector("main");if(main?.parentNode)main.parentNode.insertBefore(box,main);else document.body.prepend(box);return box;}
async function boot(){if(typeof supabaseClient==="undefined"||!supabaseClient)return;const box=makePanel(),fileInput=$("premium-document-file"),extract=$("premium-document-extract"),status=$("premium-document-status"),output=$("premium-document-output"),textArea=$("premium-document-text");try{const {data:sessionData}=await supabaseClient.auth.getSession();const token=sessionData?.session?.access_token;if(!token){box.hidden=true;return;}const response=await fetch(ORIGIN+"/functions/v1/premium-access",{headers:{"apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+token},cache:"no-store",credentials:"omit"});const access=await response.json().catch(()=>({}));if(access.admin_mfa_required){box.hidden=false;fileInput.disabled=true;extract.disabled=true;status.textContent="Por seguridad, el administrador debe activar y completar MFA antes de utilizar documentos.";return;}if(!(access.premium===true||access.admin===true)){box.hidden=true;return;}box.hidden=false;fileInput.disabled=false;status.textContent="Acceso verificado. El documento se procesa de forma privada."; }catch(_){box.hidden=true;}}
document.addEventListener("DOMContentLoaded",()=>{const box=makePanel(),fileInput=$("premium-document-file"),extract=$("premium-document-extract"),status=$("premium-document-status"),output=$("premium-document-output"),textArea=$("premium-document-text");let selected=null;window.addEventListener("itprf-auth-ready",()=>boot());boot();fileInput.addEventListener("change",()=>{selected=fileInput.files?.[0]??null;output.hidden=true;extract.disabled=!selected;if(selected&&(selected.size>MAX||! /\.(pdf|docx|xlsx|csv|txt)$/i.test(selected.name))){status.textContent="Formato no admitido o tamaño superior a 10 MB.";selected=null;fileInput.value="";extract.disabled=true;}});extract.addEventListener("click",async()=>{if(!selected||!supabaseClient)return;extract.disabled=true;status.textContent="Verificando permisos y subiendo el archivo…";let path=null;try{const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession();const token=sessionData?.session?.access_token;if(sessionError||!token)throw new Error("Tu sesión ha caducado.");const {data:userData,error:userError}=await supabaseClient.auth.getUser();if(userError||!userData.user)throw new Error("No se ha podido verificar tu cuenta.");const extension=selected.name.split(".").pop().toLowerCase();const safeName=selected.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g,"_").slice(-100);path=userData.user.id+"/"+crypto.randomUUID()+"_"+safeName;const {error:uploadError}=await supabaseClient.storage.from(BUCKET).upload(path,selected,{contentType:MIME[extension],upsert:false,cacheControl:"0"});if(uploadError)throw new Error("No se pudo subir el documento. Comprueba tu rango Premium y el formato.");status.textContent="Documento recibido. Extrayendo texto…";const response=await fetch(ORIGIN+"/functions/v1/extract-premium-document",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+token},body:JSON.stringify({path})});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"No se pudo extraer el documento.");textArea.value=result.text||"";output.hidden=false;renderSuggestions(textArea.value);status.textContent=(result.fileName||"Documento")+" procesado. El archivo temporal se ha eliminado del almacenamiento.";selected=null;fileInput.value="";}catch(error){if(path){try{await supabaseClient.storage.from(BUCKET).remove([path]);}catch(_){}}status.textContent=error instanceof Error?error.message:"Error al procesar el archivo.";}finally{extract.disabled=!fileInput.files?.length;}});$("premium-document-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(textArea.value);status.textContent="Texto copiado. Revisa las cifras antes de introducirlas."; }catch(_){textArea.select();status.textContent="Selecciona y copia el texto manualmente.";}});$("premium-document-clear").addEventListener("click",()=>{textArea.value="";$("premium-document-suggestions").replaceChildren();output.hidden=true;status.textContent="Resultado eliminado de esta pantalla.";});});
})();