import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const pageErrors = [];
const failedLocalRequests = [];
let submittedPayload = null;
page.on("pageerror", error => pageErrors.push(error.message));
page.on("requestfailed", request => {
  if (request.url().startsWith("http://127.0.0.1:4173/")) failedLocalRequests.push(request.url());
});

try {
  await page.addInitScript(() => {
    window.ITPRF_AUTH_INITIALIZED = true;
    window.supabaseClient = { auth: { getSession: async () => ({ data: { session: { access_token: "test-access-token" } }, error: null }) } };
    window.SUPABASE_URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
    window.SUPABASE_PUBLISHABLE_KEY = "test-publishable-key";
  });
  await page.route(/functions\/v1\/premium-itp-housing-calculate/, async route => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: {
        "access-control-allow-origin": "http://127.0.0.1:4173",
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "authorization, apikey, content-type"
      } });
      return;
    }
    submittedPayload = JSON.parse(route.request().postData() || "{}");
    await route.fulfill({ status: 200, headers: { "access-control-allow-origin": "http://127.0.0.1:4173", "content-type": "application/json" }, body: JSON.stringify({ status: "calculated", tax: 4000, base: 100000, rate: 0.04, reason: "Prueba de integración de interfaz", source: "Prueba local" }) });
  });
  await page.route(/app\.js/, route => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
  const response = await page.goto("http://127.0.0.1:4173/calculadora-itp-viviendas.html", { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200);
  await page.waitForSelector("#house-premium-region", { state: "attached" });
  await page.locator("#house-premium-panel").evaluate(el => { el.hidden = false; });
  await page.locator("#house-premium-toggle").click();
  assert.equal(await page.locator("#house-premium-content").evaluate(el => el.hidden), false);
  await page.waitForSelector("#house-premium-benefits-step", { state: "attached" });
  await page.locator("#house-premium-benefits-step").evaluate(el => { el.open = true; });

  const region = page.locator("#house-premium-region");
  const profile = page.locator("#house-premium-profile");
  const taxMode = page.locator("#house-premium-tax-mode");
  await region.selectOption("castilla-leon");
  await page.waitForTimeout(100);
  await taxMode.selectOption("tpo");
  await page.waitForTimeout(50);
  assert.equal(await page.locator("#house-premium-cyl-fields").evaluate(el => el.hidden), false,
    "Los campos de Castilla y León deben mostrarse al seleccionar la comunidad");
  assert.equal(await page.locator("#house-premium-tax-mode-wrap").evaluate(el => el.hidden), false,
    "El selector TPO/AJD debe mostrarse para Castilla y León");
  assert.equal(await page.locator("#house-premium-vat-first-delivery-wrap").evaluate(el => el.hidden), true,
    "La confirmación de primera entrega debe ocultarse inicialmente en TPO");
  assert.equal(await page.locator("#house-premium-cyl-buyer-first-home").count(), 1,
    "Debe existir un único campo para primera vivienda por adquirente");
  assert.equal(await page.locator("#house-premium-first-home").evaluate(el => el.closest(".house-field").hidden), true,
    "La casilla general de primera vivienda debe ocultarse en Castilla y León");

  await profile.selectOption("family");
  assert.equal(await page.locator("#house-premium-cyl-all-buyers-eligible-wrap").evaluate(el => el.hidden), false,
    "La confirmación de todos los cotitulares debe mostrarse para familia numerosa");
  assert.equal(await page.locator("#house-premium-cyl-family-title-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-family-extra-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-disability-proof-wrap").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-cyl-vpo-certificate-wrap").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-cyl-prior-home-owned-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-prior-home-sold-wrap").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-cyl-prior-home-sale-date-wrap").evaluate(el => el.hidden), true);
  await page.locator("#house-premium-cyl-prior-home-owned").check();
  assert.equal(await page.locator("#house-premium-cyl-prior-home-sold-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-prior-home-sale-date-wrap").evaluate(el => el.hidden), false);
  await page.locator("#house-premium-cyl-prior-home-owned").uncheck();
  assert.equal(await page.locator("#house-premium-cyl-prior-home-sale-date-wrap").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-first-home").evaluate(el => el.closest(".house-field")?.hidden ?? true), true,
    "La casilla genérica de primera vivienda debe ocultarse en Castilla y León");
  assert.equal(await page.locator("#house-premium-all-buyers-under36").evaluate(el => el.closest(".house-field")?.hidden ?? true), true,
    "La casilla genérica de todos menores de 36 debe sustituirse por edades individuales");
  await profile.selectOption("under36");
  assert.equal(await page.locator("#house-premium-cyl-buyer-first-home-wrap").evaluate(el => el.hidden), false,
    "El tipo joven debe mostrar la primera vivienda individual por comprador");
  await profile.selectOption("family");
  assert.equal(await page.locator("#house-premium-cyl-buyer-first-home-wrap").evaluate(el => el.hidden), false,
    "La pregunta opcional permite evaluar también el tipo joven sin exigirla a familia numerosa");

  assert.equal(await page.locator("#house-premium-cyl-rural-pending-wrap").evaluate(el => el.hidden), false,
    "La advertencia de catálogo rural debe mostrarse en Castilla y León");
  assert.equal(await page.locator('#house-premium-profile option[value="rural"]').evaluate(el => el.disabled), true,
    "El perfil rural debe permanecer deshabilitado hasta validar el catálogo oficial");
  await taxMode.selectOption("ajd");
  assert.equal(await page.locator("#house-premium-vat-first-delivery-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-vat-waiver-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-vpo-not-exempt-wrap").evaluate(el => el.hidden), true,
    "La casilla VPO no exenta no debe aparecer para familia numerosa");

  await taxMode.selectOption("tpo");
  await profile.selectOption("vpo");
  assert.equal(await page.locator("#house-premium-cyl-vpo-tpo-not-exempt-wrap").evaluate(el => el.hidden), false,
    "La confirmación de no exención TPO debe mostrarse para VPO en modalidad TPO");
  assert.equal(await page.locator("#house-premium-cyl-vpo-not-exempt-wrap").evaluate(el => el.hidden), true,
    "La confirmación VPO AJD debe ocultarse en modalidad TPO");

  await taxMode.selectOption("ajd");
  assert.equal(await page.locator("#house-premium-cyl-vpo-tpo-not-exempt-wrap").evaluate(el => el.hidden), true,
    "La confirmación VPO TPO debe ocultarse en modalidad AJD");
  assert.equal(await page.locator("#house-premium-cyl-vpo-certificate-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-family-title-wrap").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-cyl-vpo-not-exempt-wrap").evaluate(el => el.hidden), false,
    "La confirmación VPO no exenta debe mostrarse en perfil VPO y AJD");
  assert.equal(await page.locator("#house-premium-cyl-vpo-exempt-proof-wrap").evaluate(el => el.hidden), false,
    "La acreditación de exención AJD debe mostrarse en perfil VPO y AJD");
  assert.equal(await page.locator("#house-premium-cyl-buyer-first-home-wrap").evaluate(el => el.hidden), false,
    "VPO debe mostrar la primera vivienda individual por comprador");

  const date = page.locator("#house-premium-date");
  const incomeYear = page.locator("#house-premium-cyl-income-year");
  await date.fill("2026-06-30");
  await date.dispatchEvent("change");
  assert.equal(await incomeYear.inputValue(), "2024", "Hasta el 30/06/2026 debe seleccionarse IRPF 2024");
  await date.fill("2026-07-01");
  await date.dispatchEvent("change");
  assert.equal(await incomeYear.inputValue(), "2025", "Desde el 01/07/2026 debe seleccionarse IRPF 2025");

  await taxMode.selectOption("tpo");
  await region.selectOption("aragon");
  await region.dispatchEvent("change");
  assert.equal(await page.locator("#house-premium-tax-mode-wrap").evaluate(el => el.hidden), false,
    "El selector AJD debe seguir disponible en Aragón");
  assert.equal(await page.locator("#house-premium-vat-first-delivery-wrap").evaluate(el => el.hidden), true,
    "La confirmación de primera entrega debe ocultarse en TPO");
  await page.locator("#house-premium-tax-mode").selectOption("ajd");
  assert.equal(await page.locator("#house-premium-vat-first-delivery-wrap").evaluate(el => el.hidden), false,
    "La confirmación de primera entrega debe seguir disponible en Aragón");
  await page.locator("#house-premium-tax-mode").selectOption("tpo");
  assert.equal(await page.locator("#house-premium-vat-first-delivery-wrap").evaluate(el => el.hidden), true,
    "La confirmación de primera entrega debe volver a ocultarse en TPO");
  assert.equal(await page.locator("#house-premium-first-home").evaluate(el => el.closest(".house-field").hidden), false,
    "La casilla general debe conservarse en territorios que la utilizan");
  await page.waitForTimeout(100);
  assert.equal(await page.locator("#house-premium-cyl-fields").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-tax-mode-wrap").evaluate(el => el.hidden), false,
    "El selector AJD de Aragón debe conservarse");
  await region.selectOption("andalucia");
  assert.equal(await page.locator("#house-premium-cyl-fields").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-tax-mode-wrap").evaluate(el => el.hidden), true,
    "El selector TPO/AJD no debe aparecer en otras comunidades");

  await region.selectOption("castilla-la-mancha");
  assert.equal(await page.locator("#house-premium-clm-acquired-share-wrap").evaluate(el => el.hidden), false,
    "El campo de participación de Castilla-La Mancha debe seguir disponible");
  assert.equal(await page.locator("#house-premium-cyl-fields").evaluate(el => el.hidden), true,
    "Los campos de Castilla y León no deben filtrarse a Castilla-La Mancha");
  await region.selectOption("asturias");
  assert.equal(await page.locator("#house-premium-asturias-occupation").evaluate(el => el.closest(".house-field").hidden), false,
    "El requisito de ocupación de Asturias debe seguir disponible");
  assert.equal(await page.locator("#house-premium-clm-acquired-share-wrap").evaluate(el => el.hidden), true,
    "Los campos de Castilla-La Mancha deben ocultarse al cambiar de comunidad");
  assert.equal(await page.locator("#house-premium-cyl-fields").evaluate(el => el.hidden), true,
    "Los campos de Castilla y León deben seguir aislados");
  assert.equal(await page.locator("#house-premium-tax-mode-wrap").evaluate(el => el.hidden), true,
    "El selector TPO/AJD no debe aparecer en Asturias");

  // Comprueba el payload real del formulario, con el endpoint completamente interceptado.
  await region.selectOption("castilla-leon");
  await profile.selectOption("under36");
  await taxMode.selectOption("tpo");
  await page.locator("#house-premium-date").fill("2026-12-11");
  await page.locator("#house-premium-use").evaluate(el => { el.value = "habitual"; el.dispatchEvent(new Event("change", { bubbles: true })); });
  await page.locator("#house-premium-declared-value").fill("100000");
  await page.locator("#house-premium-price").fill("100000");
  await page.locator("#house-premium-property-value").fill("100000");
  await page.locator("#house-premium-residence-commitment").evaluate(el => { el.checked = true; el.dispatchEvent(new Event("change", { bubbles: true })); });
  await page.locator("#house-premium-cyl-income").fill("30000");
  await page.locator("#house-premium-cyl-buyer-ages").fill("35");
  await page.locator("#house-premium-cyl-buyer-first-home").fill("si");
  await page.locator("#house-premium-cyl-share").fill("100");
  await page.locator("#house-premium-cyl-annexes").selectOption("none");
  await page.locator("#house-premium-calc").click();
  await page.waitForFunction(() => document.querySelector("#house-detail")?.textContent.includes("Prueba de integración de interfaz"), { timeout: 10000 }).catch(async () => { throw new Error("No se recibió la respuesta simulada. Detalle: " + (await page.locator("#house-detail").textContent()) + " · Payload capturado: " + JSON.stringify(submittedPayload)); });
  assert(submittedPayload, "El formulario debe enviar la solicitud al endpoint");
  assert.equal(submittedPayload.region, "castilla-leon");
  assert.equal(submittedPayload.profile, "under36");
  assert.equal(submittedPayload.taxMode, "tpo");
  assert.equal(submittedPayload.cylIncomeYear, 2025);
  assert.equal(submittedPayload.cylBuyerAges, "35");
  assert.equal(submittedPayload.cylBuyerFirstHome, "si");
  assert.equal(submittedPayload.cylAcquiredSharePercent, 100);
  assert.equal(submittedPayload.cylAnnexesStatus, "none");
  assert.equal(submittedPayload.residenceCommitment, true);
  assert.deepEqual(pageErrors, [], "La página no debe producir errores JavaScript");
  assert.deepEqual(failedLocalRequests, [], "No deben fallar recursos locales de la página");
  console.log("Castilla y León browser smoke: 58 assertions passed.");
} finally {
  await browser.close();
}
