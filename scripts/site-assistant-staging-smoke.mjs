const url = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/itprf-site-assistant";
const allowedOrigin = "https://davilito12344psn-lang.github.io";

const rejectedOrigin = await fetch(url, {
  method: "POST",
  headers: { Origin: "https://attacker.example", "Content-Type": "application/json" },
  body: JSON.stringify({ message: "hola" }),
  signal: AbortSignal.timeout(15000)
});
if (rejectedOrigin.status !== 403) {
  throw new Error("site assistant: expected invalid-origin HTTP 403, received " + rejectedOrigin.status);
}
console.log("site assistant STAGING: untrusted origin rejected (HTTP 403)");

for (let attempt = 1; attempt <= 9; attempt++) {
  const response = await fetch(url, {
    method: "POST",
    headers: { Origin: allowedOrigin, "Content-Type": "application/json" },
    body: JSON.stringify({ message: "hola", page: {} }),
    signal: AbortSignal.timeout(15000)
  });
  const expected = attempt <= 8 ? 200 : 429;
  if (response.status !== expected) {
    const body = await response.text().catch(() => "");
    throw new Error("site assistant: attempt " + attempt + " expected HTTP " + expected + ", received " + response.status + ". " + body.slice(0, 160));
  }
  if (attempt <= 8) {
    const payload = await response.json();
    if (payload.mode !== "local" || typeof payload.answer !== "string") {
      throw new Error("site assistant: expected local FAQ response without paid AI call");
    }
  }
}
console.log("site assistant STAGING: 8 local FAQ requests allowed; attempt 9 blocked (HTTP 429).");
