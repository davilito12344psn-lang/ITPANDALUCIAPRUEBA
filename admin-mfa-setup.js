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
  const getTotpFactors = data => {
    const all = Array.isArray(data?.all) ? data.all : [];
    const totp = Array.isArray(data?.totp) ? data.totp : [];
    const merged = [...totp, ...all.filter(item => item.factor_type === "totp")];
    return merged.filter((item, index, list) => list.findIndex(other => other.id === item.id) === index);
  };
  const listTotpFactors = async () => {
    const result = await supabaseClient.auth.mfa.listFactors();
    if (result.error) throw result.error;
    return getTotpFactors(result.data);
  };
  start.addEventListener("click", async () => {
    start.disabled = true;
    status.textContent = "Comprobando factores de autenticación…";
    try {
      if (!supabaseClient) throw new Error("La sesión no está disponible. Inicia sesión de nuevo.");
      let factors = await listTotpFactors();
      let factor = factors.find(item => item.status === "verified");
      if (!factor) {
        const pending = factors.find(item => item.status === "unverified");
        if (pending) {
          const removed = await supabaseClient.auth.mfa.unenroll({ factorId: pending.id });
          if (removed.error) throw removed.error;
          factors = await listTotpFactors();
          factor = factors.find(item => item.status === "verified");
        }
      }
      if (!factor) {
        // Use a fresh friendly name on every enrollment attempt. Supabase can retain
        // a previous friendly-name reservation even when the factor is not listed.
        const uniqueFriendlyName = "ITPRF Andalucía · Administración · " + Date.now();
        const enrolled = await supabaseClient.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: uniqueFriendlyName
        });
        if (enrolled.error) {
          // Re-check in case a verified factor appeared between list and enroll.
          factors = await listTotpFactors();
          factor = factors.find(item => item.status === "verified");
          if (!factor) throw enrolled.error;
        } else {
          factor = enrolled.data;
          const qrCode = factor.totp?.qr_code;
          const manualSecret = factor.totp?.secret;
          if (!qrCode || !manualSecret) throw new Error("Supabase no devolvió los datos de configuración. Inténtalo de nuevo.");
          // Supabase entrega qr_code listo para usar como src (normalmente data:image/svg+xml).
          // No volver a codificarlo: eso convierte una data URL en una cadena SVG inválida.
          qr.src = /^data:image\//i.test(qrCode) ? qrCode : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(qrCode);
          qr.hidden = false;
          secret.textContent = manualSecret;
          instructions.textContent = "Escanea este nuevo código QR con tu aplicación autenticadora. Si no puedes escanearlo, introduce la clave manual. Después introduce el código de seis dígitos.";
          stage.hidden = false;
        }
      }
      factorId = factor.id;
      if (factor.status === "verified") {
        instructions.textContent = "Ya existe una aplicación autenticadora vinculada. Introduce el código temporal actual.";
        qr.hidden = true;
        qr.removeAttribute("src");
        secret.textContent = "";
      }
      // Mostrar el QR aunque el endpoint de challenge falle, para no perder la clave recién emitida.
      stage.hidden = false;
      const challenge = await supabaseClient.auth.mfa.challenge({ factorId });
      if (challenge.error) {
        status.textContent = "El QR se ha generado, pero Supabase no pudo iniciar la verificación: " + challenge.error.message + ". Conserva esta pantalla y vuelve a pulsar Configurar o verificar MFA para reintentar.";
        return;
      }
      challengeId = challenge.data.id;
      code.value = "";
      code.focus();
      status.textContent = factor.status === "verified"
        ? "Factor existente localizado. Introduce el código de tu aplicación autenticadora."
        : "Configuración preparada. Verifica el código para activar el segundo factor.";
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