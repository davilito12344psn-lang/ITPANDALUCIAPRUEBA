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

const invalidMessage = await fetch(url, {
  method: "POST",
  headers: { Origin: allowedOrigin, "Content-Type": "application/json" },
  body: "{}",
  signal: AbortSignal.timeout(15000)
});
if (invalidMessage.status !== 400) {
  throw new Error("site assistant: empty message must be rejected with HTTP 400, received " + invalidMessage.status);
}
console.log("site assistant STAGING: bounded request parser rejected empty message (HTTP 400)");
