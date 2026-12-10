const base = "https://mlfdqdroqtzptfjbgbjt.supabase.co/functions/v1";
const origin = "https://davilito12344psn-lang.github.io";
const checks = [
  { name: "premium-access", method: "GET" },
  { name: "itprf-site-assistant", method: "POST", body: "{}" },
  { name: "premium-itp-calculate", method: "POST", body: "{}" },
  { name: "premium-itp-vehicle-lookup", method: "POST", body: "{}" },
  { name: "premium-sociedades-calculate", method: "POST", body: "{}" },
  { name: "premium-modelo130-calculate", method: "POST", body: "{}" },
  { name: "premium-modelo303-calculate", method: "POST", body: "{}" },
  { name: "premium-itp-housing-calculate", method: "POST", body: "{}" },
  { name: "premium-modulos-calculate", method: "POST", body: "{}" },
  { name: "premium-irpf-calculate", method: "POST", body: "{}" },
  { name: "premium-isd-calculate", method: "POST", body: "{}" },
  { name: "premium-modelo202-calculate", method: "POST", body: "{}" },
  { name: "premium-complementary-models-calculate", method: "POST", body: "{}" },
  { name: "notify-owner", method: "POST", body: "{}" },
  { name: "extract-premium-document", method: "POST", body: "{}" },
  { name: "map-premium-document-fields", method: "POST", body: "{}" },
  { name: "owner-manage-member", method: "POST", body: "{}" },
  { name: "module-purchase-admin", method: "POST", body: "{}" },
  // These scheduled monitors intentionally disable gateway JWT, but must reject
  // every request that lacks their independent server-verified monitor token.
  { name: "legal-normative-monitor", method: "POST", body: "{}" },
  { name: "boe-modelo303-monitor", method: "POST", body: "{}" },
  { name: "official-tax-pages-monitor", method: "POST", body: "{}" },
  { name: "owner-dashboard", method: "POST", body: "{}" },
  { name: "plan-requests-admin", method: "POST", body: "{}" },
  { name: "site-activity", method: "POST", body: "{}" },
  { name: "site-visitor", method: "POST", body: "{}" },
  { name: "plan-requests-submit", method: "POST", body: "{}", origin: "https://invalid.example" },
];
for (const check of checks) {
  const response = await fetch(`${base}/${check.name}`, {
    method: check.method,
    headers: { Origin: check.origin || origin, ...(check.body ? { "Content-Type": "application/json" } : {}) },
    body: check.body,
    signal: AbortSignal.timeout(20000),
  });
  if (![401, 403].includes(response.status)) {
    const body = await response.text().catch(() => "");
    throw new Error(`${check.name}: expected unauthenticated rejection, received HTTP ${response.status}. ${body.slice(0, 300)}`);
  }
  console.log(`${check.name}: unauthenticated request rejected (HTTP ${response.status})`);
}
const assistantKey = "sb_publishable_FPdaQJWvAYb44BH5k3qYTg_8vBysciL";
const assistantHeaders = { Origin: origin, "Content-Type": "application/json", apikey: assistantKey, "cf-connecting-ip": "203.0.113.254" };
const assistantConfigCheck = await fetch(`${base}/itprf-site-assistant`, {
  method: "POST", headers: assistantHeaders, body: "{}", signal: AbortSignal.timeout(20000),
});
if (assistantConfigCheck.status !== 400) {
  const body = await assistantConfigCheck.text().catch(() => "");
  throw new Error(`itprf-site-assistant: expected invalid empty payload rejection (400), received HTTP ${assistantConfigCheck.status}. ${body.slice(0, 300)}`);
}
console.log("itprf-site-assistant: empty payload rejected before any model invocation (HTTP 400)");
const oversizedAssistantCheck = await fetch(`${base}/itprf-site-assistant`, {
  method: "POST", headers: assistantHeaders, body: JSON.stringify({ message: "x".repeat(20001) }),
  signal: AbortSignal.timeout(20000),
});
if (oversizedAssistantCheck.status !== 413) {
  const body = await oversizedAssistantCheck.text().catch(() => "");
  throw new Error(`itprf-site-assistant: expected oversized payload rejection (413), received HTTP ${oversizedAssistantCheck.status}. ${body.slice(0, 300)}`);
}
console.log("itprf-site-assistant: oversized request rejected (HTTP 413)");
