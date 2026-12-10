const url = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/plan-requests-submit";
const origin = "https://davilito12344psn-lang.github.io";

const rejectedOrigin = await fetch(url, {
  method: "POST",
  headers: { Origin: "https://attacker.example", "Content-Type": "application/json" },
  body: "{}",
  signal: AbortSignal.timeout(15000)
});
if (rejectedOrigin.status !== 403) {
  throw new Error("plan requests: expected invalid-origin HTTP 403, received " + rejectedOrigin.status);
}
console.log("plan requests STAGING: untrusted origin rejected (HTTP 403)");

const invalidSubmission = await fetch(url, {
  method: "POST",
  headers: { Origin: origin, "Content-Type": "application/json" },
  body: "{}",
  signal: AbortSignal.timeout(15000)
});
if (![400, 503].includes(invalidSubmission.status)) {
  throw new Error("plan requests: empty payload must fail closed with HTTP 400 or 503, received " + invalidSubmission.status);
}
console.log("plan requests STAGING: empty submission rejected without creating a request (HTTP " + invalidSubmission.status + ")");
