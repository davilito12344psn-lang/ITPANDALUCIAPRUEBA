import { cantabriaHousingRates } from "../cantabria-rates.ts";

function near(actual: number, expected: number, label: string) {
  if (Math.abs(actual - expected) > 1e-10) {
    throw new Error(label + ": esperado " + expected + ", obtenido " + actual);
  }
}

Deno.test("Cantabria: antes del 1 de mayo de 2026 conserva 7 % por debajo de 200.000 € y 9 % desde 200.000 €", () => {
  const below = cantabriaHousingRates("2026-04-30", 199999.99);
  const at = cantabriaHousingRates("2026-04-30", 200000);
  if (below.ageLimit !== 36 || below.reformApplied) throw new Error("Antes de la reforma el límite de edad debe ser menor de 36 años.");
  near(below.generalRate, 0.07, "Tipo anterior bajo 200.000 €");
  near(at.generalRate, 0.09, "Tipo anterior desde 200.000 €");
});

Deno.test("Cantabria: desde el 1 de mayo de 2026 aplica 7 % hasta 300.000 € y 9 % sobre el exceso", () => {
  const at300 = cantabriaHousingRates("2026-05-01", 300000);
  const over300 = cantabriaHousingRates("2026-05-01", 400000);
  if (at300.ageLimit !== 40 || !at300.reformApplied) throw new Error("Desde la reforma el límite de edad debe ser menor de 40 años.");
  near(at300.generalRate, 0.07, "Tipo nuevo hasta 300.000 €");
  near(over300.generalRate, 0.075, "Tipo nuevo medio sobre 400.000 €");
});

Deno.test("Cantabria: el requisito de edad cambia exactamente en la fecha de entrada en vigor", () => {
  if (cantabriaHousingRates("2026-04-30", 150000).ageLimit !== 36) throw new Error("El 30/04/2026 sigue siendo menor de 36 años.");
  if (cantabriaHousingRates("2026-05-01", 150000).ageLimit !== 40) throw new Error("El 01/05/2026 ya es menor de 40 años.");
});

Deno.test("Cantabria: los tipos reducidos 4 %, 3 % y 5 % mantienen el límite de 300.000 €", () => {
  const rates = cantabriaHousingRates("2026-04-30", 400000);
  near(rates.reduced4Rate, 0.0525, "Tipo medio reducido del 4 %");
  near(rates.reduced3Rate, 0.045, "Tipo medio reducido del 3 %");
  near(rates.rehabilitationRate, 0.06, "Tipo medio reducido del 5 %");
});

Deno.test("Cantabria: rechaza fechas ISO inexistentes", () => {
  let rejected = false;
  try { cantabriaHousingRates("2026-02-31", 150000); } catch { rejected = true; }
  if (!rejected) throw new Error("No debe aceptar el 31/02/2026.");
});
