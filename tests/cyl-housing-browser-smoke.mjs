import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const pageErrors = [];
const failedLocalRequests = [];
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
  await page.route(/app\.js/, route => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
  const response = await page.goto("http://127.0.0.1:4173/calculadora-itp-viviendas.html", { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200);
  await page.waitForSelector("#house-premium-region", { state: "attached" });
  await page.waitForSelector("#house-premium-benefits-step", { state: "attached" });
  await page.locator("#house-premium-panel").evaluate(el => { el.hidden = false; });
  await page.locator("#house-premium-toggle").click();
  assert.equal(await page.locator("#house-premium-content").evaluate(el => el.hidden), false);
  await page.locator("#house-premium-benefits-step").evaluate(el => { el.open = true; });

  const region = page.locator("#house-premium-region");
  const profile = page.locator("#house-premium-profile");
  const taxMode = page.locator("#house-premium-tax-mode");
  await region.selectOption("castilla-leon");
  await page.waitForTimeout(100);
  assert.equal(await page.locator("#house-premium-cyl-fields").evaluate(el => el.hidden), false,
    "Los campos de Castilla y León deben mostrarse al seleccionar la comunidad");
  assert.equal(await page.locator("#house-premium-tax-mode-wrap").evaluate(el => el.hidden), false,
    "El selector TPO/AJD debe mostrarse para Castilla y León");

  await profile.selectOption("family");
  assert.equal(await page.locator("#house-premium-cyl-all-buyers-eligible-wrap").evaluate(el => el.hidden), false,
    "La confirmación de todos los cotitulares debe mostrarse para familia numerosa");
  await profile.selectOption("rural");
  assert.equal(await page.locator("#house-premium-cyl-rural-pending-wrap").evaluate(el => el.hidden), false,
    "El perfil rural debe advertir que la verificación oficial sigue pendiente");
  await profile.selectOption("family");
  assert.equal(await page.locator("#house-premium-cyl-rural-pending-wrap").evaluate(el => el.hidden), true,
    "La advertencia rural debe ocultarse al elegir otro perfil");
  await taxMode.selectOption("ajd");
  assert.equal(await page.locator("#house-premium-vat-first-delivery-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-vat-waiver-wrap").evaluate(el => el.hidden), false);
  assert.equal(await page.locator("#house-premium-cyl-vpo-not-exempt-wrap").evaluate(el => el.hidden), true,
    "La casilla VPO no exenta no debe aparecer para familia numerosa");

  await profile.selectOption("vpo");
  assert.equal(await page.locator("#house-premium-cyl-vpo-not-exempt-wrap").evaluate(el => el.hidden), false,
    "La confirmación VPO no exenta debe mostrarse solo en perfil VPO y AJD");

  const date = page.locator("#house-premium-date");
  const incomeYear = page.locator("#house-premium-cyl-income-year");
  await date.fill("2026-06-30");
  await date.dispatchEvent("change");
  assert.equal(await incomeYear.inputValue(), "2024", "Hasta el 30/06/2026 debe seleccionarse IRPF 2024");
  await date.fill("2026-07-01");
  await date.dispatchEvent("change");
  assert.equal(await incomeYear.inputValue(), "2025", "Desde el 01/07/2026 debe seleccionarse IRPF 2025");

  await region.selectOption("aragon");
  await region.dispatchEvent("change");
  await page.waitForTimeout(100);
  assert.equal(await page.locator("#house-premium-cyl-fields").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-tax-mode-wrap").evaluate(el => el.hidden), false,
    "El selector AJD de Aragón debe conservarse");
  await region.selectOption("andalucia");
  assert.equal(await page.locator("#house-premium-cyl-fields").evaluate(el => el.hidden), true);
  assert.equal(await page.locator("#house-premium-tax-mode-wrap").evaluate(el => el.hidden), true,
    "El selector TPO/AJD no debe aparecer en otras comunidades");

  assert.deepEqual(pageErrors, [], "La página no debe producir errores JavaScript");
  assert.deepEqual(failedLocalRequests, [], "No deben fallar recursos locales de la página");
  console.log("Castilla y León browser smoke: 19 assertions passed.");
} finally {
  await browser.close();
}
