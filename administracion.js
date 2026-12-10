(() => {
  "use strict";
  const URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
  const KEY = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
  const gate = document.getElementById("admin-gate");
  const dashboard = document.getElementById("admin-dashboard");
  const refresh = document.getElementById("admin-refresh");
  const identity = document.getElementById("admin-identity");
  let busy = false;

  function showGate(title, message, error = false) {
    dashboard.hidden = true;
    gate.hidden = false;
    gate.classList.toggle("admin-error", error);
    gate.innerHTML = "";
    const state = document.createElement("div");
    state.className = "admin-state";
    const heading = document.createElement("h2");
    heading.textContent = title;
    const detail = document.createElement("p");
    detail.textContent = message;
    state.append(heading, detail);
    if (error) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-primary";
      button.textContent = "Iniciar sesión";
      button.addEventListener("click", () => document.querySelector(".login-open")?.click());
      state.append(button);
    }
    gate.append(state);
  }

  async function getAccess() {
    const client = window.supabaseClient;
    if (!client) throw new Error("El servicio de autenticación todavía no está disponible.");
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (sessionError || !token) return { authenticated: false };
    const response = await fetch(URL + "/functions/v1/premium-access", {
      method: "GET",
      headers: { apikey: KEY, Authorization: "Bearer " + token },
      cache: "no-store",
      credentials: "omit"
    });
    if (!response.ok) throw new Error("El servidor no ha podido verificar los permisos administrativos.");
    const access = await response.json();
    if (access.authenticated !== true || !access.user_id) throw new Error("La respuesta de autorización no es válida.");
    return { authenticated: true, admin: access.admin === true, access };
  }

  async function countRows(client, table) {
    const { count, error } = await client.from(table).select("*", { count: "exact", head: true });
    if (error) return { value: null, reason: "No disponible por las políticas actuales" };
    return { value: Number.isFinite(count) ? count : 0, reason: "Consulta de solo lectura" };
  }

  function setMetric(name, result) {
    document.getElementById("metric-" + name).textContent = result.value === null ? "—" : result.value.toLocaleString("es-ES");
    document.getElementById("metric-" + name + "-note").textContent = result.reason;
  }

  async function loadDashboard() {
    if (busy) return;
    busy = true;
    refresh.disabled = true;
    try {
      const client = window.supabaseClient;
      const auth = await getAccess();
      if (!auth.authenticated) {
        identity.textContent = "Sesión no iniciada";
        showGate("Acceso privado", "Inicia sesión con una cuenta autorizada para consultar el panel.", true);
        return;
      }
      if (!auth.admin) {
        identity.textContent = "Acceso restringido";
        showGate("No tienes autorización administrativa", "El servidor no ha concedido permisos de administración a esta cuenta. No se ha consultado ningún dato de gestión.", true);
        return;
      }
      identity.textContent = "Sesión administrativa verificada";
      document.getElementById("security-auth").textContent = "Verificada";
      document.getElementById("security-admin").textContent = "Autorizado";
      document.getElementById("security-server").textContent = "Correcta";
      gate.hidden = true;
      dashboard.hidden = false;

      const [users, cases, messages, notices] = await Promise.all([
        countRows(client, "perfiles"),
        countRows(client, "expedientes"),
        countRows(client, "mensajes_cliente"),
        countRows(client, "avisos_cliente")
      ]);
      setMetric("users", users);
      setMetric("cases", cases);
      setMetric("messages", messages);
      setMetric("notices", notices);
      document.getElementById("admin-last-updated").textContent = "Actualizado: " + new Date().toLocaleString("es-ES");
    } catch (error) {
      identity.textContent = "Verificación no disponible";
      showGate("No se puede abrir el panel", error?.message || "Se ha producido un error de verificación.", true);
    } finally {
      busy = false;
      refresh.disabled = false;
    }
  }

  refresh.addEventListener("click", loadDashboard);
  window.addEventListener("itprf-auth-initialized", loadDashboard, { once: true });
  window.addEventListener("itprf-auth-ready", () => { if (!busy) loadDashboard(); });
  if (window.ITPRF_AUTH_INITIALIZED) loadDashboard();
})();