/* Asistente IA contextual de ITPRF Andalucía */
(() => {
  "use strict";
  if (document.getElementById("itprf-assistant")) return;
  const SUPABASE_URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
  const SUPABASE_ANON_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sZmRxZHJvcXR6cHRmamJnYmp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NzYxNzQsImV4cCI6MjExMjI1MjE3NH0.c5wV4estwbJLYdUs7WR5IZVoTr7pVEAcA6uVbM2FQJg";
  const PUBLISHABLE_KEY = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
  const page = location.pathname.split("/").pop() || "index.html";
  const title = document.querySelector("h1")?.textContent?.trim() || document.title;
  const headings = [...document.querySelectorAll("main h2, main h3")].slice(0, 24).map(x => x.textContent.trim()).filter(Boolean);
  const routes = [
    ["ITP de vehículos","calculadora.html"],["ITP de vivienda","calculadora-itp-viviendas.html"],
    ["IRPF · Modelo 100","irpf.html"],["Sociedades · Modelo 200","sociedades.html"],
    ["Sucesiones y Donaciones · 650, 660 y 651","sucesiones-donaciones.html"],
    ["Trámites agrarios","agraria.html"],["Extranjería","extranjeria.html"],
    ["Modelos online","modelos-online.html"],["Área Premium","premium.html"],
    ["Mi cuenta","cuenta.html"],["Servicios","servicios.html"],["Tarifas","tarifas.html"]
  ];
  const root = document.createElement("section");
  root.id = "itprf-assistant";
  root.innerHTML = `
    <button class="ia-launch" type="button" aria-expanded="false" aria-controls="ia-panel"><span aria-hidden="true">✦</span><span class="ia-launch-label">¿Necesitas ayuda?</span></button>
    <section class="ia-panel" id="ia-panel" role="dialog" aria-label="Asistente IA de ITPRF Andalucía" aria-modal="false" hidden>
      <header class="ia-head"><div><span class="ia-kicker">ITPRF ANDALUCÍA</span><strong>Asistente IA</strong><small>Te guía por la web y tus trámites</small></div><button class="ia-close" type="button" aria-label="Cerrar asistente">×</button></header>
      <div class="ia-context">Estás en: <strong></strong></div>
      <div class="ia-messages" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="ia-suggestions"><button type="button">¿Por dónde empiezo?</button><button type="button">Buscar un trámite</button><button type="button">¿Qué incluye Premium?</button></div>
      <form class="ia-form"><label class="ia-sr" for="ia-input">Escribe tu consulta</label><textarea id="ia-input" rows="2" maxlength="1600" placeholder="Escribe aquí tu pregunta…" required></textarea><button type="submit" aria-label="Enviar consulta">➤</button></form>
      <p class="ia-privacy">No introduzcas contraseñas, datos bancarios ni documentación personal. La orientación no sustituye el asesoramiento profesional.</p>
    </section>`;
  document.body.append(root);
  const panel = root.querySelector(".ia-panel"), launch = root.querySelector(".ia-launch");
  const messages = root.querySelector(".ia-messages"), form = root.querySelector(".ia-form"), input = root.querySelector("#ia-input");
  root.querySelector(".ia-context strong").textContent = title;
  const history = [];
  let busy = false;
  const addMessage = (role, text) => {
    const item = document.createElement("article");
    item.className = "ia-message " + (role === "user" ? "ia-user" : "ia-bot");
    const label = document.createElement("span"); label.className = "ia-message-label"; label.textContent = role === "user" ? "Tú" : "Asistente";
    const body = document.createElement("div"); body.className = "ia-message-text"; body.textContent = text;
    item.append(label, body); messages.append(item); messages.scrollTop = messages.scrollHeight; return item;
  };
  const open = () => { panel.hidden = false; launch.setAttribute("aria-expanded","true"); input.focus(); };
  const close = () => { panel.hidden = true; launch.setAttribute("aria-expanded","false"); launch.focus(); };
  launch.addEventListener("click", () => panel.hidden ? open() : close());
  root.querySelector(".ia-close").addEventListener("click", close);
  root.querySelectorAll(".ia-suggestions button").forEach(b => b.addEventListener("click", () => { input.value = b.textContent; form.requestSubmit(); }));
  addMessage("assistant", "¡Hola! Soy el asistente de ITPRF Andalucía. Puedo orientarte por la web, explicarte qué trámite corresponde y acompañarte paso a paso. ¿Qué necesitas resolver?");
  const send = async text => {
    if (busy || !text.trim()) return;
    busy = true; input.disabled = true; form.querySelector("button").disabled = true;
    addMessage("user", text);
    const waiting = addMessage("assistant", "Estoy revisando tu consulta…");
    history.push({role:"user",content:text});
    try {
      const response = await fetch(SUPABASE_URL + "/functions/v1/itprf-site-assistant", {
        method:"POST",
        headers:{"Content-Type":"application/json","apikey":PUBLISHABLE_KEY,"Authorization":"Bearer " + SUPABASE_ANON_JWT},
        body:JSON.stringify({message:text,history:history.slice(-8),page:{path:page,title,headings,routes}})
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || (response.status === 401 ? "No se ha podido validar la conexión del asistente." : "El asistente no está disponible en este momento."));
      const answer = String(data.answer || "").trim();
      if (!answer) throw new Error("No he recibido una respuesta. Inténtalo de nuevo.");
      waiting.querySelector(".ia-message-text").textContent = answer;
      history.push({role:"assistant",content:answer});
    } catch (error) {
      waiting.querySelector(".ia-message-text").textContent = error.message || "No se ha podido conectar. Inténtalo de nuevo más tarde.";
    } finally {
      busy = false; input.disabled = false; form.querySelector("button").disabled = false; input.focus();
    }
  };
  form.addEventListener("submit", event => { event.preventDefault(); const text=input.value.trim(); if(!text)return; input.value=""; send(text); });
})();
