import { chromium } from "playwright";
import assert from "node:assert/strict";

const baseUrl = (process.env.SITE_BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const routes = [
  "index.html",
  "servicios.html",
  "calculadora.html",
  "calculadora-itp-viviendas.html",
  "irpf.html",
  "irpf-premium.html",
  "sociedades.html",
  "sucesiones-donaciones.html",
  "modelos-online.html",
  "modelos-complementarios.html",
  "planes.html",
  "premium.html",
  "tarifas.html",
  "tramitacion-itp.html",
  "tramitacion-irpf.html",
  "cuenta.html",
  "aviso-legal.html",
  "privacidad.html",
];

const browser = await chromium.launch({ headless: true });
const failures = [];
const pageErrors = [];

try {
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("requestfailed", request => {
    if (request.url().startsWith(baseUrl)) {
      failures.push(`REQUEST ${request.url()}: ${request.failure()?.errorText || "failed"}`);
    }
  });
  page.on("response", response => {
    if (response.url().startsWith(baseUrl) && response.status() >= 400) {
      failures.push(`HTTP ${response.status()} ${response.url()}`);
    }
  });

  for (const route of routes) {
    const response = await page.goto(`${baseUrl}/${route}`, { waitUntil: "domcontentloaded", timeout: 30000 });
    assert.equal(response?.status(), 200, `${route} must return HTTP 200`);
    await page.waitForTimeout(350);
    const state = await page.evaluate(() => ({
      title: document.title.trim(),
      bodyText: document.body?.innerText?.trim() || "",
      main: Boolean(document.querySelector("main")),
    }));
    assert.ok(state.title, `${route} must have a document title`);
    assert.ok(state.bodyText, `${route} must render visible page content`);
    if (route !== "itp.html") assert.ok(state.main, `${route} must contain a main landmark`);
    if (route === "index.html") {
      await page.locator(".login-open").first().click();
      await page.waitForSelector("#auth-panel.open", { timeout: 5000 });
      assert.equal(await page.locator("#auth-panel [role='dialog']").isVisible(), true,
        "The login button must open the accessible authentication dialog");
      await page.locator("#auth-panel [data-mode='signup']").click();
      assert.equal(await page.locator("#auth-form input[name='password']").getAttribute("minlength"), "12",
        "Account creation must enforce the configured minimum password length");
      await page.locator("#auth-panel .auth-close").click();
      await page.waitForFunction(() => !document.querySelector("#auth-panel")?.classList.contains("open"));
    }
    console.log(`OK ${route} — ${state.title}`);
  }

  assert.deepEqual(pageErrors, [], `Uncaught browser exceptions: ${pageErrors.join(" | ")}`);
  assert.deepEqual(failures, [], `Local assets or requests failed: ${failures.join(" | ")}`);
  console.log(`Site integrity smoke passed: ${routes.length} pages, no uncaught exceptions or missing local assets.`);
} finally {
  await browser.close();
}
