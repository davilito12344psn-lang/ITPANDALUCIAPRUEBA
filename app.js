// ITP Andalucía — autenticación con Supabase
// La clave sb_publishable es pública. La seguridad real depende de RLS en Supabase.
const SUPABASE_URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";

let supabaseClient = null;
let currentProfile = null;

function loadSupabase() {
  if (window.supabase?.createClient) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    initAuth();
    return;
  }
  const script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  script.onload = () => {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    initAuth();
  };
  script.onerror = () => showNotice("No se ha podido cargar el servicio de acceso. Comprueba tu conexión.");
  document.head.appendChild(script);
}

function showNotice(message, type = "info") {
  let box = document.getElementById("auth-notice");
  if (!box) {
    box = document.createElement("div");
    box.id = "auth-notice";
    box.className = "auth-notice";
    document.body.appendChild(box);
  }
  box.textContent = message;
  box.dataset.type = type;
  box.hidden = false;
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
      <p class="auth-intro">Regístrate o inicia sesión para consultar tu perfil.</p>
      <div class="auth-tabs">
        <button type="button" class="auth-tab active" data-mode="login">Iniciar sesión</button>
        <button type="button" class="auth-tab" data-mode="signup">Crear cuenta</button>
      </div>
      <form id="auth-form">
        <label class="auth-field">Correo electrónico<input name="email" type="email" autocomplete="email" required></label>
        <label class="auth-field">Contraseña<input name="password" type="password" minlength="6" autocomplete="current-password" required></label>
        <button class="btn btn-primary auth-submit" type="submit">Iniciar sesión</button>
        <p id="auth-form-message" class="auth-form-message" aria-live="polite"></p>
      </form>
      <p class="auth-footnote">El acceso al simulador IRPF está reservado a cuentas premium aprobadas por administración.</p>
    </section>`;
  document.body.appendChild(panel);

  let mode = "login";
  const form = panel.querySelector("#auth-form");
  const submit = panel.querySelector(".auth-submit");
  panel.querySelector(".auth-close").addEventListener("click", () => panel.classList.remove("open"));
  panel.addEventListener("click", e => { if (e.target === panel) panel.classList.remove("open"); });
  panel.querySelectorAll(".auth-tab").forEach(tab => tab.addEventListener("click", () => {
    mode = tab.dataset.mode;
    panel.querySelectorAll(".auth-tab").forEach(t => t.classList.toggle("active", t === tab));
    submit.textContent = mode === "login" ? "Iniciar sesión" : "Crear cuenta";
    panel.querySelector('input[name="password"]').autocomplete = mode === "login" ? "current-password" : "new-password";
    panel.querySelector("#auth-title").textContent = mode === "login" ? "Accede a tu cuenta" : "Crea tu cuenta";
    panel.querySelector("#auth-form-message").textContent = "";
  }));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!supabaseClient) return;
    const data = new FormData(form);
    const email = String(data.get("email")).trim().toLowerCase();
    const password = String(data.get("password"));
    submit.disabled = true;
    submit.textContent = "Un momento…";
    const msg = panel.querySelector("#auth-form-message");
    try {
      const result = mode === "login"
        ? await supabaseClient.auth.signInWithPassword({ email, password })
        : await supabaseClient.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (result.error) throw result.error;
      if (mode === "signup" && !result.data.session) {
        msg.textContent = "Cuenta creada. Revisa tu correo para confirmar el registro.";
        msg.dataset.type = "success";
      } else {
        await refreshProfile();
        msg.textContent = "Sesión iniciada correctamente.";
        msg.dataset.type = "success";
        setTimeout(() => { panel.classList.remove("open"); location.reload(); }, 650);
      }
    } catch (error) {
      msg.textContent = error.message || "No se ha podido completar el acceso.";
      msg.dataset.type = "error";
    } finally {
      submit.disabled = false;
      submit.textContent = mode === "login" ? "Iniciar sesión" : "Crear cuenta";
    }
  });
}

async function refreshProfile() {
  if (!supabaseClient) return null;
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) { currentProfile = null; return null; }
  const { data, error } = await supabaseClient.from("perfiles")
    .select("id,email,es_admin,nivel").eq("id", user.id).maybeSingle();
  if (error) {
    console.error("No se pudo consultar el perfil:", error.message);
    currentProfile = { id: user.id, email: user.email, es_admin: false, nivel: "registrado" };
  } else {
    currentProfile = data || { id: user.id, email: user.email, es_admin: false, nivel: "registrado" };
  }
  return currentProfile;
}

async function initAuth() {
  ensureAuthUI();
  document.querySelectorAll("[data-auth-open], .login-open").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      document.getElementById("auth-panel")?.classList.add("open");
    });
  });
  const { data: { user } } = await supabaseClient.auth.getUser();
  await refreshProfile();
  const bar = document.getElementById("account-area");
  if (bar) {
    bar.innerHTML = user
      ? '<span>Conectado: <strong></strong></span><button class="btn btn-secondary" id="logout-button">Cerrar sesión</button>'
      : '<button class="btn btn-secondary" data-auth-open>Iniciar sesión</button>';
    if (user) {
      bar.querySelector("strong").textContent = user.email;
      bar.querySelector("#logout-button").addEventListener("click", async () => {
        await supabaseClient.auth.signOut();
        location.reload();
      });
    } else {
      bar.querySelector("[data-auth-open]").addEventListener("click", () => document.getElementById("auth-panel")?.classList.add("open"));
    }
  }
  document.querySelectorAll("[data-premium-area]").forEach(area => {
    if (!currentProfile || (currentProfile.nivel !== "premium" && !currentProfile.es_admin)) {
      area.innerHTML = '<div class="card"><h2>Acceso reservado</h2><p>El simulador IRPF está disponible para usuarios premium aprobados. Inicia sesión y solicita la activación de tu cuenta.</p><button class="btn btn-primary" data-auth-open>Iniciar sesión</button></div>';
      area.querySelector("[data-auth-open]")?.addEventListener("click", () => document.getElementById("auth-panel")?.classList.add("open"));
    }
  });
  document.querySelectorAll("[data-admin-only]").forEach(el => {
    el.hidden = !(currentProfile?.es_admin);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".nav-menu-btn");
  const links = document.querySelector(".nav-links");
  menuButton?.addEventListener("click", () => links?.classList.toggle("open"));
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(a => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });
  loadSupabase();
});
