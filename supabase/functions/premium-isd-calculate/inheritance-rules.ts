import { divRound, tariff } from "./money.ts";
import { validateEstateBusinessRelief, type EstateBusinessReliefInput } from "./business-inheritance.ts";


export interface EstateAssetInput {
  description: string;
  kind: "real_estate" | "bank_account" | "vehicle" | "shares" | "business" | "other";
  grossValue: bigint;
  ownership: bigint;
  isDeceasedPrincipalResidence?: boolean;
  businessRelief?: EstateBusinessReliefInput;
}

export interface EstateAssetResult extends Omit<EstateAssetInput, "businessRelief"> {
  ownedValue: bigint;
  businessRelief?: ReturnType<typeof validateEstateBusinessRelief>;
}

export function calculateEstateInventory(items: EstateAssetInput[]) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    throw new Error("El inventario debe contener entre 1 y 100 bienes identificados.");
  }
  let total = 0n;
  let principalResidenceCount = 0;
  const assets = items.map((item, index) => {
    if (!item.description.trim() || item.description.trim().length > 120) {
      throw new Error("Identifica el bien número " + (index + 1) + " con una descripción de hasta 120 caracteres.");
    }
    if (!["real_estate", "bank_account", "vehicle", "shares", "business", "other"].includes(item.kind)) {
      throw new Error("Tipo de bien no válido en la posición " + (index + 1) + ".");
    }
    if (item.isDeceasedPrincipalResidence === true) {
      principalResidenceCount++;
      if (item.kind !== "real_estate") throw new Error("La vivienda habitual del causante debe identificarse como inmueble.");
    }
    if (item.grossValue < 0n || item.ownership <= 0n || item.ownership > 10000n) {
      throw new Error("El valor debe ser no negativo y la titularidad del causante debe ser superior al 0 % y no superar el 100 %.");
    }
    const ownedValue = divRound(item.grossValue * item.ownership, 10000n);
    const businessRelief = item.kind === "business" || item.kind === "shares"
      ? validateEstateBusinessRelief(item.kind, ownedValue, item.businessRelief)
      : undefined;
    if (item.businessRelief && item.kind !== "business" && item.kind !== "shares") {
      throw new Error("Los datos de reducción por empresa familiar solo pueden asociarse a una empresa, negocio o participación.");
    }
    total += ownedValue;
    return { ...item, isDeceasedPrincipalResidence: item.isDeceasedPrincipalResidence === true, ownedValue, businessRelief };
  });
  if (principalResidenceCount > 1) throw new Error("Solo puede identificarse un inmueble como vivienda habitual del causante.");
  return { total, assets };
}


export interface InheritanceBeneficiaryInput {
  name: string;
  referenceId?: string;
  group: "I" | "II" | "III" | "IV";
  share: bigint;
  disabilityGrade?: 0 | 33 | 65;
  disabilityEvidenceReviewed?: boolean;
  housingResidenceEligible?: boolean;
  housingMaintenanceConfirmed?: boolean;
}

export function validateBeneficiaryAllocation(items: InheritanceBeneficiaryInput[]) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    throw new Error("El reparto debe identificar entre 1 y 50 herederos.");
  }
  let totalShare = 0n;
  const beneficiaries = items.map((item, index) => {
    const name = item.name.trim();
    if (!name || name.length > 100) {
      throw new Error("Identifica al heredero número " + (index + 1) + " con un nombre de hasta 100 caracteres.");
    }
    if (!["I", "II", "III", "IV"].includes(item.group)) {
      throw new Error("Grupo de parentesco no válido para el heredero " + name + ".");
    }
    if (item.share <= 0n || item.share > 10000n) {
      throw new Error("La participación de " + name + " debe ser superior al 0 % y no superar el 100 %.");
    }
    const disabilityGrade = item.disabilityGrade ?? 0;
    const disabilityEvidenceReviewed = item.disabilityEvidenceReviewed ?? false;
    const housingResidenceEligible = item.housingResidenceEligible ?? false;
    const housingMaintenanceConfirmed = item.housingMaintenanceConfirmed ?? false;
    if (![0, 33, 65].includes(disabilityGrade)) throw new Error("El grado de discapacidad de " + name + " debe ser 0, 33 o 65.");
    if (disabilityGrade > 0 && disabilityEvidenceReviewed !== true) throw new Error("Para aplicar la reducción por discapacidad de " + name + " debes confirmar que dispones de acreditación válida a la fecha del fallecimiento.");
    if (typeof housingResidenceEligible !== "boolean" || typeof housingMaintenanceConfirmed !== "boolean") throw new Error("Las confirmaciones de vivienda habitual de " + name + " no son válidas.");
    totalShare += item.share;
    return { name, referenceId: item.referenceId, group: item.group, share: item.share, disabilityGrade, disabilityEvidenceReviewed, housingResidenceEligible, housingMaintenanceConfirmed };
  });
  if (totalShare !== 10000n) {
    throw new Error("El reparto de participaciones debe sumar exactamente el 100 %. Actualmente suma " + (Number(totalShare) / 100).toLocaleString("es-ES") + " %.");
  }
  return beneficiaries;
}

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
  usufructReviewed: boolean;
  group: "I" | "II" | "III" | "IV";
  disabilityGrade?: 0 | 33 | 65;
  disabilityEvidenceReviewed?: boolean;
  housingResidenceValue?: bigint;
  housingResidenceEligible?: boolean;
  housingMaintenanceConfirmed?: boolean;
  businessReliefValue?: bigint;
}

export interface InheritanceResult {
  mass: bigint;
  individual: bigint;
  reduction: bigint;
  kinshipReduction: bigint;
  disabilityReduction: bigint;
  housingResidenceReduction: bigint;
  businessReliefReduction: bigint;
}

export function calculateInheritance(x: InheritanceInput): InheritanceResult {
  if (!x.usufructReviewed) {
    throw new Error("Confirma que la adquisición no incluye usufructo, nuda propiedad, derechos de uso o habitación ni consolidación de dominio. Estos supuestos requieren cálculo específico y quedan fuera del simulador.");
  }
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
  const grade = x.disabilityGrade ?? 0;
  if (![0, 33, 65].includes(grade)) throw new Error("El grado de discapacidad debe ser 0, 33 o 65.");
  if (grade > 0 && x.disabilityEvidenceReviewed !== true) throw new Error("La reducción por discapacidad exige acreditar la condición y el grado a la fecha del fallecimiento.");
  const disabilityLimit = grade === 65 ? 50000000n : grade === 33 ? 25000000n : 0n;
  const kinshipReduction = individual < statutoryReduction ? individual : statutoryReduction;
  const remainingAfterKinship = individual > kinshipReduction ? individual - kinshipReduction : 0n;
  const disabilityReduction = remainingAfterKinship < disabilityLimit ? remainingAfterKinship : disabilityLimit;
  const remainingAfterPersonal = individual > kinshipReduction + disabilityReduction
    ? individual - kinshipReduction - disabilityReduction : 0n;
  const housingValue = x.housingResidenceValue ?? 0n;
  if (housingValue < 0n || housingValue > individual) throw new Error("El valor de vivienda habitual asignado no puede superar la adquisición individual.");
  const housingEligible = x.housingResidenceEligible === true && x.housingMaintenanceConfirmed === true;
  const housingPotential = housingEligible ? divRound(housingValue * 99n, 100n) : 0n;
  const housingCap = 12260647n;
  const housingResidenceReduction = housingPotential < housingCap
    ? (housingPotential < remainingAfterPersonal ? housingPotential : remainingAfterPersonal)
    : (housingCap < remainingAfterPersonal ? housingCap : remainingAfterPersonal);
  const businessReliefValue = x.businessReliefValue ?? 0n;
  if (businessReliefValue < 0n || businessReliefValue > individual) throw new Error("El valor cualificado de empresa familiar asignado no puede superar la adquisición individual.");
  const businessPotential = divRound(businessReliefValue * 99n, 100n);
  const remainingAfterHousing = remainingAfterPersonal > housingResidenceReduction
    ? remainingAfterPersonal - housingResidenceReduction : 0n;
  const businessReliefReduction = businessPotential < remainingAfterHousing ? businessPotential : remainingAfterHousing;
  const reduction = kinshipReduction + disabilityReduction + housingResidenceReduction + businessReliefReduction;
  return { mass, individual, reduction, kinshipReduction, disabilityReduction, housingResidenceReduction, businessReliefReduction };
}


export interface EstateAssetBeneficiaryShare {
  beneficiaryReference: string;
  share: bigint;
}

export interface EstateAssetBeneficiaryValue extends EstateAssetBeneficiaryShare {
  value: bigint;
}

/**
 * Allocates one decedent-owned asset value among the heirs who receive it.
 * Uses integer cents and the largest-remainder method; does not decide
 * who is legally entitled to the asset or whether a tax relief applies.
 */
export function allocateAssetValueByBeneficiary(
  assetOwnedValue: bigint,
  allocations: EstateAssetBeneficiaryShare[],
): EstateAssetBeneficiaryValue[] {
  if (assetOwnedValue < 0n) throw new Error("El valor atribuible al causante no puede ser negativo.");
  if (!Array.isArray(allocations) || allocations.length === 0 || allocations.length > 50) {
    throw new Error("La asignación del bien debe identificar entre 1 y 50 herederos.");
  }
  let totalShare = 0n;
  const seen = new Set<string>();
  for (const item of allocations) {
    if (!/^[A-Za-z0-9._:-]{1,64}$/.test(item.beneficiaryReference)) {
      throw new Error("Referencia de heredero no válida en la asignación del bien.");
    }
    if (seen.has(item.beneficiaryReference)) throw new Error("No repitas un heredero en la asignación del mismo bien.");
    seen.add(item.beneficiaryReference);
    if (item.share <= 0n || item.share > 10000n) throw new Error("La participación de cada heredero en el bien debe ser superior al 0 % y no superar el 100 %.");
    totalShare += item.share;
  }
  if (totalShare !== 10000n) throw new Error("La asignación individual del bien debe sumar exactamente el 100 %.");
  const weighted = allocations.map((item, index) => {
    const product = assetOwnedValue * item.share;
    return { item, index, value: product / 10000n, remainder: product % 10000n };
  });
  const floorTotal = weighted.reduce((sum, item) => sum + item.value, 0n);
  const residual = Number(assetOwnedValue - floorTotal);
  const ranked = [...weighted].sort((a, b) =>
    a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1
  );
  for (let i = 0; i < residual; i++) ranked[i].value += 1n;
  const values = new Map(weighted.map(item => [item.index, item.value]));
  return allocations.map((item, index) => ({ ...item, value: values.get(index)! }));
}

export function calculateInheritanceDistribution(
  input: Omit<InheritanceInput, "share" | "group"> & { beneficiaries: InheritanceBeneficiaryInput[]; housingResidenceOwnedValue?: bigint; businessReliefAssets?: EstateAssetResult[] },
) {
  const allocations = validateBeneficiaryAllocation(input.beneficiaries);
  const housingOwnedValue = input.housingResidenceOwnedValue ?? 0n;
  if (housingOwnedValue < 0n || housingOwnedValue > input.assets) throw new Error("El valor de la vivienda habitual atribuible al causante no puede superar el caudal inventariado.");
  const reliefAssets = input.businessReliefAssets ?? [];
  const totalQualifiedBusinessValue = reliefAssets.reduce((sum, asset) => sum + (asset.businessRelief?.qualifies ? asset.businessRelief.qualifyingNetValue : 0n), 0n);
  if (totalQualifiedBusinessValue > input.assets) throw new Error("El valor neto cualificado de empresas y participaciones no puede superar el caudal hereditario.");
  const housingAllocations = allocateAssetValueByBeneficiary(housingOwnedValue, allocations.map((beneficiary, index) => ({ beneficiaryReference: String(index), share: beneficiary.share })));
  const businessValues = allocations.map(() => 0n);
  const knownBeneficiaries = new Map(allocations.map((beneficiary, index) => [beneficiary.referenceId ?? String(index), beneficiary]));
  for (const asset of input.businessReliefAssets ?? []) {
    if (!asset.businessRelief?.qualifies) continue;
    for (const reference of asset.businessRelief.groupIVQualifiedBeneficiaryReferences) {
      const named = knownBeneficiaries.get(reference);
      if (!named || named.group !== "IV") throw new Error("La lista de herederos del grupo IV aptos para la reducción contiene una referencia inexistente o que no pertenece al grupo IV: " + reference + ".");
    }
    const split = allocateAssetValueByBeneficiary(asset.businessRelief.qualifyingNetValue, allocations.map((beneficiary, index) => ({ beneficiaryReference: String(index), share: beneficiary.share })));
    split.forEach((part, index) => {
      const beneficiary = allocations[index];
      const reference = beneficiary.referenceId ?? String(index);
      const groupEligible = beneficiary.group === "I" || beneficiary.group === "II" || beneficiary.group === "III";
      const groupIVEligible = beneficiary.group === "IV" && asset.businessRelief!.groupIVQualifiedBeneficiaryReferences.includes(reference);
      if (groupEligible || groupIVEligible) businessValues[index] += part.value;
    });
  }
  let individual = 0n, reduction = 0n, taxable = 0n, gross = 0n, preBonus = 0n, due = 0n;
  // Allocate integer cents with the largest-remainder method so every cent
  // of the estate is assigned exactly once, even with many fractional shares.
  const weighted = allocations.map((beneficiary, index) => {
    const product = input.assets * beneficiary.share;
    return { beneficiary, index, amount: product / 10000n, remainder: product % 10000n };
  });
  const floorTotal = weighted.reduce((sum, item) => sum + item.amount, 0n);
  const residualCents = Number(input.assets - floorTotal);
  const ranked = [...weighted].sort((a, b) => a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1);
  for (let i = 0; i < residualCents; i++) ranked[i].amount += 1n;
  const amounts = new Map(weighted.map(item => [item.index, item.amount]));
  const results = allocations.map((beneficiary, index) => {
    const acquisition = calculateInheritance({
      ...input,
      assets: amounts.get(index)!,
      share: 10000n,
      group: beneficiary.group,
      disabilityGrade: beneficiary.disabilityGrade,
      disabilityEvidenceReviewed: beneficiary.disabilityEvidenceReviewed,
      housingResidenceValue: housingAllocations[index].value,
      housingResidenceEligible: beneficiary.housingResidenceEligible,
      housingMaintenanceConfirmed: beneficiary.housingMaintenanceConfirmed,
      businessReliefValue: businessValues[index],
    });
    const taxablePart = acquisition.individual > acquisition.reduction
      ? acquisition.individual - acquisition.reduction : 0n;
    const grossPart = tariff(taxablePart);
    const coefficientTenths = beneficiary.group === "I" || beneficiary.group === "II"
      ? 10n : beneficiary.group === "III" ? 15n : 19n;
    const preBonusPart = divRound(grossPart * coefficientTenths, 10n);
    const bonus = beneficiary.group === "I" || beneficiary.group === "II" ? 99 : 0;
    const duePart = bonus === 99 ? divRound(preBonusPart, 100n) : preBonusPart;
    individual += acquisition.individual;
    reduction += acquisition.reduction;
    taxable += taxablePart;
    gross += grossPart;
    preBonus += preBonusPart;
    due += duePart;
    return {
      name: beneficiary.name, group: beneficiary.group, share: beneficiary.share,
      individual: acquisition.individual, reduction: acquisition.reduction,
      kinshipReduction: acquisition.kinshipReduction, disabilityReduction: acquisition.disabilityReduction,
      housingResidenceReduction: acquisition.housingResidenceReduction,
      businessReliefReduction: acquisition.businessReliefReduction,
      taxable: taxablePart, gross: grossPart,
      coefficient: Number(coefficientTenths) / 10,
      preBonus: preBonusPart, bonus, due: duePart,
    };
  });
  return { mass: input.assets, individual, reduction, taxable, gross, preBonus, due, beneficiaries: results };
}
