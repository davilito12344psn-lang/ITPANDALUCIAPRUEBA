const sourceUrl = new URL("../index.ts", import.meta.url);
const source = await Deno.readTextFile(sourceUrl);

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Deno.test("Aragón bloquea compradores con situaciones fiscales distintas también en compras parciales", () => {
  const match = source.match(/if\((region==="aragon"&&profile==="family"&&aragonFamilyTitle&&aragonFamilyShare>0&&aragonFamilyComplexBuyers)\)throw/);
  assert(Boolean(match), "La guarda de compradores complejos debe depender del supuesto fiscal, no de adquirir el 100 % del inmueble.");
  const evaluate = new Function(
    "region", "profile", "aragonFamilyTitle", "aragonFamilyShare", "aragonFamilyComplexBuyers",
    `return ${match![1]};`
  ) as (...args: unknown[]) => boolean;

  assert(evaluate("aragon", "family", true, 60, true), "Debe bloquear una compra parcial con compradores de situaciones distintas.");
  assert(evaluate("aragon", "family", true, 100, true), "Debe bloquear también una compra del 100 % con compradores de situaciones distintas.");
  assert(!evaluate("aragon", "family", true, 60, false), "No debe bloquear por este motivo si el usuario no marca el supuesto complejo.");
  assert(!evaluate("aragon", "family", false, 60, true), "No debe bloquear si no se acredita el título familiar.");
  assert(!evaluate("aragon", "none", true, 60, true), "No debe bloquear por este motivo si el perfil no es familia numerosa.");
});

Deno.test("Los supuestos aragoneses que requieren revisión manual siguen bloqueados", () => {
  assert(source.includes('if(region==="aragon"&&aragonRuralSpecial)throw new Error('),
    "La bonificación rural del 60 % debe permanecer bloqueada hasta validar asentamientos y consulta 14/2026.");
  assert(source.includes('if(region==="aragon"&&aragonComplexAnnexes)throw new Error('),
    "Los anejos complejos deben seguir derivados a revisión manual.");
  assert(source.includes("let familyPartialBlocked=false;"),
    "El indicador de cuota indivisa debe declararse fuera del bloque regional para que pueda usarse al construir la respuesta.");
  assert(source.includes("familyPartialBlocked=base+0.01<propertyValue||aragonFamilyShare<100;"),
    "La bonificación familiar del 50 % debe seguir bloqueada para cuotas indivisas o participaciones familiares parciales.");
  assert(source.includes("if(region===\"aragon\"&&use===\"habitual\"&&profile===\"family\"&&!reason.startsWith(\"Bonificación aragonesa del 50 %\"))note="),
    "La respuesta final debe poder informar con seguridad sobre la bonificación familiar no aplicada.");
});

Deno.test("Aragón bloquea la bonificación familiar cuando solo parte de la compra cumple los requisitos", () => {
  const match = source.match(/familyPartialBlocked=(base\\+0\\.01<propertyValue\\|\\|aragonFamilyShare<100);/);
  assert(Boolean(match), "Debe existir una condición explícita para las adquisiciones parciales.");
  const evaluate = new Function(
    "base", "propertyValue", "aragonFamilyShare",
    `return ${match![1]};`
  ) as (base: number, propertyValue: number, share: number) => boolean;

  assert(!evaluate(200000, 200000, 100), "No debe bloquear cuando la familia elegible adquiere el 100 %.");
  assert(evaluate(100000, 200000, 100), "Debe bloquear cuando solo se adquiere la mitad del inmueble.");
  assert(evaluate(200000, 200000, 50), "Debe bloquear cuando la familia elegible solo tiene el 50 % aunque se compre el inmueble completo.");
  assert(evaluate(100000, 200000, 50), "Debe bloquear cuando coinciden compra parcial y participación familiar parcial.");
});

Deno.test("La escala aragonesa se calcula sobre el valor íntegro del inmueble y se prorratea", () => {
  assert(source.includes("const totalPropertyValue=Math.max(propertyValue,base);"),
    "La escala debe tomar el mayor valor íntegro disponible del inmueble.");
  assert(source.includes("tax=base*(totalScaleTax/totalPropertyValue);"),
    "La cuota debe prorratearse según la base de la participación adquirida.");
  assert(source.includes("[[400000,.08],[450000,.085],[500000,.09],[750000,.095],[Infinity,.10]]"),
    "Deben mantenerse los cinco tramos de la escala aragonesa vigente.");
});
