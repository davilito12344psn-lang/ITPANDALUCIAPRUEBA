(() => {
  const start = document.getElementById("admin-mfa-start");
  const stage = document.getElementById("admin-mfa-enrollment");
  const instructions = document.getElementById("admin-mfa-instructions");
  const qr = document.getElementById("admin-mfa-qr");
  const secret = document.getElementById("admin-mfa-secret");
  const form = document.getElementById("admin-mfa-verify-form");
  const code = document.getElementById("admin-mfa-code");
  const status = document.getElementById("admin-mfa-setup-status");
  if (!start || !stage || !form) return;
  let factorId = null;
  let challengeId = null;
  const showError = error => {
    status.textContent = error?.message || "No se pudo completar la configuración MFA.";
  };
  start.addEventListener("click", async () => {
    start.disabled = true;
    status.textContent = "Comprobando factores de autenticación…";
    try {
      if (!supabaseClient) throw new Error("La sesión no está disponible. Inicia sesión de nuevo.");
      const listed = await supabaseClient.auth.mfa.listFactors();
      if (listed.error) throw listed.error;
      const factors = listed.data?.totp || [];
      let factor = factors.find(item => item.status === "verified");
      if (factor) {
        factorId = factor.id;
        instructions.textContent = "Ya existe una aplicación autenticadora vinculada. Introduce el código temporal actual.";
        qr.hidden = true;
        secret.textContent = "";
      } else {
        const pending = factors.find(item => item.status === "unverified");
        if (pending) {
          const removed = await supabaseClient.auth.mfa.unenroll({ factorId: pending.id });
          if (removed.error) throw removed.error;
        }
        const enrolled = await supabaseClient.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: "ITPRF Andalucía · Administración"
        });
        if (enrolled.error) throw enrolled.error;
        factorId = enrolled.data.id;
        const qrCode = enrolled.data.totp?.qr_code;
        const manualSecret = enrolled.data.totp?.secret;
        if (!qrCode || !manualSecret) throw new Error("Supabase no devolvió los datos de configuración. Inténtalo de nuevo.");
        qr.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(qrCode);
        qr.hidden = false;
        secret.textContent = manualSecret;
        instructions.textContent = "Escanea este código QR con Google Authenticator, Microsoft Authenticator, 1Password u otra aplicación TOTP. Después introduce el código de seis dígitos.";
      }
      const challenge = await supabaseClient.auth.mfa.challenge({ factorId });
      if (challenge.error) throw challenge.error;
      challengeId = challenge.data.id;
      stage.hidden = false;
      code.value = "";
      code.focus();
      status.textContent = "Configuración preparada. Verifica el código para activar el segundo factor.";
    } catch (error) {
      showError(error);
      stage.hidden = true;
    } finally {
      start.disabled = false;
    }
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const entered = code.value.trim();
    if (!factorId || !challengeId || !/^[0-9]{6,8}$/.test(entered)) {
      status.textContent = "Introduce el código temporal válido de tu aplicación autenticadora.";
      return;
    }
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    status.textContent = "Verificando el segundo factor…";
    try {
      const verified = await supabaseClient.auth.mfa.verify({ factorId, challengeId, code: entered });
      if (verified.error) throw verified.error;
      const assurance = await supabaseClient.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance.error || assurance.data?.currentLevel !== "aal2") throw new Error("El código se ha verificado, pero la sesión aún no refleja AAL2. Vuelve a iniciar sesión y comprueba la aplicación autenticadora.");
      status.textContent = "MFA activado y verificado. Actualizando los permisos de administración…";
      qr.removeAttribute("src");
      secret.textContent = "";
      stage.hidden = true;
      window.location.reload();
    } catch (error) {
      showError(error);
    } finally {
      submit.disabled = false;
    }
  });
})();
