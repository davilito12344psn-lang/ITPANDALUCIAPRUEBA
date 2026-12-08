const base = "https://mlfdqdroqtzptfjbgbjt.supabase.co/functions/v1";
const origin = "https://davilito12344psn-lang.github.io";
const checks = [
  { name: "premium-access", method: "GET" },
  { name: "itprf-site-assistant", method: "POST", body: "{}" },
  { name: "premium-itp-calculate", method: "POST", body: "{}" },
  { name: "premium-sociedades-calculate", method: "POST", body: "{}" },
  { name: "premium-modelo130-calculate", method: "POST", body: "{}" },
  { name: "premium-modelo303-calculate", method: "POST", body: "{}" },
  { name: "premium-itp-housing-calculate", method: "POST", body: "{}" },
  { name: "premium-modulos-calculate", method: "POST", body: "{}" },
  { name: "premium-irpf-calculate", method: "POST", body: "{}" },
  { name: "premium-isd-calculate", method: "POST", body: "{}" },
  { name: "premium-modelo202-calculate", method: "POST", body: "{}" },
  { name: "notify-owner", method: "POST", body: "{}" },
  { name: "extract-premium-document", method: "POST", body: "{}" },
  { name: "owner-manage-member", method: "POST", body: "{}" },
];

for (const check of checks) {
  const response = await fetch(`${base}/${check.name}`, {
    method: check.method,
    headers: {
      Origin: origin,
      ...(check.body ? { "Content-Type": "application/json" } : {}),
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
