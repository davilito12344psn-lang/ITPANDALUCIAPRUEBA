import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  const response = await page.goto("http://127.0.0.1:4173/calculadora-130.html", { waitUntil: "domcontentloaded" });
  if (!response || response.status() !== 200) {
    throw new Error("Modelo 130 page did not return HTTP 200: " + (response ? response.status() : "no response") + "; URL=" + page.url());
  }
  const pageInfo = await page.evaluate(() => ({
    url: location.href,
    title: document.title,
    hasType130: !!document.querySelector("#type130"),
    bodyStart: document.body?.innerText?.slice(0, 500) ?? "",
  }));
  if (!pageInfo.hasType130) {
    throw new Error("Modelo 130 page loaded without #type130: " + JSON.stringify(pageInfo));
  }
  await page.locator("#type130").waitFor({ state: "attached" });

  const initial = await page.evaluate(() => ({
    fisheryOption: !!document.querySelector('#type130 option[value="fishery"]'),
    homeDisabled: document.getElementById("home130").disabled,
    multipleActivities: !!document.getElementById("multipleActivities130"),
  }));
  if (!initial.fisheryOption || !initial.homeDisabled || !initial.multipleActivities) {
    throw new Error("Missing fishery, home-deduction guard, or multiple-activity guard.");
  }

  const checkActivity = async (activity, shouldBeAgri) => {
    await page.locator("#type130").evaluate((node, value) => {
      node.value = value;
      node.dispatchEvent(new Event("change", { bubbles: true }));
    }, activity);
    const state = await page.evaluate(() => ({
      directHidden: document.getElementById("direct130").hidden,
      agriHidden: document.getElementById("agri130").hidden,
      professionalDisabled: document.getElementById("professional130").disabled,
      autoSystemDisabled: document.getElementById("autoSystem130").disabled,
      withheldHidden: document.getElementById("withheld130Wrap").hidden,
      paidHidden: document.getElementById("paid130Wrap").hidden,
    }));
    if (shouldBeAgri) {
      if (!state.directHidden || state.agriHidden || !state.professionalDisabled ||
          !state.autoSystemDisabled || !state.withheldHidden || !state.paidHidden) {
        throw new Error("Agricultural/fishery controls are not toggled correctly.");
      }
    } else if (state.directHidden || !state.agriHidden || state.professionalDisabled ||
               state.autoSystemDisabled || state.withheldHidden || state.paidHidden) {
      throw new Error("Direct-estimation controls are not restored correctly.");
    }
  };

  await checkActivity("agri", true);
  await checkActivity("fishery", true);
  await checkActivity("direct", false);

  const buttonState = await page.evaluate(() => ({
    disabled: document.getElementById("calc130").disabled,
    resultHidden: document.getElementById("result130").hidden,
  }));
  if (buttonState.disabled) {
    throw new Error("Server calculator script did not initialise the calculation button.");
  }
  await page.locator("#calc130").evaluate(node => node.click());
  await page.waitForFunction(() => !document.getElementById("result130").hidden);
  const status = await page.locator("#status130").innerText();
  if (!/sesión|Premium|inicia sesión/i.test(status)) {
    throw new Error("Without a Premium session, the form must fail closed instead of calculating locally.");
  }
} finally {
  await browser.close();
}
