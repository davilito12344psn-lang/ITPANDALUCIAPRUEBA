import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [html, script, migration] = await Promise.all([
  readFile(new URL("../administracion.html", import.meta.url), "utf8"),
  readFile(new URL("../administracion.js", import.meta.url), "utf8"),
  readFile(new URL("../supabase/migrations/20261213044011_autonomous_guard_incidents_reports.sql", import.meta.url), "utf8"),
]);

test("el filtro de incidencias ofrece todos los estados reales del libro AUTONOMOUS GUARD", () => {
  const block = html.match(/<select id="ag-status-filter">([\s\S]*?)<\/select>/)?.[1] ?? "";
  const allowed = [...migration.matchAll(/status text NOT NULL DEFAULT '[^']+' CHECK \(status IN \(([^)]+)\)\)/g)]
    .map((match) => [...match[1].matchAll(/'([^']+)'/g)].map((entry) => entry[1]))
    .flat();
  assert.ok(allowed.length > 0, "la migración debe definir los estados del libro");
  for (const status of allowed) assert.match(block, new RegExp('value="' + status + '"'));
  assert.doesNotMatch(block, /value="approved"|value="rejected"|value="resolved"/,
    "los estados de decisión de propuestas no deben mezclarse con los estados de incidencias");
});

test("el filtro de categorías incluye todas las categorías admitidas por el esquema", () => {
  const block = html.match(/<select id="ag-category-filter">([\s\S]*?)<\/select>/)?.[1] ?? "";
  for (const category of ["technical", "calculator", "legislative", "security", "quality", "other"]) {
    assert.match(block, new RegExp('value="' + category + '"'));
  }
});

test("la ficha jurídica muestra metadatos de publicación, vigencia y transición cuando existen", () => {
  for (const field of ["publication_date", "effective_from", "effective_until", "transitional_regime", "territory_scope", "legal_status", "consolidated_at", "form_reference"]) {
    assert.ok(script.includes("source." + field), "falta mostrar " + field);
  }
  assert.ok(script.includes("Abrir fuente oficial"));
});

test("el panel permite filtrar el ciclo de vida de las propuestas sin mezclarlo con incidencias", () => {
  const block = html.match(/<select id="ag-proposal-status-filter">([\\s\\S]*?)<\\/select>/)?.[1] ?? "";
  for (const status of ["pending_review", "approved", "implementing", "pr_open", "merged", "rejected", "failed", "withdrawn"]) {
    assert.match(block, new RegExp('value="' + status + '"'));
  }
  assert.ok(script.includes("proposal.reviewed_at"));
  assert.ok(script.includes("proposal.decision_note"));
  assert.ok(script.includes("proposal.implementation_error"));
});
