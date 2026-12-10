import { readFileSync } from "node:fs";

const config = readFileSync("supabase/config.toml", "utf8");
const expected = new Map([
  ["premium-access", true], ["premium-itp-calculate", true],
  ["premium-sociedades-calculate", true], ["notify-owner", true],
  ["extract-premium-document", true], ["owner-manage-member", true],
  ["premium-modelo130-calculate", true], ["premium-modelo303-calculate", true],
  ["premium-itp-housing-calculate", true], ["premium-modulos-calculate", true],
  ["premium-irpf-calculate", true], ["premium-isd-calculate", true],
  ["premium-modelo202-calculate", true], ["extranjeria-premium", true],
  ["legal-review-admin", true], ["premium-itp-vehicle-lookup", true],
  ["site-activity", true], ["site-visitor", false], ["plan-requests-submit", false], ["plan-requests-admin", true], ["owner-dashboard", true], ["admin-moderation", true],
  ["map-premium-document-fields", true], ["module-purchase-admin", true], ["premium-complementary-models-calculate", true],
  ["legal-normative-monitor", false], ["boe-modelo303-monitor", false],
  ["official-tax-pages-monitor", false], ["itprf-site-assistant", false],
]);

const found = new Map();
for (const match of config.matchAll(/^\[functions\.([a-z0-9-]+)\]\s*\nverify_jwt\s*=\s*(true|false)\s*$/gm)) {
  found.set(match[1], match[2] === "true");
}
const errors = [];
for (const [name, required] of expected) {
  if (!found.has(name)) errors.push(`Missing explicit Edge Function config: ${name}`);
  else if (found.get(name) !== required) errors.push(`${name}: verify_jwt must be ${required}`);
}
for (const name of found.keys()) if (!expected.has(name)) errors.push(`Unexpected/unreviewed Edge Function config: ${name}`);
const exceptions = [...found].filter(([, enabled]) => !enabled).map(([name]) => name).sort();
const allowed = ["boe-modelo303-monitor", "itprf-site-assistant", "legal-normative-monitor", "official-tax-pages-monitor", "plan-requests-submit", "site-visitor"].sort();
if (JSON.stringify(exceptions) !== JSON.stringify(allowed)) errors.push("Only four reviewed custom-auth/public endpoints may disable gateway JWT verification");
if (errors.length) {
  console.error("Edge Function security configuration FAILED:");
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}
console.log(`Edge Function security configuration OK: ${found.size} functions explicitly configured; ${found.size - exceptions.length} require gateway JWT; ${exceptions.length} reviewed exceptions.`);
