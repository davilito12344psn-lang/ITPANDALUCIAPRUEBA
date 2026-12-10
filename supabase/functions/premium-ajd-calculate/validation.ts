import type { CantabriaAjdInput } from "../premium-itp-calculate/cantabria-ajd-rules.ts";

function amount(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100_000_000) {
    throw new Error("Importe no válido: " + field);
  }
  return Math.round(value * 100) / 100;
}
function optionalAmount(value: unknown, field: string): number | undefined {
  return value === undefined || value === null || value === "" ? undefined : amount(value, field);
}
function optionalBoolean(value: unknown): boolean | undefined {
  return value === true ? true : value === false ? false : undefined;
}
function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || value.length > 180) throw new Error("Dato no válido: " + field);
  return value;
}

export function parseCantabriaAjdPayload(x: Record<string, unknown>): CantabriaAjdInput {
  if (x.region !== "cantabria") throw new Error("Este endpoint solo admite la jurisdicción de Cantabria.");
  const homeBenefit = x.homeBenefit === undefined ? undefined : String(x.homeBenefit);
  const guaranteeEntityType = x.guaranteeEntityType === undefined ? undefined : String(x.guaranteeEntityType);
  return {
    document: String(x.document) as CantabriaAjdInput["document"],
    taxableBase: amount(x.taxableBase, "base imponible AJD"),
    qualifiesForVariableNotarialAjd: optionalBoolean(x.qualifiesForVariableNotarialAjd),
    propertyValue: optionalAmount(x.propertyValue, "valor total del inmueble"),
    municipality: optionalString(x.municipality, "municipio"),
    devengoDate: optionalString(x.devengoDate, "fecha de devengo"),
    homeBenefit: homeBenefit as CantabriaAjdInput["homeBenefit"],
    habitualResidence: optionalBoolean(x.habitualResidence),
    protectedHousingNotExempt: optionalBoolean(x.protectedHousingNotExempt),
    eligibilityCertified: optionalBoolean(x.eligibilityCertified),
    coOwnership: optionalBoolean(x.coOwnership),
    coOwnershipShareRuleSatisfied: optionalBoolean(x.coOwnershipShareRuleSatisfied),
    allBuyersEligible: optionalBoolean(x.allBuyersEligible),
    eligibleBuyerSharePercent: optionalAmount(x.eligibleBuyerSharePercent, "porcentaje comprador elegible"),
    reducedRateRequestedInDeed: optionalBoolean(x.reducedRateRequestedInDeed),
    mortgageTaxpayer: x.mortgageTaxpayer as CantabriaAjdInput["mortgageTaxpayer"],
    allCompanyShareholdersUnder36: optionalBoolean(x.allCompanyShareholdersUnder36),
    companyFiscalDomicileCantabria: optionalBoolean(x.companyFiscalDomicileCantabria),
    companyUseOfProperty: x.companyUseOfProperty as CantabriaAjdInput["companyUseOfProperty"],
    fiveYearCompanyCommitment: optionalBoolean(x.fiveYearCompanyCommitment),
    companyFormActivityMajorityAndShareholderDomicileMaintained: optionalBoolean(x.companyFormActivityMajorityAndShareholderDomicileMaintained),
    deedIdentifiesShareholdersAgesSharesAndPurpose: optionalBoolean(x.deedIdentifiesShareholdersAgesSharesAndPurpose),
    qualifyingIndustrialPark: optionalBoolean(x.qualifyingIndustrialPark),
    companyEstablishedInPark: optionalBoolean(x.companyEstablishedInPark),
    productiveUseAndFiscalDomicileOrWorkplace: optionalBoolean(x.productiveUseAndFiscalDomicileOrWorkplace),
    activityStartedWithinLegalWindow: optionalBoolean(x.activityStartedWithinLegalWindow),
    employmentIncreasePercent: optionalAmount(x.employmentIncreasePercent, "incremento de empleo"),
    newlyCreatedCompany: optionalBoolean(x.newlyCreatedCompany),
    newCompanyNetEmploymentIncrease: optionalBoolean(x.newCompanyNetEmploymentIncrease),
    directJobsExpectedWithinTwoYears: optionalAmount(x.directJobsExpectedWithinTwoYears, "empleos directos"),
    swornStatementForMoreThan100Jobs: optionalBoolean(x.swornStatementForMoreThan100Jobs),
    vatExemptionWaiverInDeed: optionalBoolean(x.vatExemptionWaiverInDeed),
    guaranteeEntityType: guaranteeEntityType as CantabriaAjdInput["guaranteeEntityType"],
    cantabriaPublicOwnershipPercent: optionalAmount(x.cantabriaPublicOwnershipPercent, "participación pública"),
    qualifyingGuaranteeRightOperation: optionalBoolean(x.qualifyingGuaranteeRightOperation),
    priorValuationFeeAmount: optionalAmount(x.priorValuationFeeAmount, "tasa de valoración previa"),
    priorValuationFeePaid: optionalBoolean(x.priorValuationFeePaid),
    priorValuationFeeRefundDue: optionalBoolean(x.priorValuationFeeRefundDue),
    sameTaxpayerForFeeAndCurrentTax: optionalBoolean(x.sameTaxpayerForFeeAndCurrentTax),
    declaredValueAtLeastAdminValuation: optionalBoolean(x.declaredValueAtLeastAdminValuation),
    cantabriaManagesAndReceivesCurrentTax: optionalBoolean(x.cantabriaManagesAndReceivesCurrentTax),
    operationDeclaredAndPaidWithinValuationValidity: optionalBoolean(x.operationDeclaredAndPaidWithinValuationValidity),
    specialOrExemptOperation: optionalBoolean(x.specialOrExemptOperation),
  };
}
