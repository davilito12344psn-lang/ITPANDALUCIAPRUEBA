/**
 * ISD valuation-only rules for usufruct, bare ownership and use/habitation.
 * Amounts are integer euro cents. This module deliberately does not calculate
 * tax, reductions, effective average rates or later consolidation settlements.
 */
export type UsufructValuationInput =
  | { kind: "temporary"; assetValue: bigint; durationMonths: number; legalPerson?: false }
  | { kind: "life"; assetValue: bigint; ageAtAcquisition: number }
  | { kind: "life_with_term"; assetValue: bigint; ageAtAcquisition: number; durationMonths: number }
  | { kind: "legal_person"; assetValue: bigint; durationMonths: number | null }
  | { kind: "use_habitation_temporary"; assetValue: bigint; durationMonths: number }
  | { kind: "use_habitation_life"; assetValue: bigint; ageAtAcquisition: number };

export interface UsufructValuationResult {
  kind: UsufructValuationInput["kind"];
  valuationBase: bigint;
  usufructPercent: number;
  usufructValue: bigint;
  bareOwnershipValue: bigint | null;
  isTaxCalculation: false;
  notes: string[];
}

function assertValue(value: bigint) {
  if (typeof value !== "bigint" || value < 0n) throw new Error("El valor del bien debe ser un importe no negativo expresado en céntimos.");
}
function assertMonths(months: number) {
  if (!Number.isInteger(months) || months < 1 || months > 12000) {
    throw new Error("La duración debe indicarse en meses completos, entre 1 y 12.000.");
  }
}
function assertAge(age: number) {
  if (!Number.isInteger(age) || age < 0 || age > 120) {
    throw new Error("La edad del usufructuario debe ser un número entero entre 0 y 120 años.");
  }
}
function temporaryPercent(months: number, cap = 70) {
  assertMonths(months);
  // RISD art.49(a): discard incomplete years, except any term under one
  // year is valued at 2%.
  const completeYears = Math.max(1, Math.floor(months / 12));
  return Math.min(cap, completeYears * 2);
}
function lifePercent(age: number) {
  assertAge(age);
  return Math.max(10, Math.min(70, 89 - age));
}
function roundPercent(value: bigint, percent: number) {
  return (value * BigInt(percent) + 50n) / 100n;
}

export function calculateUsufructValuation(input: UsufructValuationInput): UsufructValuationResult {
  assertValue(input.assetValue);
  let valuationBase = input.assetValue;
  let percent: number;
  const notes: string[] = [];
  switch (input.kind) {
    case "temporary":
      percent = temporaryPercent(input.durationMonths);
      if (input.durationMonths < 12) notes.push("El usufructo inferior a un año se valora al 2%.");
      break;
    case "life":
      percent = lifePercent(input.ageAtAcquisition);
      break;
    case "life_with_term": {
      const life = lifePercent(input.ageAtAcquisition);
      const temporary = temporaryPercent(input.durationMonths);
      // The rule producing the lower bare-ownership value is the higher
      // usufruct percentage.
      percent = Math.max(life, temporary);
      notes.push("Se ha aplicado el porcentaje que produce el menor valor de nuda propiedad.");
      break;
    }
    case "legal_person":
      if (input.durationMonths === null) {
        percent = 60;
        notes.push("Duración indeterminada: límite del 60% para usufructo constituido a favor de persona jurídica.");
      } else {
        percent = temporaryPercent(input.durationMonths, 60);
        if (input.durationMonths < 12) notes.push("El usufructo inferior a un año se valora al 2%.");
      }
      break;
    case "use_habitation_temporary":
      assertMonths(input.durationMonths);
      valuationBase = roundPercent(input.assetValue, 75);
      percent = temporaryPercent(input.durationMonths);
      notes.push("Uso/habitación: se aplica primero el 75% del valor del bien.");
      break;
    case "use_habitation_life":
      valuationBase = roundPercent(input.assetValue, 75);
      percent = lifePercent(input.ageAtAcquisition);
      notes.push("Uso/habitación: se aplica primero el 75% del valor del bien.");
      break;
  }
  const usufructValue = roundPercent(valuationBase, percent);
  return {
    kind: input.kind,
    valuationBase,
    usufructPercent: percent,
    usufructValue,
    bareOwnershipValue: input.kind.startsWith("use_habitation") ? null : input.assetValue - usufructValue,
    isTaxCalculation: false,
    notes,
  };
}
