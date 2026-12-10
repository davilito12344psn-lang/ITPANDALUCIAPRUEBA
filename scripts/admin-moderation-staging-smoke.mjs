const url = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/admin-moderation";
const response = await fetch(url, {
  method: "POST",
  headers: {
    apikey: "sb_publishable_w2DZzopIH5mQn9PJEccx7g_J-YgnUSM",
    Origin: "https://davilito12344psn-lang.github.io",
    "Content-Type": "application/json"
  },
  body: "{}",
  signal: AbortSignal.timeout(15000)
});
if (response.status !== 401) {
  throw new Error("admin moderation: expected gateway JWT rejection HTTP 401, received " + response.status);
}
console.log("admin moderation STAGING: request without user JWT rejected by gateway (HTTP 401)");
