import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const pageErrors = [];
page.on("pageerror", error => pageErrors.push(error.message));

try {
  await page.addInitScript(() => {
    window.ITPRF_AUTH_INITIALIZED = true;
    window.supabaseClient = { auth: { getSession: async () => ({ data: { session: { access_token: "test-access-token" } }, error: null }) } };
    window.SUPABASE_URL = "https://mlfdqdroqtzptfjbgbjt.supabase.co";
    window.SUPABASE_PUBLISHABLE_KEY = "test-publishable-key";
  });
  await page.route(/app\.js/, route => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
  const response = await page.goto("http://127.0.0.1:4173/calculadora-itp-viviendas.html", { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, "La página Premium de ITP vivienda debe cargar");
  await page.waitForSelector("#house-premium-region", { state: "attached" });
  await page.locator("#house-premium-panel").evaluate(el => { el.hidden = false; });
  await page.locator("#house-premium-toggle").click();
  assert.equal(await page.locator("#house-premium-content").evaluate(el => el.hidden), false);
  await page.locator("#house-premium-benefits-step").evaluate(el => { el.open = true; });

  const region = page.locator("#house-premium-region");
  const profile = page.locator("#house-premium-profile");
  const family = page.locator("#house-premium-andalucia-family-disability");
  const proof = page.locator("#house-premium-andalucia-family-disability-proof");
  const proofWrap = page.locator("#house-premium-andalucia-family-disability-proof-wrap");

  await region.selectOption("andalucia");
  await page.locator("#house-premium-andalucia-benefits").evaluate(el => { el.open = true; });
  await profile.selectOption("familyDisability");
  await page.waitForFunction(() => {
    const profile = document.querySelector("#house-premium-profile");
    const wrap = document.querySelector("#house-premium-andalucia-family-disability-wrap");
    return profile?.value === "familyDisability" && wrap && !wrap.hidden;
  }, { timeout: 5000 }).catch(async () => {
    const state = await page.evaluate(() => {
      const ids = ["house-premium-region","house-premium-profile","house-premium-andalucia-benefits","house-premium-andalucia-specials","house-premium-andalucia-family-disability-wrap","house-premium-andalucia-family-disability"];
      return ids.map(id => { const el=document.getElementById(id); return {id, value:el?.value, hidden:el?.hidden, display:el?getComputedStyle(el).display:null, parent:el?.parentElement?.id, parentHidden:el?.parentElement?.hidden}; });
    });
    throw new Error("Andalucía controls did not become visible after profile selection: " + JSON.stringify(state));
  });
  await family.check();
  assert.equal(await proofWrap.isVisible(), true, "La acreditación debe mostrarse cuando se declara discapacidad familiar");
  await proof.check();

  await profile.selectOption("under35");
  assert.equal(await family.isChecked(), false, "Cambiar a menor de 35 debe limpiar la discapacidad familiar oculta");
  assert.equal(await proof.isChecked(), false, "Cambiar de perfil debe limpiar la acreditación familiar oculta");
  assert.equal(await proofWrap.isVisible(), false, "La acreditación familiar debe ocultarse al cambiar de perfil");

  await profile.selectOption("familyDisability");
  await family.check();
  await proof.check();
  await family.uncheck();
  assert.equal(await proof.isChecked(), false, "Desmarcar la circunstancia familiar debe limpiar su acreditación");
  assert.equal(await proofWrap.isVisible(), false, "La acreditación no debe permanecer visible sin circunstancia");

  await profile.selectOption("familyDisability");
  await family.check();
  await proof.check();
  await region.selectOption("asturias");
  assert.equal(await family.isChecked(), false, "Cambiar de comunidad debe limpiar la declaración andaluza");
  assert.equal(await proof.isChecked(), false, "Cambiar de comunidad debe limpiar la acreditación andaluza");
  assert.equal(await proofWrap.isVisible(), false, "Los controles andaluces deben quedar ocultos fuera de Andalucía");

  assert.deepEqual(pageErrors, [], "La interfaz no debe producir excepciones JavaScript");
  console.log("Andalucía Premium browser smoke: OK (cambio de perfil, limpieza de acreditación y cambio de CCAA).");
} finally {
  await browser.close();
}
