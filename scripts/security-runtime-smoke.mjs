const configured = process.env.STAGING_SUPABASE_FUNCTIONS_URL ?? "";
if (!configured) {
  console.warn("SKIPPED: STAGING_SUPABASE_FUNCTIONS_URL is not configured; no live endpoint was tested.");
  process.exit(0);
}

const endpoint = new URL(configured);
if (
  endpoint.protocol !== "https:" ||
  endpoint.hostname !== "yfshrpzfvmrrpwscjhjz.supabase.co" ||
  endpoint.pathname.replace(/\/$/, "") !== "/functions/v1" ||
  endpoint.username ||
  endpoint.password
) {
  throw new Error("Refusing runtime smoke tests: endpoint must be the dedicated STAGING Supabase Functions URL.");
}

const base = endpoint.toString().replace(/\/$/, "");
const origin = "https://davilito12344psn-lang.github.io";
const checks = [
  { name: "premium-isd-calculate", method: "POST", body: "{}" },
  { name: "site-activity", method: "POST", body: "{}" },
  { name: "admin-moderation", method: "POST", body: "{}" },
  { name: "engine-registry", method: "POST", body: "{}" },
  { name: "owner-dashboard", method: "POST", body: "{}" },
];

for (const check of checks) {
  const response = await fetch(`${base}/${check.name}`, {
    method: check.method,
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: check.body,
    signal: AbortSignal.timeout(20000),
  });
  if (![401, 403].includes(response.status)) {
    const body = await response.text().catch(() => "");
    throw new Error(`${check.name}: expected unauthenticated rejection, received HTTP ${response.status}. ${body.slice(0, 300)}`);
  }
  console.log(`${check.name}: unauthenticated request rejected (HTTP ${response.status})`);
}
