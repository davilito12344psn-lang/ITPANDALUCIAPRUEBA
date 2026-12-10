import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("calculadora-130.html", "utf8");
const client = readFileSync("calculadora-130-server.js", "utf8");
const server = readFileSync("supabase/functions/premium-modelo130-calculate/index.ts", "utf8");

test("UI separates Ceuta and Melilla entitlement", () => {
  assert.match(html, /id="ceuta130"/);
  assert.match(html, /id="melilla130"/);
  assert.match(html, /Melilla.*porcentaje general de difícil justificación/);
});

test("browser request sends both territorial flags", () => {
  assert.match(client, /ceuta: checked\("ceuta130"\)/);
  assert.match(client, /melilla: checked\("melilla130"\)/);
});

test("server applies the territorial payment reduction to both, but difficult-expense special rate only to Ceuta", () => {
  assert.match(server, /const ceuta = flag\(x\.ceuta\)/);
  assert.match(server, /const melilla = flag\(x\.melilla\)/);
  assert.match(server, /calculateDifficultExpenses\(preNet, year, quarter, ceuta\)/);
  assert.match(server, /if \(ceuta \|\| melilla \|\| palmaEligible\) installment \*= 0\.4/);
});
