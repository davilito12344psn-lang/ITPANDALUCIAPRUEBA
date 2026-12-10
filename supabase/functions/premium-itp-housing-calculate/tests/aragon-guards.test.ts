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
