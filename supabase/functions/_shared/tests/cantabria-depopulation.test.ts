import {
  cantabriaMunicipalityClass,
  isCantabriaDepopulationMunicipality,
  CANTABRIA_RISK_MUNICIPALITY_COUNT,
  CANTABRIA_SEVERE_RISK_MUNICIPALITY_COUNT,
  CANTABRIA_SPECIAL_TREATMENT_MUNICIPALITY_COUNT,
} from "../cantabria-depopulation.ts";

Deno.test("Cantabria: reconoce municipios en riesgo ordinario", () => {
  if (cantabriaMunicipalityClass("Villacarriedo", "2026-05-01") !== "risk") throw new Error("Villacarriedo debe figurar en riesgo.");
  if (!isCantabriaDepopulationMunicipality("Bárcena de Pie de Concha", "2026-05-01")) throw new Error("Debe reconocer tildes y nombre oficial.");
});

Deno.test("Cantabria: reconoce municipios en riesgo grave", () => {
  if (cantabriaMunicipalityClass("Las Rozas de Valdearroyo", "2026-05-01") !== "severe_risk") throw new Error("Las Rozas de Valdearroyo debe figurar en riesgo grave.");
  if (!isCantabriaDepopulationMunicipality("Cabezón de Liébana", "2026-05-01")) throw new Error("El riesgo grave debe ser elegible.");
});

Deno.test("Cantabria: no equipara automáticamente el tratamiento especial al riesgo", () => {
  if (cantabriaMunicipalityClass("Tresviso", "2026-05-01") !== "special_treatment") throw new Error("Tresviso debe conservar su clase especial.");
  if (isCantabriaDepopulationMunicipality("Tresviso", "2026-05-01")) throw new Error("La clase especial no debe habilitar el beneficio sin criterio legal.");
  if (isCantabriaDepopulationMunicipality("Valle de Villaverde", "2026-05-01")) throw new Error("Valle de Villaverde requiere revisión.");
});

Deno.test("Cantabria: bloquea devengos anteriores a la vigencia del nuevo listado", () => {
  if (cantabriaMunicipalityClass("Selaya", "2024-12-31") !== "date_not_covered") throw new Error("No debe aplicar retroactivamente la Orden PRE/1/2025.");
  if (isCantabriaDepopulationMunicipality("Selaya", "2024-12-31")) throw new Error("No debe habilitarse el beneficio con el listado de 2025 para devengos de 2024.");
});

Deno.test("Cantabria: municipio desconocido no recibe beneficio", () => {
  if (cantabriaMunicipalityClass("Santander", "2026-01-01") !== "not_listed") throw new Error("Santander no figura en el anexo.");
  if (isCantabriaDepopulationMunicipality("Municipio inventado", "2026-01-01")) throw new Error("No debe inferir municipios.");
});

Deno.test("Cantabria: el anexo contiene exactamente 26, 13 y 2 municipios por categoría", () => {
  if (CANTABRIA_RISK_MUNICIPALITY_COUNT !== 26) throw new Error("Se esperaban 26 municipios de riesgo ordinario.");
  if (CANTABRIA_SEVERE_RISK_MUNICIPALITY_COUNT !== 13) throw new Error("Se esperaban 13 municipios de riesgo grave.");
  if (CANTABRIA_SPECIAL_TREATMENT_MUNICIPALITY_COUNT !== 2) throw new Error("Se esperaban 2 municipios de tratamiento especial.");
});

Deno.test("Cantabria: rechaza fechas ISO inexistentes en la delimitación rural", () => {
  if (cantabriaMunicipalityClass("Villacarriedo", "2026-02-31") !== "date_not_covered") {
    throw new Error("Una fecha de calendario inexistente no debe habilitar el beneficio.");
  }
});
