import { calc } from "../supabase/functions/premium-itp-housing-calculate/index.ts";

function assertEqual(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(`${label}: esperado ${String(expected)}, recibido ${String(actual)}`);
}
function assertThrows(run: () => unknown, messagePart: string) {
  try { run(); } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!message.includes(messagePart)) throw new Error(`Error inesperado: ${message}`);
    return;
  }
  throw new Error(`Se esperaba un error que contuviera: ${messagePart}`);
}
const common = {
  region: "castilla-leon", date: "2026-12-11", use: "habitual",
  declaredValue: 100000, agreedPrice: 100000, marketValue: 100000,
  propertyValue: 100000, residenceCommitment: true,
  cylIncome: 30000, cylIncomeYear: 2025, cylBuyerAges: "35", cylBuyerFirstHome: "si",
  cylAcquiredSharePercent: 100, cylAnnexesStatus: "none",
};

Deno.test("Edge Function: TPO joven y primera vivienda aplica 4 %", () => {
  const result = calc({ ...common, profile: "under36", firstHome: true, cylBuyerFirstHome: "si" });
  assertEqual(result.status, "calculated", "status");
  assertEqual(result.base, 100000, "base");
  assertEqual(result.rate, .04, "rate");
  assertEqual(result.tax, 4000, "tax");
});

Deno.test("Edge Function: AJD joven y primera vivienda aplica 0,5 %", () => {
  const result = calc({ ...common, taxMode: "ajd", profile: "under36", firstHome: true, cylBuyerFirstHome: "si", vatFirstDelivery: true });
  assertEqual(result.status, "calculated", "status");
  assertEqual(result.rate, .005, "rate");
  assertEqual(result.tax, 500, "tax");
});

Deno.test("Edge Function: la compra del 50 % no vuelve a multiplicar la base", () => {
  const result = calc({
    ...common, profile: "none", firstHome: false,
    declaredValue: 50000, agreedPrice: 50000, marketValue: 50000,
    propertyValue: 100000, cylAcquiredSharePercent: 50, cylBuyerAges: "40",
  });
  assertEqual(result.status, "calculated", "status");
  assertEqual(result.base, 50000, "base de la participación");
  assertEqual(result.tax, 4000, "cuota sobre la participación");
});

Deno.test("Edge Function: bloquea tipo rural aunque el cliente falsifique el indicador", () => {
  assertThrows(() => calc({ ...common, profile: "rural", cylRuralEligible: true, firstHome: false }), "catálogo oficial");
});

Deno.test("Edge Function: no extiende beneficio personal a cotitulares no elegibles", () => {
  assertThrows(() => calc({
    ...common, profile: "family", firstHome: false, cylBuyerAges: "40,42",
    cylFamilyTitle: true, cylAllBuyersEligible: false, cylBuyerFirstHome: "no,no",
  }), "circunstancias diferentes");
});

Deno.test("Edge Function: bloquea anejos sin clasificar", () => {
  assertThrows(() => calc({ ...common, profile: "none", cylAnnexesStatus: "unknown" }), "Indica si no hay anejos");
});

Deno.test("Edge Function: AJD por renuncia válida a exención IVA aplica 2 %", () => {
  const result = calc({
    ...common, taxMode: "ajd", use: "other", profile: "none",
    waiverOfVatExemption: true, vatFirstDelivery: false,
  });
  assertEqual(result.status, "calculated", "status");
  assertEqual(result.rate, .02, "rate");
  assertEqual(result.tax, 2000, "tax");
});

Deno.test("Edge Function: familia numerosa acreditada aplica 4 % TPO sin exigir primera vivienda", () => {
  const result = calc({
    ...common, profile: "family", firstHome: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
    cylFamilyTitle: true, cylAllBuyersEligible: true,
  });
  assertEqual(result.rate, .04, "rate");
  assertEqual(result.tax, 4000, "tax");
});

Deno.test("Edge Function: discapacidad acreditada aplica 4 % TPO sin exigir primera vivienda", () => {
  const result = calc({
    ...common, profile: "disability65", firstHome: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
    cylDisabilityProof: true, cylAllBuyersEligible: true,
  });
  assertEqual(result.rate, .04, "rate");
  assertEqual(result.tax, 4000, "tax");
});

Deno.test("Edge Function: familia numerosa aplica 0,5 % AJD si cumple renta y residencia", () => {
  const result = calc({
    ...common, taxMode: "ajd", profile: "family", firstHome: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
    cylFamilyTitle: true, cylAllBuyersEligible: true, vatFirstDelivery: true,
  });
  assertEqual(result.rate, .005, "rate");
  assertEqual(result.tax, 500, "tax");
});

Deno.test("Edge Function: VPO no exenta aplica 0,5 % AJD con primera vivienda y certificado", () => {
  const result = calc({
    ...common, taxMode: "ajd", profile: "vpo", firstHome: true,
    cylVpoCertificate: true, cylVpoNotExempt: true, cylAllBuyersEligible: true,
    cylBuyerAges: "40", cylBuyerFirstHome: "si", vatFirstDelivery: true,
  });
  assertEqual(result.rate, .005, "rate");
  assertEqual(result.tax, 500, "tax");
});

Deno.test("Edge Function: un cotitular de 36 años impide tipo joven del 4 %", () => {
  const result = calc({
    ...common, profile: "under36", firstHome: true, cylBuyerAges: "35,36", cylBuyerFirstHome: "si,si",
  });
  assertEqual(result.rate, .08, "rate general");
});

Deno.test("Edge Function: tipo familia numerosa permite venta de vivienda anterior dentro del año siguiente", () => {
  const result = calc({
    ...common, profile: "family", firstHome: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
    cylFamilyTitle: true, cylAllBuyersEligible: true,
    cylPriorHomeOwned: true, cylPriorHomeSold: true, cylPriorHomeSaleDate: "2027-01-01",
  });
  assertEqual(result.rate, .04, "rate");
});

Deno.test("Edge Function: AJD también bloquea un indicador rural falsificado", () => {
  assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "rural", firstHome: false,
    cylRuralEligible: true, vatFirstDelivery: true,
  }), "catálogo oficial");
});

Deno.test("Edge Function: rechaza el ejercicio IRPF que no corresponde a la fecha", () => {
  assertThrows(() => calc({
    ...common, profile: "family", firstHome: false,
    cylFamilyTitle: true, cylAllBuyersEligible: true, cylIncomeYear: 2024,
  }), "ejercicio 2025");
});


Deno.test("Edge Function: primera vivienda se valida individualmente para cada comprador", () => {
  const result = calc({
    ...common, profile: "under36", firstHome: true,
    cylBuyerAges: "32,34", cylBuyerFirstHome: "si,no",
  });
  assertEqual(result.rate, .08, "rate general: el segundo adquirente no cumple primera vivienda");
});

Deno.test("Edge Function: número de respuestas de primera vivienda debe coincidir con adquirentes", () => {
  assertThrows(() => calc({
    ...common, profile: "under36", firstHome: true,
    cylBuyerAges: "32,34", cylBuyerFirstHome: "si",
  }), "primera vivienda por cada adquirente");
});

Deno.test("Edge Function: no presupone primera vivienda para todos los cotitulares", () => {
  assertThrows(() => calc({
    ...common, profile: "under36", firstHome: true,
    cylBuyerAges: "32,34",
  }), "primera vivienda por cada adquirente");
});


Deno.test("Edge Function: AJD familia numerosa no exige primera vivienda ni respuestas individuales irrelevantes", () => {
  const result = calc({
    ...common, taxMode: "ajd", profile: "family", firstHome: false, cylBuyerAges: "40",
    cylFamilyTitle: true, cylAllBuyersEligible: true,
    cylBuyerFirstHome: "dato-antiguo-no-aplicable", vatFirstDelivery: true,
  });
  assertEqual(result.rate, .005, "rate");
});


Deno.test("Edge Function: rechaza una lista de edades con elementos vacíos", () => {
  assertThrows(() => calc({
    ...common, profile: "under36", firstHome: true,
    cylBuyerAges: "35, ", cylBuyerFirstHome: "si,si",
  }), "introduce las edades de todos los adquirentes");
});


Deno.test("Edge Function: una renta vacía no se interpreta como cero y conserva el cálculo general", () => {
  const result = calc({
    ...common, profile: "under36", firstHome: true,
    cylIncome: "", cylBuyerFirstHome: "si",
  });
  assertEqual(result.rate, .08, "rate general sin prueba de renta");
});

Deno.test("Edge Function: AJD sin renta acreditada conserva el tipo general", () => {
  const result = calc({
    ...common, taxMode: "ajd", profile: "under36", firstHome: true,
    cylIncome: "", cylBuyerFirstHome: "si", vatFirstDelivery: true,
  });
  assertEqual(result.rate, .015, "rate AJD general");
});

Deno.test("Edge Function: AJD por encima del límite de renta conserva el tipo general", () => {
  const result = calc({
    ...common, taxMode: "ajd", profile: "under36", firstHome: true,
    cylIncome: 40000, cylBuyerFirstHome: "si", vatFirstDelivery: true,
  });
  assertEqual(result.rate, .015, "rate AJD general");
});


Deno.test("Edge Function: TPO no habitual no exige acreditar elegibilidad personal de cotitulares", () => {
  const result = calc({
    ...common, use: "other", profile: "family",
    cylFamilyTitle: false, cylAllBuyersEligible: false,
  });
  assertEqual(result.rate, .08, "rate general");
});

Deno.test("Edge Function: AJD no habitual no exige elegibilidad personal de cotitulares", () => {
  const result = calc({
    ...common, taxMode: "ajd", use: "other", profile: "family",
    cylAllBuyersEligible: false, vatFirstDelivery: true,
  });
  assertEqual(result.rate, .015, "rate AJD general");
});


Deno.test("Edge Function: perfil familiar sin título acreditado no bloquea el tipo general", () => {
  const result = calc({
    ...common, profile: "family", cylFamilyTitle: false,
    cylAllBuyersEligible: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
  });
  assertEqual(result.rate, .08, "rate general");
});


Deno.test("Edge Function: una lista opcional incompleta no bloquea el beneficio familiar acreditado", () => {
  const result = calc({
    ...common, profile: "family", cylFamilyTitle: true,
    cylAllBuyersEligible: true, cylBuyerAges: "40,42",
    cylBuyerFirstHome: "si",
  });
  assertEqual(result.rate, .04, "rate familia numerosa");
});


Deno.test("Edge Function: la renuncia válida a la exención IVA activa el 2 % AJD incluso en perfil VPO", () => {
  const result = calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: true, cylVpoNotExempt: false,
    vatFirstDelivery: true, waiverOfVatExemption: true,
  });
  assertEqual(result.rate, .02, "rate AJD por renuncia");
});


Deno.test("Edge Function: renuncia IVA AJD no exige datos personales de primera vivienda", () => {
  const result = calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: true, cylVpoNotExempt: false,
    cylBuyerAges: "", cylBuyerFirstHome: "",
    cylAllBuyersEligible: false,
    vatFirstDelivery: true, waiverOfVatExemption: true,
  });
  assertEqual(result.rate, .02, "rate AJD por renuncia");
});


Deno.test("Edge Function: AJD no sujeto no exige datos personales de los compradores", () => {
  assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "under36",
    cylBuyerAges: "", cylBuyerFirstHome: "",
    vatFirstDelivery: false, waiverOfVatExemption: false,
  }), "No se ha acreditado");
});

Deno.test("Edge Function: AJD exento por VPO no exige primera vivienda individual", () => {
  assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: true, cylVpoNotExempt: false,
    cylBuyerAges: "", cylBuyerFirstHome: "",
    vatFirstDelivery: true, waiverOfVatExemption: false,
  }), "No se ha acreditado");
});


Deno.test("Edge Function: familia sin título no amplía el límite para el tipo joven", () => {
  const result = calc({
    ...common, profile: "family", cylFamilyTitle: false,
    cylAllBuyersEligible: false, cylBuyerAges: "35",
    cylBuyerFirstHome: "si", cylIncome: 35000,
  });
  assertEqual(result.rate, .08, "rate general por superar el límite general de renta");
});


Deno.test("Edge Function: familia sin venta previa dentro de plazo conserva tipo general", () => {
  const result = calc({
    ...common, profile: "family", cylFamilyTitle: true,
    cylAllBuyersEligible: true, cylPriorHomeOwned: true,
    cylPriorHomeSold: false, cylPriorHomeSaleDate: "",
    cylBuyerAges: "40", cylBuyerFirstHome: "no",
  });
  assertEqual(result.rate, .08, "rate general");
});
