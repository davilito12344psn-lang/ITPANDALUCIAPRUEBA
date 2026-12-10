import { calculateCantabriaAjd } from "../cantabria-ajd-rules.ts";

function near(actual: number, expected: number, message: string) {
  if (Math.abs(actual - expected) > 0.011) throw new Error(`${message}: expected ${expected}, got ${actual}`);
}

Deno.test("Cantabria AJD: tipo general 1,5 %", () => {
  const r = calculateCantabriaAjd({ document: "ordinary_notarial", taxableBase: 200_000 });
  near(r.estimatedDue, 3_000, "Cuota general");
  near(r.rate, 0.015, "Tipo general");
});

Deno.test("Cantabria AJD: vivienda habitual aplica 1 %", () => {
  const r = calculateCantabriaAjd({
    document: "habitual_home", taxableBase: 250_000, propertyValue: 250_000,
    habitualResidence: true,
  });
  near(r.estimatedDue, 2_500, "Cuota vivienda habitual");
});

Deno.test("Cantabria AJD: tipo reducido 0,1 % hasta 300.000 y general sobre exceso", () => {
  const r = calculateCantabriaAjd({
    document: "habitual_home", taxableBase: 350_000, propertyValue: 350_000,
    habitualResidence: true, homeBenefit: "under_40", reducedRateRequestedInDeed: true, eligibilityCertified: true,
  });
  near(r.reducedQuota, 300, "Cuota reducida");
  near(r.generalQuota, 750, "Exceso al tipo general 1,5 %");
  near(r.estimatedDue, 1_050, "Cuota total");
});

Deno.test("Cantabria AJD: discapacidad igual o superior al 65 % aplica 0,05 %", () => {
  const r = calculateCantabriaAjd({
    document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
    habitualResidence: true, homeBenefit: "disability_65_or_more", coOwnership: false,
    reducedRateRequestedInDeed: true, eligibilityCertified: true,
  });
  near(r.estimatedDue, 50, "Cuota discapacidad severa");
});

Deno.test("Cantabria AJD: vivienda protegida no exenta aplica 0,1 %", () => {
  const r = calculateCantabriaAjd({
    document: "protected_public_housing", taxableBase: 100_000, propertyValue: 100_000,
    protectedHousingNotExempt: true, reducedRateRequestedInDeed: true,
  });
  near(r.estimatedDue, 100, "Cuota VPP");
});

Deno.test("Cantabria AJD: préstamo hipotecario corresponde al prestamista", () => {
  const r = calculateCantabriaAjd({
    document: "mortgage_loan", taxableBase: 180_000, mortgageTaxpayer: "lender",
  });
  near(r.estimatedDue, 3_600, "Cuota hipotecaria");
  if (r.taxablePerson !== "lender") throw new Error("Sujeto pasivo incorrecto.");
});

Deno.test("Cantabria AJD: no atribuye al prestatario el impuesto hipotecario", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      document: "mortgage_loan", taxableBase: 180_000, mortgageTaxpayer: "borrower",
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse el sujeto pasivo prestatario.");
});

Deno.test("Cantabria AJD: renuncia expresa a exención IVA aplica 2 %", () => {
  const r = calculateCantabriaAjd({ document: "vat_waiver", taxableBase: 300_000 });
  near(r.estimatedDue, 6_000, "Cuota renuncia IVA");
});

Deno.test("Cantabria AJD: bloquea tipo reducido sin solicitud expresa", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
      habitualResidence: true, homeBenefit: "under_40", eligibilityCertified: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de solicitud.");
});

Deno.test("Cantabria AJD: bloquea regímenes empresariales aún no implementados", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      document: "ordinary_notarial", taxableBase: 100_000,
      industrialParkProductiveUse: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse el régimen empresarial especial.");
});

Deno.test("Cantabria AJD: bloquea discapacidad en copropiedad sin acreditar la cuota mínima", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
      habitualResidence: true, homeBenefit: "disability_33_to_64", coOwnership: true,
      reducedRateRequestedInDeed: true, eligibilityCertified: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la falta de confirmación de copropiedad.");
});

Deno.test("Cantabria AJD: bloquea base distinta al valor del inmueble para aplicar el límite reducido", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      document: "habitual_home", taxableBase: 280_000, propertyValue: 320_000,
      habitualResidence: true, homeBenefit: "under_40",
      reducedRateRequestedInDeed: true, eligibilityCertified: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Debió bloquearse la base no reconciliada.");
});

Deno.test("Cantabria AJD: vivienda habitual ordinaria conserva el 1 % también sobre 300.000 €", () => {
  const r = calculateCantabriaAjd({
    document: "habitual_home", taxableBase: 350_000, propertyValue: 350_000,
    habitualResidence: true, homeBenefit: "none",
  });
  near(r.estimatedDue, 3_500, "El tipo del 1 % se aplica sin dividir al 1,5 %");
  near(r.generalQuota, 0, "No se aplica el límite de 300.000 € a este tipo");
});

Deno.test("Cantabria AJD: comprador único con discapacidad puede aplicar el tipo sin regla de copropiedad", () => {
  const r = calculateCantabriaAjd({
    document: "habitual_home", taxableBase: 100_000, propertyValue: 100_000,
    habitualResidence: true, homeBenefit: "disability_33_to_64", coOwnership: false,
    reducedRateRequestedInDeed: true, eligibilityCertified: true,
  });
  near(r.estimatedDue, 100, "Tipo 0,1 % para discapacidad 33-64");
});

Deno.test("Cantabria AJD: valida el municipio de riesgo en el anexo oficial", () => {
  const r = calculateCantabriaAjd({
    document: "habitual_home", taxableBase: 120_000, propertyValue: 120_000,
    habitualResidence: true, homeBenefit: "depopulation_municipality",
    municipality: "Villacarriedo", devengoDate: "2026-06-15",
    reducedRateRequestedInDeed: true,
  });
  near(r.estimatedDue, 120, "Tipo rural 0,1 %");
});

Deno.test("Cantabria AJD: no concede automáticamente el tipo rural a la categoría especial", () => {
  let blocked = false;
  try {
    calculateCantabriaAjd({
      document: "habitual_home", taxableBase: 120_000, propertyValue: 120_000,
      habitualResidence: true, homeBenefit: "depopulation_municipality",
      municipality: "Tresviso", devengoDate: "2026-06-15",
      reducedRateRequestedInDeed: true,
    });
  } catch { blocked = true; }
  if (!blocked) throw new Error("Tresviso requiere interpretación jurídica expresa.");
});
