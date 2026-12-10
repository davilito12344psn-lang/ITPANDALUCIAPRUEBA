const engineUrl = new URL("../index.ts", import.meta.url);
const engine = await Deno.readTextFile(engineUrl);
const root = new URL("../../../../", import.meta.url);
const html = await Deno.readTextFile(new URL("calculadora-itp-viviendas.html", root));
const client = await Deno.readTextFile(new URL("calculadora-itp-viviendas-server.js", root));

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const start = engine.indexOf('case "castilla-leon": {');
const end = engine.indexOf('case "cataluna":', start);
const block = engine.slice(start, end);

Deno.test("CYL: tipo general progresivo 8 % hasta 250.000 € y 10 % sobre exceso", () => {
  assert(block.includes('Math.min(base,250000)*.08+Math.max(0,base-250000)*.10'), "La escala general debe aplicar 8 % hasta 250.000 € y 10 % sobre el exceso.");
  assert(block.includes('Decreto Legislativo 1/2013, arts. 10, 25 y 28'), "La fuente normativa debe quedar identificada.");
});

Deno.test("CYL: 4 % joven exige edad inferior a 36 de todos y primera vivienda", () => {
  assert(block.includes('profile==="under36"&&age>0&&age<36&&allBuyersUnder36&&firstHome&&incomeOk'), "El 4 % joven requiere edad menor de 36 de todos, primera vivienda y renta.");
  assert(block.includes('eligibleBuyerShare===1'), "No debe prorratearse automáticamente un beneficio entre adquirentes con requisitos diferentes.");
  assert(block.includes('31500'), "Debe conservarse el límite general de renta de 31.500 €.");
});

Deno.test("CYL: primera vivienda usa el umbral legal de titularidad del 50 %", () => {
  assert(block.includes('derecho de plena propiedad igual o superior al 50 %'), "Debe explicarse la definición legal de primera vivienda.");
  assert(html.includes('house-premium-first-home'), "El formulario debe conservar la declaración de primera vivienda.");
});

Deno.test("CYL: familia numerosa usa límite incrementado y título oficial", () => {
  assert(block.includes('37800+6000*extraMembers'), "El límite de familia numerosa debe ser 37.800 € más 6.000 € por miembro adicional.");
  assert(block.includes('profile==="family"&&cylFamilyTitle&&incomeOk&&priorSaleOk'), "El 4 % familiar requiere título vigente, renta y, si procede, venta anterior.");
  assert(html.includes('house-premium-cyl-family-title'), "El formulario debe recoger el título oficial.");
  assert(client.includes('cylFamilyTitle:'), "El cliente debe enviar el título.");
});

Deno.test("CYL: discapacidad requiere grado igual o superior al 65 % y acreditación", () => {
  assert(block.includes('profile==="disability65"&&cylDisabilityProof&&incomeOk&&priorSaleOk'), "El 4 % por discapacidad exige acreditación, renta y venta anterior si procede.");
  assert(html.includes('discapacidad igual o superior al 65 %'), "La interfaz debe indicar el umbral legal.");
  assert(client.includes('cylDisabilityProof:'), "El cliente debe transmitir la acreditación.");
});

Deno.test("CYL: venta de vivienda anterior se controla por fecha dentro de un año", () => {
  assert(block.includes('priorSaleDate>=date&&priorSaleDate<=saleDeadline'), "La fecha efectiva debe estar dentro del año siguiente al devengo.");
  assert(block.includes('cylPriorHomeOwned'), "La regla debe controlar la titularidad de alguna vivienda, no solo una vivienda habitual.");
  assert(block.includes('const priorSaleRequired=(cylFamilyTitle||cylDisabilityProof)&&cylPriorHomeOwned'), "La obligación de venta debe aplicarse a cualquier tipo reducido si concurre familia numerosa o discapacidad y titularidad previa.");
  assert(block.includes('allAcquirersEligible&&priorSaleOk&&firstHomeOk'), "La venta previa y la primera vivienda deben aplicarse como condiciones comunes.");
  assert(block.includes('if(priorSaleRequired&&!priorSaleOk)reasons.push'), "El motivo de bloqueo por venta previa debe mostrarse también si se elige otro perfil reducido.");
  assert(block.includes('firstHomeRequired=(age>0&&age<36)||allBuyersUnder36||x.cylAnyBuyerUnder36===true'), "La primera vivienda también se exige si cualquier adquirente tiene menos de 36 años, aunque se elija otro perfil.");
  assert(engine.includes('x.cylVpoCertificate===true&&x.cylVpoNotExempt!==true'), "Una VPO sin aclarar la exención debe bloquear el cálculo TPO.");
  assert(html.includes('house-premium-cyl-prior-home-sale-date'), "La interfaz debe solicitar fecha de venta.");
  assert(client.includes('cylPriorHomeSaleDate:'), "El cliente debe enviar la fecha de venta.");
});

Deno.test("CYL: VPO no exenta y primera vivienda", () => {
  assert(block.includes('profile==="vpo"&&vpoCertificate&&vpoNotExempt&&firstHome&&incomeOk'), "El 4 % VPO exige certificación, ausencia de exención, primera vivienda y renta.");
  assert(html.includes('house-premium-cyl-vpo-certificate'), "El formulario debe recoger la calificación oficial VPO.");
  assert(html.includes('house-premium-cyl-any-buyer-under36'), "El formulario debe detectar si algún adquirente es menor de 36 años.");
  assert(html.includes('house-premium-cyl-vpo-not-exempt'), "El formulario debe confirmar que la operación no está exenta.");
  assert(client.includes('cylVpoNotExempt:'), "El cliente debe enviar la confirmación de no exención.");
  assert(client.includes('cylVpoCertificate:'), "El cliente debe enviar la certificación oficial VPO.");
  assert(client.includes('cylAnyBuyerUnder36:'), "El cliente debe enviar la condición de que algún adquirente sea menor de 36 años.");
});

Deno.test("CYL: el 0,01 % rural no puede depender de una casilla del navegador", () => {
  assert(engine.includes('if(region==="castilla-leon"&&cylRuralEligible)throw new Error'), "Una declaración manual de ruralidad debe bloquearse.");
  assert(client.includes('cylRuralEligible: false'), "El cliente no debe enviar una decisión territorial del usuario.");
  assert(!block.includes('tax=base*.0001'), "No se aplica el 0,01 % hasta integrar el catálogo territorial oficial.");
  assert(html.includes('listado oficial territorial vigente'), "La interfaz debe advertir del bloqueo del supuesto rural.");
  assert(html.includes('normativa vigente para 2026'), "La interfaz debe identificar la regla rural como vigente en 2026.");
});

Deno.test("CYL: los campos autonómicos solo se muestran para Castilla y León", () => {
  assert(html.includes('id="house-premium-cyl-fields" hidden'), "Los campos CYL deben estar ocultos por defecto.");
  assert(client.includes('regionInput?.value==="castilla-leon"'), "El cliente debe mostrar el bloque al seleccionar Castilla y León.");
  assert(client.includes('cylIncome: $("house-premium-cyl-income").value === "" ? -1'), "Una renta de cero debe distinguirse de un campo vacío.");
});
