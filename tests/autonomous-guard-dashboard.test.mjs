import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [html, script, migration] = await Promise.all([
  readFile(new URL("../administracion.html", import.meta.url), "utf8"),
  readFile(new URL("../administracion.js", import.meta.url), "utf8"),
  readFile(new URL("../supabase/migrations/20261213044011_autonomous_guard_incidents_reports.sql", import.meta.url), "utf8"),
]);

function selectBlock(id) {
  const start = html.indexOf('<select id="' + id + '">');
  const end = html.indexOf("</select>", start);
  return start >= 0 && end > start ? html.slice(start, end) : "";
}

test("el filtro de incidencias ofrece todos los estados reales del libro AUTONOMOUS GUARD", () => {
  const block = selectBlock("ag-status-filter");
  const statusStart = migration.indexOf("status IN (");
  const statusEnd = migration.indexOf("))", statusStart);
  const statusDefinition = statusStart >= 0 && statusEnd > statusStart
    ? migration.slice(statusStart + "status IN (".length, statusEnd)
    : "";
  const allowed = [...statusDefinition.matchAll(/'([^']+)'/g)].map((entry) => entry[1]);
  assert.ok(allowed.length > 0, "la migración debe definir los estados del libro");
  for (const status of allowed) assert.ok(block.includes('value="' + status + '"'), "falta estado " + status);
  assert.ok(!block.includes('value="approved"') && !block.includes('value="rejected"') && !block.includes('value="resolved"'),
    "los estados de decisión de propuestas no deben mezclarse con estados de incidencias");
});

test("el filtro de categorías incluye todas las categorías admitidas por el esquema", () => {
  const block = selectBlock("ag-category-filter");
  for (const category of ["technical", "calculator", "legislative", "security", "quality", "other"]) {
    assert.ok(block.includes('value="' + category + '"'), "falta categoría " + category);
  }
});

test("la ficha jurídica muestra metadatos de publicación, vigencia y transición cuando existen", () => {
  for (const field of ["publication_date", "effective_from", "effective_until", "transitional_regime", "territory_scope", "legal_status", "consolidated_at", "form_reference"]) {
    assert.ok(script.includes("source." + field), "falta mostrar " + field);
  }
  assert.ok(script.includes("Abrir fuente oficial"));
});

test("el panel permite filtrar el ciclo de vida de las propuestas y muestra su historial", () => {
  const block = selectBlock("ag-proposal-status-filter");
  for (const status of ["pending_review", "approved", "implementing", "pr_open", "merged", "rejected", "failed", "withdrawn"]) {
    assert.ok(block.includes('value="' + status + '"'), "falta estado de propuesta " + status);
  }
  for (const field of ["proposal.reviewed_at", "proposal.decision_note", "proposal.implementation_error"]) {
    assert.ok(script.includes(field), "falta historial " + field);
  }
});

test("ninguna propuesta AUTONOMOUS GUARD puede fusionarse automáticamente", async () => {
  const mergeWorkflow = await readFile(new URL("../.github/workflows/autonomous-guard-approved-proposal-merge.yml", import.meta.url), "utf8");
  assert.match(mergeWorkflow, /merge-approved-proposal:\\s*\\n\\s+# Explicit human merge is required/);
  assert.match(mergeWorkflow, /merge-approved-proposal:[\\s\\S]*?if: false/);
});
