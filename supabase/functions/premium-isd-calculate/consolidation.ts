/**
 * Narrow ISD consolidation model for the first bare owner when usufruct ends
 * by death or expiry. It reuses the effective average rate from the original
 * split-ownership assessment; it does not reconstruct that original return.
 */
export interface StandardConsolidationInput {
  initialTitle: "inheritance" | "gift" | "onerous";
  extinctionCause: "death" | "term_expiry" | "other";
  originalUsufructValue: bigint;
  unusedReduction: bigint;
  effectiveAverageRateBasisPoints: bigint; // 100 = 1.00%; 10,000 = 100%
  initialDeclarationReference: string;
  initialDeclarationDate: string; // YYYY-MM-DD
  constitutionDate: string; // YYYY-MM-DD
  extinctionDate: string; // YYYY-MM-DD
  firstBareOwner: boolean;
  singleUsufruct: boolean;
  bareOwnershipTransferred: boolean;
  acceptedUsufructRenounced: boolean;
  legalPersonUsufruct: boolean;
  jointSpouseUsufruct: boolean;
  lastSurvivingSpouseDied: boolean;
  originalUsufructValueReviewed: boolean;
  unusedReductionReviewed: boolean;
  effectiveAverageRateReviewed: boolean;
  initialDeclarationReviewed: boolean;
}
export interface StandardConsolidationResult {
  originalUsufructValue: bigint;
  unusedReduction: bigint;
  consolidationTaxableAmount: bigint;
  effectiveAverageRateBasisPoints: bigint;
  estimatedQuota: bigint;
  isFinalLiquidation: false;
  notes: string[];
}
function validDate(value: string, label: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(label + " debe tener formato AAAA-MM-DD.");
  const date = new Date(value + "T00:00:00Z");
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(label + " no es una fecha válida.");
  }
  return date;
}
export function calculateStandardConsolidation(x: StandardConsolidationInput): StandardConsolidationResult {
  if (!x.originalUsufructValueReviewed || !x.unusedReductionReviewed || !x.effectiveAverageRateReviewed || !x.initialDeclarationReviewed) throw new Error("Debes confirmar que has contrastado el valor original del usufructo, la reducción pendiente, el tipo medio efectivo y la autoliquidación inicial con su documentación.");
  if (x.initialTitle === "onerous") throw new Error("La desmembración inicial onerosa y su consolidación se encuadran en ITP/AJD, no en esta liquidación de ISD.");
  if (x.initialTitle !== "inheritance" && x.initialTitle !== "gift") throw new Error("El título inicial debe ser herencia o donación.");
  if (x.extinctionCause !== "death" && x.extinctionCause !== "term_expiry") {
    throw new Error("La extinción por causa distinta del fallecimiento o vencimiento exige comparar liquidaciones y queda fuera de este cálculo.");
  }
  if (!x.firstBareOwner) throw new Error("Este cálculo solo admite al primer nudo propietario que adquirió la nuda propiedad en el título inicial.");
  if (!x.singleUsufruct) throw new Error("Los usufructos sucesivos o simultáneos requieren reglas específicas y no se liquidan aquí.");
  if (x.bareOwnershipTransferred) throw new Error("La transmisión intermedia de la nuda propiedad cambia el adquirente y requiere análisis específico.");
  if (x.acceptedUsufructRenounced) throw new Error("La renuncia de un usufructo aceptado puede constituir una donación y no se trata como consolidación ordinaria.");
  if (x.legalPersonUsufruct) throw new Error("Los usufructos constituidos a favor de personas jurídicas requieren tratamiento específico.");
  if (x.jointSpouseUsufruct && !(x.extinctionCause === "death" && x.lastSurvivingSpouseDied)) {
    throw new Error("En usufructos conjuntos de cónyuges, la consolidación se difiere al fallecimiento del último usufructuario.");
  }
  if (typeof x.originalUsufructValue !== "bigint" || x.originalUsufructValue <= 0n) {
    throw new Error("Introduce el valor del usufructo calculado en la fecha de constitución, no su valor actual.");
  }
  if (typeof x.unusedReduction !== "bigint" || x.unusedReduction < 0n || x.unusedReduction > x.originalUsufructValue) {
    throw new Error("La reducción pendiente de aplicar debe estar entre cero y el valor original del usufructo.");
  }
  if (typeof x.effectiveAverageRateBasisPoints !== "bigint" || x.effectiveAverageRateBasisPoints <= 0n || x.effectiveAverageRateBasisPoints > 10000n) {
    throw new Error("El tipo medio efectivo debe estar entre más del 0% y el 100%, expresado en puntos básicos.");
  }
  if (!x.initialDeclarationReference.trim() || x.initialDeclarationReference.length > 100) {
    throw new Error("Indica la referencia de la autoliquidación inicial.");
  }
  validDate(x.initialDeclarationDate, "La fecha de la autoliquidación inicial");
  const constitutionDate = validDate(x.constitutionDate, "La fecha de constitución del usufructo");
  const extinctionDate = validDate(x.extinctionDate, "La fecha de extinción");
  if (extinctionDate < constitutionDate) throw new Error("La fecha de extinción no puede ser anterior a la constitución del usufructo.");
  const consolidationTaxableAmount = x.originalUsufructValue - x.unusedReduction;
  const estimatedQuota = (consolidationTaxableAmount * x.effectiveAverageRateBasisPoints + 5000n) / 10000n;
  return {
    originalUsufructValue: x.originalUsufructValue,
    unusedReduction: x.unusedReduction,
    consolidationTaxableAmount,
    effectiveAverageRateBasisPoints: x.effectiveAverageRateBasisPoints,
    estimatedQuota,
    isFinalLiquidation: false,
    notes: [
      "Se utiliza el valor del usufructo en la fecha de constitución y el tipo medio efectivo de la liquidación inicial.",
      "La cuota es una estimación matemática condicionada a que la liquidación inicial y la reducción pendiente estén correctamente determinadas.",
      "No se reconstruye la liquidación inicial ni se verifica documentalmente la referencia, el valor, la reducción o el tipo medio efectivo.",
    ],
  };
}
