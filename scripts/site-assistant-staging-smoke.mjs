const url = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/itprf-site-assistant";
const allowedOrigin = "https://davilito12344psn-lang.github.io";

const rejectedOrigin = await fetch(url, {
  method: "POST",
  headers: { Origin: "https://attacker.example", "Content-Type": "application/json" },
  body: "{}",
  signal: AbortSignal.timeout(15000)
});
if (rejectedOrigin.status !== 403) {
  throw new Error("site assistant: expected invalid-origin HTTP 403, received " + rejectedOrigin.status);
}
console.log("site assistant STAGING: untrusted origin rejected (HTTP 403)");

const rejectedKey = await fetch(url, {
  method: "POST",
  headers: { Origin: allowedOrigin, apikey: "invalid-publishable-key", "Content-Type": "application/json" },
  body: "{}",
  signal: AbortSignal.timeout(15000)
});
if (rejectedKey.status !== 401) {
  throw new Error("site assistant: expected invalid-key HTTP 401, received " + rejectedKey.status);
}
console.log("site assistant STAGING: invalid application key rejected (HTTP 401)");
