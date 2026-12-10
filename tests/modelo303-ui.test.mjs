import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../calculadora-303.html", import.meta.url), "utf8");
const ui = readFileSync(new URL("../calculadora-303-ui.js", import.meta.url), "utf8");
const client = readFileSync(new URL("../calculadora-303-server.js", import.meta.url), "utf8");
const server = readFileSync(new URL("../supabase/functions/premium-modelo303-calculate/index.ts", import.meta.url), "utf8");

function runUi(values = {}) {
  const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, {
    id, value: values[id] ?? (id === "year" ? "2026" : id === "period" ? "1T" : "0"),
    checked: false, textContent: "", hidden: false, listeners: {},
    addEventListener(type, fn) { this.listeners[type] = fn; }
  }]));
  let ready;
  const document = {
    getElementById: id => elements.get(id) ?? null,
    addEventListener: (name, fn) => { if (name === "DOMContentLoaded") ready = fn; }
  };
  vm.runInNewContext(ui, { document, window: {}, Intl, Number, Math });
  ready();
  return elements;
}

test("la vista se inicializa sin ReferenceError y calcula la prorrata real", () => {
  const els = runUi({ in21: "100", in10: "100", in4: "100", deductiblePercent: "50" });
  assert.equal(els.get("box303-28").textContent, "300,00 €");
  assert.equal(els.get("box303-29").textContent, "17,50 €");
  assert.equal(els.get("box303-45").textContent, "17,50 €");
  assert.equal(els.get("qin21").textContent, "10,50 €");
  assert.equal(els.get("qin10").textContent, "5,00 €");
  assert.equal(els.get("qin4").textContent, "2,00 €");
});

test("la vista calcula cuotas devengadas, deducciones y compensaciones con datos reales", () => {
  const els = runUi({
    out21: "100", in21: "100", deductiblePercent: "100",
    carry: "50", importPending: "10", territoryPercent: "100"
  });
  assert.equal(els.get("box303-27").textContent, "21,00 €");
  assert.equal(els.get("box303-45").textContent, "21,00 €");
  assert.equal(els.get("box303-46").textContent, "0,00 €");
  assert.equal(els.get("box303-78").textContent, "10,00 €");
  assert.equal(els.get("box303-87").textContent, "40,00 €");
  assert.equal(els.get("box303-69").textContent, "0,00 €");
  assert.equal(els.get("box303-71").textContent, "0,00 €");
});

test("el cliente transmite la opción de tributación conjunta y el porcentaje de deducción", () => {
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

test("los modos no implementados se rechazan explícitamente, no calculan como régimen general", () => {
  assert.match(server, /if \(regime !== "general"\) return reply\(\{ status: "unsupported_regime"/);
  assert.match(server, /if \(flag\(x\.rectifying\)\) return reply\(\{ status: "unsupported_rectification"/);
});
