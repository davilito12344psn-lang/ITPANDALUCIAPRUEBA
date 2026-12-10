document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const $ = id => document.getElementById(id);
  const money = value => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(Number(value) || 0);
  const n = id => Number($(id)?.value ?? 0) || 0;
  const checked = id => $(id)?.checked === true;
  const client = () => typeof supabaseClient !== "undefined" ? supabaseClient : window.supabaseClient;
  async function post(payload) {
    const sb = client();
    if (!sb) throw new Error("No se ha podido iniciar la sesión. Recarga la página e inicia sesión con Premium.");
    const { data, error } = await sb.auth.getSession();
    const token = data?.session?.access_token;
    if (error || !token) throw new Error("Inicia sesión con tu cuenta Premium.");
    const response = await fetch(SUPABASE_URL + "/functions/v1/premium-modulos-calculate", {
      method: "POST", mode: "cors", credentials: "omit", cache: "no-store",
      headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "No se pudo completar el cálculo.");
    return result;
  }
  function row(container, label, value) {
    const line = document.createElement("div"), name = document.createElement("span"), amount = document.createElement("strong");
    name.textContent = label;
    amount.textContent = typeof value === "string" ? value : money(value);
    line.append(name, amount); container.append(line);
  }
  function setBusy(button, busy, label) { button.disabled = busy; button.textContent = label; }
  function prepare(button, label) { if (button) { button.disabled = false; button.textContent = label; } }

  const btn131 = $("calc131"), btnS303 = $("calcS303"), btnAnnual = $("calcAnnualModules");
  if (!btn131 || !btnS303 || !btnAnnual) return;
  prepare(btn131, "Calcular Modelo 131 en servidor");
  prepare(btnS303, "Calcular IVA simplificado en servidor");
  prepare(btnAnnual, "Calcular rendimiento anual en servidor");

  btn131.addEventListener("click", async event => {
    event.preventDefault(); event.stopImmediatePropagation();
    const activity = $("m131type").value;
    const numeric = ["m131year","m131quarter","m131withheld","m131prevnet","m131negative","m131home","m131homePrior","m131previous"];
    if (activity === "modules") numeric.push("moduleNet","employees");
    else if (activity === "nodata") numeric.push("noBaseIncome");
    else numeric.push("agriIncome","agriRetentionRate");
    const invalid = numeric.map($).find(input => !input || !input.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }
    setBusy(btn131, true, "Verificando y calculando…");
    $("result131").hidden = false; $("total131").textContent = "—"; $("break131").replaceChildren();
    $("status131").textContent = "El servidor está verificando tu acceso Premium.";
    try {
      const result = await post({
        mode: "m131", year: n("m131year"), quarter: n("m131quarter"), activity: $("m131type").value,
        staff: n("employees"), moduleNet: n("moduleNet"), moduleRate: $("moduleRate").value, manualRate: Number($("moduleRate").value) || 0,
        noBaseIncome: n("noBaseIncome"), agriClass: $("agriClass").value, agriIncome: n("agriIncome"),
        agriRetentionRate: n("agriRetentionRate"), youngFarmer: checked("youngFarmer"),
        ceuta: checked("m131ceuta"), palma: checked("m131palma"), withheld: n("m131withheld"),
        prevNet: n("m131prevnet"), prevNetProvided: $("m131prevnet").value.trim() !== "",
        negative: n("m131negative"), home: n("m131home"), homePrior: n("m131homePrior"), previous: n("m131previous")
      });
      if (result.status !== "calculated") throw new Error(result.error || "Respuesta del Modelo 131 no válida.");
      $("total131").textContent = result.noObligation ? "No obligación" : money(result.amount);
      const box = $("break131");
      row(box, "Base / rendimiento usado", result.base);
      row(box, "Porcentaje aplicado", Number(result.rate).toLocaleString("es-ES") + " %");
      row(box, "Pago previo a deducciones", result.payment);
      row(box, "Retenciones", result.withheld);
      row(box, "Minoración por rendimiento previo", result.minoration);
      row(box, "Resultados negativos anteriores aplicados", result.negativeApplied);
      row(box, "Deducción por vivienda aplicada", result.homeApplied);
      row(box, "Importe de autoliquidación anterior", result.previous);
      $("status131").textContent = result.message + " " + result.note;
    } catch (error) {
      $("total131").textContent = "No calculado";
      $("status131").textContent = error instanceof Error ? error.message : "Error de cálculo.";
    } finally { setBusy(btn131, false, "Calcular Modelo 131 en servidor"); }
  }, true);

  btnS303.addEventListener("click", async event => {
    event.preventDefault(); event.stopImmediatePropagation();
    const numeric = ["s303year","s303period","s303annual","s303percent","s303season","s303input","s303paid","s303minimum","s303foreignRefund","s303investment","s303intra","s303fixedAssetOutput","s303reverse","s303adjust"];
    const invalid = numeric.map($).find(input => !input || !input.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }
    setBusy(btnS303, true, "Verificando y calculando…");
    $("resultS303").hidden = false; $("totalS303").textContent = "—"; $("statusS303").textContent = "El servidor está verificando tu acceso Premium.";
    try {
      const result = await post({ mode: "s303", year: n("s303year"), period: n("s303period"), annual: n("s303annual"), percent: n("s303percent"), seasonIndex: n("s303season"), input: n("s303input"), paid: n("s303paid"), minimum: n("s303minimum"), foreignRefund: n("s303foreignRefund"), investmentInput: n("s303investment"), intraCommunityQuota: n("s303intra"), fixedAssetOutputQuota: n("s303fixedAssetOutput"), reverseChargeQuota: n("s303reverse"), adjust: n("s303adjust") });
      if (result.status !== "calculated") throw new Error(result.error || "Respuesta del IVA simplificado no válida.");
      $("totalS303").textContent = money(result.amount);
      const box = $("breakS303"); box.replaceChildren();
      row(box, "Ingreso a cuenta trimestral (casilla 47)", result.quarterlyAdvance);
      row(box, "Cuotas de difícil justificación (1 %)", result.difficultJustification);
      row(box, "Resultado de operaciones corrientes antes del mínimo", result.currentOperationsResult);
      row(box, "Cuota derivada tras aplicar el mínimo (M)", result.derivedQuota);
      row(box, "Cuotas deducibles de activos fijos (casilla 55)", result.investmentInput);
      row(box, "Regularización de bienes de inversión (casilla 56)", result.regularization);
      row(box, "Cuotas adicionales devengadas (casillas 51–53)", result.additionalOutputQuotas);
      $("statusS303").textContent = result.message + " " + result.note;
    } catch (error) {
      $("totalS303").textContent = "No calculado";
      $("statusS303").textContent = error instanceof Error ? error.message : "Error de cálculo.";
    } finally { setBusy(btnS303, false, "Calcular IVA simplificado en servidor"); }
  }, true);

  btnAnnual.addEventListener("click", async event => {
    event.preventDefault(); event.stopImmediatePropagation();
    const numeric = ["annualModuleYear","annualModulePrev","annualModuleAmort","annualModuleIndex","annualDiesel","annualFertilizer"];
    const invalid = numeric.map($).find(input => !input || !input.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }
    setBusy(btnAnnual, true, "Verificando y calculando…");
    $("resultAnnualModules").hidden = false; $("totalAnnualModules").textContent = "—"; $("breakAnnualModules").replaceChildren();
    $("statusAnnualModules").textContent = "El servidor está verificando tu acceso Premium.";
    try {
      const result = await post({
        mode: "annual", year: n("annualModuleYear"), activity: $("annualModuleType").value,
        prior: n("annualModulePrev"), amortization: n("annualModuleAmort"), index: n("annualModuleIndex"),
        diesel: n("annualDiesel"), fertilizer: n("annualFertilizer")
      });
      if (result.status !== "calculated") throw new Error(result.error || "Respuesta del cálculo anual no válida.");
      $("totalAnnualModules").textContent = money(result.result);
      const box = $("breakAnnualModules");
      row(box, "Reducción por gasóleo y fertilizantes", Number(result.diesel) + Number(result.fertilizer));
      row(box, "Amortizaciones aplicadas", result.amort);
      row(box, "Rendimiento tras minoraciones e índice", result.moduleNet);
      row(box, "Reducción general aplicada", (Number(result.reduction) * 100).toLocaleString("es-ES") + " %");
      $("statusAnnualModules").textContent = result.note + (result.amortIgnored ? " En actividades forestales no se deducen amortizaciones en esta fase; el importe introducido se ha ignorado." : "") + (result.agriInputsIgnored ? " Las minoraciones por gasóleo y fertilizantes solo se aplican a actividades agrícolas y ganaderas en 2026; los importes introducidos se han ignorado." : "");
    } catch (error) {
      $("totalAnnualModules").textContent = "No calculado";
      $("statusAnnualModules").textContent = error instanceof Error ? error.message : "Error de cálculo.";
    } finally { setBusy(btnAnnual, false, "Calcular rendimiento anual en servidor"); }
  }, true);
});