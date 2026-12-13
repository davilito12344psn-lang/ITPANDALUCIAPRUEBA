// ITP Andalucía — autenticación compartida con Supabase
// La clave publishable es pública; la seguridad de los datos depende de RLS.
const SUPABASE_URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";

let supabaseClient = null;
let currentProfile = null;
let authMode = "login";
let authInitialized = false;
let verifiedAccess = null;

async function recordSiteActivity(eventType, payload = {}) {
  try {
    if (!supabaseClient) return;
    const { data, error } = await supabaseClient.auth.getSession();
    const token = data?.session?.access_token;
    if (error || !token) return;
    await fetch(`${SUPABASE_URL}/functions/v1/site-activity`, {
      method: "POST",
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "track",
        eventType,
        pagePath: location.pathname,
        actionLabel: payload.actionLabel || null,
        targetUrl: payload.targetUrl || null
      }),
      cache: "no-store",
      credentials: "omit",
      keepalive: true
    });
  } catch (_) {
    // La auditoría nunca debe interrumpir la navegación o una operación del usuario.
  }
}

function trackVisitorSession() {
  try {
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    let visitorId = sessionStorage.getItem("itprf-visitor-session");
    if (!visitorId) {
      if (!crypto?.randomUUID) return;
      visitorId = crypto.randomUUID();
      sessionStorage.setItem("itprf-visitor-session", visitorId);
    }
    void fetch("https://mlfdqdroqtzptfjbgbjt.supabase.co/functions/v1/site-visitor", {
      method: "POST",
      headers: { apikey: "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL", "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId }),
      cache: "no-store",
      credentials: "omit",
      keepalive: true
    }).catch(() => {});
  } catch (_) {
    // El contador de visitas nunca debe afectar a la navegación.
  }
}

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
      <p class="eyebrow">ITPRF ANDALUCÍA</p>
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
        <label class="auth-field auth-password-field">Contraseña
          <input name="password" type="password" minlength="1" autocomplete="current-password" required>
        </label>
        <label class="auth-field auth-confirm-field" hidden>Repite la nueva contraseña
          <input name="confirmPassword" type="password" minlength="12" autocomplete="new-password">
        </label>
        <button class="btn btn-primary auth-submit" type="submit">Entrar</button>
        <button class="auth-forgot" type="button">¿Has olvidado tu contraseña?</button>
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
  panel.querySelector(".auth-forgot").addEventListener("click", () => setAuthMode("recovery"));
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
  authMode = ["signup", "recovery", "update-password"].includes(mode) ? mode : "login";
  const panel = document.getElementById("auth-panel");
  if (!panel) return;
  const isRecovery = authMode === "recovery";
  const isUpdate = authMode === "update-password";
  const isSignup = authMode === "signup";
  panel.querySelectorAll(".auth-tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.mode === authMode);
    tab.hidden = isRecovery || isUpdate;
  });
  panel.querySelector(".auth-tabs").hidden = isRecovery || isUpdate;
  panel.querySelector(".auth-password-field").hidden = isRecovery;
  panel.querySelector(".auth-confirm-field").hidden = !isUpdate;
  panel.querySelector('input[name="password"]').required = !isRecovery;
  panel.querySelector('input[name="password"]').minLength = (isSignup || isUpdate) ? 12 : 1;
  panel.querySelector('input[name="confirmPassword"]').minLength = 12;
  panel.querySelector('input[name="confirmPassword"]').required = isUpdate;
  panel.querySelector(".auth-forgot").hidden = isRecovery || isUpdate || isSignup;
  panel.querySelector(".auth-submit").textContent = isRecovery ? "Enviar enlace de recuperación" : isUpdate ? "Guardar nueva contraseña" : isSignup ? "Crear cuenta" : "Entrar";
  panel.querySelector('input[name="password"]').autocomplete = isUpdate || isSignup ? "new-password" : "current-password";
  panel.querySelector("#auth-title").textContent = isRecovery ? "Recuperar contraseña" : isUpdate ? "Crear nueva contraseña" : isSignup ? "Crea tu cuenta" : "Accede a tu cuenta";
  panel.querySelector(".auth-intro").textContent = isRecovery
    ? "Te enviaremos un enlace para restablecer tu contraseña."
    : isUpdate ? "Elige una contraseña nueva para tu cuenta."
    : isSignup ? "Regístrate con tu correo electrónico y una contraseña." : "Introduce tus datos para acceder a tu perfil.";
  setAuthMessage("");
}
async function submitAuth(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector(".auth-submit");
  if (!supabaseClient) {
    setAuthMessage("El servicio de acceso está cargando. Espera unos segundos y vuelve a intentarlo.", "error");
    document.querySelectorAll(".service-choice[data-href]").forEach(card => {
    card.addEventListener("click", event => {
      if (event.target.closest("a,button")) return;
      const destination = card.dataset.href;
      if (destination) location.href = destination;
    });
    card.addEventListener("keydown", event => {
      if ((event.key === "Enter" || event.key === " ") && !event.target.closest("a,button")) {
        event.preventDefault();
        const destination = card.dataset.href;
        if (destination) location.href = destination;
      }
    });
  });
  loadSupabase();
    return;
  }
  const data = new FormData(form);
  const email = String(data.get("email") || "").trim().toLowerCase();
  const password = String(data.get("password") || "");
  submit.disabled = true;
  const originalLabel = submit.textContent;
  submit.textContent = "Procesando…";
  setAuthMessage("");
  try {
    if (authMode === "recovery") {
      const redirectTo = location.origin + location.pathname;
      const { error } = await supabaseClient.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw error;
      setAuthMessage("Si existe una cuenta con ese correo, recibirás un enlace para cambiar la contraseña. Revisa también la carpeta de spam.", "success");
      return;
    }
    if (authMode === "update-password") {
      const confirmPassword = String(data.get("confirmPassword") || "");
      if (password.length < 12 || password !== confirmPassword) {
        setAuthMessage("Las contraseñas deben coincidir y tener al menos 12 caracteres.", "error");
        return;
      }
      const { error } = await supabaseClient.auth.updateUser({ password });
      if (error) throw error;
      setAuthMessage("Contraseña actualizada. Ya puedes entrar con ella.", "success");
      setTimeout(() => { setAuthMode("login"); }, 1200);
      return;
    }
    const result = authMode === "signup"
      ? await supabaseClient.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } })
      : await supabaseClient.auth.signInWithPassword({ email, password });
    if (result.error) throw result.error;
    if (authMode === "signup" && !result.data.session) {
      setAuthMessage("Registro creado. Confirma tu correo desde el mensaje que te hemos enviado y después inicia sesión.", "success");
    } else {
      await refreshProfile();
      await updateProtectedAreas();
      void recordSiteActivity(authMode === "signup" ? "signup_success" : "login_success");
      setAuthMessage("Has iniciado sesión correctamente.", "success");
      setTimeout(() => { closeAuth(); location.reload(); }, 700);
    }
  } catch (error) {
    const code = error?.code || error?.name || "";
    const raw = String(error?.message || "");
    let message = raw || "No se ha podido completar la operación.";
    if (code === "invalid_credentials" || /invalid login credentials/i.test(raw)) {
      message = "El correo o la contraseña no coinciden. Comprueba los datos o utiliza «¿Has olvidado tu contraseña?» para crear una nueva.";
    } else if (code === "email_not_confirmed" || /email not confirmed/i.test(raw)) {
      message = "Tu correo todavía no está confirmado. Busca el mensaje de confirmación en tu bandeja de entrada o en spam.";
    } else if (code === "over_email_send_rate_limit" || /rate limit/i.test(raw)) {
      message = "Se han solicitado demasiados correos en poco tiempo. Espera unos minutos antes de volver a intentarlo.";
    } else if (/user already registered/i.test(raw)) {
      message = "Este correo ya tiene una cuenta. Vuelve a «Iniciar sesión» o recupera la contraseña.";
    } else if (/password should be at least/i.test(raw)) {
      message = "La contraseña debe tener al menos 12 caracteres.";
    }
    setAuthMessage(message, "error");
  } finally {
    submit.disabled = false;
    submit.textContent = originalLabel;
  }
}
async function refreshProfile() {
  if (!supabaseClient) return null;
  const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !user) { currentProfile = null; window.dispatchEvent(new CustomEvent("itprf-auth-ready",{detail:{profile:null}})); return null; }
  const { data, error } = await supabaseClient.from("perfiles")
    .select("id,email,es_admin,nivel,rango").eq("id", user.id).maybeSingle();
  if (error) {
    console.error("Error consultando perfil:", error.message);
    currentProfile = { id: user.id, email: user.email, es_admin: false, nivel: "registrado" };
  } else {
    currentProfile = data || { id: user.id, email: user.email, es_admin: false, nivel: "registrado" };
  }
  try { const {data:rank,error:rankError}=await supabaseClient.rpc("mi_rango"); if(!rankError&&typeof rank==="string") currentProfile.rango=rank; } catch (_) {}
  window.dispatchEvent(new CustomEvent("itprf-auth-ready",{detail:{profile:currentProfile}}));
  return currentProfile;
}

async function getVerifiedServerAccess(profile) {
  if (!profile || !supabaseClient) return null;
  const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
  const token = sessionData?.session?.access_token;
  if (sessionError || !token) return null;
  const response = await fetch(`${SUPABASE_URL}/functions/v1/premium-access`, {
    method: "GET",
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}` },
    cache: "no-store",
    credentials: "omit"
  });
  if (!response.ok) throw new Error("El servidor no pudo verificar los permisos de la cuenta.");
  const access = await response.json();
  if (currentProfile?.id !== profile.id) return null;
  if (access.user_id !== profile.id || access.authenticated !== true) throw new Error("La identidad de la sesión no coincide.");
  return access;
}

async function updateProtectedAreas() {
  const profile = currentProfile;
  verifiedAccess = null;
  if (profile && supabaseClient) {
    try {
      verifiedAccess = await getVerifiedServerAccess(profile);
    } catch (error) {
      console.warn("Verificación Premium en servidor no disponible; se bloquea el acceso.", error?.message || "");
    }
  }
  if ((currentProfile?.id || null) !== (profile?.id || null)) return;
  const allowed = !!verifiedAccess && verifiedAccess.features?.includes("premium_calculators") === true;
  document.querySelectorAll("[data-premium-area]").forEach(area => {
    if (typeof area._premiumOriginalHTML === "undefined") area._premiumOriginalHTML = area.innerHTML;
    const singlePurchaseModule = String(area.dataset.singlePurchaseModule || "");
    const hasSinglePurchase = !!singlePurchaseModule && verifiedAccess?.module_access?.[singlePurchaseModule] === true;
    const areaAllowed = hasSinglePurchase || (area.dataset.requiredFeature
      ? Array.isArray(verifiedAccess?.features) && verifiedAccess.features.includes(area.dataset.requiredFeature)
      : allowed);
    if (areaAllowed) {
      if (area._premiumLocked === true) { area.innerHTML = area._premiumOriginalHTML; window.dispatchEvent(new Event("itprf-premium-area-restored")); }
      area._premiumLocked = false;
      area.hidden = false;
      return;
    }
    if (area._premiumLocked !== true) {
      area.innerHTML = `
        <section class="card premium-access-wall" aria-live="polite">
          <p class="eyebrow">ÁREA EXCLUSIVA</p>
          <h2>Este es el tramo avanzado de la calculadora</h2>
          <p>Esta herramienta tiene dos formas de acceso: una suscripción que la incluya o la compra individual de este módulo, sin cuota recurrente. La compra individual se solicita desde el catálogo y el acceso se activa cuando el propietario verifica el pago.</p>
          <div class="service-actions">
            <button class="btn btn-primary login-open" type="button">Iniciar sesión</button>
            ${singlePurchaseModule ? `<a class="btn btn-secondary" href="planes.html?modulo=${encodeURIComponent(singlePurchaseModule)}#catalogo-modulos">Elegir compra individual · pago único ${area.dataset.singlePurchasePrice || ""}</a>` : ""}
            <a class="btn btn-secondary" href="planes.html#planes">Ver suscripciones</a>
            <a class="btn btn-secondary" href="tarifas.html">Consultar tarifas</a>
          </div>
        </section>`;
    }
    area._premiumLocked = true;
    area.hidden = false;
  });
  document.querySelectorAll("[data-required-feature]:not([data-premium-area])").forEach(area => {
    const feature = String(area.dataset.requiredFeature || "");
    if (!feature) return;
    if (typeof area._planOriginalHTML === "undefined") area._planOriginalHTML = area.innerHTML;
    const features = Array.isArray(verifiedAccess?.features) ? verifiedAccess.features : [];
    if (features.includes(feature)) {
      if (area._planLocked === true) { area.innerHTML = area._planOriginalHTML; window.dispatchEvent(new Event("itprf-plan-area-restored")); }
      area._planLocked = false;
      area.hidden = false;
      return;
    }
    if (area._planLocked !== true) {
      area.innerHTML = `
        <section class="card premium-access-wall" aria-live="polite">
          <p class="eyebrow">CONTENIDO NO INCLUIDO EN TU PLAN</p>
          <h2>Necesitas otro plan para acceder</h2>
          <p>Esta herramienta no está incluida en tu plan actual o tu suscripción no está activa. Consulta los planes disponibles.</p>
          <div class="service-actions"><a class="btn btn-primary" href="planes.html">Ver planes</a></div>
        </section>`;
    }
    area._planLocked = true;
    area.hidden = false;
  });
  document.querySelectorAll("[data-admin-only]").forEach(el => { el.hidden = verifiedAccess?.admin !== true; });
  const adminMfaSetup = document.getElementById("admin-mfa-setup");
  if (adminMfaSetup) adminMfaSetup.hidden = verifiedAccess?.admin_mfa_required !== true;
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
    adminPanel.hidden = verifiedAccess?.admin !== true;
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
  await renderCaseTracking(profile);
}

async function renderCaseTracking(profile) {
  const panel=document.getElementById("case-tracking-panel");
  if(!panel||!supabaseClient)return;
  const list=document.getElementById("my-case-list"), notices=document.getElementById("my-notification-list");
  const admin=document.getElementById("admin-case-tools");
  if(!profile){if(list)list.textContent="Inicia sesión para consultar tus expedientes.";if(notices)notices.textContent="Inicia sesión para consultar tus notificaciones.";if(admin)admin.hidden=true;return;}
  if(list)list.textContent="Cargando expedientes…";
  const {data:cases,error}=await supabaseClient.from("expedientes").select("id,codigo,titulo,area,estado,resumen,fecha_apertura,fecha_actualizacion").eq("cliente_id",profile.id).order("fecha_actualizacion",{ascending:false});
  if(list){list.replaceChildren();if(error){list.textContent="No se pudieron cargar los expedientes.";console.error(error.message);}else if(!cases?.length){list.textContent="Todavía no tienes expedientes asociados a esta cuenta.";}else{
    for(const item of cases){
      const card=document.createElement("article");card.className="notice-item";
      const title=document.createElement("h3");title.textContent=item.titulo+" · "+item.codigo;
      const meta=document.createElement("p");meta.className="eyebrow";meta.textContent=item.area+" · "+({recibido:"Recibido",documentacion_pendiente:"Documentación pendiente",en_revision:"En revisión",presentado:"Presentado",resuelto:"Resuelto",archivado:"Archivado"}[item.estado]||item.estado);
      const summary=document.createElement("p");summary.textContent=item.resumen||"Sin observaciones iniciales.";
      const date=document.createElement("small");date.textContent="Última actualización: "+new Date(item.fecha_actualizacion).toLocaleString("es-ES");
      card.append(title,meta,summary,date);
      const {data:movements}=await supabaseClient.from("expediente_movimientos").select("estado,nota,creado_en").eq("expediente_id",item.id).eq("visible_cliente",true).order("creado_en",{ascending:false}).limit(8);
      if(movements?.length){const h=document.createElement("h4");h.textContent="Historial";card.append(h);for(const move of movements){const p=document.createElement("p");p.textContent=new Date(move.creado_en).toLocaleDateString("es-ES")+" · "+move.estado.replaceAll("_"," ")+": "+move.nota;card.append(p);}}
      list.append(card);
    }
  }}
  const {data:alerts,error:alertError}=await supabaseClient.from("notificaciones_cliente").select("id,titulo,cuerpo,creado_en,leida_en").eq("usuario_id",profile.id).order("creado_en",{ascending:false}).limit(30);
  if(notices){notices.replaceChildren();if(alertError){notices.textContent="No se pudieron cargar las notificaciones.";}else if(!alerts?.length){notices.textContent="No tienes notificaciones nuevas.";}else for(const item of alerts){const card=document.createElement("article");card.className="notice-item";const h=document.createElement("h3");h.textContent=item.titulo;const p=document.createElement("p");p.textContent=item.cuerpo;const date=document.createElement("small");date.textContent=new Date(item.creado_en).toLocaleString("es-ES");card.append(h,p,date);if(!item.leida_en){const btn=document.createElement("button");btn.type="button";btn.className="btn btn-secondary";btn.textContent="Marcar como leída";btn.addEventListener("click",async()=>{const {error}=await supabaseClient.from("notificaciones_cliente").update({leida_en:new Date().toISOString()}).eq("id",item.id).eq("usuario_id",profile.id);if(!error)await renderCaseTracking(profile);});card.append(btn);}notices.append(card);}}
  if(verifiedAccess?.admin !== true){if(admin)admin.hidden=true;return;}
  if(admin)admin.hidden=false;
  const {data:users}=await supabaseClient.from("perfiles").select("id,email").order("email");
  const createForm=document.getElementById("admin-case-create-form"),clientSelect=createForm?.elements.client_id;
  if(clientSelect){clientSelect.replaceChildren(new Option("Selecciona un cliente",""));(users||[]).filter(u=>u.id!==profile.id).forEach(u=>clientSelect.add(new Option(u.email||"Cliente",u.id)));}
  const {data:allCases}=await supabaseClient.from("expedientes").select("id,codigo,titulo,cliente_id").order("fecha_actualizacion",{ascending:false});
  const updateForm=document.getElementById("admin-case-update-form"),caseSelect=updateForm?.elements.case_id;
  if(caseSelect){caseSelect.replaceChildren(new Option("Selecciona un expediente",""));(allCases||[]).forEach(x=>caseSelect.add(new Option(x.codigo+" · "+x.titulo,x.id)));}
  if(createForm)createForm.onsubmit=async ev=>{ev.preventDefault();const f=new FormData(createForm);const payload={cliente_id:String(f.get("client_id")),codigo:String(f.get("code")).trim(),area:String(f.get("area")),titulo:String(f.get("title")).trim(),resumen:String(f.get("summary")||"").trim(),creado_por:profile.id};const {error}=await supabaseClient.from("expedientes").insert(payload);const status=document.getElementById("admin-case-create-status");if(status)status.textContent=error?"No se pudo crear. Comprueba que el código no esté repetido.":"Expediente creado correctamente.";if(!error){createForm.reset();await renderCaseTracking(profile);}};
  if(updateForm)updateForm.onsubmit=async ev=>{ev.preventDefault();const f=new FormData(updateForm),id=String(f.get("case_id")),state=String(f.get("status")),note=String(f.get("note")).trim(),item=(allCases||[]).find(x=>x.id===id);if(!item)return;const {error:updateError}=await supabaseClient.from("expedientes").update({estado:state,fecha_actualizacion:new Date().toISOString()}).eq("id",id);if(updateError){document.getElementById("admin-case-update-status").textContent="No se pudo actualizar el expediente.";return;}const {error:moveError}=await supabaseClient.from("expediente_movimientos").insert({expediente_id:id,estado:state,nota,visible_cliente:true,creado_por:profile.id});const {error:noticeError}=await supabaseClient.from("notificaciones_cliente").insert({usuario_id:item.cliente_id,titulo:"Actualización de expediente "+item.codigo,cuerpo:note,expediente_id:id,creado_por:profile.id});const status=document.getElementById("admin-case-update-status");if(status)status.textContent=moveError||noticeError?"El estado se actualizó, pero hubo un problema guardando el historial o la notificación. Revisa antes de repetir.":"Actualización guardada y notificación interna enviada al área privada del cliente.";updateForm.reset();await renderCaseTracking(profile);};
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
    .select("id,sender_id,recipient_id,sender_rank,asunto,cuerpo,leido_en,creado_en")
    .order("creado_en", { ascending: false }).limit(40);
  box.replaceChildren();
  if (error) { box.textContent = "No se han podido cargar los mensajes."; console.error(error.message); return; }
  if (!data?.length) { box.textContent = "Todavía no hay mensajes."; return; }
  const { data: directory } = await supabaseClient.from("directorio_usuarios").select("user_id,alias").eq("visible", true);
  const aliases = new Map((directory || []).map(person => [person.user_id, person.alias]));
  const rankLabels={visitante:"Visitante",registrado:"Registrado",cliente:"Cliente",premium:"Premium",profesional:"Profesional",administrador:"Administrador",propietario:"Propietario"};
  for (const item of data) {
    const article=document.createElement("article"); article.className="message-item";
    const title=document.createElement("h3"); title.textContent=item.asunto;
    const body=document.createElement("p"); body.textContent=item.cuerpo;
    const meta=document.createElement("time"); meta.textContent=new Date(item.creado_en).toLocaleString("es-ES");
    const direction=document.createElement("span"); direction.className="eyebrow";
    if (item.sender_id === profile.id) direction.textContent = item.recipient_id ? "ENVIADO A " + (aliases.get(item.recipient_id) || "OTRO USUARIO") : "ENVIADO A LA GESTORÍA";
    else direction.textContent = "DE " + (aliases.get(item.sender_id) || "USUARIO");
    const senderRank=item.sender_rank||"registrado";
    const rank=document.createElement("span");rank.className="membership-pill rank-badge rank-"+(["visitante","registrado","cliente","premium","profesional","administrador","propietario"].includes(senderRank)?senderRank:"registrado");
    rank.textContent=rankLabels[senderRank]||"Registrado";
    article.append(direction,rank,title,body,meta);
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

async function renderPlanRequests(profile) {
  const panel=document.getElementById("owner-plan-requests");
  if(!panel)return;
  if(profile?.rango!=="propietario" && verifiedAccess?.creator !== true){panel.hidden=true;const requests=document.getElementById("owner-plan-requests");if(requests)requests.hidden=true;return;}
  panel.hidden=false;
  const list=document.getElementById("owner-plan-request-list");
  const status=document.getElementById("owner-plan-request-status");
  const refresh=document.getElementById("owner-plan-request-refresh");
  const load=async()=>{
    if(verifiedAccess?.admin!==true){if(status)status.textContent="Activa y completa MFA para consultar solicitudes como propietario.";if(list)list.replaceChildren();return;}
    if(status)status.textContent="Cargando solicitudes…";
    if(list)list.replaceChildren();
    const {data:sessionData}=await supabaseClient.auth.getSession();
    const token=sessionData?.session?.access_token;
    try{
      const response=await fetch(`${SUPABASE_URL}/functions/v1/plan-requests-admin`,{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+token},body:JSON.stringify({action:"list"}),cache:"no-store"});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||"No se pudieron cargar las solicitudes.");
      const rows=result.requests||[];
      const pending=rows.filter(x=>x.status==="pendiente").length;
      if(status)status.textContent=rows.length+" solicitudes · "+pending+" pendientes. La aprobación no asigna automáticamente un rol ni activa el plan.";
      if(!list)return;
      if(!rows.length){list.textContent="Todavía no hay solicitudes.";return;}
      rows.forEach(item=>{
        const card=document.createElement("article");card.className="notice-item";
        const title=document.createElement("h3");title.textContent=(item.plan||"Plan").toUpperCase()+" · "+(item.billing_period==="yearly"?"Anual":"Mensual");
        const state=document.createElement("strong");state.textContent="Estado: "+item.status;state.className="plan-request-state";
        const details=document.createElement("p");details.textContent=item.full_name+" · "+item.email+" · "+item.phone+(item.username?" · Usuario: "+item.username:"");
        const amount=document.createElement("p");amount.textContent="Importe publicado: "+new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(Number(item.amount_eur))+" · Recibida: "+new Date(item.created_at).toLocaleString("es-ES");
        const message=document.createElement("p");message.textContent=item.message||"Sin mensaje adicional.";
        card.append(title,state,details,amount,message);
        if(item.status==="pendiente"){
          const actions=document.createElement("div");actions.className="account-actions";
          const approve=document.createElement("button");approve.type="button";approve.className="btn btn-primary";approve.textContent="Aprobar solicitud";
          const reject=document.createElement("button");reject.type="button";reject.className="btn btn-secondary";reject.textContent="Rechazar";
          const update=async(next)=>{approve.disabled=true;reject.disabled=true;if(status)status.textContent="Guardando resolución…";try{const {data:session}=await supabaseClient.auth.getSession();const res=await fetch(`${SUPABASE_URL}/functions/v1/plan-requests-admin`,{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+session?.session?.access_token},body:JSON.stringify({action:"update",id:item.id,status:next}),cache:"no-store"});const out=await res.json().catch(()=>({}));if(!res.ok)throw new Error(out.error||"No se pudo actualizar.");await load();}catch(err){if(status)status.textContent=err.message||"No se pudo actualizar.";approve.disabled=false;reject.disabled=false;}};
          approve.addEventListener("click",()=>update("aprobada"));reject.addEventListener("click",()=>update("rechazada"));actions.append(approve,reject);card.append(actions);
        }
        if(item.status==="aprobada"){const note=document.createElement("p");note.textContent="Solicitud aprobada. La asignación del rango y la activación del plan se realizan por separado desde la gestión de cuentas.";card.append(note);}
        list.append(card);
      });
    }catch(error){if(status)status.textContent=error.message||"No se pudieron cargar las solicitudes.";}
  };
  if(refresh&&!refresh.dataset.bound){refresh.dataset.bound="true";refresh.addEventListener("click",load);}
  await load();
}

async function renderOwnerCommandCenter(profile) {
  const panel = document.getElementById("owner-command-center");
  if (!panel) return;
  const isOwner = profile?.rango === "propietario" || verifiedAccess?.creator === true;
  panel.hidden = !isOwner;
  if (!isOwner || panel.dataset.initialized === "true") return;
  panel.dataset.initialized = "true";

  const status = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  const dateLabel = (value) => value ? new Date(value).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" }) : "Sin datos";
  const request = async (action) => {
    if (!supabaseClient) throw new Error("El cliente de Supabase todavía no está inicializado.");
    const { data: sessionData } = await supabaseClient.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) throw new Error("La sesión ha caducado. Vuelve a iniciar sesión.");
    const response = await fetch(`${SUPABASE_URL}/functions/v1/owner-dashboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
      body: JSON.stringify({ action }),
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "No se pudo consultar el centro de mando.");
    return data;
  };
  const item = (titleText, description, meta) => {
    const article = document.createElement("article");
    article.className = "notice-item";
    const title = document.createElement("h3"); title.textContent = titleText || "Registro";
    const detail = document.createElement("p"); detail.textContent = description || "";
    const small = document.createElement("small"); small.textContent = meta || "";
    article.append(title, detail, small);
    return article;
  };
  const setItems = (id, rows, emptyText, mapper) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.replaceChildren();
    if (!rows?.length) { target.textContent = emptyText; return; }
    rows.forEach((row) => target.append(mapper(row)));
  };

  let overviewLoaded = false;
  const loadOverview = async () => {
    status("owner-business-status", "Actualizando indicadores de empresa, solicitudes y expedientes…");
    try {
      const data = await request("business_overview");
      const m = data.metrics || {};
      const kpis = [
        ["Solicitudes comerciales", m.total_requests ?? 0, (m.pending_requests ?? 0) + " pendientes"],
        ["Suscripciones activas", m.active_subscriptions ?? 0, "Según estados registrados"],
        ["Expedientes abiertos", m.open_cases ?? 0, "De " + (m.total_cases ?? 0) + " expedientes no eliminados"],
        ["Mensajes sin leer", m.unread_case_messages ?? 0, "Mensajes de expedientes"],
        ["Servicios activos", m.active_services ?? 0, "Según catálogo de servicios"],
      ];
      const grid = document.getElementById("owner-business-kpis");
      if (grid) {
        grid.replaceChildren();
        kpis.forEach(([label, value, note]) => {
          const card = document.createElement("article"); card.className = "account-stat";
          const name = document.createElement("span"); name.textContent = label;
          const number = document.createElement("strong"); number.textContent = Number(value).toLocaleString("es-ES");
          const small = document.createElement("small"); small.textContent = note;
          card.append(name, number, small); grid.append(card);
        });
      }
      setItems("owner-business-details", data.recent_requests, "No hay solicitudes comerciales registradas.", row =>
        item("Solicitud · " + (row.full_name || row.plan || "Cliente"), "Plan: " + (row.plan || "No indicado") + " · Estado: " + (row.status || "Sin estado"), "Importe solicitado: " + (row.amount_eur == null ? "No indicado" : Number(row.amount_eur).toLocaleString("es-ES", { style: "currency", currency: "EUR" })) + " · " + dateLabel(row.created_at)));
      const cases = data.recent_cases || [];
      setItems("owner-case-list", cases, "No hay expedientes registrados.", row =>
        item((row.codigo || "Expediente") + " · " + (row.titulo || ""), "Área: " + (row.area || "General") + " · Estado: " + (row.estado || "Sin estado"), "Última actualización: " + dateLabel(row.fecha_actualizacion || row.fecha_apertura)));
      setItems("owner-services-list", data.services, "El catálogo no contiene servicios.", row =>
        item(row.service_name || row.service_key, row.description || row.area || "", "Área: " + (row.area || "General") + " · " + (row.is_active ? "Activo" : "Inactivo") + " · Acceso: " + (row.access_class || "No indicado")));
      status("owner-business-status", "Resumen actualizado. Las cifras reflejan los registros disponibles en la base de datos.");
      const note = document.getElementById("owner-finance-note");
      if (note) note.textContent = data.finance_note || "Los importes solicitados no se consideran cobros confirmados.";
      status("owner-services-status", (data.services || []).length + " servicios del catálogo consultados. La disponibilidad funcional de cada calculadora requiere pruebas específicas.");
      overviewLoaded = true;
    } catch (error) {
      status("owner-business-status", error.message || "No se pudo cargar el resumen.");
      status("owner-services-status", error.message || "No se pudo cargar el catálogo.");
      status("owner-monitoring-status", error.message || "No se pudo consultar el estado técnico.");
    }
  };

  let monitoringLoaded = false;
  const loadMonitoring = async () => {
    status("owner-monitoring-status", "Consultando incidentes, actualizaciones normativas y monitores…");
    try {
      const data = await request("monitoring");
      setItems("owner-security-list", data.incidents, "No hay incidentes registrados en el periodo consultado.", row =>
        item((row.severity || "Aviso").toUpperCase() + " · " + (row.event_type || "Incidente"), "Origen: " + (row.source || "No indicado"), dateLabel(row.created_at)));
      setItems("owner-tax-events-list", (data.tax_events || []).filter(row => !["not_relevant","resolved"].includes(row.review_status)), "No hay cambios oficiales pendientes de revisión.", row =>
        item(row.title || row.page_key || "Cambio detectado", row.summary || row.excerpt || "Revisar la fuente oficial antes de aplicar cambios.", "Estado: " + (row.review_status || "Pendiente") + " · " + dateLabel(row.detected_at)));
      const runs = [
        ...(data.legal_runs || []).map(row => ({ ...row, monitor: "Monitor normativo" })),
        ...(data.extension_runs || []).map(row => ({ ...row, monitor: "Monitor de Extranjería" })),
      ].sort((a,b) => new Date(b.started_at || 0) - new Date(a.started_at || 0));
      setItems("owner-monitor-runs-list", runs, "No hay ejecuciones de monitores disponibles.", row =>
        item(row.monitor + " · " + (row.status || "Sin estado"), "Fuentes revisadas: " + (row.sources_checked ?? "—") + " · Cambios: " + (row.sources_changed ?? "—"), "Inicio: " + dateLabel(row.started_at) + " · Fin: " + dateLabel(row.finished_at)));
      status("owner-monitoring-status", "Supervisión actualizada. Los cambios detectados son avisos para revisión humana, no modificaciones fiscales automáticas.");
      monitoringLoaded = true;
    } catch (error) {
      status("owner-monitoring-status", error.message || "No se pudo cargar la supervisión.");
    }
  };

  let guardLoaded = false;
  const loadGuard = async () => {
    status("owner-guard-status", "Sincronizando incidencias y generando informes PDF privados…");
    const incidentsTarget = document.getElementById("owner-guard-incidents");
    const reportsTarget = document.getElementById("owner-guard-reports");
    if (incidentsTarget) incidentsTarget.replaceChildren();
    if (reportsTarget) reportsTarget.replaceChildren();
    try {
      const { data: sessionData } = await supabaseClient.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error("La sesión ha caducado. Vuelve a iniciar sesión.");
      const response = await fetch(`${SUPABASE_URL}/functions/v1/autonomous-guard-admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
        body: JSON.stringify({ action: "sync" }),
        cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudo actualizar AUTONOMOUS GUARD.");
      const incidents = data.incidents || [];
      const reports = data.reports || [];
      if (incidentsTarget) {
        if (!incidents.length) incidentsTarget.textContent = "No hay incidencias importadas de las fuentes conectadas.";
        incidents.forEach(row => {
          const card = document.createElement("article"); card.className = "notice-item";
          const title = document.createElement("h3"); title.textContent = (row.severity || "medium").toUpperCase() + " · " + (row.title || "Incidencia");
          const detail = document.createElement("p"); detail.textContent = (row.summary || "Sin descripción") + " · Estado: " + (row.status || "detectado");
          card.append(title, detail);
          if (row.cause) { const cause = document.createElement("p"); cause.textContent = "Diagnóstico: " + row.cause; card.append(cause); }
          if (row.correction) { const correction = document.createElement("p"); correction.textContent = "Corrección / siguiente actuación: " + row.correction; card.append(correction); }
          const meta = document.createElement("small"); meta.textContent = "Categoría: " + (row.category || "otra") + " · Servicio: " + (row.affected_service || "No indicado") + " · " + dateLabel(row.detected_at);
          card.append(meta); incidentsTarget.append(card);
        });
      }
      if (reportsTarget) {
        if (!reports.length) reportsTarget.textContent = "Todavía no hay informes PDF.";
        reports.forEach(row => {
          const card = document.createElement("article"); card.className = "notice-item";
          const title = document.createElement("h3"); title.textContent = row.file_name || "Informe de incidencia";
          const detail = document.createElement("p"); detail.textContent = "Informe PDF individual · Generado: " + dateLabel(row.generated_at);
          card.append(title, detail);
          if (row.signed_url) {
            const link = document.createElement("a"); link.href = row.signed_url; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "Abrir / descargar PDF";
            card.append(link);
          } else {
            const note = document.createElement("small"); note.textContent = "El archivo está archivado; no se pudo crear un enlace temporal ahora."; card.append(note);
          }
          reportsTarget.append(card);
        });
      }
      status("owner-guard-status", incidents.length + " incidencias sincronizadas · " + reports.length + " informes PDF disponibles. Los informes se generan automáticamente al sincronizar.");
      guardLoaded = true;
    } catch (error) {
      status("owner-guard-status", error.message || "No se pudo cargar AUTONOMOUS GUARD.");
      if (incidentsTarget) incidentsTarget.textContent = "No se pudieron consultar las incidencias.";
      if (reportsTarget) reportsTarget.textContent = "No se pudieron consultar los informes.";
    }
  };

  let roleAuditLoaded = false;
  const loadRoleAudit = async () => {
    status("owner-role-audit-status", "Consultando el registro privado de cambios de roles…");
    try {
      const data = await request("role_audit");
      setItems("owner-role-audit-list", data.events, "No hay cambios de roles registrados.", row => {
        const previous = (row.old_rank || "sin rango") + (row.old_is_admin ? " · admin" : "");
        const next = (row.new_rank || "sin rango") + (row.new_is_admin ? " · admin" : "");
        const plan = "Plan solicitado: " + (row.requested_plan_code || "no modificado") +
          " · Estado: " + (row.requested_plan_status || "no indicado") +
          " · Pago verificado: " + (row.payment_verified ? "sí" : "no");
        return item("Cambio de rango · " + previous + " → " + next,
          "Actor: " + row.actor_user_id + " · Cuenta afectada: " + row.target_user_id,
          dateLabel(row.created_at) + " · " + plan);
      });
      status("owner-role-audit-status", (data.events || []).length + " registros consultados. El historial es privado y de solo anexado.");
      roleAuditLoaded = true;
    } catch (error) {
      status("owner-role-audit-status", error.message || "No se pudo consultar el historial.");
    }
  };
  const roleAuditDropdown = document.getElementById("owner-role-audit-dropdown");
  if (roleAuditDropdown && roleAuditDropdown.dataset.bound !== "true") {
    roleAuditDropdown.dataset.bound = "true";
    roleAuditDropdown.addEventListener("toggle", () => {
      if (roleAuditDropdown.open && !roleAuditLoaded) void loadRoleAudit();
    });
  }
  const roleAuditRefresh = document.getElementById("owner-role-audit-refresh");
  if (roleAuditRefresh) roleAuditRefresh.addEventListener("click", () => void loadRoleAudit());

  const bindDropdown = (id, loader, once = true) => {
    const dropdown = document.getElementById(id);
    if (!dropdown || dropdown.dataset.bound === "true") return;
    dropdown.dataset.bound = "true";
    dropdown.addEventListener("toggle", () => {
      if (!dropdown.open) return;
      if (!once || (id === "owner-security-dropdown" ? !monitoringLoaded : !overviewLoaded)) void loader();
    });
  };
  bindDropdown("owner-business-dropdown", loadOverview);
  bindDropdown("owner-clients-dropdown", loadOverview);
  bindDropdown("owner-sales-dropdown", loadOverview);
  bindDropdown("owner-services-dropdown", loadOverview);
  bindDropdown("owner-security-dropdown", loadMonitoring);
  bindDropdown("owner-maintenance-dropdown", loadMonitoring);
  const bindButton = (id, callback) => {
    const button = document.getElementById(id);
    if (!button || button.dataset.bound === "true") return;
    button.dataset.bound = "true";
    button.addEventListener("click", callback);
  };
  bindButton("owner-business-refresh", loadOverview);
  bindButton("owner-services-refresh", loadOverview);
  bindButton("owner-monitoring-refresh", loadMonitoring);
  const guardDropdown = document.getElementById("owner-guard-dropdown");
  if (guardDropdown && guardDropdown.dataset.bound !== "true") {
    guardDropdown.dataset.bound = "true";
    guardDropdown.addEventListener("toggle", () => { if (guardDropdown.open && !guardLoaded) void loadGuard(); });
  }
  bindButton("owner-guard-refresh", loadGuard);
  const globalStatus = (message) => { const el = document.getElementById("owner-command-global-status"); if (el) el.textContent = message; };
  const refreshAll = async () => {
    globalStatus("Consultando datos reales de Supabase, registros de actividad y monitores…");
    const jobs = [loadOverview(), loadMonitoring()];
    ["owner-changes-refresh","owner-users-refresh","owner-visitors-refresh","owner-plan-request-refresh"].forEach(id => document.getElementById(id)?.click());
    await Promise.allSettled(jobs);
    globalStatus(verifiedAccess?.admin === true ? "Conexión realizada. Revisa el estado de cada apartado para ver si alguna fuente concreta ha devuelto un error." : "El panel está conectado, pero las operaciones administrativas requieren MFA (AAL2). Usa «Verificar acceso seguro (MFA)» para completar la verificación.");
  };
  bindButton("owner-command-refresh-all", refreshAll);
  bindButton("owner-command-mfa-link", () => { const target = document.getElementById("admin-mfa-setup"); target?.scrollIntoView({behavior:"smooth",block:"center"}); target?.removeAttribute("hidden"); document.getElementById("admin-mfa-start")?.focus({preventScroll:true}); globalStatus("La administración está protegida con MFA. Configura o verifica tu aplicación autenticadora y vuelve a actualizar el centro."); });
  globalStatus(verifiedAccess?.admin === true ? "Propietario verificado. Los apartados se conectarán a las fuentes de datos al abrirlos." : "Propietario detectado. Para consultar o modificar datos administrativos es obligatorio completar MFA (AAL2).");
  if (document.getElementById("owner-business-dropdown")?.open) void loadOverview();
  if (document.getElementById("owner-security-dropdown")?.open) void loadMonitoring();
}

async function renderOwnerSiteControl(profile) {
  const panel = document.getElementById("owner-site-control");
  if (!panel) return;
  if (profile?.rango !== "propietario" && verifiedAccess?.creator !== true) { panel.hidden = true; return; }
  panel.hidden = false;

  const ids = (id) => document.getElementById(id);
  const changesStatus = ids("owner-changes-status");
  const usersStatus = ids("owner-users-status");
  const visitorsStatus = ids("owner-visitors-status");
  const changesList = ids("owner-website-changes");
  const activityList = ids("owner-site-activity");
  const usersList = ids("owner-registered-users");
  const visitorsMetrics = ids("owner-visitors-metrics");
  const visitorsDays = ids("owner-visitors-days");
  const moreUsers = ids("owner-users-more");

  const dateLabel = (value) => value ? new Date(value).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" }) : "Sin datos";
  const request = async (action, payload = {}) => {
    const { data: sessionData } = await supabaseClient.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) throw new Error("La sesión ha caducado. Inicia sesión de nuevo.");
    const response = await fetch(`${SUPABASE_URL}/functions/v1/owner-dashboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
      body: JSON.stringify({ action, ...payload }),
      cache: "no-store",
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "No se pudo consultar el panel del propietario.");
    return result;
  };
  const makeItem = (titleText, detailText, metaText, url) => {
    const card = document.createElement("article");
    card.className = "notice-item";
    const title = document.createElement("h3");
    title.textContent = titleText || "Actividad";
    const detail = document.createElement("p");
    detail.textContent = detailText || "";
    const meta = document.createElement("small");
    meta.textContent = metaText || "";
    card.append(title, detail, meta);
    if (url) {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Ver publicación en GitHub";
      card.append(link);
    }
    return card;
  };

  let usersPage = 1;
  let usersNextPage = null;
  let usersLoaded = false;
  const loadChanges = async () => {
    if (changesStatus) changesStatus.textContent = "Consultando historial de publicaciones y actividad…";
    if (changesList) changesList.replaceChildren();
    if (activityList) activityList.replaceChildren();
    try {
      const result = await request("website_changes", { limit: 30 });
      const commits = result.commits || [];
      if (changesList) {
        if (!commits.length) changesList.textContent = result.github_warning || "No hay publicaciones disponibles.";
        commits.forEach((item) => changesList.append(makeItem(item.message, "Autor: " + (item.author || "No indicado") + " · Commit " + (item.sha || ""), dateLabel(item.date), item.url)));
      }
      const events = result.activity || [];
      if (activityList) {
        if (!events.length) activityList.textContent = "Todavía no hay actividad de usuario registrada.";
        events.forEach((item) => {
          const label = item.action_label || ({ page_view: "Visualización de página", logout: "Cierre de sesión", navigation: "Navegación" }[item.event_type] || item.event_type || "Actividad");
          const detail = [item.page_path, item.target_path ? "Destino: " + item.target_path : ""].filter(Boolean).join(" · ");
          activityList.append(makeItem(label, detail, dateLabel(item.created_at)));
        });
      }
      if (changesStatus) changesStatus.textContent = commits.length + " cambios publicados consultados · " + events.length + " eventos recientes registrados.";
      if (result.github_warning && changesStatus) changesStatus.textContent += " " + result.github_warning;
    } catch (error) {
      if (changesStatus) changesStatus.textContent = error.message || "No se pudo cargar el historial.";
    }
  };

  const appendUsers = (rows, clear) => {
    if (!usersList) return;
    if (clear) usersList.replaceChildren();
    if (!rows.length && clear) usersList.textContent = "No hay usuarios registrados.";
    rows.forEach((user) => {
      const detail = "Rango: " + (user.rank || "Usuario") + " · Plan: " + (user.plan || "Gratuito");
      const meta = "Registro: " + dateLabel(user.created_at) + " · Último acceso: " + dateLabel(user.last_sign_in_at);
      usersList.append(makeItem(user.email || "Correo no disponible", detail, meta));
    });
  };
  const loadUsers = async (reset = true) => {
    if (reset) { usersPage = 1; usersNextPage = null; usersLoaded = false; }
    if (usersStatus) usersStatus.textContent = "Consultando usuarios registrados y últimos accesos…";
    if (moreUsers) moreUsers.disabled = true;
    try {
      const result = await request("users", { page: usersPage, perPage: 100 });
      const rows = result.users || [];
      appendUsers(rows, reset);
      usersNextPage = result.next_page || null;
      usersLoaded = true;
      if (usersStatus) usersStatus.textContent = "Mostrando " + (usersList?.querySelectorAll(".notice-item").length || rows.length) + " cuentas. La fecha de registro y el último inicio de sesión proceden del sistema de autenticación.";
      if (moreUsers) moreUsers.hidden = !usersNextPage;
    } catch (error) {
      if (usersStatus) usersStatus.textContent = error.message || "No se pudo cargar la lista de usuarios.";
    } finally {
      if (moreUsers) moreUsers.disabled = false;
    }
  };

  const loadVisitors = async () => {
    if (visitorsStatus) visitorsStatus.textContent = "Calculando visitantes y visitas registradas…";
    if (visitorsMetrics) visitorsMetrics.replaceChildren();
    if (visitorsDays) visitorsDays.replaceChildren();
    try {
      const result = await request("overview");
      const metrics = [
        ["Visitantes únicos detectados · histórico", result.unique_visitors_total ?? 0, "Desde que se activó la medición"],
        ["Visitantes únicos · últimos 30 días", result.unique_visitors_30d ?? 0, "Navegadores/sesiones seudónimos"],
        ["Visitantes únicos · hoy", result.visitors_today ?? 0, "Fecha local de Madrid"],
        ["Visitas registradas · últimos 30 días", result.visit_sessions_30d ?? 0, "Una visita por identificador y día"],
      ];
      metrics.forEach(([label, value, note]) => {
        const card = document.createElement("article");
        card.className = "account-stat";
        const name = document.createElement("span"); name.textContent = label;
        const number = document.createElement("strong"); number.textContent = Number(value).toLocaleString("es-ES");
        const small = document.createElement("small"); small.textContent = note;
        card.append(name, number, small);
        visitorsMetrics?.append(card);
      });
      (result.visitor_series || []).slice(-30).reverse().forEach((day) => {
        visitorsDays?.append(makeItem(new Date(day.date + "T12:00:00").toLocaleDateString("es-ES", { dateStyle: "medium" }), Number(day.visitors || 0) + " visitantes detectados", "Conteo diario por identificador de sesión"));
      });
      if (visitorsStatus) visitorsStatus.textContent = "Estadísticas actualizadas. Los datos son aproximaciones de navegación, no una identificación personal.";
    } catch (error) {
      if (visitorsStatus) visitorsStatus.textContent = error.message || "No se pudieron cargar las visitas.";
    }
  };

  const changesDropdown = ids("owner-changes-dropdown");
  const usersDropdown = ids("owner-users-dropdown");
  const visitorsDropdown = ids("owner-visitors-dropdown");
  if (changesDropdown && !changesDropdown.dataset.bound) {
    changesDropdown.dataset.bound = "true";
    changesDropdown.addEventListener("toggle", () => { if (changesDropdown.open) void loadChanges(); });
  }
  if (usersDropdown && !usersDropdown.dataset.bound) {
    usersDropdown.dataset.bound = "true";
    usersDropdown.addEventListener("toggle", () => { if (usersDropdown.open && !usersLoaded) void loadUsers(); });
  }
  if (visitorsDropdown && !visitorsDropdown.dataset.bound) {
    visitorsDropdown.dataset.bound = "true";
    visitorsDropdown.addEventListener("toggle", () => { if (visitorsDropdown.open) void loadVisitors(); });
  }
  if (ids("owner-changes-refresh") && !ids("owner-changes-refresh").dataset.bound) {
    ids("owner-changes-refresh").dataset.bound = "true";
    ids("owner-changes-refresh").addEventListener("click", loadChanges);
  }
  if (ids("owner-users-refresh") && !ids("owner-users-refresh").dataset.bound) {
    ids("owner-users-refresh").dataset.bound = "true";
    ids("owner-users-refresh").addEventListener("click", () => loadUsers(true));
  }
  if (ids("owner-visitors-refresh") && !ids("owner-visitors-refresh").dataset.bound) {
    ids("owner-visitors-refresh").dataset.bound = "true";
    ids("owner-visitors-refresh").addEventListener("click", loadVisitors);
  }
  if (moreUsers && !moreUsers.dataset.bound) {
    moreUsers.dataset.bound = "true";
    moreUsers.addEventListener("click", async () => {
      if (!usersNextPage) return;
      usersPage = usersNextPage;
      await loadUsers(false);
    });
  }
  if (changesDropdown?.open) await loadChanges();
  if (usersDropdown?.open) await loadUsers();
  if (visitorsDropdown?.open) await loadVisitors();
}

async function renderOwnerMemberManagement(profile) {
  const panel = document.getElementById("owner-member-management");
  if (!panel) return;
  if (profile?.rango !== "propietario" && verifiedAccess?.creator !== true) { panel.hidden = true; return; }
  panel.hidden = false;
  if (verifiedAccess?.admin !== true) {
    const status = document.getElementById("owner-rank-status");
    if (status) status.textContent = "Activa y completa MFA para administrar cuentas y designar administradores.";
    const save = document.getElementById("owner-rank-save");
    if (save) save.disabled = true;
    await renderPlanRequests(profile);
    return;
  }

  const userSelect = document.getElementById("owner-user-select");
  const rankSelect = document.getElementById("owner-rank-select");
  const planSelect = document.getElementById("owner-plan-select");
  const planStatusSelect = document.getElementById("owner-plan-status");
  const paymentCheck = document.getElementById("owner-payment-verified");
  const status = document.getElementById("owner-rank-status");
  const save = document.getElementById("owner-rank-save");
  if (!userSelect || !rankSelect || !planSelect || !planStatusSelect || !save) return;

  userSelect.replaceChildren();
  status.textContent = "Consultando cuentas desde el servidor…";
  try {
    const { data: sessionData } = await supabaseClient.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) throw new Error("La sesión ha caducado. Inicia sesión de nuevo.");
    const response = await fetch(`${SUPABASE_URL}/functions/v1/owner-dashboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": "Bearer " + token },
      body: JSON.stringify({ action: "users", page: 1, perPage: 100 }),
      cache: "no-store"
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "No se pudieron cargar las cuentas.");
    const rows = result.users || [];
    rows.filter(user => user.rank_key !== "propietario").forEach(user => {
      const option = document.createElement("option");
      option.value = user.id;
      option.dataset.rank = user.rank_key || "registrado";
      option.textContent = (user.email || "Cuenta") + " · " + (user.rank || "Registrado") + " · " + (user.plan || "Gratuito");
      userSelect.append(option);
    });
    if (!rows.length) {
      status.textContent = "No hay usuarios registrados que gestionar.";
      save.disabled = true;
      return;
    }
  } catch (error) {
    status.textContent = error.message || "No se han podido cargar los miembros.";
    save.disabled = true;
    await renderPlanRequests(profile);
    return;
  }
  save.disabled = false;

  const defaultPlanForRank = {
    cliente: "particular",
    premium: "premium",
    profesional: "profesional",
    usuario: "free",
    registrado: "free",
    administrador: "free"
  };

  userSelect.onchange = () => {
    const selected = userSelect.selectedOptions[0];
    rankSelect.value = selected?.dataset.rank || "registrado";
    planSelect.value = "keep";
    planStatusSelect.value = "pending";
    if (paymentCheck) paymentCheck.checked = false;
  };

  rankSelect.onchange = () => {
    const mappedPlan = defaultPlanForRank[rankSelect.value];
    if (!mappedPlan) return;
    planSelect.value = mappedPlan;
    planStatusSelect.value = "pending";
    if (paymentCheck) paymentCheck.checked = false;
  };

  if (userSelect.options.length) userSelect.onchange();
  else { status.textContent = "No hay cuentas disponibles para gestionar."; save.disabled = true; }

  save.onclick = async () => {
    if (!userSelect.value) return;
    save.disabled = true;
    status.textContent = "Guardando…";
    const { data: sessionData } = await supabaseClient.auth.getSession();
    const token = sessionData?.session?.access_token;
    let assignError = null;
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/owner-manage-member`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_PUBLISHABLE_KEY,
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
          userId: userSelect.value,
          rank: rankSelect.value,
          plan: planSelect.value || "keep",
          planStatus: planStatusSelect.value || "pending",
          paymentVerified: paymentCheck?.checked === true
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) assignError = new Error(result.error || "No se pudo asignar el rango y el plan.");
    } catch (error) {
      assignError = error;
    }
    save.disabled = false;
    if (assignError) {
      status.textContent = assignError.message || "No se pudo asignar el rango y el plan.";
      return;
    }
    status.textContent = "Rango y plan actualizados.";
    await renderOwnerMemberManagement(profile);
  };

  await renderPlanRequests(profile);
}

async function initAuth() {
  if (!supabaseClient || authInitialized) return;
  authInitialized = true;
  try {
    await refreshProfile();
    await updateProtectedAreas();
    if (currentProfile) void recordSiteActivity("page_view");
    window.ITPRF_AUTH_INITIALIZED = true;
    window.dispatchEvent(new Event("itprf-auth-initialized"));
    initBudgetRequestForm(currentProfile);
    const bar = document.getElementById("account-area");
    if (bar) {
      if (currentProfile) {
        const premium = verifiedAccess?.premium === true;
        const planNames = {free:"Gratuito",particular:"Particular",premium:"Premium",autonomo:"Autónomo",profesional:"Profesional",gestoria:"Gestoría"};
        const planDescriptions = {free:"Solo contenido gratuito",particular:"Herramientas para asuntos propios",premium:"Herramientas avanzadas y atención prioritaria",autonomo:"Herramientas fiscales para actividad autónoma",profesional:"Herramientas profesionales, informes y Sociedades",gestoria:"Gestión de clientes, expedientes y equipo"};
        const membershipName = verifiedAccess?.admin === true ? "Administración" : (planNames[verifiedAccess?.plan] || "Gratuito");
        const membershipDescription = verifiedAccess?.admin === true ? "Acceso completo de administración con MFA verificado" : (planDescriptions[verifiedAccess?.plan] || "Solo contenido gratuito");
        const rankNames = {visitante:"No registrado",registrado:"Usuario",cliente:"Cliente",premium:"Premium",profesional:"Profesional",administrador:"Administrador",propietario:"Propietario"};
        const rankClass = ["visitante","registrado","cliente","premium","profesional","administrador","propietario"].includes(currentProfile.rango) ? currentProfile.rango : "registrado";
        bar.dataset.accountRank = rankClass;
        bar.innerHTML = `
          <div class="account-welcome">
            <div><p class="eyebrow">ÁREA PERSONAL</p><h2>Hola, bienvenido/a</h2><p class="account-email"></p></div>
            <span class="membership-pill rank-badge rank-${rankClass}">${currentProfile.rango === "profesional" ? "Profesional" : rankNames[currentProfile.rango] || (premium ? "Premium" : "Usuario")}</span>
          </div>
          <div class="account-stat-grid">
            <article class="account-stat"><span>Estado de la cuenta</span><strong>Activa</strong><small>Sesión iniciada correctamente</small></article>
            <article class="account-stat"><span>Tu membresía</span><strong>${membershipName}</strong><small>${membershipDescription}</small></article>
            <article class="account-stat"><span>Tipo de perfil</span><strong class="rank-badge rank-${rankClass}">${rankNames[currentProfile.rango] || "Usuario"}</strong><small>Rango asignado por la administración</small></article>
          </div>
          <div class="account-actions">
            <a class="btn btn-primary" href="premium.html">${premium ? "Abrir área Premium" : "Consultar Premium"}</a>
            <a class="btn btn-secondary" href="servicios.html">Ver servicios</a>
            <a class="btn btn-secondary" href="tarifas.html">Tarifas</a>
            <a class="btn btn-secondary" href="index.html">Volver a la web</a>
            <button class="btn btn-secondary" id="logout-button" type="button"><span aria-hidden="true">↪</span> Cerrar sesión</button>
          </div>
          <p id="logout-status" class="account-note" role="status" aria-live="polite"></p>
          <p class="account-note">${premium ? "Tu cuenta tiene Premium activo." : "Tu cuenta todavía no tiene Premium activo. Todos los simuladores fiscales están reservados a miembros Premium."}</p>`;
        bar.querySelector(".account-email").textContent = currentProfile.email || "";
        bar.querySelector("#logout-button").addEventListener("click", async (event) => {
          const button = event.currentTarget;
          const status = bar.querySelector("#logout-status");
          button.disabled = true;
          button.textContent = "Cerrando sesión…";
          if (status) status.textContent = "Estamos cerrando tu sesión de forma segura.";
          try {
            await recordSiteActivity("logout");
            const { error } = await supabaseClient.auth.signOut();
            if (error) throw error;
            location.replace("index.html");
          } catch (error) {
            button.disabled = false;
            button.textContent = "Cerrar sesión";
            if (status) status.textContent = "No se pudo cerrar la sesión. Comprueba tu conexión e inténtalo de nuevo.";
            console.error("Error al cerrar sesión:", error?.message || error);
          }
        });
      } else {
        bar.innerHTML = `
          <div class="account-empty"><p class="eyebrow">ÁREA PERSONAL</p><h2>Tu espacio en ITP Andalucía</h2><p>Inicia sesión para consultar tu perfil y el estado de tu membresía.</p><button class="btn btn-primary login-open" type="button">Iniciar sesión</button></div>`;
      }
    }
    await renderOwnerCommandCenter(currentProfile);
    await renderOwnerMemberManagement(currentProfile);
    await renderOwnerSiteControl(currentProfile);
    await renderClientWorkspace(currentProfile);
    supabaseClient.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        openAuth("update-password");
        const passwordInput = document.querySelector('#auth-form input[name="password"]');
        passwordInput?.focus();
      }
      setTimeout(async () => { await refreshProfile(); await updateProtectedAreas(); initBudgetRequestForm(currentProfile); await renderOwnerCommandCenter(currentProfile); await renderOwnerMemberManagement(currentProfile); await renderOwnerSiteControl(currentProfile); await renderClientWorkspace(currentProfile); }, 0);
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
    window.supabaseClient = supabaseClient;
    initAuth();
    return;
  }
  if (document.getElementById("supabase-js-sdk")) return;
  const script = document.createElement("script");
  script.id = "supabase-js-sdk";
  script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0";
  script.crossOrigin = "anonymous";
  script.referrerPolicy = "no-referrer";
  script.onload = async () => {
    if (!window.supabase?.createClient) {
      setAuthMessage("No se pudo iniciar el servicio de acceso. El contenido Premium permanecerá bloqueado hasta recuperar la conexión.", "error");
      await updateProtectedAreas();
      return;
    }
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    window.supabaseClient = supabaseClient;
    initAuth();
  };
  script.onerror = async () => {
    setAuthMessage("No se ha podido cargar el acceso. El contenido Premium permanecerá bloqueado hasta recuperar la conexión.", "error");
    await updateProtectedAreas();
  };
  document.head.appendChild(script);
}

function initializeSite() {
  // Tema oscuro accesible, con preferencia guardada en este navegador.
  const themeButton = document.createElement("button");
  themeButton.type = "button";
  themeButton.className = "theme-toggle";
  themeButton.setAttribute("aria-label", "Activar modo oscuro");
  let savedTheme = null;
  try { savedTheme = localStorage.getItem("itprf-theme"); } catch (_) {}
  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    themeButton.textContent = theme === "dark" ? "☀️ Claro" : "🌙 Oscuro";
    themeButton.setAttribute("aria-label", theme === "dark" ? "Activar modo claro" : "Activar modo oscuro");
    themeButton.setAttribute("aria-pressed", String(theme === "dark"));
  };
  applyTheme(savedTheme === "dark" ? "dark" : "light");
  themeButton.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("itprf-theme", next); } catch (_) {}
  });
  const navbar = document.querySelector(".navbar");
  if (navbar) navbar.appendChild(themeButton);

  ensureAuthUI();
  document.addEventListener("click", event => {
    const target = event.target.closest("a,button,[role='button']");
    if (!target || target.closest("#auth-panel") || target.dataset.auditIgnore === "true" ||
        target.matches(".theme-toggle,.nav-menu-btn") || target.closest("form")) return;
    const actionLabel = (target.getAttribute("aria-label") || target.getAttribute("title") || target.textContent || "")
      .replace(/\s+/g, " ").trim().slice(0, 120);
    if (!actionLabel) return;
    void recordSiteActivity("interaction", {
      actionLabel,
      targetUrl: target instanceof HTMLAnchorElement ? target.href : null
    });
  }, true);
  document.addEventListener("submit", event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.closest("#auth-panel")) return;
    void recordSiteActivity("form_submit", {
      actionLabel: form.id || form.getAttribute("name") || "formulario"
    });
  }, true);
  document.addEventListener("click", event => { if (event.target.closest("[data-print-page]")) window.print(); });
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
  trackVisitorSession();
  loadSupabase();
  // Asistente contextual compartido en todas las páginas del sitio.
  if (!document.getElementById("itprf-assistant-style")) { const css=document.createElement("link"); css.id="itprf-assistant-style"; css.rel="stylesheet"; css.href="asistente-ia.css?v=6"; document.head.appendChild(css); }
  if (!document.getElementById("itprf-assistant-script")) { const script=document.createElement("script"); script.id="itprf-assistant-script"; script.src="asistente-ia.js?v=9"; script.defer=true; document.body.appendChild(script); }
}

// Funciona tanto si el script se carga antes como después de DOMContentLoaded.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeSite, { once: true });
} else {
  initializeSite();
}
