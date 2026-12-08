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
      <p class="auth-footnote">El simulador IRPF está reservado a cuentas premium aprobadas por administración.</p>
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
  const allowed = !!profile && profile.nivel === "premium";
  document.querySelectorAll("[data-premium-area]").forEach(area => {
    if (allowed) {
      area.hidden = false;
    } else {
      area.hidden = false;
      area.innerHTML = `
        <div class="card">
          <h2>Acceso reservado a usuarios premium</h2>
          <p>Inicia sesión con una cuenta premium aprobada para utilizar el simulador IRPF.</p>
          <button class="btn btn-primary login-open" type="button">Iniciar sesión</button>
          <p class="auth-footnote">Si tu cuenta no tiene Premium activo, no podrás acceder al simulador.</p>
        </div>`;
    }
  });
  document.querySelectorAll("[data-admin-only]").forEach(el => { el.hidden = !profile?.es_admin; });
}

async function initAuth() {
  if (!supabaseClient || authInitialized) return;
  authInitialized = true;
  try {
    await refreshProfile();
    await updateProtectedAreas();
    const bar = document.getElementById("account-area");
    if (bar) {
      if (currentProfile) {
        bar.innerHTML = '<span>Sesión iniciada: <strong></strong></span><button class="btn btn-secondary" id="logout-button" type="button">Cerrar sesión</button>';
        bar.querySelector("strong").textContent = currentProfile.email || "";
        bar.querySelector("#logout-button").addEventListener("click", async () => {
          await supabaseClient.auth.signOut();
          location.reload();
        });
      } else {
        bar.innerHTML = '<button class="btn btn-secondary login-open" type="button">Iniciar sesión</button>';
      }
    }
    supabaseClient.auth.onAuthStateChange(() => {
      setTimeout(async () => { await refreshProfile(); await updateProtectedAreas(); }, 0);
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
  script.onload = () => {
    if (!window.supabase?.createClient) {
      setAuthMessage("No se pudo iniciar el servicio de acceso.", "error");
      return;
    }
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    initAuth();
  };
  script.onerror = () => {
    setAuthMessage("No se ha podido cargar el acceso. Comprueba tu conexión o inténtalo de nuevo.", "error");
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
  const menuButton = document.querySelector(".nav-menu-btn");
  const links = document.querySelector(".nav-links");
  menuButton?.addEventListener("click", () => links?.classList.toggle("open"));
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(a => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });
  loadSupabase();
});
