export interface EstateBusinessReliefInput {
  reviewed: boolean;
  qualifies: boolean;
  qualifyingNetValue: bigint;
  valuationReviewed: boolean;
  maintenanceConfirmed: boolean;
  allocationReviewed?: boolean;
  commonMaritalProperty?: boolean;
  commonMaritalPropertyUsedInActivity?: boolean;
  // Article 30: individual business or professional activity
  deceasedActiveDirect?: boolean;
  deceasedReceivesIncome?: boolean;
  deceasedRetiredOrDisabled?: boolean;
  qualifyingRelativeContinuesActivity?: boolean;
  qualifyingRelativeReceivesIncome?: boolean;
  // Article 31: entity participations
  individualParticipationBasisPoints?: bigint;
  familyParticipationBasisPoints?: bigint;
  familyRelationshipReviewed?: boolean;
  paidManagement?: boolean;
  entityNotPrimarilyAssetManagement?: boolean;
  // A group-IV heir must be individually verified for this asset/entity.
  groupIVQualifiedBeneficiaryReferences?: string[];
  groupIVEvidenceReviewed?: boolean;
}

export function validateEstateBusinessRelief(
  kind: "business" | "shares",
  ownedValue: bigint,
  relief: EstateBusinessReliefInput | undefined,
) {
  if (!relief || relief.reviewed !== true) {
    throw new Error("La empresa, negocio o participación requiere revisar expresamente los requisitos de los artículos 30 o 31 de la Ley 5/2021. No se calculará sin esa revisión.");
  }
  if (typeof relief.qualifies !== "boolean") {
    throw new Error("Indica si el activo cumple los requisitos de la reducción por empresa familiar.");
  }
  const refs = relief.groupIVQualifiedBeneficiaryReferences ?? [];
  if (!Array.isArray(refs) || refs.some(ref => typeof ref !== "string" || !/^[A-Za-z0-9._:-]{1,64}$/.test(ref)) || new Set(refs).size !== refs.length) {
    throw new Error("Las referencias de herederos del grupo IV no son válidas o están duplicadas.");
  }
  if (refs.length > 0 && relief.groupIVEvidenceReviewed !== true) {
    throw new Error("Para incluir herederos del grupo IV, confirma que has comprobado su contrato vigente de cinco años y sus tareas de dirección durante tres años, con prueba admisible.");
  }
  if (!relief.qualifies) {
    if (relief.qualifyingNetValue !== 0n) throw new Error("Un activo declarado no apto para la reducción no puede contener valor cualificado.");
    return { qualifies: false, qualifyingNetValue: 0n, groupIVQualifiedBeneficiaryReferences: [] as string[] };
  }
  if (relief.qualifyingNetValue <= 0n || relief.qualifyingNetValue > ownedValue) {
    throw new Error("El valor neto cualificado debe ser positivo y no superar el valor del activo atribuible al causante.");
  }
  if (relief.valuationReviewed !== true || relief.maintenanceConfirmed !== true || relief.allocationReviewed !== true) {
    throw new Error("La reducción exige valoración fiscal revisada, adjudicación proporcional confirmada y compromiso de mantener los bienes o participaciones durante tres años.");
  }
  if (kind === "business") {
    if (relief.commonMaritalProperty === true && relief.commonMaritalPropertyUsedInActivity !== true) {
      throw new Error("Los bienes comunes del matrimonio o pareja equiparada solo se incluyen si se utilizan en la actividad empresarial o profesional y se cumplen los requisitos legales.");
    }
    const ordinaryActivity = relief.deceasedActiveDirect === true && relief.deceasedReceivesIncome === true;
    const retiredRoute = relief.deceasedRetiredOrDisabled === true &&
      relief.qualifyingRelativeContinuesActivity === true &&
      relief.qualifyingRelativeReceivesIncome === true;
    if (!ordinaryActivity && !retiredRoute) {
      throw new Error("El artículo 30 exige actividad habitual, personal y directa del causante con rendimientos, o la vía legal de jubilación/incapacidad con continuidad por persona del grupo I, II o III y rendimientos.");
    }
  } else {
    const individual = (relief.individualParticipationBasisPoints ?? 0n) >= 500n;
    const family = (relief.familyParticipationBasisPoints ?? 0n) >= 2000n && relief.familyRelationshipReviewed === true;
    if (!individual && !family) {
      throw new Error("El artículo 31 exige una participación del causante de al menos el 5 % individual o del 20 % del grupo familiar, con parentesco revisado hasta sexto grado.");
    }
    if (relief.paidManagement !== true || relief.entityNotPrimarilyAssetManagement !== true) {
      throw new Error("El artículo 31 exige funciones efectivas de dirección remuneradas y que la entidad no tenga como actividad principal la gestión patrimonial.");
    }
  }
  return {
    qualifies: true,
    qualifyingNetValue: relief.qualifyingNetValue,
    groupIVQualifiedBeneficiaryReferences: refs,
  };
}
