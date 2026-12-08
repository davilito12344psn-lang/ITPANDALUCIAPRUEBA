document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const main = document.querySelector("main");
  if (!main || document.getElementById("tax-normative-watch")) return;
  const box = document.createElement("section");
  box.id = "tax-normative-watch";
  box.setAttribute("aria-live", "polite");
  box.style.cssText = "margin:18px auto;padding:16px 18px;border:1px solid #b8cbd1;border-left:5px solid #1d6575;border-radius:12px;background:#f2f7f8;color:#183746;line-height:1.5";
  box.innerHTML = '<strong>Vigilancia normativa diaria · calculadoras fiscales</strong><p id="tax-normative-watch-status" style="margin:6px 0">Consultando la última revisión del BOE…</p><small>El sistema detecta posibles cambios en normativa estatal de IVA, IRPF, Sociedades, ITP/AJD y Sucesiones y Donaciones. Las alertas requieren revisión antes de modificar fórmulas. Este indicador no certifica que cada calculadora esté auditada para el ejercicio vigente. No se publican cambios fiscales automáticamente ni se garantiza aquí la revisión de normativa autonómica.</small>';
  const header = document.querySelector("header.navbar, nav.navbar");
  if (header?.parentNode) header.insertAdjacentElement("afterend", box);
  else main.insertAdjacentElement("afterbegin", box);
  const statusNode = document.getElementById("tax-normative-watch-status");
  const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sZmRxZHJvcXR6cHRmamJnYmp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NzYxNzQsImV4cCI6MjExMjI1MjE3NH0.c5wV4estwbJLYdUs7WR5IZVoTr7pVEAcA6uVbM2FQJg";
  fetch("https://mlfdqdroqtzptfjbgbjt.supabase.co/rest/v1/rpc/modelo303_normative_status", {
    method: "POST",
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: "{}",
    cache: "no-store"
  }).then(response => {
    if (!response.ok) throw new Error("status unavailable");
    return response.json();
  }).then(status => {
    if (!status?.last_checked_at) {
      statusNode.textContent = "Vigilancia programada; todavía no hay una revisión registrada.";
      return;
    }
    const date = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Madrid" }).format(new Date(status.last_checked_at));
    const pending = Number(status.pending_review_count) || 0;
    statusNode.textContent = status.last_status === "error"
      ? "Última consulta del BOE con error (" + date + "). Se volverá a intentar en la siguiente ejecución."
      : "Última consulta completada: " + date + ". Disposiciones examinadas: " + (Number(status.documents_scanned) || 0) + ". Coincidencias pendientes de revisión: " + pending + ".";
  }).catch(() => {
    statusNode.textContent = "No se pudo consultar el estado ahora. La revisión diaria está programada en el servidor.";
  });
});
