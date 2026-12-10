import { calculateCantabriaIsd, cantabriaIsdTariff } from "../cantabria-rules.ts";

function near(actual: number, expected: number, message: string) {
  if (Math.abs(actual - expected) > 0.011) throw new Error(`${message}: expected ${expected}, got ${actual}`);
}

Deno.test("Cantabria ISD: tarifa general respeta tramos y límites", () => {
  near(cantabriaIsdTariff(7_993.46), 611.50, "Primer tramo");
  near(cantabriaIsdTariff(7_993.47), 611.50, "Un céntimo sobre primer límite");
  near(cantabriaIsdTariff(15_980.91), 1_290.43, "Segundo límite oficial");
  near(cantabriaIsdTariff(797_555.08), 199_291.40, "Cuota oficial en el último límite");
  near(cantabriaIsdTariff(800_000), 200_122.67, "Cuota oficial con exceso en el último tramo");
});

Deno.test("Cantabria ISD: donaciones grupos I y II usan tarifa especial", () => {
  const r = calculateCantabriaIsd({
    operation: "donation", group: "II", taxableAcquisition: 50_000,
    preExistingWealth: 0,
  });
  near(r.gross, 500, "1 % hasta 50.000 €");
  near(r.estimatedDue, 0, "Bonificación inter vivos del 100 %");
  if (r.tariff !== "cantabria-donation-groups-I-II") throw new Error("No identifica la tarifa especial.");
});

Deno.test("Cantabria ISD: reducción de parentesco grupo I varía con la edad", () => {
  const r = calculateCantabriaIsd({
    operation: "inheritance", group: "I", ageAtDevengo: 20,
    taxableAcquisition: 100_000, preExistingWealth: 0,
  });
  near(r.reduction, 55_000, "Reducción a los 20 años");
  near(r.taxableBase, 45_000, "Base liquidable");
  near(r.estimatedDue, 0, "Bonificación mortis causa del 100 %");
});

Deno.test("Cantabria ISD: grupo III segundo grado consanguíneo obtiene reducción y bonificación", () => {
  const r = calculateCantabriaIsd({
    operation: "inheritance", group: "III", groupIIISecondDegreeConsanguinity: true,
    taxableAcquisition: 100_000, preExistingWealth: 0,
  });
  near(r.reduction, 25_000, "Reducción de grupo III segundo grado");
  near(r.autonomousBonus, 0.5, "Bonificación del 50 %");
  if (r.estimatedDue <= 0) throw new Error("La cuota de grupo III no debe anularse por completo.");
});

Deno.test("Cantabria ISD: ajuste por salto de coeficiente en patrimonio preexistente", () => {
  const low = calculateCantabriaIsd({
    operation: "inheritance", group: "III", taxableAcquisition: 100_000,
    preExistingWealth: 403_000,
  });
  const high = calculateCantabriaIsd({
    operation: "inheritance", group: "III", taxableAcquisition: 100_000,
    preExistingWealth: 403_000.01,
  });
  near(low.wealthFactor, 1.5882, "Coeficiente tramo inferior");
  near(high.wealthFactor, 1.6676, "Coeficiente tramo superior");
  near(high.correctedQuota - low.correctedQuota, 0.01, "El salto queda limitado por el exceso de patrimonio sobre el umbral.");
});

Deno.test("Cantabria ISD: grupos IV no reciben bonificación autonómica", () => {
  const r = calculateCantabriaIsd({
    operation: "inheritance", group: "IV", taxableAcquisition: 100_000,
    preExistingWealth: 0,
  });
  near(r.autonomousBonus, 0, "Sin bonificación para grupo IV");
  if (r.estimatedDue <= 0) throw new Error("Debe resultar cuota positiva.");
});

Deno.test("Cantabria ISD: bloquea reducciones especiales y hechos complejos", () => {
  for (const flags of [
    { hasSpecialReduction: true },
    { hasAccumulatedDonationOrInheritance: true },
    { hasUsufructOrBareOwnership: true },
    { nonResidentOrMultiRegion: true },
  ]) {
    let blocked = false;
    try {
      calculateCantabriaIsd({
        operation: "inheritance", group: "II", taxableAcquisition: 100_000,
        preExistingWealth: 0, ...flags,
      });
    } catch { blocked = true; }
    if (!blocked) throw new Error("El supuesto complejo no se ha bloqueado.");
  }
});

// Regression suite intentionally excludes special regimes until their inputs and legal conditions are modeled.
