import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html=readFileSync("calculadora-itp-viviendas.html","utf8");
const client=readFileSync("calculadora-itp-viviendas-server.js","utf8");
const requiredIds=[
 "house-premium-catalonia-vpo-proof","house-premium-catalonia-disability-proof","house-premium-catalonia-disability-percent","house-premium-catalonia-income-exercise","house-premium-catalonia-income-exercise-confirmed","house-premium-catalonia-income-exercise-filed-before",
 "house-premium-catalonia-vawg-proof","house-premium-catalonia-residence",
 "house-premium-catalonia-right","house-premium-catalonia-large-holder-share",
 "house-premium-catalonia-owned-homes","house-premium-catalonia-owned-surface",
 "house-premium-catalonia-tensioned-units","house-premium-catalonia-tensioned-same-zone",
 "house-premium-catalonia-holder-habitual-excluded","house-premium-catalonia-holder-exclusions-clear",
 "house-premium-catalonia-whole-building-single-buyer","house-premium-catalonia-building-dwellings","house-premium-catalonia-building-residential-value",
 "house-premium-catalonia-building-other-value","house-premium-catalonia-whole-building-exclusions-clear",
 "house-premium-catalonia-building-any-habitual","house-premium-catalonia-rural-verified",
 "house-premium-catalonia-rural-schooling","house-premium-catalonia-built-year",
 "house-premium-catalonia-rehab-cost","house-premium-catalonia-rehab-comparison",
 "house-premium-catalonia-rehab-qualifying"
];
test("All Catalonia premium controls exist in the calculator HTML",()=>{
 for(const id of requiredIds) assert.match(html,new RegExp('id="'+id+'"'),"Missing HTML control: "+id);
});
test("Client sends all Catalonia inputs to the server calculator",()=>{
 for(const key of ["cataloniaVpoProof","cataloniaDisabilityProof","cataloniaDisabilityPercent","cataloniaIncomeExercise","cataloniaIncomeExerciseConfirmed","cataloniaIncomeExerciseFiledBeforeDevengo","cataloniaVawgProof","cataloniaResidenceCommitment","cataloniaRight","cataloniaLargeHolderShare","cataloniaOwnedHomes","cataloniaOwnedSurface","cataloniaTensionedUnits","cataloniaTensionedSameZone","cataloniaHolderHabitualExcluded","cataloniaHolderExclusionsClear","cataloniaWholeBuildingSingleBuyer","cataloniaBuildingDwellings","cataloniaBuildingResidentialValue","cataloniaBuildingOtherValue","cataloniaWholeBuildingExclusionsClear","cataloniaBuildingAnyHabitual","cataloniaRuralVerified","cataloniaRuralSchooling","cataloniaBuiltYear","cataloniaRehabCost","cataloniaRehabComparisonValue","cataloniaRehabQualifying"])
  assert.match(client,new RegExp(key+":"),"Missing server payload field: "+key);
});
test("Calculator cache keys are versioned for Catalonia changes",()=>{
 assert.match(html,/itp-vivienda-territorios\.js\?v=20261211-cataluna-itp/);
 assert.match(html,/calculadora-itp-viviendas-server\.js\?v=server-20261211-cataluna-itp/);
});
