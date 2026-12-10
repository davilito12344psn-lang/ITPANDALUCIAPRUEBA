const engineUrl = new URL("../index.ts", import.meta.url);
const engine = await Deno.readTextFile(engineUrl);
const root = new URL("../../../../", import.meta.url);
const html = await Deno.readTextFile(new URL("calculadora-itp-viviendas.html", root));
const client = await Deno.readTextFile(new URL("calculadora-itp-viviendas-server.js", root));

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("CLM: devengos anteriores al 31-03-2026 no reciben la nueva escala", () => {
  assert(engine.includes('date>="2026-03-31"'), "La escala nueva debe comenzar el 31-03-2026.");
  assert(engine.includes('date<"2026-03-31"&&use==="habitual"&&firstHome'), "Los expedientes anteriores deben pasar por la salvaguarda histórica.");
});

Deno.test("CLM: el 6 % requiere todos los requisitos comunes y no solo primera vivienda", () => {
  assert(engine.includes('use==="habitual"&&firstHome&&clmNoPriorHabitualHome&&clmResidenceCommitment'), "Debe exigir vivienda habitual, primera adquisición, ausencia de vivienda habitual previa y compromiso de residencia.");
  assert(engine.includes('propertyValue>0&&propertyValue<=240000&&mortgagePercent>50&&qualifiedLender&&clmReferenceOk'), "Debe exigir valor íntegro máximo de 240.000 €, financiación hipotecaria superior al 50 %, entidad habilitada y regla de valoración.");
  assert(engine.includes("tax=base*.06"), "El tipo ordinario reducido debe ser del 6 %.");
});

Deno.test("CLM: los beneficios personales del 5 % exigen condición y acreditación", () => {
  assert(engine.includes('clmAllBuyersPersonalBenefit&&((clmPersonalBenefitType==="disability65"&&clmDisabilityProof)||(clmPersonalBenefitType==="family"&&clmFamilyTitle)||(clmPersonalBenefitType==="singleParent"&&clmSingleParentProof))'), "El 5 % requiere que todos los adquirentes cumplan y que exista la acreditación específica.");
  assert(engine.includes("tax=base*.05"), "Debe existir el tipo del 5 %.");
  assert(html.includes('id="house-premium-clm-personal-benefit-type"') && client.includes("clmPersonalBenefitType:"), "El formulario y el cliente deben transmitir el supuesto personal CLM.");
});

Deno.test("CLM: el 3 % exige que la edad máxima de los compradores sea inferior a 36", () => {
  assert(engine.includes("clmOldestBuyerAge>0&&clmOldestBuyerAge<36"), "La edad utilizada debe ser la del adquirente de mayor edad.");
  assert(engine.includes("Number.isInteger(clmOldestBuyerAge)"), "La edad debe ser entera y válida.");
  assert(html.includes('id="house-premium-clm-oldest-buyer-age"') && client.includes("clmOldestBuyerAge:"), "La edad máxima debe recogerse y enviarse desde el formulario.");
  assert(engine.includes("tax=base*.03"), "Debe existir el tipo del 3 %.");
});

Deno.test("CLM: ruralidad y anejos no se resuelven mediante valores manipulables del navegador", () => {
  assert(engine.includes("if(clmCommon)throw new Error"), "Hasta disponer de resolución territorial oficial en servidor, ningún tipo reducido puede depender de una declaración del navegador.");
  assert(!engine.includes('if(clmCommon&&clmRuralStatus!=="no")throw new Error'), "No debe existir una vía para eludir la salvaguarda enviando clmRuralStatus=no desde el cliente.");
  const territorialGuard = engine.indexOf("if(clmCommon)throw new Error");
  const reducedRateBranch = engine.indexOf("tax=base*.03");
  assert(territorialGuard >= 0 && reducedRateBranch > territorialGuard, "La salvaguarda territorial debe ejecutarse antes de cualquier rama de tipo reducido.");
  assert(!engine.includes('if(clmCommon&&clmAnnexesStatus!=="none")throw new Error'), "No debe mantenerse una comprobación de anejos inalcanzable después del bloqueo general.");
  assert(html.includes('id="house-premium-clm-rural-status"') && client.includes("clmRuralStatus:"), "El estado territorial debe estar declarado en la interfaz.");
  assert(html.includes('id="house-premium-clm-rural-status" disabled'), "La selección manual de zona debe permanecer deshabilitada hasta la verificación oficial en servidor.");
  assert(html.includes("Verificación automática pendiente") && html.includes("No se permite seleccionar manualmente una zona"), "La interfaz debe explicar que la clasificación no se decide mediante el navegador.");
  assert(!html.includes("</small></div>>\n<div class=\"house-field\""), "El bloque de clasificación no debe contener un carácter HTML sobrante.");
  assert(html.includes('id="house-premium-clm-annexes-status"') && client.includes("clmAnnexesStatus:"), "La presencia de anejos debe transmitirse al servidor.");
});

Deno.test("CLM: una vivienda habitual anterior sigue excluyendo aunque se transmita antes de la nueva compra", () => {
  assert(html.includes("aunque solo fuera de una parte") && html.includes("no se recupera el requisito de «primera vivienda» por venderla o transmitirla antes de la nueva compra"), "La interfaz debe reflejar el criterio vinculante CV-186/2026 sobre titularidad anterior de vivienda habitual.");
  assert(html.includes("Este requisito también se exige para el tipo del 5 % por familia monoparental"), "La familia monoparental no elimina el requisito de primera vivienda habitual.");
  assert(engine.includes("clmNoPriorHabitualHome"), "El servidor debe seguir exigiendo la declaración de ausencia de vivienda habitual anterior para CLM.");
});

Deno.test("CLM: cotitularidad exige requisitos a todos y no permite mezclar tipos por cuotas", () => {
  assert(engine.includes('clmOldestBuyerAge>0&&clmOldestBuyerAge<36'), "El 3 % requiere que todos los adquirentes sean menores de 36; se usa la edad máxima.");
  assert(engine.includes("clmAllBuyersPersonalBenefit"), "El 5 % requiere que todos los adquirentes cumplan la condición personal.");
  assert(html.includes("no se pueden combinar tipos distintos por porcentajes de propiedad"), "La interfaz debe advertir que no se combinan tipos por cuotas.");
});

Deno.test("CLM: el límite de 240.000 € excluye impuestos y gastos accesorios", () => {
  assert(html.includes("límite de 240.000 €"), "La interfaz debe explicar el límite legal.");
  assert(html.includes("no se suman el ITP ni los gastos de notaría, registro o tasación"), "La interfaz debe excluir impuestos y gastos accesorios del límite.");
  assert(engine.includes("propertyValue<=240000"), "El motor debe mantener el tope de valor total de vivienda.");
});

Deno.test("CLM: referencia catastral y tasación sin referencia siguen ramas distintas", () => {
  assert(engine.includes("referenceValue>0?declaredValue>=referenceValue:(appraisalValue>0&&propertyValue>=appraisalValue)"), "Con valor de referencia se contrasta el declarado; sin él se exige tasación y valor íntegro suficiente.");
  assert(html.includes("introduce también la tasación del 100 % de la vivienda"), "La interfaz debe pedir la tasación total cuando proceda.");
});

Deno.test("CLM: los campos autonómicos se limpian al cambiar de comunidad", () => {
  assert(client.includes('if(!show){for(const id of ["house-premium-clm-no-prior-habitual-home"'), "Al abandonar CLM deben limpiarse las confirmaciones específicas.");
  assert(client.includes('["house-premium-clm-rural-status","unknown"]'), "El selector territorial debe volver a estado desconocido al abandonar CLM.");
});
