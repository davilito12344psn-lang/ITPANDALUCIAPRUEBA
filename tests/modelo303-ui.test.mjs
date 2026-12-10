import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../calculadora-303.html", import.meta.url), "utf8");
const modulesHtml = readFileSync(new URL("../calculadora-modulos.html", import.meta.url), "utf8");
const modulesClient = readFileSync(new URL("../calculadora-modulos-server.js", import.meta.url), "utf8");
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
  assert.match(server, /if \(year !== 2026\) throw new Error\("El cálculo general está validado para 2026/);
});

test("el clic de cálculo envía el payload real al servidor con opciones y bases", async () => {
  const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, {
    id, value: id === "year" ? "2026" : id === "period" ? "1T" : id === "regime" ? "general" : id === "territoryPercent" ? "75" : id === "deductiblePercent" ? "37.5" : id === "in21" ? "200" : "0",
    checked: id === "jointTerritory", hidden: false, textContent: "", disabled: false, listeners: {},
    addEventListener(type, fn) { this.listeners[type] = fn; },
    checkValidity() { return true; }, reportValidity() {},
    replaceChildren() {}, append() {}
  }]));
  let ready, sent;
  const document = {
    getElementById: id => elements.get(id) ?? null,
    addEventListener: (name, fn) => { if (name === "DOMContentLoaded") ready = fn; },
    createElement: () => ({ append() {}, textContent: "" })
  };
  const supabaseClient = { auth: { getSession: async () => ({ data: { session: { access_token: "test-session" } }, error: null }) } };
  const fetch = async (_url, options) => {
    sent = JSON.parse(options.body);
    return { ok: true, json: async () => ({
      status: "calculated", output21: 0, output10: 0, output4: 0, output165: 0, output153: 0,
      recargo05: 0, recargo14: 0, recargo52: 0, recargo175: 0, recargo16: 0,
      input21: 15.75, input10: 0, input4: 0, result: -15.75, outputTotal: 0, inputTotal: 15.75,
      carry: 0, carryApplied: 0, carryRemaining: 0, importPending: 0, art80Adjustment: 0,
      annualAdjustment: 0, fuelAdvance: 0, message: "OK", note: ""
    }) };
  };
  vm.runInNewContext(client, { document, window: {}, Intl, Number, Math, fetch, supabaseClient, SUPABASE_URL: "https://example.invalid", SUPABASE_PUBLISHABLE_KEY: "test-key" });
  ready();
  await elements.get("calc303").listeners.click({ preventDefault() {}, stopImmediatePropagation() {} });
  assert.equal(sent.jointTerritory, true);
  assert.equal(sent.territoryPercent, 75);
  assert.equal(sent.deductiblePercent, 37.5);
  assert.equal(sent.input21, 200);
});

test("la calculadora de IVA simplificado separa 1T–3T del cierre 4T", () => {
  assert.ok(modulesHtml.includes("En 1T–3T, el ingreso a cuenta es C × E"));
  assert.match(modulesHtml, /IVA deducible por adquisición\/importación de activos fijos \(casilla 55; cualquier período\)/);
  assert.match(modulesHtml, /Regularización de bienes de inversión \(casilla 56; solo 4T\)/);
});

test("el resultado del régimen simplificado se identifica con la casilla 58, no con la antigua 61", () => {
  assert.match(modulesHtml, /El resultado del régimen simplificado se refleja en la casilla 58/i);
  assert.match(modulesHtml, /La antigua casilla 61 .* solo se utilizaba en períodos anteriores a julio de 2021/);
});

test("la referencia oficial de IAE 722 distingue cuota IVA de módulo IRPF", () => {
  assert.match(modulesHtml, /4\.149,99 € por personal empleado y 388,55 € por tonelada de carga; la cuota mínima por operaciones corrientes es el 10 %/);
  assert.match(modulesHtml, /126,21 €\/tonelada corresponden al módulo de rendimiento de IRPF, no a la cuota de IVA/);
  assert.match(modulesHtml, /el porcentaje de ingreso a cuenta de 1T–3T es el 5 %/i);
});

test("el cliente transmite al servidor ejercicio y todas las casillas adicionales del régimen simplificado", () => {
  assert.match(modulesClient, /year: n\("s303year"\)/);
  assert.match(modulesClient, /investmentInput: n\("s303investment"\)/);
  assert.match(modulesClient, /foreignRefund: n\("s303foreignRefund"\)/);
  assert.match(modulesClient, /intraCommunityQuota: n\("s303intra"\)/);
  assert.match(modulesClient, /fixedAssetOutputQuota: n\("s303fixedAssetOutput"\)/);
  assert.match(modulesClient, /reverseChargeQuota: n\("s303reverse"\)/);
});

test("el cliente transmite el índice corrector de temporada", () => {
  assert.match(modulesClient, /seasonIndex: n\("s303season"\)/);
});
test("el clic del IVA simplificado envía el ejercicio, Z y las casillas 51–56", async () => {
  const values = {
    s303year: "2026", s303period: "4", s303annual: "6092.74", s303percent: "5",
    s303season: "1.25", s303input: "2520", s303paid: "913.92", s303minimum: "609.27",
    s303foreignRefund: "100", s303investment: "8400", s303intra: "30",
    s303fixedAssetOutput: "40", s303reverse: "50", s303adjust: "25"
  };
  const elements = new Map([...modulesHtml.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, {
    id, value: values[id] ?? "0", checked: false, hidden: false, textContent: "",
    disabled: false, listeners: {},
    addEventListener(type, fn) { this.listeners[type] = fn; },
    checkValidity() { return true; }, reportValidity() {},
    replaceChildren() {}, append() {}
  }]));
  let ready, sent;
  const document = {
    getElementById: id => elements.get(id) ?? null,
    addEventListener: (name, fn) => { if (name === "DOMContentLoaded") ready = fn; },
    createElement: () => ({ append() {}, textContent: "" })
  };
  const supabaseClient = { auth: { getSession: async () => ({ data: { session: { access_token: "test-session" } }, error: null }) } };
  const fetch = async (_url, options) => {
    sent = JSON.parse(options.body);
    return { ok: true, json: async () => ({
      status: "calculated", amount: -1, quarterlyAdvance: 0, difficultJustification: 60.93,
      currentOperationsResult: 3511.81, derivedQuota: 4389.76, investmentInput: 8400,
      regularization: 25, additionalOutputQuotas: 120, message: "OK", note: ""
    }) };
  };
  vm.runInNewContext(modulesClient, {
    document, window: {}, Intl, Number, Math, fetch, supabaseClient,
    SUPABASE_URL: "https://example.invalid", SUPABASE_PUBLISHABLE_KEY: "test-key"
  });
  ready();
  await elements.get("calcS303").listeners.click({ preventDefault() {}, stopImmediatePropagation() {} });
  assert.equal(sent.year, 2026);
  assert.equal(sent.period, 4);
  assert.equal(sent.percent, 5);
  assert.equal(sent.seasonIndex, 1.25);
  assert.equal(sent.input, 2520);
  assert.equal(sent.paid, 913.92);
  assert.equal(sent.minimum, 609.27);
  assert.equal(sent.foreignRefund, 100);
  assert.equal(sent.investmentInput, 8400);
  assert.equal(sent.intraCommunityQuota, 30);
  assert.equal(sent.fixedAssetOutputQuota, 40);
  assert.equal(sent.reverseChargeQuota, 50);
  assert.equal(sent.adjust, 25);
});

test("el formulario valida el índice Z con los días de temporada, sin prorrateo trimestral", () => {
  assert.ok(modulesHtml.includes("s303seasonDaysPrior"));
  assert.ok(modulesHtml.includes("s303seasonDaysAnnual"));
  assert.ok(!modulesHtml.includes("s303seasonDaysCurrent"));
  assert.ok(modulesClient.includes('seasonDaysPrior: n("s303seasonDaysPrior")'));
  assert.ok(modulesClient.includes('seasonDaysAnnual: n("s303seasonDaysAnnual")'));
  assert.ok(!modulesClient.includes("seasonDaysCurrent"));
  assert.match(modulesHtml, /F = \\(C − D\\) × Z × E/);
});

test("el HTML no conserva una segunda fórmula local para el IVA simplificado", () => {
  assert.doesNotMatch(modulesHtml, /calcS303.*addEventListener/);
  assert.match(modulesHtml, /calculadora-modulos-server\\.js/);
});
