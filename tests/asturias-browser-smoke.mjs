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
  // Se aísla el script de autenticación Premium: el objetivo es probar el renderizado territorial, no conceder acceso ni simular una sesión real.
  await page.route(/app\.js/, route => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
  const response = await page.goto("http://127.0.0.1:4173/calculadora-itp-viviendas.html", { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, "La página de ITP vivienda debe cargar correctamente");
  await page.waitForSelector("#house-premium-region", { state: "attached" });
  await page.waitForSelector("#house-premium-benefits-step", { state: "attached" });
  // El panel se entrega oculto hasta que el servidor autentica Premium. En esta prueba aislada se revela solo para comprobar la interfaz, sin ejecutar el cálculo.
  await page.locator("#house-premium-panel").evaluate(el => { el.hidden = false; });

  const toggle = page.locator("#house-premium-toggle");
  await toggle.click();
  assert.equal(await page.locator("#house-premium-content").evaluate(el => el.hidden), false,
    "El formulario Premium debe desplegarse");

  const region = page.locator("#house-premium-region");
  await region.selectOption("asturias");
  const profile = page.locator("#house-premium-profile");
  const allowed = await profile.locator("option").evaluateAll(options =>
    options.filter(option => !option.disabled && !option.hidden).map(option => option.value));
  assert.deepEqual(allowed.sort(), ["none", "under36", "family", "singleParent", "violence", "rural"].sort(),
    "Asturias debe ofrecer exclusivamente los perfiles legales configurados");

  const under40 = profile.locator('option[value="under40"]');
  assert.equal(await under40.isDisabled(), true, "No debe ofrecerse el perfil menor de 40 años en Asturias");
  const benefits = page.locator("#house-premium-benefits-step");
  await benefits.evaluate(el => { el.open = true; });

  const asturiasFields = [
    "#house-premium-asturias-occupation",
    "#house-premium-asturias-annexes",
    "#house-premium-asturias-second-transfer",
    "#house-premium-asturias-vpo-eligible",
    "#house-premium-asturias-special-operation",
    "#house-premium-asturias-all-buyers",
    "#house-premium-asturias-family-title",
    "#house-premium-asturias-single-parent-title",
    "#house-premium-asturias-vawg-proof",
    "#house-premium-asturias-municipality",
    "#house-premium-asturias-rural-zone",
    "#house-premium-asturias-large-holder",
    "#house-premium-asturias-tourist-building"
  ];
  for (const selector of asturiasFields) {
    const field = page.locator(selector);
    assert.equal(await field.count(), 1, `Debe existir el control ${selector}`);
    assert.equal(await field.isVisible(), true, `El control asturiano ${selector} debe mostrarse en Asturias`);
  }

  const municipality = page.locator("#house-premium-asturias-municipality");
  const municipalityOptions = await municipality.locator("option").evaluateAll(options =>
    options.map(option => option.value).filter(Boolean));
  assert.equal(municipalityOptions.length, 53, "El desplegable debe contener exactamente los 53 concejos clasificados");
  assert.equal(new Set(municipalityOptions).size, 53, "No debe haber concejos duplicados");
  assert(municipalityOptions.includes("Allande") && municipalityOptions.includes("Yernes y Tameza"),
    "Deben figurar concejos de ambos extremos de la lista oficial");

  await profile.selectOption("rural");
  assert.equal(await page.locator("#house-premium-asturias-municipality").isVisible(), true);
  await page.locator("#house-premium-asturias-municipality").selectOption("Allande");
  await page.locator("#house-premium-asturias-rural-zone").check();
  await page.locator("#house-premium-asturias-second-transfer").check();

  await region.selectOption("cantabria");
  assert.equal(await page.locator("#house-premium-asturias-occupation").isVisible(), false,
    "Los controles asturianos deben ocultarse al cambiar de comunidad");
  assert.equal(await profile.locator('option[value="under40"]').isDisabled(), false,
    "El filtro de perfiles debe actualizarse al cambiar de comunidad");

  await region.selectOption("asturias");
  assert.equal(await page.locator("#house-premium-asturias-occupation").isVisible(), true,
    "Los controles asturianos deben restaurarse al volver a Asturias");

  assert.deepEqual(pageErrors, [], "La página no debe producir excepciones JavaScript");
  assert.deepEqual(failedLocalRequests, [], "Los recursos locales de la calculadora deben cargar sin errores");
  console.log("Asturias browser smoke test: OK (carga, formulario, perfiles, 13 controles, 53 concejos y cambio de CCAA).");
} finally {
  await browser.close();
}
