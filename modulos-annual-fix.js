(() => {
  "use strict";
  const button = document.getElementById("calcAnnualModules");
  if (!button) return;
  const panel = button.closest(".tax-panel");
  const money = value => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(value);
  const field = id => document.getElementById(id);
  const number = id => Number(field(id)?.value ?? 0);
  const status = field("statusAnnualModules");
  const output = field("totalAnnualModules");
  const breakdown = field("breakAnnualModules");
  const result = field("resultAnnualModules");

  // The Ceuta checkbox used to apply a 15% reduction. The current 2026 rules
  // set the general reduction at 10%; the qualifying Ceuta rule is also 10%.
  const ceutaControl = field("annualCeuta")?.closest(".tax-check");
  if (ceutaControl) ceutaControl.hidden = true;
  const scopeText = panel?.querySelector(".tax-muted");
  if (scopeText) {
    scopeText.textContent = "Para 2026, la reducción general del rendimiento neto de módulos es del 10 %; también se aplica el 10 % a las actividades del anexo I y a los supuestos de Ceuta que cumplan los requisitos legales. Para 2027, la reducción general es del 5 %. En actividades agrícolas y ganaderas, solo para 2026, pueden minorarse además el 35 % del gasóleo agrícola y el 15 % de fertilizantes necesarios, adquiridos y facturados en ese ejercicio.";
  }

  button.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const ids = ["annualModuleYear", "annualModuleType", "annualModulePrev", "annualModuleAmort", "annualModuleIndex", "annualDiesel", "annualFertilizer"];
    const invalid = ids.map(field).find(input => !input || !input.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }

    const year = number("annualModuleYear");
    const type = field("annualModuleType").value;
    const prior = number("annualModulePrev");
    const amortInput = number("annualModuleAmort");
    const amort = type === "forest" ? 0 : amortInput;
    const eligibleAgri = year === 2026 && type === "agri";
    const diesel = eligibleAgri ? number("annualDiesel") * 0.35 : 0;
    const fertilizer = eligibleAgri ? number("annualFertilizer") * 0.15 : 0;
    const beforeIndex = Math.max(0, prior - diesel - fertilizer - amort);
    const moduleNet = beforeIndex * number("annualModuleIndex");
    const reduction = year === 2026 ? 0.10 : 0.05;
    const final = moduleNet * (1 - reduction);

    result.hidden = false;
    output.textContent = money(final);
    breakdown.replaceChildren();
    const lines = [
      ["Reducción por gasóleo y fertilizantes", diesel + fertilizer],
      ["Amortizaciones aplicadas", amort],
      ["Rendimiento tras minoraciones e índice", moduleNet],
    ];
    for (const [label, amount] of lines) {
      const row = document.createElement("div");
      const name = document.createElement("span");
      const value = document.createElement("strong");
      name.textContent = label;
      value.textContent = money(amount);
      row.append(name, value);
      breakdown.append(row);
    }
    const percent = document.createElement("div");
    const percentName = document.createElement("span");
    const percentValue = document.createElement("strong");
    percentName.textContent = "Reducción general aplicada";
    percentValue.textContent = (reduction * 100).toLocaleString("es-ES") + " %";
    percent.append(percentName, percentValue);
    breakdown.append(percent);
    status.textContent = "Estimación orientativa antes de integrar otros ajustes, reducciones personales y el resto de componentes de la declaración anual. Verifica los importes y la secuencia de cálculo con el anexo oficial.";
    if (type === "forest" && amortInput > 0) {
      status.textContent += " En actividades forestales no se deducen amortizaciones para calcular el rendimiento neto minorado; el importe introducido se ha ignorado.";
    }
  }, true);
})();