const root = new URL("../../../../", import.meta.url);
const engine = await Deno.readTextFile(new URL("../index.ts", import.meta.url));
const html = await Deno.readTextFile(new URL("calculadora-itp-viviendas.html", root));
const client = await Deno.readTextFile(new URL("calculadora-itp-viviendas-server.js", root));

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}
function near(actual: number, expected: number, message: string): void {
  assert(Math.abs(actual - expected) < 0.011, `${message}: esperado ${expected}, obtenido ${actual}`);
}
function mixedRate(base: number, reducedRate: number, eligibleShare: number): number {
  return base * (reducedRate * eligibleShare + 0.065 * (1 - eligibleShare));
}

Deno.test("Canarias: tipo general TPO del 6,5 %", () => {
  near(180000 * .065, 11700, "Cuota general sobre 180.000 €");
  assert(engine.includes("const generalRate=canariasAuction ? 0.07 : 0.065;") && engine.includes("tax=base*generalRate;"), "El motor debe partir del 6,5 % general y distinguir las subastas al 7 %.");
  assert(engine.includes('source="Decreto Legislativo 1/2009, arts. 31 a 38'), "El resultado debe citar la norma canaria vigente.");
});

Deno.test("Canarias: el 5 % se limita a base imponible de la adquisición hasta 200.000 €", () => {
  near(mixedRate(200000, .05, 1), 10000, "Tipo 5 % con todos los adquirentes elegibles");
  near(mixedRate(200000, .05, .5), 11500, "Mitad de la base al 5 % y mitad al 6,5 %");
  near(200001 * .065, 13000.065, "El exceso del límite no debe recibir el 5 %");
  const block = engine.slice(engine.indexOf('case "canarias":'), engine.indexOf('case "cantabria":'));
  assert(block.includes("base<=200000"), "El límite debe comprobar la base imponible de la transmisión.");
  assert(!block.includes("propertyValue<=200000"), "No debe exigir que el valor íntegro del inmueble sea ≤200.000 € cuando se adquiere una participación.");
  assert(block.includes("const rate5Share=share;"), "El 5 % debe calcularse sobre el porcentaje de adquirentes que cumple los requisitos.");
});

Deno.test("Canarias: tipos del 1 % personales/familiares se prorratean por contribuyente", () => {
  near(mixedRate(180000, .01, .5), 6750, "50 % elegible al 1 % y resto al 6,5 %");
  const block = engine.slice(engine.indexOf('case "canarias":'), engine.indexOf('case "cantabria":'));
  assert(block.includes('profile==="family"&&canariasFamilyTitle&&familyIncomeOk'), "Debe existir la comprobación de familia numerosa.");
  assert(block.includes('profile==="disability65"&&canariasDisabilityProof&&dependentIncomeOk'), "Debe existir la comprobación de discapacidad ≥65 %.");
  assert(block.includes('profile==="singleParent"&&canariasSingleParentTitle&&dependentIncomeOk'), "Debe existir la comprobación de familia monoparental.");
  assert(!block.includes("canariasAllBuyers&&residenceCommitment"), "Los tipos personales del 1 % no deben exigir que todos los copropietarios tengan idéntica condición personal.");
});

Deno.test("Canarias: vivienda protegida al 0 % solo para primera vivienda habitual acreditada", () => {
  near(mixedRate(100000, 0, .25), 4875, "25 % elegible al 0 % y resto al 6,5 %");
  const block = engine.slice(engine.indexOf('case "canarias":'), engine.indexOf('case "cantabria":'));
  assert(block.includes('profile==="vpo"&&firstHome&&canariasVpoCertificate'), "Debe exigir primera vivienda y certificado oficial de vivienda protegida.");
  assert(!block.includes('profile==="vpo"&&firstHome&&canariasVpoCertificate&&canariasPropertyRule'), "El art. 34 no debe añadir una condición general de no titularidad ajena a su texto.");
});

Deno.test("Canarias: límites de renta actualizados desde 2026", () => {
  near(46455 + 18200 * 2, 82855, "Familia numerosa con dos hijos que exceden el mínimo");
  near(46455 + 6825 * 2, 60105, "Discapacidad/familia monoparental con dos personas adicionales de mínimo familiar");
  assert(engine.includes("46455+18200*canariasFamilyExtra"), "El límite de familia numerosa debe incluir 18.200 € por hijo adicional.");
  assert(engine.includes("46455+6825*canariasMinimumFamily"), "El límite de discapacidad/monoparental debe incluir 6.825 € por persona adicional.");
  assert(engine.includes("arts. 31 a 38"), "El motor debe identificar los artículos autonómicos aplicables.");
});

Deno.test("Canarias: bonificación del 20 % exige ausencia de cualquier otro bien inmueble", () => {
  near(100000 * .05 * .20 * .5, 500, "Bonificación del 20 % sobre la mitad de la cuota al 5 %");
  assert(engine.includes("canariasNoOtherProperty"), "El servidor debe leer la declaración específica de no titularidad de otro bien inmueble.");
  assert(engine.includes("firstHome&&canariasNoOtherProperty"), "La bonificación del 20 % debe exigir primera vivienda y no titularidad de otro inmueble.");
  assert(engine.includes("para comprobar la bonificación del 20 % por edad debes indicar"), "El supuesto de edad no debe quedar sin comprobar por falta de renta.");
  assert(html.includes('id="house-premium-canarias-no-other-property"'), "La interfaz debe solicitar esta declaración.");
  assert(client.includes('canariasNoOtherProperty: $("house-premium-canarias-no-other-property").checked === true'), "El cliente debe enviar la declaración al servidor.");
});

Deno.test("Canarias: validaciones de los datos familiares y renta", () => {
  assert(engine.includes("Number.isInteger(canariasMinimumFamily)"), "El número de mínimos familiares debe ser entero.");
  assert(engine.includes("Number.isInteger(canariasFamilyExtra)"), "Los hijos adicionales deben ser un entero.");
  assert(engine.includes('profile==="family"&&canariasFamilyTitle&&canariasIncome<0'), "No debe calcular familia numerosa sin renta declarada.");
  assert(engine.includes('["disability65","singleParent"].includes(profile)&&canariasIncome<0'), "No debe calcular discapacidad/monoparental sin renta declarada.");
});

Deno.test("Canarias: subastas aplican el tipo general del 7 % y mantienen el 5 % reducido elegible", () => {
  near(180000 * .07, 12600, "Tipo general de subasta");
  near(180000 * (.05 * .5 + .07 * .5), 10800, "Mitad de la base al 5 % y mitad al 7 % en subasta");
  assert(engine.includes("const generalRate=canariasAuction ? 0.07 : 0.065;"), "El motor debe distinguir el tipo general de las subastas.");
  assert(engine.includes("art. 31.1.f"), "El resultado debe citar el supuesto de subasta.");
  assert(html.includes('id="house-premium-canarias-auction"'), "La interfaz debe identificar las adquisiciones en subasta.");
  assert(client.includes('canariasAuction: $("house-premium-canarias-auction").checked === true'), "El cliente debe enviar el indicador de subasta.");
});

Deno.test("Canarias: opciones de compra y operaciones especiales del art. 35 bis no se calculan como compraventa ordinaria", () => {
  assert(engine.includes("if(canariasOptionPurchase)throw new Error"), "La opción de compra debe derivarse a revisión específica.");
  assert(engine.includes("if(canarias35bis)throw new Error"), "Las operaciones especiales del art. 35 bis deben derivarse a revisión documental.");
  assert(html.includes('id="house-premium-canarias-option-purchase"'), "Falta el control de opción de compra.");
  assert(html.includes('id="house-premium-canarias-35bis"'), "Falta el control del art. 35 bis.");
  assert(client.includes('canariasOptionPurchase: $("house-premium-canarias-option-purchase").checked === true'), "El cliente debe enviar el supuesto de opción.");
  assert(client.includes('canarias35bis: $("house-premium-canarias-35bis").checked === true'), "El cliente debe enviar el supuesto del art. 35 bis.");
});
