import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { Webhook } from "npm:standardwebhooks@1.0.0";

const SITE_URL = "https://davilito12344psn-lang.github.io/ITPANDALUCIAPRUEBA";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const RESEND_FROM_EMAIL = Deno.env.get("RESEND_FROM_EMAIL") ?? "";
const HOOK_SECRET = Deno.env.get("SEND_EMAIL_HOOK_SECRET") ?? "";

const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c] ?? c));

const plans = [
  { name: "Acceso gratuito", price: "0 €", detail: "Contenido público, información y herramientas gratuitas disponibles sin suscripción." },
  { name: "Particular", price: "3,50 €/mes · 42 €/año", detail: "ITP de vehículos y vivienda, simulaciones básicas, normativa de las 17 CCAA, historial personal e informes descargables." },
  { name: "Premium", price: "6,29 €/mes · 69,19 €/año", detail: "Todo Particular, IRPF Modelo 100 avanzado, ITP avanzado, Sucesiones y Donaciones, simuladores de las 17 CCAA, Modelo 720, informes PDF, documentación y asistente fiscal." },
  { name: "Autónomo", price: "12,99 €/mes · 129,90 €/año", detail: "Todo Premium, Modelos 130, 131, 303, 111, 115, 180, 190, 347, 349 y 390, calendario fiscal, obligaciones trimestrales, historial y herramientas agrarias." },
  { name: "Profesional", price: "22 €/mes · 242 €/año", detail: "Todo Autónomo, Sociedades 200 y 202, Sucesiones 650/660/651, expedientes de clientes, simulaciones múltiples, escenarios, informes y herramientas de extranjería." },
  { name: "Gestoría", price: "35 €/mes · 385 €/año", detail: "Todo Profesional, varios usuarios, cartera y expedientes compartidos, permisos por trabajador, panel de administración, seguimiento, documentación e informes de actividad." },
];

function actionCopy(action: string) {
  switch (action) {
    case "signup": return { subject: "¡Gracias por registrarte en ITPRF ANDALUCÍA!", title: "¡Bienvenido a ITPRF ANDALUCÍA!", intro: "Gracias por crear tu cuenta. Nos alegra acompañarte en la gestión de tus trámites e impuestos.", cta: "Confirmar mi correo", note: "Confirma tu dirección de correo para activar tu cuenta." };
    case "recovery": return { subject: "Recupera el acceso a ITPRF ANDALUCÍA", title: "Restablece tu contraseña", intro: "Hemos recibido una solicitud para cambiar la contraseña de tu cuenta.", cta: "Cambiar contraseña", note: "Si no has solicitado este cambio, puedes ignorar este mensaje." };
    case "invite": return { subject: "Tienes una invitación a ITPRF ANDALUCÍA", title: "Has recibido una invitación", intro: "Se ha preparado una invitación para que accedas a ITPRF ANDALUCÍA.", cta: "Aceptar invitación", note: "Si no esperabas esta invitación, ignora este correo." };
    case "magiclink": return { subject: "Tu acceso seguro a ITPRF ANDALUCÍA", title: "Accede a tu cuenta", intro: "Utiliza el siguiente enlace para iniciar sesión de forma segura.", cta: "Acceder a mi cuenta", note: "El enlace es personal y de un solo uso." };
    case "email_change": return { subject: "Confirma el cambio de correo", title: "Confirma tu nueva dirección", intro: "Se ha solicitado actualizar el correo asociado a tu cuenta.", cta: "Confirmar cambio", note: "Si no has solicitado este cambio, contacta con soporte." };
    case "reauthentication": return { subject: "Código de verificación ITPRF ANDALUCÍA", title: "Verifica tu identidad", intro: "Introduce el código temporal para continuar con esta operación.", cta: "", note: "No compartas este código con nadie." };
    default: return { subject: "Notificación de seguridad ITPRF ANDALUCÍA", title: "Verificación de tu cuenta", intro: "Se requiere una acción para continuar con tu cuenta.", cta: "Continuar", note: "Si no has iniciado esta acción, puedes ignorar el mensaje." };
  }
}

function welcomeSections() {
  return plans.map((p) => `<tr><td style="padding:13px 14px;border-bottom:1px solid #e8e4dc"><strong style="color:#263b45">${esc(p.name)}</strong><br><span style="color:#9a7744;font-weight:700;font-size:13px">${esc(p.price)}</span><br><span style="color:#58666c;font-size:13px;line-height:1.55">${esc(p.detail)}</span></td></tr>`).join("");
}

function htmlEmail(input: { action: string; tokenLink: string; token: string; name: string }) {
  const copy = actionCopy(input.action);
  const isSignup = input.action === "signup";
  const safeName = esc(input.name || "¡Hola!");
  const button = copy.cta ? `<p style="text-align:center;margin:26px 0"><a href="${esc(input.tokenLink)}" style="display:inline-block;background:#b58a57;color:#fff;text-decoration:none;padding:14px 24px;border-radius:8px;font-weight:700">${esc(copy.cta)}</a></p>` : "";
  const code = input.token ? `<p style="color:#58666c;font-size:14px">Código temporal: <strong style="letter-spacing:3px;color:#263b45">${esc(input.token)}</strong></p>` : "";
  const welcome = isSignup ? `
    <h2 style="font-size:18px;color:#263b45;margin:28px 0 8px">Encuentra el plan que encaja contigo</h2>
    <p style="font-size:14px;color:#58666c;line-height:1.6">Puedes empezar con el acceso gratuito y ampliar tus herramientas cuando lo necesites. Estos son los planes publicados actualmente:</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e8e4dc;border-radius:10px;border-collapse:separate">${welcomeSections()}</table>
    <p style="font-size:13px;color:#58666c;line-height:1.6;margin-top:18px"><strong>También puedes comprar módulos por separado.</strong> Las solicitudes de compra individual se verifican manualmente antes de activar el acceso. La contratación de planes y pagos automáticos no se confirma por este correo.</p>
    <p style="font-size:13px;color:#58666c;line-height:1.6">Consulta el detalle actualizado de los planes en <a href="${SITE_URL}/planes.html" style="color:#8a673c">Planes y suscripciones</a> y gestiona tu cuenta desde <a href="${SITE_URL}/cuenta.html" style="color:#8a673c">Mi cuenta</a>.</p>
  ` : "";
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#f0eee9;font-family:Arial,Helvetica,sans-serif;color:#29363b"><div style="padding:28px 12px"><div style="max-width:620px;margin:0 auto;background:#fff;border:1px solid #e4dfd5;border-radius:14px;overflow:hidden"><div style="background:#203b46;padding:25px 30px"><div style="color:#e4c99b;font-size:12px;letter-spacing:2px;font-weight:700">ITPRF ANDALUCÍA</div><div style="color:#fff;font-size:13px;margin-top:7px">Gestión clara de tus trámites e impuestos</div></div><div style="padding:30px"><h1 style="font-size:25px;color:#263b45;margin:0 0 14px">${esc(copy.title)}</h1><p style="font-size:15px;line-height:1.65;color:#58666c">${safeName} ${esc(copy.intro)}</p>${button}${code}<p style="font-size:13px;color:#68757a;line-height:1.6">${esc(copy.note)}</p>${welcome}<hr style="border:0;border-top:1px solid #e8e4dc;margin:28px 0 18px"><p style="font-size:12px;color:#899297;line-height:1.6">Este mensaje se ha generado automáticamente desde el servidor de ITPRF ANDALUCÍA. No respondas a este correo. Para ayuda, visita la web y utiliza los canales de contacto disponibles.</p></div></div></div></body></html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !HOOK_SECRET || !SUPABASE_URL) {
    console.error("Auth email hook is missing required server configuration.");
    return Response.json({ error: "Email service is not configured" }, { status: 500 });
  }

  const rawBody = await req.text();
  if (rawBody.length > 64_000) return new Response("Payload too large", { status: 413 });

  let payload: Record<string, any>;
  try {
    const secret = HOOK_SECRET.replace(/^v1,whsec_/, "");
    const wh = new Webhook(secret);
    payload = wh.verify(rawBody, Object.fromEntries(req.headers)) as Record<string, any>;
  } catch {
    return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  const user = payload.user ?? {};
  const emailData = payload.email_data ?? {};
  const to = typeof user.email === "string" ? user.email.trim() : "";
  const action = String(emailData.email_action_type ?? "");
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return Response.json({ error: "Invalid recipient" }, { status: 400 });

  const allowed = new Set(["signup", "recovery", "invite", "magiclink", "email_change", "reauthentication"]);
  if (!allowed.has(action)) return Response.json({ error: "Unsupported auth email action" }, { status: 400 });

  const tokenHash = typeof emailData.token_hash === "string" ? emailData.token_hash : "";
  const token = typeof emailData.token === "string" ? emailData.token : "";
  let redirect = SITE_URL + "/cuenta.html";
  if (typeof emailData.redirect_to === "string") {
    try {
      const candidate = new URL(emailData.redirect_to);
      const site = new URL(SITE_URL);
      if (candidate.origin === site.origin && candidate.pathname.startsWith(site.pathname + "/")) redirect = candidate.toString();
    } catch { /* use the trusted account URL */ }
  }
  const tokenLink = tokenHash
    ? `${SUPABASE_URL}/auth/v1/verify?token=${encodeURIComponent(tokenHash)}&type=${encodeURIComponent(action)}&redirect_to=${encodeURIComponent(redirect)}`
    : redirect;
  const meta = user.user_metadata && typeof user.user_metadata === "object" ? user.user_metadata : {};
  const name = typeof meta.nombre === "string" ? meta.nombre.slice(0, 100) : typeof meta.full_name === "string" ? meta.full_name.slice(0, 100) : "";

  const message = {
    from: RESEND_FROM_EMAIL,
    to: [to],
    subject: actionCopy(action).subject,
    html: htmlEmail({ action, tokenLink, token, name }),
    text: `${actionCopy(action).title}\n\n${actionCopy(action).intro}\n\n${actionCopy(action).note}\n\n${action === "signup" ? "Planes y precios: " + SITE_URL + "/planes.html\nMi cuenta: " + SITE_URL + "/cuenta.html" : tokenLink}`,
  };

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(message),
  });
  if (!sent.ok) {
    const errorText = (await sent.text()).slice(0, 1200);
    console.error("Transactional email provider rejected message:", sent.status, errorText);
    return Response.json({ error: "Email provider rejected the message" }, { status: 502 });
  }
  return Response.json({});
});
