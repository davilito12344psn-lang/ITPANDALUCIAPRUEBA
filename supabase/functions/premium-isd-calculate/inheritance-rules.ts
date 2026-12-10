import { divRound } from "./money.ts";

export interface InheritanceInput {
  assets: bigint;
  household: bigint;
  added: bigint;
  charges: bigint;
  debts: bigint;
  expenses: bigint;
  exemptions: bigint;
  legacies: bigint;
  share: bigint;
  insurance: bigint;
  householdReviewed: boolean;
  ownershipReviewed: boolean;
  group: "I" | "II" | "III" | "IV";
}

export interface InheritanceResult {
  mass: bigint;
  individual: bigint;
  reduction: bigint;
}

export function calculateInheritance(x: InheritanceInput): InheritanceResult {
  if (!x.ownershipReviewed) {
    throw new Error("Confirma que los bienes introducidos son exclusivamente la parte que pertenecía al causante, una vez liquidado el régimen económico matrimonial y separada la titularidad de terceros.");
  }
  if (x.added > 0n || x.charges > 0n || x.debts > 0n || x.expenses > 0n) {
    throw new Error("Bienes adicionables, cargas, deudas y gastos requieren identificación y comprobación individual conforme a la LISD. Este simulador aún no los calcula.");
  }
  if (!x.householdReviewed) {
    throw new Error("Confirma la revisión del ajuar doméstico. Si existe ajuar sujeto a presunción o cálculo, el supuesto queda fuera del simulador.");
  }
  if (x.household > 0n) {
    throw new Error("El ajuar doméstico requiere análisis de titularidad, bienes incluidos y prueba en contrario. El simulador no lo calcula.");
  }
  if (x.exemptions > 0n) {
    throw new Error("No se admiten exenciones globales del caudal. Identifica las reducciones por adquirente en un cálculo individual.");
  }
  if (x.legacies > 0n) {
    throw new Error("Los legados requieren identificar legatario, bien adjudicado y cargas. No se admite una resta global.");
  }
  if (x.insurance > 0n) {
    throw new Error("Los seguros de vida pueden tener reglas de acumulación, reducción y liquidación propias. No se integran en la adquisición hereditaria ordinaria.");
  }
  if (x.share <= 0n || x.share > 10000n) {
    throw new Error("La participación individual debe ser superior al 0 % y no puede superar el 100 %.");
  }
  const mass = x.assets;
  const individual = divRound(mass * x.share, 10000n);
  const statutoryReduction = x.group === "I" || x.group === "II"
    ? 100000000n
    : x.group === "III" ? 1000000n : 0n;
  // Report the reduction actually applied, never a nominal amount above
  // the beneficiary's individual acquisition.
  const reduction = individual < statutoryReduction ? individual : statutoryReduction;
  return { mass, individual, reduction };
}
