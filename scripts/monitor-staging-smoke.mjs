const base = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/";
const apiKey = "sb_publishable_w2DZzopIH5mQn9PJEccx7g_J-YgnUSM";
const monitors = ["boe-modelo303-monitor", "legal-normative-monitor", "official-tax-pages-monitor"];

for (const slug of monitors) {
  for (let attempt = 1; attempt <= 31; attempt++) {
    const response = await fetch(base + slug, {
      method: "POST",
      headers: { apikey: apiKey, "Content-Type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(15000)
    });
    const expected = attempt <= 30 ? 401 : 429;
    if (response.status !== expected) {
      const body = await response.text().catch(() => "");
      throw new Error(slug + ": attempt " + attempt + " expected HTTP " + expected + ", received " + response.status + ". " + body.slice(0, 160));
    }
  }
  console.log(slug + " STAGING: 30 unauthenticated attempts rejected; attempt 31 rate-limited (HTTP 429).");
}
