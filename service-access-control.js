(() => {
  "use strict";
  const panel = document.getElementById("service-access-control");
  const dashboard = document.getElementById("admin-dashboard");
  if (!panel || !dashboard) return;

  const roles = [
    ["no_registrado", "No registrado"],
    ["registrado", "Registrado sin plan"],
    ["usuario", "Particular de pago"],
    ["premium", "Premium"],
    ["autonomo", "Autónomo (plan)"],
    ["profesional", "Profesional"],
    ["gestoria", "Gestoría"],
    ["administrador", "Administrador"],
    ["propietario", "Propietario"]
  ];
  const actions = [
    ["can_view", "Ver"],
    ["can_create", "Crear"],
    ["can_update", "Modificar"],
    ["can_delete", "Eliminar"],
    ["can_download", "Descargar"],
    ["can_manage", "Administrar"]
  ];
  const scopeOptions = [
    ["none", "Sin alcance"],
    ["public", "Público"],
    ["own", "Solo propios"],
    ["assigned", "Asignados"],
    ["business", "Su gestoría"],
    ["all", "Todos"]
  ];
  const roleSelect = document.getElementById("service-role-filter");
  const list = document.getElementById("service-permissions-list");
  const status = document.getElementById("service-access-status");
  const reload = document.getElementById("service-access-reload");
  let catalog = [];
  let permissions = [];
  let client = null;
  let initialized = false;

  const say = (message, error = false) => {
    status.textContent = message;
    status.classList.toggle("is-error", error);
    status.classList.toggle("is-success", !error);
  };
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const makeSelect = (items, value) => {
    const select = document.createElement("select");
    items.forEach(([key, label]) => {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = label;
      select.append(option);
    });
    select.value = value;
    return select;
  };

  async function load() {
    client = window.supabaseClient;
    if (!client) {
      say("No se ha podido iniciar Supabase. Los permisos permanecen protegidos.", true);
      return;
    }
    say("Comprobando autorización y cargando catálogo…");
    const [{ data: services, error: serviceError }, { data: matrix, error: matrixError }] = await Promise.all([
      client.from("service_catalog").select("service_key,service_name,area,description,is_active,access_class").order("area").order("service_name"),
      client.from("role_permissions").select("service_key,role_key,can_view,can_create,can_update,can_delete,can_download,can_manage,scope,notes").order("role_key")
    ]);
    if (serviceError || matrixError) {
      say("No autorizado o no se pudieron consultar los permisos. Activa MFA y vuelve a intentarlo.", true);
      list.replaceChildren();
      return;
    }
    catalog = services || [];
    permissions = matrix || [];
    render();
    say(catalog.length + " servicios y " + permissions.length + " asignaciones cargados. Los cambios requieren autorización administrativa con MFA.");
  }


  function renderComparison() {
    const wrap = document.getElementById("service-access-comparison-wrap");
    if (!wrap) return;
    wrap.replaceChildren();
    const table = document.createElement("table");
    table.className = "service-access-comparison";
    const head = document.createElement("thead");
    const header = document.createElement("tr");
    ["Servicio", "No registrado", "Registrado gratis", "Particular", "Premium", "Autónomo", "Profesional", "Gestoría"].forEach(label => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      header.append(th);
    });
    head.append(header);
    table.append(head);
    const body = document.createElement("tbody");
    const compareRoles = ["no_registrado", "registrado", "usuario", "premium", "autonomo", "profesional", "gestoria"];
    catalog.filter(service => service.service_key !== "owner_control_center").forEach(service => {
      const row = document.createElement("tr");
      const name = document.createElement("th");
      name.scope = "row";
      name.textContent = service.service_name;
      name.title = service.description || "";
      row.append(name);
      compareRoles.forEach(role => {
        const cell = document.createElement("td");
        const permission = permissions.find(item => item.service_key === service.service_key && item.role_key === role);
        const allowed = service.is_active && permission && permission.can_view;
        cell.textContent = allowed ? "✓" : "—";
        cell.className = allowed ? "access-yes" : "access-no";
        cell.setAttribute("aria-label", allowed ? "Acceso permitido" : "Sin acceso");
        row.append(cell);
      });
      body.append(row);
    });
    table.append(body);
    wrap.append(table);
  }

  function render() {
    renderComparison();
    const role = roleSelect.value;
    list.replaceChildren();
    const rows = catalog.map(service => {
      const permission = permissions.find(item => item.service_key === service.service_key && item.role_key === role);
      const article = el("article", "service-permission-card");
      const heading = el("div", "service-permission-heading");
      const titleWrap = el("div");
      titleWrap.append(el("h3", "", service.service_name), el("p", "service-permission-meta", service.area + " · " + service.service_key));
      const activeLabel = el("label", "service-active-toggle");
      const active = document.createElement("input");
      active.type = "checkbox";
      active.checked = service.is_active;
      activeLabel.append(active, document.createTextNode(" Servicio activo"));
      heading.append(titleWrap, activeLabel);
      article.append(heading);
      if (!permission) {
        article.append(el("p", "service-permission-error", "No existe una fila de permisos para este rol."));
        list.append(article);
        return article;
      }
      const controls = el("div", "service-permission-controls");
      const checks = {};
      actions.forEach(([key, label]) => {
        const wrapper = el("label", "service-permission-check");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = permission[key] === true;
        checks[key] = input;
        wrapper.append(input, document.createTextNode(label));
        controls.append(wrapper);
      });
      const scopeWrap = el("label", "service-scope-control");
      scopeWrap.append(document.createTextNode("Alcance de datos"));
      const scope = makeSelect(scopeOptions, permission.scope || "none");
      scopeWrap.append(scope);
      controls.append(scopeWrap);
      article.append(controls);
      const footer = el("div", "service-permission-footer");
      const save = el("button", "btn btn-primary", "Guardar asignación");
      save.type = "button";
      save.addEventListener("click", async () => {
        save.disabled = true;
        say("Guardando " + service.service_name + " para " + role + "…");
        const patch = {};
        actions.forEach(([key]) => patch[key] = checks[key].checked);
        patch.scope = scope.value;
        patch.updated_at = new Date().toISOString();
        const { error } = await client.from("role_permissions").update(patch)
          .eq("service_key", service.service_key).eq("role_key", role);
        if (error) {
          say("No se guardó. Comprueba MFA y permisos administrativos. " + error.message, true);
          save.disabled = false;
          return;
        }
        permissions = permissions.map(item =>
          item.service_key === service.service_key && item.role_key === role ? { ...item, ...patch } : item
        );
        say("Permisos actualizados para " + service.service_name + " · " + role + ".");
        save.disabled = false;
      });
      const activeSave = el("button", "btn btn-secondary", "Guardar estado del servicio");
      activeSave.type = "button";
      activeSave.addEventListener("click", async () => {
        activeSave.disabled = true;
        const { error } = await client.from("service_catalog").update({ is_active: active.checked, updated_at: new Date().toISOString() }).eq("service_key", service.service_key);
        if (error) {
          say("No se pudo cambiar el estado del servicio. " + error.message, true);
          activeSave.disabled = false;
          return;
        }
        service.is_active = active.checked;
        say(service.service_name + (active.checked ? " activado." : " desactivado globalmente."));
        activeSave.disabled = false;
      });
      footer.append(save, activeSave);
      article.append(footer);
      list.append(article);
      return article;
    });
    if (!rows.length) list.append(el("p", "admin-empty", "No hay servicios en el catálogo."));
  }

  roleSelect.replaceChildren(...roles.map(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  }));
  roleSelect.addEventListener("change", render);
  reload.addEventListener("click", load);

  const observer = new MutationObserver(() => {
    if (!dashboard.hidden && !initialized) {
      initialized = true;
      void load();
    }
  });
  observer.observe(dashboard, { attributes: true, attributeFilter: ["hidden"] });
  if (!dashboard.hidden && !initialized) {
    initialized = true;
    void load();
  }
})();