/* Asistente IA contextual de ITPRF Andalucía */
(() => {
  "use strict";
  if (document.getElementById("itprf-assistant")) return;
  const SUPABASE_URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
  const page = location.pathname.split("/").pop() || "index.html";
  const title = document.querySelector("h1")?.textContent?.trim() || document.title;
  const headings = [...document.querySelectorAll("main h2, main h3")].slice(0, 24).map(x => x.textContent.trim()).filter(Boolean);
  const visibleContent = (document.querySelector("main")?.innerText || document.body.innerText || "").replace(/\s+/g, " ").slice(0, 2600);
  const routes = [
    ["ITP de vehículos","calculadora.html"],["ITP de vivienda","calculadora-itp-viviendas.html"],["Tramitación ITP","tramitacion-itp.html"],
    ["IRPF · Modelo 100","irpf.html"],["Tramitación IRPF","tramitacion-irpf.html"],["Sociedades · Modelo 200","sociedades.html"],["Simulador Sociedades","calculadora-sociedades.html"],
    ["Sucesiones y Donaciones · 650, 660 y 651","sucesiones-donaciones.html"],
    ["Trámites agrarios","agraria.html"],["Extranjería","extranjeria.html"],
    ["Modelo 130","calculadora-130.html"],["Modelo 202","calculadora-202.html"],["Modelo 303","calculadora-303.html"],["Módulos","calculadora-modulos.html"],["Modelos online","modelos-online.html"],["Área Premium","premium.html"],
    ["Mi cuenta","cuenta.html"],["Servicios","servicios.html"],["Tarifas","tarifas.html"]
  ];
  const root = document.createElement("section");
  root.id = "itprf-assistant";
  root.style.setProperty("position","fixed","important");
  root.style.setProperty("left","16px","important");
  root.style.setProperty("right","auto","important");
  root.style.setProperty("bottom","18px","important");
  root.style.setProperty("z-index","1201","important");
  root.innerHTML = `
    <button class="ia-launch" type="button" aria-expanded="false" aria-controls="ia-panel"><span aria-hidden="true">✦</span><span class="ia-launch-label">¿Necesitas ayuda?</span></button>
    <section class="ia-panel" id="ia-panel" role="dialog" aria-label="Asistente IA de ITPRF Andalucía" aria-modal="false" hidden>
      <header class="ia-head"><div><span class="ia-kicker">ITPRF ANDALUCÍA</span><strong>Asistente IA</strong><small>Te guía por la web y tus trámites</small></div><button class="ia-close" type="button" aria-label="Cerrar asistente">×</button></header>
      <div class="ia-context">Estás en: <strong></strong></div>
      <div class="ia-messages" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="ia-suggestions"><button type="button">¿Por dónde empiezo?</button><button type="button">Buscar un trámite</button><button type="button">¿Qué incluye Premium?</button></div>
      <form class="ia-form"><label class="ia-sr" for="ia-input">Escribe tu consulta</label><textarea id="ia-input" rows="2" maxlength="2000" placeholder="Cuéntame tu duda tributaria o el problema que tienes…" required></textarea><button type="submit" aria-label="Enviar consulta">➤</button></form>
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
    const body = document.createElement("div"); body.className = "ia-message-text";
    const urlPattern = /https:\/\/[^\s)<>]+/g;
    let last = 0, match;
    while ((match = urlPattern.exec(text)) !== null) {
      body.append(document.createTextNode(text.slice(last, match.index)));
      try {
        const url = new URL(match[0]);
        if (url.protocol === "https:") {
          const link = document.createElement("a"); link.href = url.href; link.textContent = match[0]; link.target = "_blank"; link.rel = "noopener noreferrer"; body.append(link);
        } else body.append(document.createTextNode(match[0]));
      } catch { body.append(document.createTextNode(match[0])); }
      last = match.index + match[0].length;
    }
    body.append(document.createTextNode(text.slice(last)));
    item.append(label, body); messages.append(item); messages.scrollTop = messages.scrollHeight; return item;
  };
  const setMessageText = (node, text) => {
    node.replaceChildren();
    const urlPattern = /https:\/\/[^\s)<>]+/g;
    let last = 0, match;
    while ((match = urlPattern.exec(text)) !== null) {
      node.append(document.createTextNode(text.slice(last, match.index)));
      try {
        const url = new URL(match[0]);
        if (url.protocol === "https:") {
          const link = document.createElement("a"); link.href = url.href; link.textContent = match[0]; link.target = "_blank"; link.rel = "noopener noreferrer"; node.append(link);
        } else node.append(document.createTextNode(match[0]));
      } catch { node.append(document.createTextNode(match[0])); }
      last = match.index + match[0].length;
    }
    node.append(document.createTextNode(text.slice(last)));
  };
  const open = () => { panel.hidden = false; launch.setAttribute("aria-expanded","true"); input.focus(); };
  const close = () => { panel.hidden = true; launch.setAttribute("aria-expanded","false"); launch.focus(); };
  launch.addEventListener("click", () => panel.hidden ? open() : close());
  root.querySelector(".ia-close").addEventListener("click", close);
  root.querySelectorAll(".ia-suggestions button").forEach(b => b.addEventListener("click", () => { input.value = b.textContent; form.requestSubmit(); }));
  addMessage("assistant", "¡Hola! Soy el asistente de ITPRF Andalucía. Puedo ayudarte con preguntas frecuentes, orientarte por la web y localizar los trámites y servicios que necesitas. Si tu consulta requiere un estudio individual, te indicaré cómo contactar con nosotros.");
  const send = async text => {
    if (busy || !text.trim()) return;
    busy = true; input.disabled = true; form.querySelector("button").disabled = true;
    addMessage("user", text);
    const waiting = addMessage("assistant", "Estoy revisando tu consulta…");
    const previousHistory = history.slice(-8);
    history.push({role:"user",content:text});
    let requestTimeout;
    try {
      const controller = new AbortController(); requestTimeout = setTimeout(() => controller.abort(), 45000);
      const response = await fetch(SUPABASE_URL + "/functions/v1/itprf-site-assistant", {
        method:"POST",
        headers:{"Content-Type":"application/json","apikey":PUBLISHABLE_KEY},
        body:JSON.stringify({message:text,history:previousHistory,page:{path:page,title,headings,visibleContent,routes}}), signal:controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || (response.status === 401 ? "No se ha podido validar la conexión del asistente." : "El asistente no está disponible en este momento."));
      const answer = String(data.answer || "").trim();
      if (!answer) throw new Error("No he recibido una respuesta. Inténtalo de nuevo.");
      setMessageText(waiting.querySelector(".ia-message-text"), answer);
      history.push({role:"assistant",content:answer});
    } catch (error) {
      waiting.querySelector(".ia-message-text").textContent = error.name === "AbortError" ? "La consulta está tardando demasiado. Inténtalo de nuevo con una pregunta más concreta." : (error.message || "No se ha podido conectar. Inténtalo de nuevo más tarde.");
    } finally {
      clearTimeout(requestTimeout);
      busy = false; input.disabled = false; form.querySelector("button").disabled = false; input.focus();
    }
  };
  form.addEventListener("submit", event => { event.preventDefault(); const text=input.value.trim(); if(!text)return; input.value=""; send(text); });
})();
