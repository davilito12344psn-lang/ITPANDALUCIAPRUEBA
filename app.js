// ITP Andalucía — autenticación compartida con Supabase
// La clave publishable es pública; la seguridad de los datos depende de RLS.
const SUPABASE_URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";

let supabaseClient = null;
let currentProfile = null;
let authMode = "login";
let authInitialized = false;

function setAuthMessage(message, type = "") {
  const el = document.getElementById("auth-form-message");
  if (!el) return;
  el.textContent = message;
  el.dataset.type = type;
}

function ensureAuthUI() {
  if (document.getElementById("auth-panel")) return;
  const panel = document.createElement("div");
  panel.id = "auth-panel";
  panel.className = "auth-backdrop";
  panel.innerHTML = `
    <section class="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button class="auth-close" type="button" aria-label="Cerrar">×</button>
      <p class="eyebrow">ITP ANDALUCÍA</p>
      <h2 id="auth-title">Accede a tu cuenta</h2>
      <p class="auth-intro">Inicia sesión o crea una cuenta para acceder a tu perfil.</p>
      <div class="auth-tabs">
        <button type="button" class="auth-tab active" data-mode="login">Iniciar sesión</button>
        <button type="button" class="auth-tab" data-mode="signup">Crear cuenta</button>
      </div>
      <form id="auth-form">
        <label class="auth-field">Correo electrónico
          <input name="email" type="email" autocomplete="email" required>
        </label>
        <label class="auth-field">Contraseña
          <input name="password" type="password" minlength="6" autocomplete="current-password" required>
        </label>
        <button class="btn btn-primary auth-submit" type="submit">Entrar</button>
        <p id="auth-form-message" class="auth-form-message" aria-live="polite"></p>
      </form>
      <p class="auth-footnote">Los simuladores y herramientas fiscales están reservados a cuentas Premium activas.</p>
    </section>`;
  document.body.appendChild(panel);

  panel.querySelector(".auth-close").addEventListener("click", closeAuth);
  panel.addEventListener("click", e => { if (e.target === panel) closeAuth(); });
  panel.querySelectorAll(".auth-tab").forEach(tab => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.mode));
  });
  panel.querySelector("#auth-form").addEventListener("submit", submitAuth);
}

function openAuth(mode = "login") {
  ensureAuthUI();
  setAuthMode(mode);
  document.getElementById("auth-panel").classList.add("open");
  const email = document.querySelector('#auth-form input[name="email"]');
  if (email) email.focus();
}

function closeAuth() {
  document.getElementById("auth-panel")?.classList.remove("open");
}

function setAuthMode(mode) {
  authMode = mode === "signup" ? "signup" : "login";
  const panel = document.getElementById("auth-panel");
  if (!panel) return;
  panel.querySelectorAll(".auth-tab").forEach(tab => tab.classList.toggle("active", tab.dataset.mode === authMode));
  panel.querySelector(".auth-submit").textContent = authMode === "login" ? "Entrar" : "Crear cuenta";
  panel.querySelector('input[name="password"]').autocomplete = authMode === "login" ? "current-password" : "new-password";
  panel.querySelector("#auth-title").textContent = authMode === "login" ? "Accede a tu cuenta" : "Crea tu cuenta";
  setAuthMessage("");
}

async function submitAuth(event) {
  event.preventDefault();
  const submit = document.querySelector(".auth-submit");
  if (!supabaseClient) {
    setAuthMessage("El servicio de acceso todavía está cargando. Comprueba tu conexión y vuelve a intentarlo en unos segundos.", "error");
    loadSupabase();
    return;
  }
  const form = event.currentTarget;
  const data = new FormData(form);
  const email = String(data.get("email") || "").trim().toLowerCase();
  const password = String(data.get("password") || "");
  submit.disabled = true;
  submit.textContent = "Conectando…";
  setAuthMessage("");
  try {
    const result = authMode === "login"
      ? await supabaseClient.auth.signInWithPassword({ email, password })
      : await supabaseClient.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
    if (result.error) throw result.error;
    if (authMode === "signup" && !result.data.session) {
      setAuthMessage("Registro creado. Revisa tu correo y confirma la cuenta antes de iniciar sesión.", "success");
    } else {
      await refreshProfile();
      setAuthMessage("Has iniciado sesión correctamente.", "success");
      await updateProtectedAreas();
      setTimeout(() => { closeAuth(); location.reload(); }, 700);
    }
  } catch (error) {
    const message = error?.message || "No se ha podido completar el acceso.";
    setAuthMessage(message, "error");
  } finally {
    submit.disabled = false;
    submit.textContent = authMode === "login" ? "Entrar" : "Crear cuenta";
  }
}

async function refreshProfile() {
  if (!supabaseClient) return null;
  const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !user) { currentProfile = null; return null; }
  const { data, error } = await supabaseClient.from("perfiles")
    .select("id,email,es_admin,nivel").eq("id", user.id).maybeSingle();
  if (error) {
    console.error("Error consultando perfil:", error.message);
    currentProfile = { id: user.id, email: user.email, es_admin: false, nivel: "registrado" };
  } else {
    currentProfile = data || { id: user.id, email: user.email, es_admin: false, nivel: "registrado" };
  }
  return currentProfile;
}

async function updateProtectedAreas() {
  const profile = currentProfile;
  const allowed = !!profile && (profile.nivel === "premium" || profile.es_admin);
  document.querySelectorAll("[data-premium-area]").forEach(area => {
    if (typeof area._premiumOriginalHTML === "undefined") {
      area._premiumOriginalHTML = area.innerHTML;
    }
    if (allowed) {
      if (area._premiumLocked === true) {
        area.innerHTML = area._premiumOriginalHTML;
      }
      area._premiumLocked = false;
      area.hidden = false;
      return;
    }
    if (area._premiumLocked !== true) {
      area.innerHTML = `
        <section class="card premium-access-wall" aria-live="polite">
          <p class="eyebrow">ÁREA EXCLUSIVA</p>
          <h2>Este simulador está reservado a Premium</h2>
          <p>Inicia sesión con una cuenta Premium activa para utilizar esta herramienta. Si aún no tienes membresía, puedes consultar los servicios y solicitar información.</p>
          <div class="service-actions">
            <button class="btn btn-primary login-open" type="button">Iniciar sesión</button>
            <a class="btn btn-secondary" href="premium.html">Ver área Premium</a>
            <a class="btn btn-secondary" href="tarifas.html">Consultar tarifas</a>
          </div>
        </section>`;
    }
    area._premiumLocked = true;
    area.hidden = false;
  });
  document.querySelectorAll("[data-admin-only]").forEach(el => { el.hidden = !profile?.es_admin; });
}


async function renderClientWorkspace(profile) {
  const noticeBox = document.getElementById("client-notice-list");
  const messageBox = document.getElementById("client-message-list");
  const status = document.getElementById("client-message-status");
  const messageForm = document.getElementById("client-message-form");
  const adminPanel = document.getElementById("admin-notice-tools");
  const aliasForm = document.getElementById("profile-alias-form");
  if (aliasForm) aliasForm.hidden = !profile;
  const aliasSection = aliasForm?.closest(".profile-preferences");
  if (aliasSection) aliasSection.hidden = !profile;
  if (!noticeBox || !messageBox) return;
  if (!profile || !supabaseClient) {
    noticeBox.textContent = "Inicia sesión para consultar los avisos y fechas fiscales.";
    messageBox.textContent = "Inicia sesión para consultar tus mensajes.";
    if (messageForm) messageForm.querySelector("button").disabled = true;
    if (adminPanel) adminPanel.hidden = true;
    return;
  }
  if (messageForm) {
    messageForm.querySelector("button").disabled = false;
    messageForm.onsubmit = async event => {
      event.preventDefault();
      const form = new FormData(messageForm);
      const button = messageForm.querySelector("button");
      button.disabled = true;
      if (status) status.textContent = "Enviando…";
      const { error } = await supabaseClient.from("mensajes_cliente").insert({
        sender_id: profile.id, recipient_id: String(form.get("recipient") || "").trim() || null,
        asunto: String(form.get("subject") || "").trim(),
        cuerpo: String(form.get("body") || "").trim()
      });
      if (error) {
        if (status) status.textContent = "No se pudo enviar el mensaje. Inténtalo de nuevo más tarde.";
        console.error("Error enviando mensaje:", error.message);
      } else {
        messageForm.reset();
        if (status) status.textContent = String(form.get("recipient") || "").trim() ? "Mensaje privado enviado al usuario seleccionado." : "Mensaje enviado a la gestoría.";
        await loadMessages(profile);
      }
      button.disabled = false;
    };
  }

  const recipientSelect = messageForm?.querySelector('select[name="recipient"]');
  if (recipientSelect) {
    recipientSelect.replaceChildren(new Option("Gestoría (mensaje privado al equipo)", ""));
    const { data: directory, error: directoryError } = await supabaseClient.from("directorio_usuarios")
      .select("user_id,alias").eq("visible", true).order("alias");
    if (!directoryError && directory) directory.filter(person => person.user_id !== profile.id).forEach(person => {
      recipientSelect.add(new Option(person.alias, person.user_id));
    });
  }
  if (aliasForm) {
    const aliasInput = aliasForm.querySelector('input[name="alias"]');
    const { data: ownDirectory } = await supabaseClient.from("directorio_usuarios")
      .select("alias").eq("user_id", profile.id).maybeSingle();
    if (aliasInput && ownDirectory?.alias) aliasInput.value = ownDirectory.alias;
    aliasForm.onsubmit = async event => {
      event.preventDefault();
      const alias = String(new FormData(aliasForm).get("alias") || "").trim();
      const result = document.getElementById("profile-alias-status");
      const { error } = await supabaseClient.from("directorio_usuarios").upsert(
        { user_id: profile.id, alias, visible: true }, { onConflict: "user_id" }
      );
      if (result) result.textContent = error ? "No se pudo guardar el alias: debe tener entre 3 y 40 caracteres y no estar utilizado por otra cuenta." : "Alias guardado correctamente.";
      if (!error && recipientSelect) {
        const selected = recipientSelect.value;
        const { data: people } = await supabaseClient.from("directorio_usuarios")
          .select("user_id,alias").eq("visible", true).order("alias");
        recipientSelect.replaceChildren(new Option("Gestoría (mensaje privado al equipo)", ""));
        (people || []).filter(person => person.user_id !== profile.id)
          .forEach(person => recipientSelect.add(new Option(person.alias, person.user_id)));
        recipientSelect.value = selected;
      }
    };
  }

  await loadNotices(profile);
  await loadMessages(profile);
  if (adminPanel) {
    adminPanel.hidden = !profile.es_admin;
    const noticeForm = document.getElementById("admin-notice-form");
    if (noticeForm) noticeForm.onsubmit = async event => {
      event.preventDefault();
      const data = new FormData(noticeForm);
      const { error } = await supabaseClient.from("avisos_cliente").insert({
        titulo: String(data.get("title") || "").trim(),
        cuerpo: String(data.get("body") || "").trim(),
        categoria: String(data.get("category") || "general"),
        fecha_importante: data.get("date") || null,
        fuente_url: String(data.get("source") || "").trim() || null,
        publicado: true, creado_por: profile.id
      });
      const result = document.getElementById("admin-notice-status");
      if (result) result.textContent = error ? "No se pudo publicar el aviso." : "Aviso publicado.";
      if (error) console.error("Error publicando aviso:", error.message);
      else { noticeForm.reset(); await loadNotices(profile); }
    };
    const adminMessageForm = document.getElementById("admin-message-form");
    const recipientSelect = adminMessageForm?.querySelector('select[name="recipient"]');
    const membershipForm = document.getElementById("admin-membership-form");
    const membershipSelect = membershipForm?.querySelector('select[name="user_id"]');
    const { data: users, error: usersError } = await supabaseClient.from("perfiles").select("id,email,nivel").order("email");
    if (recipientSelect) recipientSelect.replaceChildren(new Option("Selecciona un usuario", ""));
    if (membershipSelect) membershipSelect.replaceChildren(new Option("Selecciona un usuario", ""));
    if (!usersError && users) {
      if (recipientSelect) users.forEach(user => { const option=document.createElement("option"); option.value=user.id; option.textContent=user.email || user.id; recipientSelect.append(option); });
      if (membershipSelect) users.forEach(user => { const option=document.createElement("option"); option.value=user.id; option.textContent=(user.email || user.id) + " · " + (user.nivel === "premium" ? "Premium" : "Estándar"); membershipSelect.append(option); });
    }
    if (membershipForm) membershipForm.onsubmit = async event => {
      event.preventDefault();
      const data = new FormData(membershipForm);
      const userId = String(data.get("user_id") || "");
      const level = String(data.get("level") || "");
      if (!userId || !["registrado","premium"].includes(level)) return;
      const result = document.getElementById("admin-membership-status");
      const { error } = await supabaseClient.from("perfiles").update({ nivel: level }).eq("id", userId);
      if (result) result.textContent = error ? "No se pudo actualizar la membresía. Comprueba los permisos administrativos." : "Membresía actualizada. El usuario verá el cambio al actualizar su sesión.";
      if (error) console.error("Error actualizando membresía:", error.message);
      else {
        const selected = membershipSelect?.value;
        if (membershipSelect) {
          const user = users?.find(item => item.id === selected);
          const option = membershipSelect.querySelector('option[value="' + selected + '"]');
          if (option && user) option.textContent = (user.email || user.id) + " · " + (level === "premium" ? "Premium" : "Estándar");
        }
        if (userId === profile.id) { await refreshProfile(); await updateProtectedAreas(); }
      }
    };
    if (adminMessageForm) adminMessageForm.onsubmit = async event => {
      event.preventDefault();
      const data = new FormData(adminMessageForm);
      const { error } = await supabaseClient.from("mensajes_cliente").insert({
        sender_id: profile.id, recipient_id: String(data.get("recipient") || "").trim(),
        asunto: String(data.get("subject") || "").trim(), cuerpo: String(data.get("body") || "").trim()
      });
      const result = document.getElementById("admin-message-status");
      if (result) result.textContent = error ? "No se pudo enviar. Comprueba el UUID del usuario." : "Mensaje enviado.";
      if (error) console.error("Error enviando mensaje administrativo:", error.message);
      else { adminMessageForm.reset(); await loadMessages(profile); }
    };
  }
}
async function loadNotices(profile) {
  const box = document.getElementById("client-notice-list");
  if (!box) return;
  const { data, error } = await supabaseClient.from("avisos_cliente")
    .select("id,titulo,cuerpo,categoria,fecha_importante,fuente_url,creado_en")
    .order("fecha_importante", { ascending: true, nullsFirst: false }).limit(30);
  box.replaceChildren();
  if (error) { box.textContent = "No se han podido cargar los avisos."; console.error(error.message); return; }
  if (!data?.length) { box.textContent = "Todavía no hay avisos publicados. Aquí aparecerán las fechas fiscales y comunicaciones importantes."; return; }
  data.sort((a,b) => {
    if (!a.fecha_importante) return 1;
    if (!b.fecha_importante) return -1;
    const now = new Date(); now.setHours(0,0,0,0);
    const da = new Date(a.fecha_importante + "T00:00:00");
    const db = new Date(b.fecha_importante + "T00:00:00");
    const ap = da >= now, bp = db >= now;
    if (ap !== bp) return ap ? -1 : 1;
    return ap ? da - db : db - da;
  });
  data.forEach(item => {
    const article = document.createElement("article"); article.className = "notice-item";
    const tag = document.createElement("span"); tag.className = "eyebrow"; tag.textContent = item.categoria || "GENERAL";
    const title = document.createElement("h3"); title.textContent = item.titulo;
    const body = document.createElement("p"); body.textContent = item.cuerpo;
    article.append(tag,title,body);
    if (item.fecha_importante) {
      const date=document.createElement("time"); date.dateTime=item.fecha_importante;
      const today = new Date(); today.setHours(0,0,0,0);
      const due = new Date(item.fecha_importante+"T00:00:00");
      const days = Math.round((due-today)/86400000);
      date.textContent = new Date(item.fecha_importante+"T12:00:00").toLocaleDateString("es-ES") + (days < 0 ? " · fecha vencida" : days === 0 ? " · hoy" : " · en " + days + " días");
      date.className = days < 0 ? "notice-date overdue" : days <= 14 ? "notice-date soon" : "notice-date";
      article.append(date);
    }
    if (item.fuente_url) { const link=document.createElement("a"); link.href=item.fuente_url; link.target="_blank"; link.rel="noopener"; link.textContent="Consultar fuente oficial"; article.append(link); }
    box.append(article);
  });
}
async function loadMessages(profile) {
  const box = document.getElementById("client-message-list");
  if (!box) return;
  const { data, error } = await supabaseClient.from("mensajes_cliente")
    .select("id,sender_id,recipient_id,asunto,cuerpo,leido_en,creado_en")
    .order("creado_en", { ascending: false }).limit(40);
  box.replaceChildren();
  if (error) { box.textContent = "No se han podido cargar los mensajes."; console.error(error.message); return; }
  if (!data?.length) { box.textContent = "Todavía no hay mensajes."; return; }
  const { data: directory } = await supabaseClient.from("directorio_usuarios").select("user_id,alias").eq("visible", true);
  const aliases = new Map((directory || []).map(person => [person.user_id, person.alias]));
  for (const item of data) {
    const article=document.createElement("article"); article.className="message-item";
    const title=document.createElement("h3"); title.textContent=item.asunto;
    const body=document.createElement("p"); body.textContent=item.cuerpo;
    const meta=document.createElement("time"); meta.textContent=new Date(item.creado_en).toLocaleString("es-ES");
    const direction=document.createElement("span"); direction.className="eyebrow";
    if (item.sender_id === profile.id) direction.textContent = item.recipient_id ? "ENVIADO A " + (aliases.get(item.recipient_id) || "OTRO USUARIO") : "ENVIADO A LA GESTORÍA";
    else direction.textContent = "DE " + (aliases.get(item.sender_id) || "USUARIO");
    article.append(direction,title,body,meta);
    if (item.recipient_id===profile.id && !item.leido_en) {
      const button=document.createElement("button"); button.className="btn btn-quiet"; button.type="button"; button.textContent="Marcar como leído";
      button.onclick=async()=>{const {error:updateError}=await supabaseClient.from("mensajes_cliente").update({leido_en:new Date().toISOString()}).eq("id",item.id);if(!updateError)loadMessages(profile);};
      article.append(button);
    }
    box.append(article);
  }
}

function initBudgetRequestForm(profile) {
  const form = document.querySelector("[data-budget-form]");
  if (!form || !supabaseClient) return;
  const status = form.querySelector("[data-budget-status]");
  const submit = form.querySelector('button[type="submit"]');
  const loggedIn = !!profile?.id;
  if (form.dataset.privacyReady !== "true") {
    submit.disabled = true;
    if (status) {
      status.textContent = "Formulario pendiente de activación: el titular debe completar y validar la política de privacidad.";
      status.className = "budget-status error";
    }
    return;
  }
  if (!loggedIn) {
    submit.disabled = true;
    if (status) {
      status.textContent = "Inicia sesión para enviar una solicitud privada a la gestoría.";
      status.className = "budget-status";
    }
    return;
  }
  submit.disabled = false;
  form.onsubmit = async event => {
    event.preventDefault();
    const data = new FormData(form);
    const area = String(data.get("area") || "").trim();
    const details = String(data.get("details") || "").trim();
    if (!area || !details || !data.get("privacy")) return;
    submit.disabled = true;
    if (status) { status.textContent = "Enviando tu solicitud…"; status.className = "budget-status"; }
    const { error } = await supabaseClient.from("mensajes_cliente").insert({
      sender_id: profile.id,
      recipient_id: null,
      asunto: ("Solicitud de presupuesto · " + area).slice(0, 140),
      cuerpo: ("Área: " + area + "\n\nConsulta: " + details).slice(0, 5000)
    });
    if (error) {
      console.error("Error guardando solicitud de presupuesto:", error.message);
      if (status) { status.textContent = "No se ha podido enviar. Comprueba tu conexión e inténtalo de nuevo."; status.className = "budget-status error"; }
      submit.disabled = false;
      return;
    }
    form.reset();
    if (status) { status.textContent = "Solicitud enviada correctamente. La gestoría podrá responderte desde el área de mensajes de tu cuenta."; status.className = "budget-status success"; }
    submit.disabled = false;
  };
}

async function initAuth() {
  if (!supabaseClient || authInitialized) return;
  authInitialized = true;
  try {
    await refreshProfile();
    await updateProtectedAreas();
    initBudgetRequestForm(currentProfile);
    const bar = document.getElementById("account-area");
    if (bar) {
      if (currentProfile) {
        const premium = currentProfile.nivel === "premium";
        bar.innerHTML = `
          <div class="account-welcome">
            <div><p class="eyebrow">ÁREA PERSONAL</p><h2>Hola, bienvenido/a</h2><p class="account-email"></p></div>
            <span class="membership-pill ${premium ? "is-premium" : "is-basic"}">${premium ? "Membresía Premium" : "Cuenta registrada"}</span>
          </div>
          <div class="account-stat-grid">
            <article class="account-stat"><span>Estado de la cuenta</span><strong>Activa</strong><small>Sesión iniciada correctamente</small></article>
            <article class="account-stat"><span>Tu membresía</span><strong>${premium ? "Premium" : "Estándar"}</strong><small>${premium ? "Acceso a todas las herramientas Premium" : "Acceso a contenidos generales"}</small></article>
            <article class="account-stat"><span>Tipo de perfil</span><strong>${currentProfile.es_admin ? "Administración" : "Usuario"}</strong><small>Perfil asociado a tu correo</small></article>
          </div>
          <div class="account-actions">
            <a class="btn btn-primary" href="premium.html">${premium ? "Abrir área Premium" : "Consultar Premium"}</a>
            <a class="btn btn-secondary" href="servicios.html">Ver servicios</a>
            <a class="btn btn-secondary" href="tarifas.html">Tarifas</a>
            <a class="btn btn-secondary" href="index.html">Volver a la web</a>
            <button class="btn btn-quiet" id="logout-button" type="button">Cerrar sesión</button>
          </div>
          <p class="account-note">${premium ? "Tu cuenta tiene Premium activo." : "Tu cuenta todavía no tiene Premium activo. Todos los simuladores fiscales están reservados a miembros Premium."}</p>`;
        bar.querySelector(".account-email").textContent = currentProfile.email || "";
        bar.querySelector("#logout-button").addEventListener("click", async () => {
          await supabaseClient.auth.signOut();
          location.reload();
        });
      } else {
        bar.innerHTML = `
          <div class="account-empty"><p class="eyebrow">ÁREA PERSONAL</p><h2>Tu espacio en ITP Andalucía</h2><p>Inicia sesión para consultar tu perfil y el estado de tu membresía.</p><button class="btn btn-primary login-open" type="button">Iniciar sesión</button></div>`;
      }
    }
    await renderClientWorkspace(currentProfile);
    supabaseClient.auth.onAuthStateChange(() => {
      setTimeout(async () => { await refreshProfile(); await updateProtectedAreas(); initBudgetRequestForm(currentProfile); await renderClientWorkspace(currentProfile); }, 0);
    });
  } catch (error) {
    console.error("No se pudo iniciar la sesión:", error);
    authInitialized = false;
  }
}

function loadSupabase() {
  if (supabaseClient) { initAuth(); return; }
  if (window.supabase?.createClient) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    initAuth();
    return;
  }
  if (document.getElementById("supabase-js-sdk")) return;
  const script = document.createElement("script");
  script.id = "supabase-js-sdk";
  script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  script.onload = async () => {
    if (!window.supabase?.createClient) {
      setAuthMessage("No se pudo iniciar el servicio de acceso. El contenido Premium permanecerá bloqueado hasta recuperar la conexión.", "error");
      await updateProtectedAreas();
      return;
    }
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    initAuth();
  };
  script.onerror = async () => {
    setAuthMessage("No se ha podido cargar el acceso. El contenido Premium permanecerá bloqueado hasta recuperar la conexión.", "error");
    await updateProtectedAreas();
  };
  document.head.appendChild(script);
}

document.addEventListener("DOMContentLoaded", () => {
  ensureAuthUI();
  // El botón abre el formulario inmediatamente, sin esperar a que cargue Supabase.
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-auth-open], .login-open");
    if (trigger) {
      event.preventDefault();
      openAuth("login");
    }
  });
  document.querySelectorAll(".nav-links").forEach(nav => {
    const oldTramite = nav.querySelector('a[href="tramite.html"]');
    if (oldTramite) { oldTramite.href = "tramitacion-itp.html"; oldTramite.textContent = "Trámite ITP"; }
    const oldDocs = nav.querySelector('a[href="documentos.html"]'); if (oldDocs) oldDocs.remove();
    if (!nav.querySelector('a[href="tramitacion-irpf.html"]')) { const link=document.createElement("a"); link.href="tramitacion-irpf.html"; link.textContent="Trámite IRPF"; const before=nav.querySelector('a[href="tarifas.html"]'); nav.insertBefore(link,before||null); }
    const mainLinks = [["servicios.html","Servicios"],["premium.html","Premium"]];
    mainLinks.forEach(([href,label])=>{if(!nav.querySelector('a[href="'+href+'"]')){const link=document.createElement("a");link.href=href;link.textContent=label;const before=nav.querySelector('a[href="tarifas.html"]');nav.insertBefore(link,before||null);}});
    if (!nav.querySelector('a[href="cuenta.html"]')) {
      const accountLink = document.createElement("a");
      accountLink.href = "cuenta.html";
      accountLink.textContent = "Mi cuenta";
      nav.appendChild(accountLink);
    }
  });
  const menuButton = document.querySelector(".nav-menu-btn");
  const links = document.querySelector(".nav-links");
  if (menuButton && links) {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.addEventListener("click", () => {
      const isOpen = links.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    });
    links.addEventListener("click", event => {
      if (event.target.closest("a")) {
        links.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Abrir menú");
      }
    });
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeAuth();
      links?.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
      menuButton?.setAttribute("aria-label", "Abrir menú");
    }
  });
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(a => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });
  loadSupabase();
});
