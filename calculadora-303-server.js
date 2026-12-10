document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const $ = id => document.getElementById(id);
  const money = value => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(Number(value) || 0);
  const n = id => Number($(id)?.value ?? 0) || 0;
  const checked = id => $(id)?.checked === true;
  const startedPrev = $("redaStartedPrev"), startedCurrent = $("redaStartedCurrent"), annualizedWrap = $("redaAnnualizedWrap");
  const updateRedaAnnualized = () => {
    if (startedPrev?.checked && startedCurrent?.checked) startedCurrent.checked = false;
    if (annualizedWrap) annualizedWrap.hidden = !startedPrev?.checked || startedCurrent?.checked;
    if ($("resultReda")) $("resultReda").hidden = true;
  };
  startedPrev?.addEventListener("change", () => { if (startedPrev.checked && startedCurrent) startedCurrent.checked = false; updateRedaAnnualized(); });
  startedCurrent?.addEventListener("change", () => { if (startedCurrent.checked && startedPrev) startedPrev.checked = false; updateRedaAnnualized(); });
  $("redaAnnualizedVolume")?.addEventListener("input", () => { $("resultReda").hidden = true; });
  const standardButton = $("calc303"), redaButton = $("calcReda");
  if (!standardButton || !redaButton) return;

  const standardInputs = ["out0","out165Base","out165Rate","out153Base","out153Rate","out21","out10","out4","euBase","euOutput","reverseBase","reverseOutput","modBase","modQuota","recargo05Base","recargo14Base","recargo52Base","recargo175Base","recargo16Base","recargo16Rate","recargoModBase","recargoModQuota","in21","in10","in4","deductiblePercent","investmentInputBase","investmentInputQuota","importsBase","imports","importsInvestmentBase","importsInvestmentQuota","euInputBase","euInput","euInvestmentBase","euInvestmentQuota","dedCorrectionBase","dedCorrectionQuota","agriCompensation","investmentRegularization","prorataRegularization","carry","importPending","art80Adjustment","territoryPercent","annualAdjustment","fuelAdvance"];
  for (const id of standardInputs) {
    const input = $(id);
    if (!input) continue;
    for (const eventName of ["input", "change"]) {
      input.addEventListener(eventName, event => {
        $("result303").hidden = true;
        event.stopImmediatePropagation();
      }, true);
    }
  }

  for (const id of ["sinActividad","importPendingEligible","jointTerritory","fuelAdvanceEligible","rectifying","year","period"]) $(id)?.addEventListener("change", () => { $("result303").hidden = true; });

  const client = () => typeof supabaseClient !== "undefined" ? supabaseClient : window.supabaseClient;
  async function post(payload) {
    const sb = client();
    if (!sb) throw new Error("No se ha podido iniciar la sesión. Recarga la página e inicia sesión con Premium.");
    const { data, error } = await sb.auth.getSession();
    const token = data?.session?.access_token;
    if (error || !token) throw new Error("Inicia sesión con tu cuenta Premium.");
    const response = await fetch(SUPABASE_URL + "/functions/v1/premium-modelo303-calculate", {
      method: "POST", mode: "cors", credentials: "omit", cache: "no-store",
      headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "No se pudo completar el cálculo.");
    return result;
  }
  function row(container, label, value) {
    const line = document.createElement("div");
    const name = document.createElement("span");
    const amount = document.createElement("strong");
    name.textContent = label;
    amount.textContent = typeof value === "string" ? value : money(value);
    line.append(name, amount);
    container.append(line);
  }
  function busy(button, value, text) {
    button.disabled = value;
    button.textContent = text;
  }

  standardButton.disabled = false;
  standardButton.textContent = "Calcular en servidor";
  standardButton.addEventListener("click", async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const invalid = [...standardInputs.map($), $("year")].find(input => !input || !input.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }
    busy(standardButton, true, "Verificando y calculando…");
    $("result303").hidden = false;
    $("total303").textContent = "—";
    $("break303").replaceChildren();
    $("status303").textContent = "El servidor está verificando tu acceso Premium.";
    try {
      const result = await post({
        mode: "general", regime: $("regime").value, rectifying: checked("rectifying"), sinActivity: checked("sinActividad"), jointTerritory: checked("jointTerritory"), year: n("year"), period: $("period").value, territoryPercent: n("territoryPercent"),
        output0Base: n("out0"), output165Base: n("out165Base"), output165Rate: n("out165Rate"), output153Base: n("out153Base"), output153Rate: n("out153Rate"), output21: n("out21"), output10: n("out10"), output4: n("out4"),
        euBase: n("euBase"), euOutput: n("euOutput"), reverseBase: n("reverseBase"), reverseOutput: n("reverseOutput"),
        modBase: n("modBase"), modQuota: n("modQuota"),
        recargo05Base: n("recargo05Base"), recargo14Base: n("recargo14Base"), recargo52Base: n("recargo52Base"), recargo175Base: n("recargo175Base"), recargo16Base: n("recargo16Base"), recargo16Rate: n("recargo16Rate"),
        recargoModBase: n("recargoModBase"), recargoModQuota: n("recargoModQuota"),
        input21: n("in21"), input10: n("in10"), input4: n("in4"), deductiblePercent: n("deductiblePercent"),
         investmentInputBase: n("investmentInputBase"), investmentInputQuota: n("investmentInputQuota"), importsBase: n("importsBase"), imports: n("imports"), importsInvestmentBase: n("importsInvestmentBase"), importsInvestmentQuota: n("importsInvestmentQuota"),
        euInputBase: n("euInputBase"), euInput: n("euInput"), euInvestmentBase: n("euInvestmentBase"), euInvestmentQuota: n("euInvestmentQuota"), dedCorrectionBase: n("dedCorrectionBase"),
        dedCorrectionQuota: n("dedCorrectionQuota"), agriCompensation: n("agriCompensation"), investmentRegularization: n("investmentRegularization"), prorataRegularization: n("prorataRegularization"),
        carry: n("carry"), importPending: n("importPending"), importPendingEligible: checked("importPendingEligible"), art80Adjustment: n("art80Adjustment"), annualAdjustment: n("annualAdjustment"), fuelAdvance: n("fuelAdvance"), fuelAdvanceEligible: checked("fuelAdvanceEligible")
      });
      if (result.status !== "calculated") {
        $("total303").textContent = "—";
        $("status303").textContent = result.message || "Este supuesto necesita revisión específica.";
        return;
      }
      $("qout21").textContent = money(result.output21);
      $("qout10").textContent = money(result.output10);
      $("qout4").textContent = money(result.output4);
      $("qout165").textContent = money(result.output165);
      $("qout153").textContent = money(result.output153);
      $("qrecargo05").textContent = money(result.recargo05);
      $("qrecargo14").textContent = money(result.recargo14);
      $("qrecargo52").textContent = money(result.recargo52);
      $("qrecargo175").textContent = money(result.recargo175);
      $("qrecargo16").textContent = money(result.recargo16);
      $("qin21").textContent = money(result.input21);
      $("qin10").textContent = money(result.input10);
      $("qin4").textContent = money(result.input4);
      $("total303").textContent = money(result.result);
      const breakdown = $("break303");
      row(breakdown, "IVA devengado · operaciones interiores y regímenes de inversión", result.outputTotal);
      row(breakdown, "IVA deducible · todas las categorías introducidas", result.inputTotal);
      row(breakdown, "Saldo previo pendiente de compensar (casilla 110)", result.carry);
      row(breakdown, "Cuotas de períodos anteriores aplicadas (casilla 78)", result.carryApplied);
      row(breakdown, "Saldo de cuotas pendiente para períodos posteriores (casilla 87)", result.carryRemaining);
      row(breakdown, "IVA a la importación pendiente de ingreso (casilla 77)", result.importPending);
      row(breakdown, "Regularización art. 80.Cinco.5.ª (casilla 76)", result.art80Adjustment);
      row(breakdown, "Regularización anual (casilla 68)", result.annualAdjustment);
      row(breakdown, "Pago a cuenta modelo 319 (casilla 112; informativo en este cálculo)", result.fuelAdvance);
      $("status303").textContent = result.message + " " + (result.note || "");
    } catch (error) {
      $("total303").textContent = "No calculado";
      $("status303").textContent = error instanceof Error ? error.message : "Error de cálculo.";
    } finally {
      busy(standardButton, false, "Calcular en servidor");
    }
  }, true);

  redaButton.disabled = false;
  redaButton.textContent = "Comprobar REDA en servidor";
  redaButton.addEventListener("click", async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const redaFields = ["redaVolume","redaPrevious","redaCurrent"];
    if (checked("redaStartedPrev")) redaFields.push("redaAnnualizedVolume");
    const invalid = redaFields.map($).find(input => !input || !input.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }
    busy(redaButton, true, "Verificando requisitos…");
    $("resultReda").hidden = false;
    $("totalReda").textContent = "—";
    $("statusReda").textContent = "El servidor está comprobando la elegibilidad REDA.";
    try {
      const result = await post({
        mode: "reda", year: n("year"), volume: n("redaVolume"), startedPrev: checked("redaStartedPrev"), startedCurrent: checked("redaStartedCurrent"),
        annualizedVolume: n("redaAnnualizedVolume"), holder: $("redaHolder").value,
        previousQuota: n("redaPrevious"), currentAnnual: n("redaCurrent"), action: $("redaAction").value,
        allNatural: checked("redaAllNatural"), simplified: checked("redaSimplified"),
        group: checked("redaGroup"), cash: checked("redaCash"), monthly: checked("redaMonthly"),
        redemeOnly: checked("redaRedemeOnly"), currentAccount: checked("redaCurrentAccount")
      });
      if (result.status !== "calculated") {
        $("totalReda").textContent = result.totalLabel || "No elegible";
        $("statusReda").textContent = result.message || "No se cumplen los requisitos.";
        return;
      }
      $("totalReda").textContent = money(result.result);
      $("statusReda").textContent = result.message + " " + (result.startedCurrent ? "Inicio de actividad en 2027: pagos a cuenta cero. " : result.startedPrev ? "Volumen anualizado utilizado: " + money(result.volumeUsed) + ". " : "") + (result.note || "");
    } catch (error) {
      $("totalReda").textContent = "No calculado";
      $("statusReda").textContent = error instanceof Error ? error.message : "Error de cálculo.";
    } finally {
      busy(redaButton, false, "Comprobar REDA en servidor");
    }
  }, true);
});