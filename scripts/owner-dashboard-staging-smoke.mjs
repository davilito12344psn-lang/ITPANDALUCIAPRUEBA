const url = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/owner-dashboard";
const response = await fetch(url, {
  method: "POST",
  headers: {
    apikey: "sb_publishable_w2DZzopIH5mQn9PJEccx7g_J-YgnUSM",
    Origin: "https://davilito12344psn-lang.github.io",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ action: "overview" }),
  signal: AbortSignal.timeout(15000)
});
if (response.status !== 401) {
  throw new Error("owner dashboard: expected missing-session HTTP 401, received " + response.status);
}
console.log("owner dashboard STAGING: request without owner JWT rejected (HTTP 401)");
