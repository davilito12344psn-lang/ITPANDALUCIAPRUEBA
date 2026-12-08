document.addEventListener("DOMContentLoaded", () => {
  const base = document.getElementById("soc-base"), prepaid = document.getElementById("soc-prepaid");
  const rate = document.getElementById("soc-rate"), gross = document.getElementById("soc-gross");
  const net = document.getElementById("soc-net"), detail = document.getElementById("soc-rate-detail");
  const breakdown = document.getElementById("soc-breakdown"), netLabel = document.getElementById("soc-net-label");
  const button = document.getElementById("soc-calculate"), reset = document.getElementById("soc-reset");
  if (!base || !prepaid || !rate || !button) return;
  const money = n => new Intl.NumberFormat("es-ES", {style:"currency",currency:"EUR"}).format(n);
  const calculate = async () => {
    const b = Number(base.value), p = Number(prepaid.value);
    if (!Number.isFinite(b) || b < 0 || !Number.isFinite(p) || p < 0 || b > 100000000 || p > 100000000) {
      breakdown.textContent = "Introduce importes válidos entre 0 y 100.000.000 €."; return;
    }
    if (!supabaseClient) { breakdown.textContent = "Inicia sesión con una cuenta Premium para continuar."; return; }
    button.disabled = true; button.textContent = "Verificando Premium y calculando…";
    breakdown.textContent = "El servidor está verificando la suscripción y calculando la cuota.";
    try {
      const {data: sessionData, error: sessionError} = await supabaseClient.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (sessionError || !token) throw new Error("Inicia sesión con una cuenta Premium para continuar.");
      const response = await fetch(SUPABASE_URL + "/functions/v1/premium-sociedades-calculate", {
        method:"POST", mode:"cors", credentials:"omit", cache:"no-store",
        headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+token},
        body:JSON.stringify({base:b,prepaid:p,rateType:rate.value})
      });
      const result = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(result.error || "No se pudo completar el cálculo en el servidor.");
      if (result.status !== "calculated") throw new Error("El servidor no ha devuelto un cálculo válido.");
      gross.textContent = money(Number(result.gross)); net.textContent = money(Number(result.balance));
      detail.textContent = result.rateLabel || "Tipo seleccionado";
      netLabel.textContent = Number(result.balance) >= 0 ? "Saldo orientativo después de pagos a cuenta" : "Los pagos a cuenta introducidos superan la cuota íntegra estimada.";
      breakdown.textContent = result.note || "Estimación simplificada calculada en servidor.";
      if (result.rateType === "micro") breakdown.textContent += " Tramo 19 %: " + money(Number(result.firstTranche)) + " · Tramo 21 %: " + money(Number(result.secondTranche)) + ".";
    } catch (error) {
      breakdown.textContent = error instanceof Error ? error.message : "No se pudo calcular. Vuelve a iniciar sesión.";
    } finally { button.disabled = false; button.textContent = "Calcular estimación"; }
  };
  button.addEventListener("click", calculate);
  reset?.addEventListener("click", () => {
    base.value="0"; prepaid.value="0"; rate.value="general"; gross.textContent=money(0); net.textContent=money(0);
    detail.textContent="Tipo general · 25 %"; breakdown.textContent=""; netLabel.textContent="Importe orientativo pendiente";
  });
});
