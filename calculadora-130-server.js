document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const $ = id => document.getElementById(id);
  const button = $("calc130");
  if (!button) return;
  const money = value => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(Number(value) || 0);
  const number = id => Number($(id)?.value ?? 0) || 0;
  const checked = id => $(id)?.checked === true;
  const total = $("total130"), resultBox = $("result130"), breakdown = $("break130"), status = $("status130");
  const turnoverStarted = $("turnoverStartedPrev130");
  const turnoverStartWrap = turnoverStarted?.closest(".tax-check");
  const turnoverAnnualizedWrap = $("turnoverAnnualizedWrap130");
  const updateTurnoverFields = () => {
    const is2027 = number("y130") >= 2027;
    if (turnoverStartWrap) turnoverStartWrap.hidden = !is2027;
    if (!is2027 && turnoverStarted) turnoverStarted.checked = false;
    if (turnoverAnnualizedWrap) turnoverAnnualizedWrap.hidden = !is2027 || !checked("turnoverStartedPrev130");
    resultBox.hidden = true;
  };
  $("y130")?.addEventListener("change", updateTurnoverFields);
  turnoverStarted?.addEventListener("change", updateTurnoverFields);
  $("turnoverAnnualized130")?.addEventListener("input", () => { resultBox.hidden = true; });


  // Fail closed: the old in-page calculation handler is intercepted below.
  button.disabled = false;
  button.textContent = "Calcular en servidor";
  updateTurnoverFields();

  button.addEventListener("click", async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const activity = $("type130").value, year = number("y130");
    const fields = ["y130","q130","withheld130","paid130","previous130","prevnet130","turnoverPrev130","retentionRatePrev130","home130","multipleActivities130"];
    if (activity === "direct") fields.push("income130","expenses130","extra130");
    else fields.push("agriIncome130","agriWithheld130");
    if (year >= 2027 && checked("turnoverStartedPrev130")) fields.push("turnoverAnnualized130");
    if (year >= 2027 && activity === "direct") fields.push("priorDifferential130","priorPaymentsTotal130");
    if (year >= 2027 && checked("autoSystem130")) fields.push("prevNetAuto130","avgRateAuto130");
    const invalid = fields.map($).find(input => !input || !input.checkValidity());
    if (invalid) { invalid.reportValidity(); return; }
    if (!window.supabaseClient && typeof supabaseClient === "undefined") {
      status.textContent = "No se ha podido iniciar la sesión. Recarga la página e inicia sesión con Premium.";
      resultBox.hidden = false;
      return;
    }
    button.disabled = true;
    button.textContent = "Verificando acceso y calculando…";
    resultBox.hidden = false;
    total.textContent = "—";
    breakdown.replaceChildren();
    status.textContent = "El servidor está verificando tu acceso Premium y calculando el Modelo 130.";
    try {
      const client = typeof supabaseClient !== "undefined" ? supabaseClient : window.supabaseClient;
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (sessionError || !token) throw new Error("Inicia sesión con tu cuenta Premium.");
      const payload = {
        year: number("y130"), quarter: number("q130"),
        activity: $("type130").value,
        multipleActivities: $("multipleActivities130").checked, method: $("method130").value,
        income: number("income130"), expenses: number("expenses130"), extra: number("extra130"),
        agriIncome: number("agriIncome130"), agriWithheld: number("agriWithheld130"),
        withheld: number("withheld130"), paid: number("paid130"),
        prevNet: number("prevnet130"), prevNetProvided: $("prevnet130").value.trim() !== "",
        turnover: number("turnoverPrev130"), turnoverStartedPrev: checked("turnoverStartedPrev130"),
        turnoverAnnualized: number("turnoverAnnualized130"), retentionRate: number("retentionRatePrev130"),
        home: number("home130"), previous: number("previous130"),
        professional: checked("professional130"), ceuta: checked("ceuta130"), palma: checked("palma130"),
        priorDifferential: number("priorDifferential130"),
        priorPaymentsTotal: number("priorPaymentsTotal130"),
        autoSystem: checked("autoSystem130"),
        prevNetAuto: number("prevNetAuto130"), avgRateAuto: number("avgRateAuto130"), ceutaAuto: checked("ceutaAuto130")
      };
      const response = await fetch(SUPABASE_URL + "/functions/v1/premium-modelo130-calculate", {
        method: "POST", mode: "cors", credentials: "omit", cache: "no-store",
        headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudo completar el cálculo.");
      if (data.status === "exempt" || data.status === "requirements_not_met") {
        total.textContent = data.totalLabel || "Revisar requisitos";
        status.textContent = data.message || "Comprueba los requisitos legales.";
        return;
      }
      if (data.status === "aeat_option") {
        total.textContent = money(data.amount);
        status.textContent = data.message;
        return;
      }
      if (data.status !== "calculated") throw new Error("Respuesta de cálculo no válida.");
      total.textContent = money(data.amount);
      const rows = [
        [$("type130").value === "direct" ? "Ingresos acumulados" : "Ingresos del trimestre", data.gross],
        [$("type130").value === "direct" ? "Rendimiento neto acumulado" : "Volumen de ingresos del trimestre", data.net],
        ["Porcentaje aplicado", Number(data.rate).toLocaleString("es-ES") + " %"],
        ["Gastos de difícil justificación estimados", data.difficult],
        ["Pago fraccionado tras ajustes territoriales", data.installment],
        ["Retenciones e ingresos a cuenta", data.withheld],
        ["Minoración por rendimiento neto anterior", data.lowIncomeReduction],
        ["Deducción por vivienda aplicada", data.homeApplied],
        ["Pagos fraccionados positivos anteriores aplicados", data.paid],
        ["Resultados negativos anteriores aplicados", data.previous],
        [number("q130") === 4 ? "Resultados negativos no aplicados al cierre (no trasladables)" : "Resultados negativos pendientes de compensar", data.previousRemaining]
      ];
      for (const [label, value] of rows) {
        const row = document.createElement("div");
        const name = document.createElement("span");
        const amount = document.createElement("strong");
        name.textContent = label;
        amount.textContent = typeof value === "string" ? value : money(value);
        row.append(name, amount);
        breakdown.append(row);
      }
      status.textContent = data.message + (data.turnoverAnnualizedUsed ? " Se ha utilizado la cifra de negocios anualizada que has indicado." : "") + (data.note ? " " + data.note : "");
    } catch (error) {
      total.textContent = "No calculado";
      status.textContent = error instanceof Error ? error.message : "Error de cálculo.";
    } finally {
      button.disabled = false;
      button.textContent = "Calcular en servidor";
    }
  }, true);
});