import { normalizeIncidentRows } from "../incident-normalization.ts";

Deno.test("Autonomous Guard never sends null or blank cause/correction to the incident ledger", () => {
  const rows = normalizeIncidentRows([
    { source_ref: "missing", cause: null, correction: null },
    { source_ref: "blank", cause: "   ", correction: "" },
    { source_ref: "valid", cause: "Causa comprobada", correction: "Corrección probada" },
  ]);
  if (rows[0].cause !== "No documentada; pendiente de diagnóstico.") {
    throw new Error("A null cause must be replaced with a non-empty audit explanation.");
  }
  if (rows[0].correction !== "No consta una corrección aplicada; pendiente de validación.") {
    throw new Error("A null correction must be replaced with a non-empty status.");
  }
  if (rows[1].cause.length === 0 || rows[1].correction.length === 0) {
    throw new Error("Blank cause/correction values must be normalized.");
  }
  if (rows[2].cause !== "Causa comprobada" || rows[2].correction !== "Corrección probada") {
    throw new Error("Existing non-empty incident data must be preserved.");
  }
});
