import { assertEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { calculateCantabriaAjd } from "../../premium-itp-calculate/cantabria-ajd-rules.ts";
import { parseCantabriaAjdPayload } from "../validation.ts";

Deno.test("Cantabria AJD endpoint payload: calcula tipo general desde base validada", () => {
  const input = parseCantabriaAjdPayload({
    region: "cantabria", document: "ordinary_notarial",
    taxableBase: 10_000, qualifiesForVariableNotarialAjd: true,
  });
  const result = calculateCantabriaAjd(input);
  assertEquals(result.jurisdiction, "Cantabria");
  assertEquals(result.rate, 0.015);
  assertEquals(result.estimatedDue, 150);
});

Deno.test("Cantabria AJD endpoint payload: rechaza otra comunidad autónoma", () => {
  assertThrows(() => parseCantabriaAjdPayload({
    region: "andalucia", document: "ordinary_notarial",
    taxableBase: 10_000, qualifiesForVariableNotarialAjd: true,
  }), Error, "solo admite la jurisdicción de Cantabria");
});

Deno.test("Cantabria AJD endpoint payload: rechaza importes negativos", () => {
  assertThrows(() => parseCantabriaAjdPayload({
    region: "cantabria", document: "ordinary_notarial",
    taxableBase: -1, qualifiesForVariableNotarialAjd: true,
  }), Error, "Importe no válido");
});

Deno.test("Cantabria AJD endpoint payload: rechaza datos de inmueble no numéricos", () => {
  assertThrows(() => parseCantabriaAjdPayload({
    region: "cantabria", document: "habitual_home",
    taxableBase: 100_000, propertyValue: "100000",
  }), Error, "Importe no válido");
});
