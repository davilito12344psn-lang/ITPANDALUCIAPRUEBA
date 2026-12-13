import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const registry = JSON.parse(await readFile(resolve("config/fiscal-territory-registry.json"), "utf8"));
const source = await readFile(resolve("supabase/functions/premium-itp-housing-calculate/index.ts"), "utf8");
const regionsMatch = source.match(/const regions=\[(.*?)\];/s);
if (!regionsMatch) throw new Error("Cannot locate the server-side ITP housing region allowlist.");
const engineRegions = [...regionsMatch[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
const registryIds = registry.territories.map(x => x.id);
const missingRegistry = engineRegions.filter(x => !registryIds.includes(x));
const unusedRegistry = registryIds.filter(x => !engineRegions.includes(x));
if (missingRegistry.length || unusedRegistry.length) {
  throw new Error("Territorial registry mismatch. Missing: "+missingRegistry.join(", ")+"; unused: "+unusedRegistry.join(", "));
}
if (registry.territories.length !== 19) throw new Error("Expected 17 CCAA plus Navarra, País Vasco, Ceuta and Melilla: 19 territorial selectors.");
for (const territory of registry.territories) {
  if (!territory.officialPortal || !territory.baselineLegislation || territory.requiredEvidence.length < 6) throw new Error("Incomplete legal provenance contract for "+territory.id);
  if (territory.regionalRulesStatus !== "NOT_YET_LEGALALLY_VERIFIED") throw new Error("Unverified rule must never be marked as legally verified by this bootstrap registry.");
}
if (!registry.policy.noCrossTerritoryFallback || registry.policy.missingOrUnverifiedRule !== "BLOCK_AUTOMATIC_CALCULATION_AND_REQUIRE_REVIEW") throw new Error("Unsafe territorial fallback policy.");
console.log("Territorial registry OK: "+registryIds.length+" selectors mapped; cross-territory fallback prohibited; legal rule activation remains blocked until source evidence is complete.");
