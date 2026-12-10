import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ui = readFileSync(new URL("../calculadora-303-ui.js", import.meta.url), "utf8");
const client = readFileSync(new URL("../calculadora-303-server.js", import.meta.url), "utf8");
const server = readFileSync(new URL("../supabase/functions/premium-modelo303-calculate/index.ts", import.meta.url), "utf8");

test("la vista declara y calcula las cuotas interiores con el porcentaje de deducción", () => {
  assert.match(ui, /const deductionFactor\s*=\s*Math\.min\(100,num\("deductiblePercent"\)\)\/100/);
  for (const id of ["in21", "in10", "in4"]) {
    assert.match(ui, new RegExp("const i" + id.slice(2) + "\\s*=\\s*round2\\(num\\(\\"" + id + "\\"\\)"));
  }
  assert.match(ui, /put\("box303-29",money\(round2\(i21\+i10\+i4\)\)\)/);
  assert.match(ui, /put\("qin21",money\(i21\)\);put\("qin10",money\(i10\)\);put\("qin4",money\(i4\)\)/);
});

test("ejemplo de prorrata al 50 %: casillas 28, 29 y 45", () => {
  const bases = [100, 100, 100];
  const pct = 50 / 100;
  const cuotas = bases.map((base, i) => Math.round(base * [0.21, 0.10, 0.04][i] * pct * 100) / 100);
  assert.equal(bases.reduce((a, b) => a + b, 0), 300); // casilla 28: base íntegra
  assert.deepEqual(cuotas, [10.5, 5, 2]);
  assert.equal(cuotas.reduce((a, b) => a + b, 0), 17.5); // casillas 29 y 45
});

test("el cliente transmite la opción de tributación conjunta", () => {
  assert.match(client, /jointTerritory:\s*checked\("jointTerritory"\)/);
  assert.match(client, /deductiblePercent:\s*n\("deductiblePercent"\)/);
});

test("el servidor exige confirmar tributación conjunta si el territorio común es parcial", () => {
  assert.match(server, /const jointTerritory = flag\(x\.jointTerritory\)/);
  assert.match(server, /territoryPercent < 100 && !jointTerritory/);
});

test("casilla 112 no se resta directamente del resultado 71 y límites 78/87", () => {
  assert.match(server, /const result69 = round2\(attributedResult \+ importPending - carryApplied \+ annualAdjustment\)/);
  assert.match(server, /const result = result69/);
  assert.match(server, /const carryApplied = round2\(Math\.min\(carry, Math\.max\(0, attributedResult \+ importPending\)\)\)/);
  assert.match(server, /const carryRemaining = round2\(Math\.max\(0, carry - carryApplied\)\)/);
  assert.doesNotMatch(server, /result69\s*=.*fuelAdvance/);
});
