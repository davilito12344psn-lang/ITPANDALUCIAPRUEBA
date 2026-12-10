const url = "https://yfshrpzfvmrrpwscjhjz.supabase.co/functions/v1/engine-registry";
const key = "sb_publishable_w2DZzopIH5mQn9PJEccx7g_J-YgnUSM";
const origin = "https://davilito12344psn-lang.github.io";
const unauthenticated = await fetch(url, {
  method: "GET",
  headers: { apikey: key, Origin: origin },
  signal: AbortSignal.timeout(20000),
});
if (unauthenticated.status !== 401) {
  const body = await unauthenticated.text().catch(() => "");
  throw new Error(`engine-registry: expected unauthenticated HTTP 401, received ${unauthenticated.status}. ${body.slice(0, 250)}`);
}
console.log("engine-registry STAGING: unauthenticated request rejected (HTTP 401)");
const wrongOrigin = await fetch(url, {
  method: "GET",
  headers: { apikey: key, Origin: "https://evil.example" },
  signal: AbortSignal.timeout(20000),
});
if (wrongOrigin.status !== 403) {
  const body = await wrongOrigin.text().catch(() => "");
  throw new Error(`engine-registry: expected invalid-origin HTTP 403, received ${wrongOrigin.status}. ${body.slice(0, 250)}`);
}
console.log("engine-registry STAGING: invalid origin rejected (HTTP 403)");
