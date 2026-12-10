(() => {
  "use strict";
  const URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
  const KEY = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
  const gate = document.getElementById("admin-gate");
  const dashboard = document.getElementById("admin-dashboard");
  const refresh = document.getElementById("admin-refresh");
  const identity = document.getElementById("admin-identity");
  let busy = false;
  let usersCache = [];
  let usersNextPage = null;

  function showGate(title, message, error = false) {
    dashboard.hidden = true;
    gate.hidden = false;
    gate.classList.toggle("admin-error", error);
    gate.replaceChildren();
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

  async function getSessionToken() {
    const client = window.supabaseClient;
    if (!client) throw new Error("El servicio de autenticación todavía no está disponible.");
    const { data, error } = await client.auth.getSession();
    if (error || !data?.session?.access_token) throw new Error("Inicia sesión para continuar.");
    return data.session.access_token;
  }

  async function getAccess() {
    const token = await getSessionToken();
    const response = await fetch(URL + "/functions/v1/premium-access", {
      method: "GET",
      headers: { apikey: KEY, Authorization: "Bearer " + token },
      cache: "no-store",
      credentials: "omit"
    });
    if (!response.ok) throw new Error("El servidor no ha podido verificar los permisos administrativos.");
    const access = await response.json();
    if (access.authenticated !== true || !access.user_id) throw new Error("La respuesta de autorización no es válida.");
    return { authenticated: true, admin: access.admin === true, creator: access.creator === true, access };
  }

  async function api(action, extra = {}) {
    const token = await getSessionToken();
    const response = await fetch(URL + "/functions/v1/admin-moderation", {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
      cache: "no-store",
      credentials: "omit"
    });
    let result;
    try { result = await response.json(); } catch (_) { throw new Error("Respuesta no válida del servidor."); }
    if (!response.ok || result.success !== true) throw new Error(result.error || "No se pudo completar la operación.");
    return result;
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
  function formatDate(value) {
    if (!value) return "Sin fecha";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Fecha no disponible" : date.toLocaleString("es-ES");
  }
  function emptyMessage(container, message) {
    const p = document.createElement("p");
    p.className = "admin-empty";
    p.textContent = message;
    container.replaceChildren(p);
  }
  function addText(parent, tag, text, className = "") {
    const node = document.createElement(tag);
    node.textContent = text ?? "";
    if (className) node.className = className;
    parent.append(node);
    return node;
  }

  async function loadUsers(append = false) {
    const container = document.getElementById("mod-users-list");
    if (!append) {
      usersCache = [];
      usersNextPage = null;
      emptyMessage(container, "Consultando cuentas…");
    }
    try {
      const result = await api("list_users", { page: append && usersNextPage ? usersNextPage : 1, perPage: 100 });
      usersCache = append ? usersCache.concat(result.users || []) : (result.users || []);
      usersNextPage = result.next_page || null;
      renderUsers();
    } catch (error) { if (!append) emptyMessage(container, error.message); else alert(error.message); }
  }

  function renderUsers() {
    const container = document.getElementById("mod-users-list");
    const filter = (document.getElementById("mod-user-filter").value || "").trim().toLowerCase();
    const rows = usersCache.filter((u) => !filter || u.email.toLowerCase().includes(filter) || u.id.toLowerCase().includes(filter));
    if (!rows.length) return emptyMessage(container, "No hay usuarios que coincidan con el filtro.");
    container.replaceChildren();
    for (const user of rows) {
      const row = document.createElement("article");
      row.className = "admin-data-row";
      const main = document.createElement("div");
      main.className = "admin-data-main";
      const role = user.is_creator ? "CREADOR" : user.is_admin ? "ADMINISTRADOR" : user.level === "premium" ? "CLIENTE PREMIUM" : "CLIENTE";
      addText(main, "strong", user.email || user.id);
      addText(main, "small", role + " · " + user.id);
      const activeSuspension = user.suspension && (user.suspension.suspension_type === "permanent" || (user.suspension.ends_at && new Date(user.suspension.ends_at) > new Date()));
      addText(main, "small", activeSuspension
        ? (user.suspension.suspension_type === "permanent" ? "Expulsión permanente" : "Suspendido hasta " + formatDate(user.suspension.ends_at)) + " · " + user.suspension.reason
        : user.banned_until ? "Bloqueo de acceso hasta " + formatDate(user.banned_until) : "Cuenta sin suspensión activa");
      row.append(main);
      const actions = document.createElement("div");
      actions.className = "admin-row-actions";
      if (user.is_creator) {
        addText(actions, "span", "Cuenta protegida", "admin-state-note");
      } else if (activeSuspension || user.banned_until) {
        const lift = document.createElement("button");
        lift.type = "button";
        lift.className = "admin-mini-btn";
        lift.textContent = "Restaurar acceso";
        lift.addEventListener("click", async () => {
          if (!confirm("¿Restaurar el acceso de esta cuenta? La operación quedará registrada.")) return;
          lift.disabled = true;
          try {
            await api("lift_suspension", { userId: user.id, reason: "Restauración autorizada desde el panel administrativo." });
            await loadUsers();
            await loadAudit();
            alert("Acceso restaurado.");
          } catch (error) { alert(error.message); lift.disabled = false; }
        });
        actions.append(lift);
      } else {
        const duration = document.createElement("select");
        duration.setAttribute("aria-label", "Duración de la suspensión");
        for (const [value, label] of [["1","1 hora"],["24","24 horas"],["168","7 días"],["720","30 días"],["2160","90 días"],["8760","365 días"]]) {
          const option = document.createElement("option"); option.value = value; option.textContent = label; duration.append(option);
        }
        const temporary = document.createElement("button");
        temporary.type = "button"; temporary.className = "admin-mini-btn"; temporary.textContent = "Suspender";
        temporary.addEventListener("click", async () => {
          const reason = document.getElementById("mod-reason").value.trim();
          if (reason.length < 5) return alert("Escriba un motivo de al menos 5 caracteres.");
          if (!confirm("¿Suspender temporalmente esta cuenta durante " + duration.selectedOptions[0].textContent + "?")) return;
          temporary.disabled = true;
          try {
            await api("suspend_user", { userId: user.id, kind: "temporary", durationHours: Number(duration.value), reason });
            await loadUsers(); await loadAudit(); alert("Cuenta suspendida temporalmente.");
          } catch (error) { alert(error.message); temporary.disabled = false; }
        });
        const permanent = document.createElement("button");
        permanent.type = "button"; permanent.className = "admin-mini-btn danger"; permanent.textContent = "Expulsión permanente";
        permanent.addEventListener("click", async () => {
          const reason = document.getElementById("mod-reason").value.trim();
          if (reason.length < 5) return alert("Escriba un motivo de al menos 5 caracteres.");
          if (!confirm("ATENCIÓN: la cuenta quedará bloqueada permanentemente, sin borrar sus datos. ¿Desea continuar?")) return;
          permanent.disabled = true;
          try {
            await api("suspend_user", { userId: user.id, kind: "permanent", reason });
            await loadUsers(); await loadAudit(); alert("Expulsión permanente aplicada.");
          } catch (error) { alert(error.message); permanent.disabled = false; }
        });
        actions.append(duration, temporary, permanent);
      }
      row.append(actions);
      container.append(row);
    }
    if (usersNextPage) {
      const more = document.createElement("button");
      more.type = "button"; more.className = "admin-mini-btn";
      more.textContent = "Cargar los siguientes 100 usuarios";
      more.addEventListener("click", () => loadUsers(true));
      container.append(more);
    }
  }

  async function loadStorageStatus() {
    const container = document.getElementById("storage-bucket-status");
    try {
      const result = await api("get_storage_status");
      container.replaceChildren();
      for (const bucket of result.buckets || []) {
        const card = document.createElement("article"); card.className = "admin-bucket";
        addText(card, "strong", bucket.bucket_id === "immigration-case-documents" ? "Documentos de expedientes" : "Documentos Premium");
        addText(card, "small", bucket.available ? "Historial de versiones: " + bucket.versioning_status : "Almacén no disponible");
        if (bucket.available && bucket.versioning_status !== "ENABLED") {
          const button = document.createElement("button"); button.type = "button"; button.className = "admin-mini-btn";
          button.textContent = "Activar historial de versiones";
          button.addEventListener("click", async () => {
            if (!confirm("Activar el historial es una configuración del almacén. Solo protege archivos eliminados o sobrescritos desde ese momento y aumenta el almacenamiento utilizado. ¿Confirmar?")) return;
            button.disabled = true;
            try {
              await api("enable_versioning", { bucketId: bucket.bucket_id });
              await loadStorageStatus();
              alert("Historial de versiones activado.");
            } catch (error) { alert(error.message); button.disabled = false; }
          });
          card.append(button);
        } else if (bucket.versioning_status === "ENABLED") addText(card, "small", "Protección de nuevas versiones activa.");
        container.append(card);
      }
    } catch (error) { emptyMessage(container, error.message); }
  }

  async function searchVersions() {
    const container = document.getElementById("recovery-results");
    const bucketId = document.getElementById("recovery-bucket").value;
    const prefix = document.getElementById("recovery-prefix").value.trim();
    emptyMessage(container, "Buscando versiones…");
    try {
      const result = await api("list_versions", { bucketId, prefix });
      if (!result.versioning_enabled) return emptyMessage(container, "El historial de versiones no está activado en este almacén. Actívelo primero para proteger los próximos cambios.");
      if (!result.files?.length) return emptyMessage(container, "No se encontraron versiones archivadas con esa ruta. Las eliminaciones anteriores a la activación del historial no se pueden recuperar desde Storage.");
      container.replaceChildren();
      for (const file of result.files) {
        const row = document.createElement("article"); row.className = "admin-data-row";
        const main = document.createElement("div"); main.className = "admin-data-main";
        addText(main, "strong", file.name);
        addText(main, "small", (file.is_delete_marker ? "Marca de eliminación" : "Versión archivada") + " · ID: " + (file.version || "no disponible"));
        addText(main, "small", "Archivado: " + formatDate(file.archived_at || file.created_at) + (file.metadata?.size ? " · " + Number(file.metadata.size).toLocaleString("es-ES") + " bytes" : ""));
        row.append(main);
        if (file.version) {
          const button = document.createElement("button"); button.type = "button"; button.className = "admin-mini-btn";
          button.textContent = file.is_delete_marker ? "Deshacer eliminación" : "Restaurar esta versión";
          button.addEventListener("click", async () => {
            const message = file.is_delete_marker ? "¿Retirar la marca de eliminación y recuperar la versión anterior?" : "¿Restaurar esta versión del archivo? La versión seleccionada se promoverá a actual.";
            if (!confirm(message)) return;
            button.disabled = true;
            try {
              await api("restore_file", { bucketId, path: file.name, versionId: file.version });
              await searchVersions(); await loadAudit(); alert("Operación de recuperación completada.");
            } catch (error) { alert(error.message); button.disabled = false; }
          });
          row.append(button);
        }
        container.append(row);
      }
    } catch (error) { emptyMessage(container, error.message); }
  }

  async function loadAudit() {
    const container = document.getElementById("mod-audit-list");
    emptyMessage(container, "Consultando registro de auditoría…");
    try {
      const result = await api("list_audit");
      if (!result.events?.length) return emptyMessage(container, "Todavía no hay eventos de moderación o recuperación.");
      container.replaceChildren();
      for (const event of result.events) {
        const row = document.createElement("article"); row.className = "admin-data-row admin-audit-event";
        addText(row, "time", formatDate(event.created_at));
        const main = document.createElement("div"); main.className = "admin-data-main";
        addText(main, "strong", event.event_type.replaceAll("_", " "));
        addText(main, "small", "Actor: " + (event.actor_user_id || "Sistema") + " · Destino: " + (event.target_user_id || "Archivo/almacén"));
        if (event.reason) addText(main, "small", event.reason);
        if (event.details?.bucket_id) addText(main, "small", "Almacén: " + event.details.bucket_id + (event.details.path ? " · Archivo: " + event.details.path : ""));
        row.append(main); container.append(row);
      }
    } catch (error) { emptyMessage(container, error.message); }
  }

  async function activityApi(action, extra = {}) {
    const token = await getSessionToken();
    const response = await fetch(URL + "/functions/v1/site-activity", {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
      cache: "no-store",
      credentials: "omit"
    });
    let result;
    try { result = await response.json(); } catch (_) { throw new Error("Respuesta no válida del registro de actividad."); }
    if (!response.ok || result.success !== true) throw new Error(result.error || "No se pudo consultar la actividad.");
    return result;
  }

  async function creatorApi(action, extra = {}) {
    const token = await getSessionToken();
    const response = await fetch(URL + "/functions/v1/owner-dashboard", {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
      cache: "no-store",
      credentials: "omit"
    });
    let result;
    try { result = await response.json(); } catch (_) { throw new Error("Respuesta no válida del panel del creador."); }
    if (!response.ok || result.success !== true) throw new Error(result.error || "No se pudo consultar el panel del creador.");
    return result;
  }

  let creatorUsers = [];
  let creatorUsersPage = 1;
  let creatorUsersNextPage = null;
  function renderCreatorUsers() {
    const tbody = document.getElementById("creator-users-rows");
    const filter = (document.getElementById("creator-user-filter").value || "").trim().toLowerCase();
    const rows = creatorUsers.filter(u => [u.email,u.rank,u.plan].join(" ").toLowerCase().includes(filter));
    tbody.replaceChildren();
    if (!rows.length) {
      const tr = document.createElement("tr"), td = document.createElement("td");
      td.colSpan = 5; td.textContent = "No hay usuarios que coincidan con la búsqueda."; tr.append(td); tbody.append(tr); return;
    }
    for (const user of rows) {
      const tr = document.createElement("tr");
      for (const value of [user.email, formatDate(user.created_at), user.rank, user.plan, user.last_sign_in_at ? formatDate(user.last_sign_in_at) : "Nunca"]) {
        const td = document.createElement("td"); td.textContent = value || "No disponible"; tr.append(td);
      }
      tbody.append(tr);
    }
  }

  async function loadCreatorUsers(page = 1) {
    const tbody = document.getElementById("creator-users-rows");
    tbody.innerHTML = '<tr><td colspan="5">Consultando usuarios…</td></tr>';
    try {
      const result = await creatorApi("users", { page, perPage: 100 });
      creatorUsersPage = page;
      creatorUsers = result.users || [];
      creatorUsersNextPage = result.next_page || null;
      document.getElementById("creator-users-total").textContent = "Página " + page + " · " + creatorUsers.length + " usuarios";
      renderCreatorUsers();
      const pagination = document.getElementById("creator-users-pagination");
      pagination.replaceChildren();
      if (page > 1) {
        const prev = document.createElement("button"); prev.type = "button"; prev.className = "admin-mini-btn"; prev.textContent = "Anterior";
        prev.addEventListener("click", () => loadCreatorUsers(page - 1)); pagination.append(prev);
      }
      if (creatorUsersNextPage) {
        const next = document.createElement("button"); next.type = "button"; next.className = "admin-mini-btn"; next.textContent = "Siguientes 100";
        next.addEventListener("click", () => loadCreatorUsers(creatorUsersNextPage)); pagination.append(next);
      }
    } catch (error) {
      tbody.innerHTML = ""; const tr = document.createElement("tr"), td = document.createElement("td");
      td.colSpan = 5; td.textContent = error.message; tr.append(td); tbody.append(tr);
    }
  }

  async function loadCreatorOverview() {
    const section = document.getElementById("creator-overview");
    if (!section || section.hidden) return;
    try {
      const result = await creatorApi("overview");
      document.getElementById("creator-total-users").textContent = Number(result.total_users || 0).toLocaleString("es-ES");
      document.getElementById("creator-visitors-today").textContent = Number(result.visitors_today || 0).toLocaleString("es-ES");
      document.getElementById("creator-professional-count").textContent = Number(result.rank_counts?.profesional || 0).toLocaleString("es-ES");
      document.getElementById("creator-premium-count").textContent = Number(result.rank_counts?.premium || 0).toLocaleString("es-ES");
      const breakdown = document.getElementById("creator-rank-breakdown");
      breakdown.replaceChildren();
      const labels = [["propietario","Propietario"],["administrador","Administrador"],["profesional","Profesional"],["premium","Premium"],["cliente","Cliente"],["usuario","Usuario"]];
      for (const [key,label] of labels) {
        const row = document.createElement("div"); row.className = "creator-rank-row";
        const name = document.createElement("span"); name.textContent = label;
        const count = document.createElement("strong"); count.textContent = Number(result.rank_counts?.[key] || 0).toLocaleString("es-ES");
        row.append(name,count); breakdown.append(row);
      }
      const chart = document.getElementById("creator-visitors-chart");
      chart.replaceChildren();
      const series = result.visitor_series || [];
      const max = Math.max(1, ...series.map(x => Number(x.visitors) || 0));
      for (const item of series) {
        const col = document.createElement("div"); col.className = "creator-chart-column";
        const bar = document.createElement("div"); bar.className = "creator-chart-bar";
        const value = Number(item.visitors) || 0;
        bar.style.height = Math.max(3, value / max * 100) + "%";
        bar.title = item.date + ": " + value + " sesiones";
        const label = document.createElement("small"); label.textContent = item.date.slice(8,10) + "/" + item.date.slice(5,7);
        col.append(bar,label); chart.append(col);
      }
      if (!series.length) emptyMessage(chart, "Todavía no hay sesiones de visita registradas.");
    } catch (error) {
      emptyMessage(document.getElementById("creator-visitors-chart"), error.message);
    }
  }

  async function loadActivity() {
    const container = document.getElementById("site-activity-list");
    if (!container) return;
    emptyMessage(container, "Consultando actividad de la web…");
    try {
      const result = await activityApi("list", {
        days: Number(document.getElementById("activity-days").value || 7),
        eventType: document.getElementById("activity-type").value || null,
        limit: 150,
        offset: 0
      });
      const summary = result.summary || {};
      document.getElementById("activity-events-24").textContent = Number(summary.events_24h || 0).toLocaleString("es-ES");
      document.getElementById("activity-logins-24").textContent = Number(summary.logins_24h || 0).toLocaleString("es-ES");
      document.getElementById("activity-views-24").textContent = Number(summary.pageviews_24h || 0).toLocaleString("es-ES");
      document.getElementById("activity-users-24").textContent = Number(summary.active_users_24h || 0).toLocaleString("es-ES");
      if (!result.events?.length) return emptyMessage(container, "No hay actividad registrada en el periodo seleccionado.");
      container.replaceChildren();
      for (const event of result.events) {
        const row = document.createElement("article");
        row.className = "admin-data-row admin-activity-event";
        addText(row, "time", formatDate(event.created_at));
        const main = document.createElement("div");
        main.className = "admin-data-main";
        const labels = {
          page_view: "Visitó una página",
          login_success: "Inició sesión",
          signup_success: "Creó una cuenta",
          logout: "Cerró sesión",
          interaction: "Interactuó con la web",
          form_submit: "Envió un formulario",
          data_change: "Realizó un cambio en los datos"
        };
        addText(main, "strong", labels[event.event_type] || event.event_type);
        addText(main, "small", (event.user_email || "Cuenta no disponible") + " · " + (event.user_role || "Usuario"));
        addText(main, "small", "Página: " + (event.page_path || "/"));
        if (event.action_label) addText(main, "small", "Acción: " + event.action_label);
        if (event.target_path && event.target_path !== "/") addText(main, "small", "Destino: " + event.target_path);
        row.append(main);
        container.append(row);
      }
      const note = document.createElement("p");
      note.className = "admin-empty";
      note.textContent = "Mostrando " + result.events.length + " de " + Number(result.total || 0).toLocaleString("es-ES") + " eventos del periodo.";
      container.append(note);
    } catch (error) {
      emptyMessage(container, error.message);
    }
  }

  async function loadModeration() {
    await Promise.all([loadUsers(), loadStorageStatus(), loadAudit(), loadActivity()]);
  }

  const ENGINE_REGISTRY_URL = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/engine-registry";
  const ENGINE_REGISTRY_KEY = "sb_publishable_w2DZzopIH5mQn9PJEccx7g_J-YgnUSM";

  async function engineRegistryRequest(method = "GET", view = "registry", payload = null) {
    const token = await getSessionToken();
    const isRead = method === "GET";
    const response = await fetch(ENGINE_REGISTRY_URL + (isRead ? "?view=" + encodeURIComponent(view) : ""), {
      method,
      headers: {
        apikey: ENGINE_REGISTRY_KEY,
        Authorization: "Bearer " + token,
        ...(isRead ? {} : { "Content-Type": "application/json" })
      },
      ...(isRead ? {} : { body: JSON.stringify(payload) }),
      cache: "no-store",
      credentials: "omit"
    });
    let result;
    try { result = await response.json(); } catch (_) { throw new Error("Respuesta no válida del registro de motores."); }
    if (!response.ok) throw new Error(result.error || "No se pudo consultar el registro de motores.");
    return result;
  }

  function engineStatusLabel(status) {
    return ({
      inventory_pending: "Pendiente de inventario",
      development: "Desarrollo",
      testing: "En pruebas",
      stable: "Estable",
      maintenance: "Mantenimiento",
      deprecated: "Obsoleto",
      disabled: "Deshabilitado",
      incident: "Incidencia"
    })[status] || status;
  }

  async function loadEngineRegistry() {
    const list = document.getElementById("engine-registry-list");
    const historyList = document.getElementById("engine-registry-history");
    const status = document.getElementById("engine-registry-status");
    if (!list || !historyList || !status) return;
    status.textContent = "Consultando el registro aislado con identidad del propietario y MFA AAL2…";
    emptyMessage(list, "Cargando motores…");
    emptyMessage(historyList, "Cargando historial…");
    try {
      const [registry, history, versionManifest] = await Promise.all([
        engineRegistryRequest("GET", "registry"),
        engineRegistryRequest("GET", "history"),
        fetch("versions/manifest.json", { cache: "no-store", credentials: "omit" })
          .then((response) => response.ok ? response.json() : null)
          .catch(() => null)
      ]);
      const engines = Array.isArray(registry.engines) ? registry.engines : [];
      list.replaceChildren();
      if (!engines.length) {
        emptyMessage(list, "Todavía no hay motores inventariados. Registra el primero cuando hayas identificado su responsabilidad y ruta de código.");
      } else {
        for (const engine of engines) {
          const card = document.createElement("article");
          card.className = "engine-engine-card";
          const head = document.createElement("div");
          head.className = "engine-engine-head";
          const main = document.createElement("div");
          main.className = "admin-data-main";
          addText(main, "strong", engine.display_name + " · " + engine.engine_key);
          const sourceVersion = versionManifest?.engines?.[engine.engine_key];
          if (sourceVersion) {
            addText(main, "small", "Versión de código automática " + sourceVersion.version + " · Release #" + sourceVersion.release_number);
          }
          addText(main, "small", "Registro de auditoría STAGING " + engine.version + " · Release #" + engine.release_number);
          const badge = addText(head, "span", engineStatusLabel(engine.status), "engine-status");
          head.append(main, badge);
          const meta = document.createElement("div");
          meta.className = "engine-engine-meta";
          if (engine.source_path) addText(meta, "small", "Código: " + engine.source_path);
          else addText(meta, "small", "Código fuente: no localizado en el repositorio principal");
          if (engine.source_commit) addText(meta, "small", "Commit: " + engine.source_commit);
          if (engine.artifact_sha256) addText(meta, "small", "SHA-256 del artefacto desplegado: " + engine.artifact_sha256);
          else addText(meta, "small", "SHA-256: pendiente de calcular");
          if (Number.isInteger(engine.platform_version)) {
            const jwtLabel = engine.platform_verify_jwt === true ? "JWT de gateway activo" : engine.platform_verify_jwt === false ? "JWT de gateway desactivado · revisar autenticación interna" : "JWT de gateway desconocido";
            addText(meta, "small", "PRODUCCIÓN · Supabase Edge v" + engine.platform_version + " · " + (engine.platform_status || "estado desconocido") + " · " + jwtLabel);
            addText(meta, "small", "Último despliegue producción: " + formatDate(engine.platform_updated_at));
          }
          if (Number.isInteger(engine.staging_platform_version)) {
            const stagingJwt = engine.staging_platform_verify_jwt === true ? "JWT de gateway activo" : engine.staging_platform_verify_jwt === false ? "JWT de gateway desactivado · autenticación interna obligatoria" : "JWT de gateway desconocido";
            addText(meta, "small", "STAGING · Supabase Edge v" + engine.staging_platform_version + " · " + (engine.staging_platform_status || "estado desconocido") + " · " + stagingJwt);
            addText(meta, "small", "Último despliegue STAGING: " + formatDate(engine.staging_platform_updated_at));
          }
          if (engine.staging_source_commit) addText(meta, "small", "Commit STAGING: " + engine.staging_source_commit);
          if (engine.staging_artifact_sha256) addText(meta, "small", "SHA-256 artefacto STAGING: " + engine.staging_artifact_sha256);
          const sourceCommit = sourceVersion?.source_commit;
          const sourceHash = sourceVersion?.artifact_sha256;
          if (sourceCommit) addText(meta, "small", "Commit de código: " + sourceCommit);
          if (sourceHash) addText(meta, "small", "SHA-256 de código: " + sourceHash);
          if (sourceVersion?.updated_at) addText(meta, "small", "Última actualización automática: " + formatDate(sourceVersion.updated_at));
          if (engine.description) addText(meta, "small", engine.description);
          addText(meta, "small", "Versionado automático por GitHub Actions al integrar cambios en main.");
          addText(meta, "small", "Última prueba: " + formatDate(engine.last_tested_at));
          addText(meta, "small", "Última modificación del inventario: " + formatDate(engine.updated_at));
          card.append(head, meta);
          list.append(card);
        }
      }
      const historyRows = Array.isArray(history.history) ? history.history : [];
      historyList.replaceChildren();
      if (!historyRows.length) emptyMessage(historyList, "Todavía no existen eventos de historial.");
      else {
        for (const event of historyRows) {
          const row = document.createElement("article");
          row.className = "admin-data-row engine-history-row";
          addText(row, "time", formatDate(event.occurred_at));
          const main = document.createElement("div");
          main.className = "admin-data-main";
          addText(main, "strong", event.engine_key + " · " + event.event_type);
          addText(main, "small", (event.previous_version || "—") + " → " + event.new_version + " · release #" + event.release_number);
          addText(main, "small", event.summary);
          addText(main, "small", "SHA-256 evento: " + event.event_hash);
          if (event.previous_hash) addText(main, "small", "Hash anterior: " + event.previous_hash);
          row.append(main);
          historyList.append(row);
        }
      }
      const releaseLabels = [];
      if (versionManifest?.app?.version) releaseLabels.push("web v" + versionManifest.app.version);
      if (versionManifest?.platform?.version) releaseLabels.push("plataforma v" + versionManifest.platform.version);
      if (versionManifest?.database?.version) releaseLabels.push("base de datos v" + versionManifest.database.version);
      status.textContent = "Registro consultado correctamente · " + engines.length + " motores · " + historyRows.length + " eventos · " +
        (releaseLabels.length ? releaseLabels.join(" · ") + " · " : "") + "versiones automáticas · auditoría STAGING.";
    } catch (error) {
      status.textContent = "Acceso denegado o servicio no disponible: " + error.message;
      emptyMessage(list, "El registro permanece protegido. No se han mostrado datos.");
      emptyMessage(historyList, "Historial no disponible.");
    }
  }

  async function createEngine(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    const status = document.getElementById("engine-registry-status");
    try {
      const payload = {
        engine_key: document.getElementById("engine-new-key").value.trim().toLowerCase(),
        display_name: document.getElementById("engine-new-name").value.trim(),
        description: document.getElementById("engine-new-description").value.trim(),
        source_path: document.getElementById("engine-new-path").value.trim()
      };
      await engineRegistryRequest("POST", "", { action: "create", payload });
      form.reset();
      status.textContent = "Motor registrado en 0.0.0 y marcado como pendiente de auditoría.";
      await loadEngineRegistry();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      submit.disabled = false;
    }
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
        showGate("No tienes autorización administrativa", "El servidor no ha concedido permisos de administración a esta cuenta. Se requiere una cuenta CREADOR o ADMINISTRADOR con MFA.", true);
        return;
      }
      identity.textContent = auth.creator ? "CREADOR · MFA verificado" : "ADMINISTRADOR · MFA verificado";
      document.getElementById("security-auth").textContent = "Verificada";
      document.getElementById("security-admin").textContent = auth.creator ? "CREADOR autorizado" : "ADMINISTRADOR autorizado";
      document.getElementById("security-server").textContent = "Correcta · AAL2";
      gate.hidden = true;
      dashboard.hidden = false;

      const [users, cases, messages, notices] = await Promise.all([
        countRows(client, "perfiles"),
        countRows(client, "expedientes"),
        countRows(client, "mensajes_cliente"),
        countRows(client, "avisos_cliente")
      ]);
      setMetric("users", users); setMetric("cases", cases);
      setMetric("messages", messages); setMetric("notices", notices);
      document.getElementById("admin-last-updated").textContent = "Actualizado: " + new Date().toLocaleString("es-ES");
      await loadModeration();
      const engineSection = document.getElementById("engine-registry-section");
      if (engineSection) engineSection.hidden = !auth.creator;
      const creatorSection = document.getElementById("creator-overview");
      if (creatorSection) creatorSection.hidden = auth.creator !== true;
      if (auth.creator) await Promise.all([loadEngineRegistry(), loadCreatorOverview(), loadCreatorUsers(1)]);
    } catch (error) {
      identity.textContent = "Verificación no disponible";
      showGate("No se puede abrir el panel", error?.message || "Se ha producido un error de verificación.", true);
    } finally {
      busy = false;
      refresh.disabled = false;
    }
  }

  document.getElementById("engine-registry-refresh").addEventListener("click", loadEngineRegistry);
  document.getElementById("engine-create-form").addEventListener("submit", createEngine);
  document.getElementById("creator-overview-refresh").addEventListener("click", () => { void loadCreatorOverview(); void loadCreatorUsers(creatorUsersPage); });
  document.getElementById("creator-users-load").addEventListener("click", () => loadCreatorUsers(1));
  document.getElementById("creator-user-filter").addEventListener("input", renderCreatorUsers);
  document.getElementById("mod-load-users").addEventListener("click", () => loadUsers(false));
  document.getElementById("mod-user-filter").addEventListener("input", renderUsers);
  document.getElementById("recovery-search").addEventListener("click", searchVersions);
  document.getElementById("mod-load-audit").addEventListener("click", loadAudit);
  document.getElementById("activity-refresh").addEventListener("click", loadActivity);
  document.getElementById("activity-days").addEventListener("change", loadActivity);
  document.getElementById("activity-type").addEventListener("change", loadActivity);
  refresh.addEventListener("click", loadDashboard);
  window.addEventListener("itprf-auth-initialized", loadDashboard, { once: true });
  window.addEventListener("itprf-auth-ready", () => { if (!busy) loadDashboard(); });
  if (window.ITPRF_AUTH_INITIALIZED) loadDashboard();
})();