import { calc } from "../supabase/functions/premium-itp-housing-calculate/index.ts";

function assertEqual(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(`${label}: esperado ${String(expected)}, recibido ${String(actual)}`);
}
async function assertThrows(run: () => unknown | Promise<unknown>, messagePart: string) {
  try { await run(); } catch (error) {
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

Deno.test("Edge Function: TPO joven y primera vivienda aplica 4 %", async () => {
  const result = await calc({ ...common, profile: "under36", firstHome: true, cylBuyerFirstHome: "si" });
  assertEqual(result.status, "calculated", "status");
  assertEqual(result.base, 100000, "base");
  assertEqual(result.incomeDeclarationYear, 2025, "income year");
  assertEqual(result.rate, .04, "rate");
  assertEqual(result.tax, 4000, "tax");
});

Deno.test("Edge Function: AJD joven y primera vivienda aplica 0,5 %", async () => {
  const result = await calc({ ...common, taxMode: "ajd", profile: "under36", firstHome: true, cylBuyerFirstHome: "si", vatFirstDelivery: true });
  assertEqual(result.status, "calculated", "status");
  assertEqual(result.incomeDeclarationYear, 2025, "income year");
  assertEqual(result.rate, .005, "rate");
  assertEqual(result.tax, 500, "tax");
});

Deno.test("Edge Function: la compra del 50 % no vuelve a multiplicar la base", async () => {
  const result = await calc({
    ...common, profile: "none", firstHome: false,
    declaredValue: 50000, agreedPrice: 50000, marketValue: 50000,
    propertyValue: 100000, cylAcquiredSharePercent: 50, cylBuyerAges: "40",
  });
  assertEqual(result.status, "calculated", "status");
  assertEqual(result.base, 50000, "base de la participación");
  assertEqual(result.tax, 4000, "cuota sobre la participación");
});

Deno.test("Edge Function: bloquea tipo rural aunque el cliente falsifique el indicador", async () => {
  await assertThrows(() => calc({ ...common, profile: "rural", cylRuralEligible: true, firstHome: false }), "catálogo oficial");
});

Deno.test("Edge Function: no extiende beneficio personal a cotitulares no elegibles", async () => {
  await assertThrows(() => calc({
    ...common, profile: "family", firstHome: false, cylBuyerAges: "40,42",
    cylFamilyTitle: true, cylAllBuyersEligible: false, cylBuyerFirstHome: "no,no",
  }), "circunstancias diferentes");
});

Deno.test("Edge Function: bloquea anejos sin clasificar", async () => {
  await assertThrows(() => calc({ ...common, profile: "none", cylAnnexesStatus: "unknown" }), "Indica si no hay anejos");
});

Deno.test("Edge Function: AJD por renuncia válida a exención IVA aplica 2 %", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", use: "other", profile: "none",
    waiverOfVatExemption: true, vatFirstDelivery: false,
  });
  assertEqual(result.status, "calculated", "status");
  assertEqual(result.rate, .02, "rate");
  assertEqual(result.tax, 2000, "tax");
});

Deno.test("Edge Function: familia numerosa acreditada aplica 4 % TPO sin exigir primera vivienda", async () => {
  const result = await calc({
    ...common, profile: "family", firstHome: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
    cylFamilyTitle: true, cylAllBuyersEligible: true,
  });
  assertEqual(result.rate, .04, "rate");
  assertEqual(result.tax, 4000, "tax");
});

Deno.test("Edge Function: discapacidad acreditada aplica 4 % TPO sin exigir primera vivienda", async () => {
  const result = await calc({
    ...common, profile: "disability65", firstHome: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
    cylDisabilityProof: true, cylAllBuyersEligible: true,
  });
  assertEqual(result.rate, .04, "rate");
  assertEqual(result.tax, 4000, "tax");
});

Deno.test("Edge Function: familia numerosa aplica 0,5 % AJD si cumple renta y residencia", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", profile: "family", firstHome: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
    cylFamilyTitle: true, cylAllBuyersEligible: true, vatFirstDelivery: true,
  });
  assertEqual(result.rate, .005, "rate");
  assertEqual(result.tax, 500, "tax");
});

Deno.test("Edge Function: VPO en TPO exige confirmar que la operación no está exenta", async () => {
  await assertThrows(() => calc({
    ...common, profile: "vpo", cylVpoCertificate: true,
    cylVpoTpoNotExempt: false, cylBuyerAges: "40", cylBuyerFirstHome: "si",
  }), "no se presumirá la sujeción");
});

Deno.test("Edge Function: VPO en TPO aplica 4 % tras confirmar no exención y requisitos", async () => {
  const result = await calc({
    ...common, profile: "vpo", cylVpoCertificate: true,
    cylVpoTpoNotExempt: true, cylAllBuyersEligible: true,
    cylBuyerAges: "40", cylBuyerFirstHome: "si",
  });
  assertEqual(result.rate, .04, "rate");
});

Deno.test("Edge Function: VPO no exenta aplica 0,5 % AJD con primera vivienda y certificado", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", profile: "vpo", firstHome: true,
    cylVpoCertificate: true, cylVpoNotExempt: true, cylAllBuyersEligible: true,
    cylBuyerAges: "40", cylBuyerFirstHome: "si", vatFirstDelivery: true,
  });
  assertEqual(result.rate, .005, "rate");
  assertEqual(result.tax, 500, "tax");
});

Deno.test("Edge Function: un cotitular de 36 años impide tipo joven del 4 %", async () => {
  const result = await calc({
    ...common, profile: "under36", firstHome: true, cylBuyerAges: "35,36", cylBuyerFirstHome: "si,si",
  });
  assertEqual(result.rate, .08, "rate general");
});

Deno.test("Edge Function: tipo familia numerosa permite venta de vivienda anterior dentro del año siguiente", async () => {
  const result = await calc({
    ...common, profile: "family", firstHome: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
    cylFamilyTitle: true, cylAllBuyersEligible: true,
    cylPriorHomeOwned: true, cylPriorHomeSold: true, cylPriorHomeSaleDate: "2027-01-01",
  });
  assertEqual(result.rate, .04, "rate");
});

Deno.test("Edge Function: AJD también bloquea un indicador rural falsificado", async () => {
  await assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "rural", firstHome: false,
    cylRuralEligible: true, vatFirstDelivery: true,
  }), "catálogo oficial");
});

Deno.test("Edge Function: rechaza el ejercicio IRPF que no corresponde a la fecha", async () => {
  await assertThrows(() => calc({
    ...common, profile: "family", firstHome: false,
    cylFamilyTitle: true, cylAllBuyersEligible: true, cylIncomeYear: 2024,
  }), "ejercicio 2025");
});


Deno.test("Edge Function: primera vivienda se valida individualmente para cada comprador", async () => {
  const result = await calc({
    ...common, profile: "under36", firstHome: true,
    cylBuyerAges: "32,34", cylBuyerFirstHome: "si,no",
  });
  assertEqual(result.rate, .08, "rate general: el segundo adquirente no cumple primera vivienda");
});

Deno.test("Edge Function: número de respuestas de primera vivienda debe coincidir con adquirentes", async () => {
  await assertThrows(() => calc({
    ...common, profile: "under36", firstHome: true,
    cylBuyerAges: "32,34", cylBuyerFirstHome: "si",
  }), "primera vivienda por cada adquirente");
});

Deno.test("Edge Function: no presupone primera vivienda para todos los cotitulares", async () => {
  await assertThrows(() => calc({
    ...common, profile: "under36", firstHome: true,
    cylBuyerAges: "32,34",
  }), "primera vivienda por cada adquirente");
});


Deno.test("Edge Function: AJD familia numerosa no exige primera vivienda ni respuestas individuales irrelevantes", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", profile: "family", firstHome: false, cylBuyerAges: "40",
    cylFamilyTitle: true, cylAllBuyersEligible: true,
    cylBuyerFirstHome: "dato-antiguo-no-aplicable", vatFirstDelivery: true,
  });
  assertEqual(result.rate, .005, "rate");
});


Deno.test("Edge Function: rechaza una lista de edades con elementos vacíos", async () => {
  await assertThrows(() => calc({
    ...common, profile: "under36", firstHome: true,
    cylBuyerAges: "35, ", cylBuyerFirstHome: "si,si",
  }), "introduce las edades de todos los adquirentes");
});


Deno.test("Edge Function: una renta vacía no se interpreta como cero y conserva el cálculo general", async () => {
  const result = await calc({
    ...common, profile: "under36", firstHome: true,
    cylIncome: "", cylBuyerFirstHome: "si",
  });
  assertEqual(result.rate, .08, "rate general sin prueba de renta");
});

Deno.test("Edge Function: AJD sin renta acreditada conserva el tipo general", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", profile: "under36", firstHome: true,
    cylIncome: "", cylBuyerFirstHome: "si", vatFirstDelivery: true,
  });
  assertEqual(result.rate, .015, "rate AJD general");
});

Deno.test("Edge Function: AJD por encima del límite de renta conserva el tipo general", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", profile: "under36", firstHome: true,
    cylIncome: 40000, cylBuyerFirstHome: "si", vatFirstDelivery: true,
  });
  assertEqual(result.rate, .015, "rate AJD general");
});


Deno.test("Edge Function: TPO no habitual no exige acreditar elegibilidad personal de cotitulares", async () => {
  const result = await calc({
    ...common, use: "other", profile: "family",
    cylFamilyTitle: false, cylAllBuyersEligible: false,
  });
  assertEqual(result.rate, .08, "rate general");
});

Deno.test("Edge Function: AJD no habitual no exige elegibilidad personal de cotitulares", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", use: "other", profile: "family",
    cylAllBuyersEligible: false, vatFirstDelivery: true,
  });
  assertEqual(result.rate, .015, "rate AJD general");
});


Deno.test("Edge Function: perfil familiar sin título acreditado no bloquea el tipo general", async () => {
  const result = await calc({
    ...common, profile: "family", cylFamilyTitle: false,
    cylAllBuyersEligible: false, cylBuyerAges: "40", cylBuyerFirstHome: "no",
  });
  assertEqual(result.rate, .08, "rate general");
});


Deno.test("Edge Function: una lista opcional incompleta no bloquea el beneficio familiar acreditado", async () => {
  const result = await calc({
    ...common, profile: "family", cylFamilyTitle: true,
    cylAllBuyersEligible: true, cylBuyerAges: "40,42",
    cylBuyerFirstHome: "si",
  });
  assertEqual(result.rate, .04, "rate familia numerosa");
});


Deno.test("Edge Function: la renuncia válida a la exención IVA activa el 2 % AJD incluso en perfil VPO", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: true, cylVpoNotExempt: false,
    vatFirstDelivery: true, waiverOfVatExemption: true,
  });
  assertEqual(result.rate, .02, "rate AJD por renuncia");
});


Deno.test("Edge Function: renuncia IVA AJD no exige datos personales de primera vivienda", async () => {
  const result = await calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: true, cylVpoNotExempt: false,
    cylBuyerAges: "", cylBuyerFirstHome: "",
    cylAllBuyersEligible: false,
    vatFirstDelivery: true, waiverOfVatExemption: true,
  });
  assertEqual(result.rate, .02, "rate AJD por renuncia");
});


Deno.test("Edge Function: AJD no sujeto no exige datos personales de los compradores", async () => {
  await assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "under36",
    cylBuyerAges: "", cylBuyerFirstHome: "",
    vatFirstDelivery: false, waiverOfVatExemption: false,
  }), "No se ha acreditado");
});

Deno.test("Edge Function: AJD exento por VPO exige acreditación pero no primera vivienda individual", async () => {
  await assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: true, cylVpoNotExempt: false, cylVpoExemptProof: true,
    cylBuyerAges: "", cylBuyerFirstHome: "",
    vatFirstDelivery: true, waiverOfVatExemption: false,
  }), "La operación se ha declarado exenta de AJD");
});

Deno.test("Edge Function: no presume exención VPO si no se acredita ni se confirma que no está exenta", async () => {
  await assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: true, cylVpoNotExempt: false, cylVpoExemptProof: false,
    vatFirstDelivery: true, waiverOfVatExemption: false,
  }), "No se presumirá la exención");
});

Deno.test("Edge Function: bloquea declaraciones VPO de exención y no exención incompatibles", async () => {
  await assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: true, cylVpoNotExempt: true, cylVpoExemptProof: true,
    vatFirstDelivery: true, waiverOfVatExemption: false,
  }), "son incompatibles");
});

Deno.test("Edge Function: la exención VPO requiere certificado de vivienda protegida", async () => {
  await assertThrows(() => calc({
    ...common, taxMode: "ajd", profile: "vpo",
    cylVpoCertificate: false, cylVpoNotExempt: false, cylVpoExemptProof: true,
    vatFirstDelivery: true, waiverOfVatExemption: false,
  }), "requiere acreditar la calificación oficial");
});


Deno.test("Edge Function: familia sin título no amplía el límite para el tipo joven", async () => {
  const result = await calc({
    ...common, profile: "family", cylFamilyTitle: false,
    cylAllBuyersEligible: false, cylBuyerAges: "35",
    cylBuyerFirstHome: "si", cylIncome: 35000,
  });
  assertEqual(result.rate, .08, "rate general por superar el límite general de renta");
});


Deno.test("Edge Function: familia sin venta previa dentro de plazo conserva tipo general", async () => {
  const result = await calc({
    ...common, profile: "family", cylFamilyTitle: true,
    cylAllBuyersEligible: true, cylPriorHomeOwned: true,
    cylPriorHomeSold: false, cylPriorHomeSaleDate: "",
    cylBuyerAges: "40", cylBuyerFirstHome: "no",
  });
  assertEqual(result.rate, .08, "rate general");
});
