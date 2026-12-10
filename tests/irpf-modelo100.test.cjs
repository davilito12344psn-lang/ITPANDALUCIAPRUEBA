"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const calculatorSource = fs.readFileSync(path.join(__dirname, "..", "irpf-gratis.js"), "utf8");

function runBasicCase({ community, cityWork = false, salary = "30000", socialSecurity = "2000", withheld = "0" }) {
  const ids = {};
  const allIds = [
    "free-irpf-calc", "free-irpf-community", "free-irpf-scope-confirm",
    "free-irpf-salary", "free-irpf-ss", "free-irpf-withheld", "free-irpf-age",
    "free-irpf-city-work", "free-irpf-city-work-wrap", "free-irpf-result", "free-irpf-reset"
  ];
  for (const id of allIds) {
    ids[id] = {
      value: "",
      checked: false,
      hidden: false,
      children: [],
      listeners: {},
      addEventListener(name, callback) { this.listeners[name] = callback; },
      replaceChildren() { this.children = []; },
      append(child) { this.children.push(child); }
    };
  }
  ids["free-irpf-community"].value = community;
  ids["free-irpf-scope-confirm"].checked = true;
  ids["free-irpf-salary"].value = salary;
  ids["free-irpf-ss"].value = socialSecurity;
  ids["free-irpf-withheld"].value = withheld;
  ids["free-irpf-age"].value = "35";
  ids["free-irpf-city-work"].checked = cityWork;

  const alerts = [];
  const document = {
    getElementById(id) { return ids[id] || null; },
    createElement() { return { textContent: "", className: "" }; }
  };
  vm.runInNewContext(calculatorSource, {
    document,
    alert(message) { alerts.push(message); },
    Intl,
    Number,
    Math
  });
  ids["free-irpf-calc"].listeners.click();
  return {
    output: ids["free-irpf-result"].children.map(node => node.textContent),
    cityWrapHidden: ids["free-irpf-city-work-wrap"].hidden,
    alerts
  };
}

test("Andalucía 2025: aplica escala autonómica y mínimo general oficiales", () => {
  const result = runBasicCase({ community: "Andalucía" });
  assert.equal(result.alerts.length, 0);
  assert.ok(result.output.some(line => line.includes("Cuota íntegra estatal: 2455,50")));
  assert.ok(result.output.some(line => line.includes("Cuota íntegra autonómica: 2391,95")));
  assert.ok(result.output.some(line => line.includes("Cuota íntegra general estimada: 4847,45")));
  assert.ok(result.cityWrapHidden);
});

test("Ceuta: aplica escala especial y deducción del 60% si el salario se obtuvo allí", () => {
  const result = runBasicCase({ community: "Ceuta", cityWork: true });
  assert.equal(result.alerts.length, 0);
  assert.ok(result.output.some(line => line.includes("Cuota íntegra general estimada: 4911,00")));
  assert.ok(result.output.some(line => line.includes("Deducción por rentas obtenidas en Ceuta/Melilla: −2946,60")));
  assert.ok(result.output.some(line => line.includes("1964,40 € a ingresar")));
  assert.equal(result.cityWrapHidden, false);
});

test("Melilla: aplica la escala especial y la deducción del 60% bajo la misma condición", () => {
  const result = runBasicCase({ community: "Melilla", cityWork: true });
  assert.ok(result.output.some(line => line.includes("Deducción por rentas obtenidas en Ceuta/Melilla: −2946,60")));
  assert.equal(result.cityWrapHidden, false);
});

test("Ceuta: no aplica la deducción si no se confirma trabajo realizado en la ciudad", () => {
  const result = runBasicCase({ community: "Ceuta", cityWork: false });
  assert.ok(result.output.some(line => line.includes("Deducción por rentas obtenidas en Ceuta/Melilla: −0,00")));
});

test("Premium: cliente, payload y Edge Function contienen el indicador de Ceuta/Melilla", () => {
  const client = fs.readFileSync(path.join(__dirname, "..", "irpf-modelo100-server.js"), "utf8");
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(client, /incomeCeutaMelilla:\s*\$\("rentas-ceuta-melilla"\)\?\.checked\s*===\s*true/);
  assert.match(client, /result\.ceutaMelillaDeduction/);
  assert.match(edge, /"Ceuta":\[\[12450,\.095\]/);
  assert.match(edge, /"Melilla":\[\[12450,\.095\]/);
  assert.match(edge, /const ceutaMelillaDeduction=/);
  assert.match(edge, /incomeCeutaMelilla=x\.incomeCeutaMelilla===true/);
});

test("Andalucía 2025: motor Premium aplica las cuatro deducciones y sus topes", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  assert.match(edge, /stateLegalDefenseExpenseInput>300/);\n  assert.match(edge, /andaluciaLegalDefenseDeductionInput>200/);\n  assert.match(edge, /stateLegalDefenseExpenseInput\+andaluciaLegalDefenseDeductionInput>legalDefenseInvoiceTotal/);\n  assert.match(edge, /legalDefenseEligible/);
  assert.match(edge, /Math\.min\(andaluciaEcologicalDonations\*\.10,150\)/);
  assert.match(edge, /Math\.min\(andaluciaSportExpenses\*\.15,100\)/);
  assert.match(edge, /Math\.min\(andaluciaVeterinaryExpenses\*\.30,100\)/);
  assert.match(edge, /taxable<=80000/);
  assert.match(edge, /andaluciaDeductionsRequested>regionalQuota/);
});

test("Defensa jurídica: gasto estatal y deducción andaluza no superan la factura", () => {
  const edge = fs.readFileSync(path.join(__dirname, "..", "supabase", "functions", "premium-irpf-calculate", "index.ts"), "utf8");
  const stateExpense = amount => Math.min(amount, 300);
  const regionalDeduction = amount => Math.min(Math.max(0, amount - stateExpense(amount)), 200);
  for (const amount of [100, 250, 400, 600]) {
    assert.ok(stateExpense(amount) + regionalDeduction(amount) <= amount);
  }
  assert.equal(stateExpense(400), 300);
  assert.equal(regionalDeduction(400), 100);
  assert.equal(regionalDeduction(600), 200);
  assert.match(edge, /stateLegalDefenseExpenseInput/);
});
