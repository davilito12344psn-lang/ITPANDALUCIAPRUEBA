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


  let autonomousIncidents = [];

  let autonomousProposals = [];
  async function autonomousGuardApi(action, extra = {}) {
    const token=await getSessionToken();
    const response=await fetch(URL+"/functions/v1/autonomous-guard-admin",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({action,...extra}),cache:"no-store",credentials:"omit"});
    let result;try{result=await response.json()}catch(_){throw new Error("Respuesta no válida de AUTONOMOUS GUARD.");}
    if(!response.ok||result.success!==true)throw new Error(result.error||"No se pudo completar la operación.");
    return result;
  }
  async function loadAutonomousProposals() {
    const result=await autonomousGuardApi("list_proposals");
    autonomousProposals=Array.isArray(result.proposals)?result.proposals:[];
    renderAutonomousProposals();
  }
  function renderAutonomousProposals() {
    const container=document.getElementById("ag-proposals");
    const statusFilter=document.getElementById("ag-proposal-status-filter")?.value||"all";
    const proposals=autonomousProposals.filter(proposal=>statusFilter==="all"||proposal.status===statusFilter);
    document.getElementById("ag-proposal-count").textContent=proposals.length.toLocaleString("es-ES")+" de "+autonomousProposals.length.toLocaleString("es-ES")+" propuestas";
    if(!autonomousProposals.length)return emptyMessage(container,"Todavía no hay propuestas de reparación generadas. Las incidencias detectadas no se convierten en cambios fiscales sin análisis, evidencia y pruebas.");
    if(!proposals.length)return emptyMessage(container,"No hay propuestas en el estado seleccionado.");
    container.replaceChildren();
    const statusLabels={pending_review:"Pendiente de aprobación",approved:"Aprobada para preparar",queued:"En cola",implementing:"Preparando cambio",pr_open:"PR abierta · revisión pendiente",merged:"Fusionada",rejected:"Rechazada",failed:"Fallida",withdrawn:"Retirada"};
    for(const proposal of proposals){
      const card=document.createElement("article");card.className="admin-surface ag-proposal";
      const head=document.createElement("div");head.className="ag-incident-head";
      const title=document.createElement("h4");title.textContent="#"+proposal.proposal_no+" · "+(proposal.title||"Propuesta sin título");
      const status=document.createElement("span");status.className="ag-tag";status.textContent="Estado: "+(statusLabels[proposal.status]||proposal.status);
      head.append(title,status);card.append(head);
      const lifecycle=document.createElement("p");lifecycle.className="ag-meta";
      lifecycle.textContent="Detectada: "+formatDate(proposal.created_at)+" · "+(proposal.reviewed_at?"Decisión: "+formatDate(proposal.reviewed_at):"Sin decisión registrada");
      card.append(lifecycle);
      if(proposal.decision_note){const decision=document.createElement("p");decision.className="ag-meta";decision.textContent="Motivo de la decisión: "+proposal.decision_note;card.append(decision);}
      if(proposal.implementation_error){const failure=document.createElement("p");failure.className="ag-meta";failure.textContent="Incidencia durante la preparación: "+proposal.implementation_error;card.append(failure);}
      if(proposal.incident?.source_url){try{const u=new URL(proposal.incident.source_url);if(u.protocol==="https:"){const a=document.createElement("a");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Abrir fuente de la incidencia original";card.append(a);}}catch(_){}}

      const meta=document.createElement("p");meta.className="ag-meta";meta.textContent="Categoría: "+proposal.category+" · Territorio: "+(proposal.territory_code||"No especificado")+" · Calculadora: "+(proposal.calculator_key||"No identificada")+" · Regla: "+(proposal.rule_key||"No identificada");card.append(meta);
      for(const [label,value] of [["Motivo y diagnóstico",proposal.rationale],["Cambio propuesto",proposal.proposed_change]]){
        if(!value)continue;const block=document.createElement("div");block.className="ag-detail";const strong=document.createElement("strong");strong.textContent=label;const p=document.createElement("p");p.textContent=value;block.append(strong,p);card.append(block);
      }
      if(Array.isArray(proposal.legal_sources)&&proposal.legal_sources.length){
        const details=document.createElement("details");const summary=document.createElement("summary");summary.textContent="Fuentes normativas ("+proposal.legal_sources.length+")";details.append(summary);
        for(const source of proposal.legal_sources){
          const row=document.createElement("div");row.className="ag-detail ag-legal-source";
          const heading=document.createElement("strong");heading.textContent=[source.authority,source.title].filter(Boolean).join(" · ")||"Fuente normativa";row.append(heading);
          const fields=[
            ["Artículo/apartado",source.article_reference],
            ["Publicación oficial",source.publication_date],
            ["Entrada en vigor",source.effective_from],
            ["Fin de vigencia",source.effective_until],
            ["Régimen transitorio",source.transitional_regime],
            ["Ámbito territorial",source.territory_scope],
            ["Estado jurídico",source.legal_status],
            ["Texto consolidado consultado",source.consolidated_at],
            ["Formulario oficial",source.form_reference]
          ];
          const populated=fields.filter(([,value])=>value!==null&&value!==undefined&&String(value).trim()!=="");
          if(populated.length){const metadata=document.createElement("p");metadata.className="ag-meta";metadata.textContent=populated.map(([label,value])=>label+": "+String(value)).join(" · ");row.append(metadata);}
          if(source.url){try{const u=new URL(source.url);if(u.protocol==="https:"){const a=document.createElement("a");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Abrir fuente oficial";row.append(a);}}catch(_){}}
          details.append(row);
        }
        card.append(details);
      }
      if(proposal.patch_diff){
        const patchDetails=document.createElement("details");patchDetails.className="ag-patch-preview";
        const patchSummary=document.createElement("summary");patchSummary.textContent="Revisar el parche exacto antes de autorizar";
        const patchPre=document.createElement("pre");patchPre.textContent=proposal.patch_diff;
        patchDetails.append(patchSummary,patchPre);card.append(patchDetails);
      }
      const evidence=document.createElement("details");const evidenceSummary=document.createElement("summary");evidenceSummary.textContent="Ver evidencia y plan de pruebas";const evidencePre=document.createElement("pre");evidencePre.textContent=JSON.stringify({evidence:proposal.evidence||{},test_plan:proposal.test_plan||[],target_files:proposal.target_files||[],patch_sha256:proposal.patch_sha256||null,has_executable_patch:Boolean(proposal.patch_diff)},null,2);evidence.append(evidenceSummary,evidencePre);card.append(evidence);
      const actions=document.createElement("div");actions.className="ag-proposal-actions";
      if(proposal.status==="pending_review"){
        const approve=document.createElement("button");approve.type="button";approve.className="btn btn-primary";approve.textContent="Aceptar y preparar reparación";approve.disabled=!proposal.patch_diff;
        approve.title=proposal.patch_diff?"Autoriza este parche concreto y lo envía a las comprobaciones.":"No se puede aprobar: todavía no hay un parche ejecutable.";
        approve.addEventListener("click",()=>decideAutonomousProposal(proposal,"approved"));actions.append(approve);
        const reject=document.createElement("button");reject.type="button";reject.className="btn btn-secondary";reject.textContent="Rechazar";reject.addEventListener("click",()=>decideAutonomousProposal(proposal,"rejected"));actions.append(reject);
      }else if(proposal.github_pr_url){
        const link=document.createElement("a");link.href=proposal.github_pr_url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Abrir PR de reparación";actions.append(link);
      }
      if(proposal.status==="pending_review"&&!proposal.patch_diff){const hint=document.createElement("p");hint.className="ag-approval-hint";hint.textContent="Pendiente de análisis técnico. El botón de aceptación se habilitará únicamente cuando exista parche, fuente normativa y pruebas verificables.";actions.append(hint);}
      card.append(actions);container.append(card);
    }
  }
  async function decideAutonomousProposal(proposal,decision){
    const prompt=decision==="approved"?"¿Autorizar este parche concreto para que se ejecute en una rama aislada y pase las pruebas? No se publicará directamente.":"¿Rechazar esta propuesta? La decisión quedará registrada.";
    if(!confirm(prompt))return;
    try{await autonomousGuardApi("decide_proposal",{proposal_id:proposal.id,decision,note:"Decisión del propietario desde el Centro de Mando."});await loadAutonomousProposals();alert(decision==="approved"?"Autorización registrada. La reparación queda pendiente de las pruebas automáticas.":"Propuesta rechazada y registrada.");}
    catch(error){alert(error.message);}
  }

  async function loadAutonomousGuard() {
    const container=document.getElementById("ag-incidents"), note=document.getElementById("ag-last-run"), button=document.getElementById("autonomous-guard-refresh");
    button.disabled=true; note.textContent="Conectando con AUTONOMOUS GUARD…";
    try {
      const token=await getSessionToken();
      const response=await fetch(URL+"/functions/v1/autonomous-guard-admin",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({action:"sync"}),cache:"no-store",credentials:"omit"});
      let result; try{result=await response.json()}catch(_){throw new Error("Respuesta no válida del servicio.");}
      if(!response.ok||result.success!==true)throw new Error(result.error||"No se pudieron consultar las incidencias.");
      autonomousIncidents=Array.isArray(result.incidents)?result.incidents:[];
      note.textContent="Consulta: "+new Date().toLocaleString("es-ES")+" · "+Number(result.generated_reports||0).toLocaleString("es-ES")+" informes. "+(result.note||"");
      renderAutonomousIncidents();
      await loadAutonomousProposals();
    }catch(error){note.textContent="AUTONOMOUS GUARD no disponible: "+(error.message||"Error de conexión.");emptyMessage(container,error.message||"No se pudo cargar el registro.");}
    finally{button.disabled=false;}
  }
  function renderAutonomousIncidents(){
    const container=document.getElementById("ag-incidents"), status=document.getElementById("ag-status-filter").value, category=document.getElementById("ag-category-filter").value, search=document.getElementById("ag-search").value.trim().toLocaleLowerCase("es");
    const counts={security:0,calculator:0,legislative:0};
    for(const item of autonomousIncidents)if(Object.prototype.hasOwnProperty.call(counts,item.category))counts[item.category]++;
    document.getElementById("ag-total").textContent=autonomousIncidents.length.toLocaleString("es-ES");
    document.getElementById("ag-security").textContent=counts.security.toLocaleString("es-ES");
    document.getElementById("ag-calculators").textContent=counts.calculator.toLocaleString("es-ES");
    document.getElementById("ag-legislation").textContent=counts.legislative.toLocaleString("es-ES");
    const rows=autonomousIncidents.filter(item=>{
      if(status!=="all"&&item.status!==status)return false;
      if(category!=="all"&&item.category!==category)return false;
      return !search||[item.title,item.summary,item.cause,item.correction,item.affected_service,item.source_url,JSON.stringify(item.evidence||{})].join(" ").toLocaleLowerCase("es").includes(search);
    });
    if(!rows.length)return emptyMessage(container,autonomousIncidents.length?"No hay incidencias que coincidan con los filtros.":"Todavía no hay incidencias registradas.");
    container.replaceChildren();
    for(const item of rows){
      const card=document.createElement("article");card.className="admin-surface ag-incident";
      const head=document.createElement("div");head.className="ag-incident-head";
      const title=document.createElement("h3");title.textContent=item.title||"Incidencia sin título";
      const tags=document.createElement("div");tags.className="ag-tags";
      for(const value of ["Gravedad: "+(item.severity||"sin clasificar"),"Estado: "+(item.status||"sin estado"),"Categoría: "+(item.category||"general")]){const tag=document.createElement("span");tag.className="ag-tag";tag.textContent=value;tags.append(tag);}
      head.append(title,tags);card.append(head);
      const meta=document.createElement("p");meta.className="ag-meta";meta.textContent="Servicio/calculadora: "+(item.affected_service||"No identificado")+" · Detectada: "+formatDate(item.detected_at);card.append(meta);
      for(const [label,value] of [["Descripción",item.summary],["Causa",item.cause],["Corrección propuesta o registrada",item.correction]]){
        if(!value)continue;const block=document.createElement("div");block.className="ag-detail";const strong=document.createElement("strong");strong.textContent=label;const p=document.createElement("p");p.textContent=value;block.append(strong,p);card.append(block);
      }
      if(item.evidence){const details=document.createElement("details");details.className="ag-evidence";const summary=document.createElement("summary");summary.textContent="Ver evidencia técnica y datos de origen";const pre=document.createElement("pre");pre.textContent=JSON.stringify(item.evidence,null,2);details.append(summary,pre);card.append(details);}
      if(item.source_url){try{const url=new URL(item.source_url);if(url.protocol==="https:"){const link=document.createElement("a");link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Abrir fuente o ejecución";card.append(link);}}catch(_){}}
      container.append(card);
    }
    const footer=document.createElement("p");footer.className="admin-empty";footer.textContent="Mostrando "+rows.length.toLocaleString("es-ES")+" de "+autonomousIncidents.length.toLocaleString("es-ES")+" incidencias. Cada registro se conserva individualmente.";container.append(footer);
  }

  async function loadModeration() {
    await Promise.all([loadUsers(), loadStorageStatus(), loadAudit(), loadActivity()]);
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
      const creatorSection = document.getElementById("creator-overview");
      if (creatorSection) creatorSection.hidden = auth.creator !== true;
      if (auth.creator) await Promise.all([loadCreatorOverview(), loadCreatorUsers(1), loadAutonomousGuard()]);
      const guardSection = document.getElementById("autonomous-guard-center");
      if (guardSection) guardSection.hidden = auth.creator !== true;
    } catch (error) {
      identity.textContent = "Verificación no disponible";
      showGate("No se puede abrir el panel", error?.message || "Se ha producido un error de verificación.", true);
    } finally {
      busy = false;
      refresh.disabled = false;
    }
  }

  document.getElementById("autonomous-guard-refresh").addEventListener("click",loadAutonomousGuard);
  document.getElementById("ag-status-filter").addEventListener("change",renderAutonomousIncidents);
  document.getElementById("ag-category-filter").addEventListener("change",renderAutonomousIncidents);
  document.getElementById("ag-search").addEventListener("input",renderAutonomousIncidents);
  document.getElementById("ag-proposal-status-filter").addEventListener("change",renderAutonomousProposals);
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