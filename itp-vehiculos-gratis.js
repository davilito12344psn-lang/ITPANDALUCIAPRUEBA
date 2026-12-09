document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const button = $("free-run"), output = $("free-output");
  if (!button || !output) return;
  const amount = (id) => {
    const raw = $(id)?.value ?? "";
    if (raw.trim() === "") return 0;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : NaN;
  };
  const money = (value) => value.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
  button.addEventListener("click", () => {
    const price = amount("free-price"), table = amount("free-table"), declared = amount("free-declared"), cvf = amount("free-cvf");
    if ([price, table, declared, cvf].some(Number.isNaN) || Math.max(price, table, declared) <= 0) {
      output.textContent = "Introduce al menos uno de estos importes: precio del contrato, valor fiscal oficial o valor declarado. Comprueba que no sean negativos.";
      return;
    }
    const base = Math.max(price, table, declared);
    const kind = $("free-class").value;
    const environment = $("free-environment").value;
    const zeroEmission = environment === "cero" && ["turismo", "motocicleta"].includes(kind);
    const highPower = ["turismo", "todoterreno"].includes(kind) && cvf > 15;
    const rate = zeroEmission ? 0.01 : highPower ? 0.08 : 0.04;
    const reasons = zeroEmission
      ? "1 % por vehículo de turismo, ciclomotor o motocicleta con distintivo oficial 0 emisiones."
      : highPower
        ? "8 % por turismo o todoterreno con potencia fiscal superior a 15 CVF."
        : "4 % tipo general para bienes muebles.";
    const warnings = [];
    if (!table) warnings.push("No has introducido el valor fiscal oficial de ATRIAN/tablas: la base podría ser superior.");
    if (!zeroEmission && ["turismo", "todoterreno"].includes(kind) && cvf <= 0) warnings.push("Falta la potencia fiscal CVF; no se puede descartar que corresponda el 8 %.");
    if (kind === "motocicleta" && environment === "cero") warnings.push("Asegúrate de que el distintivo 0 emisiones sea el oficial de la DGT.");
    output.textContent = "Base estimada: " + money(base) + " · Tipo: " + (rate * 100).toLocaleString("es-ES") + " % · Cuota estimada: " + money(Math.round(base * rate * 100) / 100) + ". " + reasons + (warnings.length ? " Comprobaciones pendientes: " + warnings.join(" ") : " Verifica los datos en ATRIAN antes de presentar el modelo 621.");
  });
});
