import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/calculadora-130.html", { waitUntil: "domcontentloaded" });
  await page.locator("#type130").waitFor();

  if (await page.locator('#type130 option[value="fishery"]').count() !== 1) {
    throw new Error("The fishery activity option is missing.");
  }
  if (await page.locator("#home130").isEnabled()) {
    throw new Error("The housing deduction input must remain disabled until its legal requirements are implemented.");
  }
  if (await page.locator("#multipleActivities130").count() !== 1) {
    throw new Error("The multiple-activity guard is missing.");
  }

  await page.selectOption("#type130", "agri");
  if (!(await page.locator("#agri130").isVisible()) || await page.locator("#direct130").isVisible()) {
    throw new Error("Agricultural activity fields are not toggled correctly.");
  }
  if (!(await page.locator("#professional130").isDisabled()) ||
      !(await page.locator("#autoSystem130").isDisabled()) ||
      !(await page.locator("#withheld130Wrap").isHidden()) ||
      !(await page.locator("#paid130Wrap").isHidden())) {
    throw new Error("Direct-estimation-only controls must be disabled or hidden for agricultural activity.");
  }

  await page.selectOption("#type130", "fishery");
  if (!(await page.locator("#agri130").isVisible()) || await page.locator("#direct130").isVisible()) {
    throw new Error("Fishery activity must use the quarterly agricultural/fishery section.");
  }

  await page.selectOption("#type130", "direct");
  if (!(await page.locator("#direct130").isVisible()) || await page.locator("#agri130").isVisible()) {
    throw new Error("Direct-estimation fields are not restored correctly.");
  }
  if (!(await page.locator("#withheld130Wrap").isVisible()) ||
      !(await page.locator("#paid130Wrap").isVisible()) ||
      !(await page.locator("#professional130").isEnabled())) {
    throw new Error("Direct-estimation controls should be visible and enabled.");
  }

  const button = page.locator("#calc130");
  await button.waitFor({ state: "visible" });
  if (await button.isDisabled()) {
    throw new Error("Server calculator script did not initialise the calculation button.");
  }
  await button.click();
  await page.locator("#result130").waitFor({ state: "visible" });
  const status = await page.locator("#status130").innerText();
  if (!/sesión|Premium|inicia sesión/i.test(status)) {
    throw new Error("Without a Premium session, the form must fail closed instead of calculating locally.");
  }
  await context.close();
} finally {
  await browser.close();
}
