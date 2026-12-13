import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:4173/calculadora-sociedades.html", { waitUntil: "domcontentloaded" });
  await page.locator("#soc-rate").waitFor({ state: "attached" });

  if (!(await page.locator('#soc-rate option[value="new"]').isDisabled())) {
    throw new Error("The unverified 15% new-entity option must be disabled.");
  }
  if (await page.locator("#soc-manual-verified").count() !== 1) {
    throw new Error("Manual rate confirmation checkbox is missing.");
  }

  await page.locator("#soc-rate").evaluate((node) => {
    node.value = "manual";
    node.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const visibility = await page.evaluate(() => ({
    manual: !document.getElementById("soc-manual-wrap").hidden,
    confirm: !document.getElementById("soc-manual-confirm-wrap").hidden,
  }));
  if (!visibility.manual || !visibility.confirm) {
    throw new Error("Manual rate and confirmation controls must appear together.");
  }

  await page.locator("#soc-manual-verified").evaluate(node => { node.checked = true; node.dispatchEvent(new Event("change", { bubbles: true })); });
  if (!(await page.locator("#soc-manual-verified").isChecked())) {
    throw new Error("Manual rate confirmation checkbox is not interactive.");
  }
} finally {
  await browser.close();
}
