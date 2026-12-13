import { validateSociedadesRateSelection } from "../rate-guard.ts";

Deno.test("Sociedades: new-entity 15% rate is blocked until eligibility and period are implemented", () => {
  let rejected = false;
  try {
    validateSociedadesRateSelection("new", true);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("The new-entity rate must remain blocked even if the caller sends a confirmation flag.");
});

Deno.test("Sociedades: manual rate requires explicit legal verification", () => {
  let rejected = false;
  try {
    validateSociedadesRateSelection("manual", false);
  } catch {
    rejected = true;
  }
  if (!rejected) throw new Error("A manual rate must require confirmation.");
  validateSociedadesRateSelection("manual", true);
});

Deno.test("Sociedades: standard rate selections remain available", () => {
  for (const type of ["general", "micro", "small"]) {
    validateSociedadesRateSelection(type, false);
  }
});
