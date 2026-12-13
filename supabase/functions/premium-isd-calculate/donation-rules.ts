export interface DonationBonusInput {
  date: string;
  base: bigint;
  thresholdPriorCents?: bigint;
  giftCash: boolean;
  giftArt12: boolean;
  giftDeferredInstallments: boolean;
  giftDeedIncludesAllInstallments: boolean;
  giftFirstDeliveryDate?: string;
  giftDeedDate?: string;
  giftRequiresDeed: boolean;
  publicDeed: boolean;
  giftDeliverySimultaneous: boolean;
  giftDeedTimely: boolean;
  fundsOrigin: boolean;
  voluntary: boolean;
}

function isValidIsoDate(value: string | undefined): value is string {
  if (!value || value.length !== 10 || value[4] !== "-" || value[7] !== "-") return false;
  const parsed = new Date(value + "T00:00:00Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function oneCalendarMonthAfter(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1, 1));
  target.setUTCMonth(target.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

function deferredDeliveryTimingValid(firstDelivery: string | undefined, deedDate: string | undefined): boolean {
  if (!isValidIsoDate(firstDelivery) || !isValidIsoDate(deedDate)) return false;
  return deedDate >= firstDelivery && deedDate <= oneCalendarMonthAfter(firstDelivery);
}

export function donationBonusEligible(x: DonationBonusInput): boolean {
  if (x.giftCash && x.giftArt12) {
    throw new Error("Selecciona si el objeto es metálico o un bien/derecho del artículo 12; no marques ambas categorías.");
  }
  const thresholdBase = x.base + (x.thresholdPriorCents ?? 0n);
  // The EUR 5,000 documentary exception was introduced with effect from 1 January 2026.
  const underThreshold = x.date >= "2026-01-01" && thresholdBase <= 500000n;
  if (x.giftDeferredInstallments) {
    if (x.date < "2026-01-01") throw new Error("Las donaciones dinerarias con entregas aplazadas anteriores a 2026 requieren revisión de la normativa temporal aplicable.");
    if (!x.giftCash) throw new Error("El régimen especial de entregas aplazadas del artículo 40 se refiere a donaciones en metálico.");
    // Deferred cash gifts require one deed covering all instalments; the ordinary
    // EUR 5,000 exception does not waive this specific statutory requirement.
    // Article 40.2 allows the deed to follow the first delivery by up to one calendar month; the tax accrual date is not required to equal the deed date.
    if (!x.giftDeedIncludesAllInstallments || !x.publicDeed || !x.giftDeedTimely || !deferredDeliveryTimingValid(x.giftFirstDeliveryDate, x.giftDeedDate)) return false;
    if (!underThreshold && !x.fundsOrigin) return false;
    return x.voluntary;
  }
  let formalized: boolean;
  if (x.giftCash || x.giftArt12) {
    formalized = underThreshold && !x.giftRequiresDeed
      ? true
      : x.publicDeed && (underThreshold || x.giftDeedTimely);
  } else if (x.giftRequiresDeed) {
    formalized = x.publicDeed;
  } else {
    formalized = underThreshold || (x.publicDeed && x.giftDeliverySimultaneous);
  }
  const fundsOk = !(x.giftCash || x.giftArt12) || underThreshold || x.fundsOrigin;
  return formalized && x.voluntary && fundsOk;
}


export type AndalusianDonationHousingCondition =
  | "under35"
  | "disability"
  | "domestic_violence"
  | "terrorism_victim_or_affected"
  | "other_qualifying_condition"
  | "none";

export interface DonationHousingPurchaseInput {
  date: string;
  donationCents: bigint;
  taxableBaseCents: bigint;
  priorQualifiedBaseCents: bigint;
  donorIsAscendantOrEquivalent: boolean;
  recipientCondition: AndalusianDonationHousingCondition;
  preexistingWealthCents: bigint;
  amountAppliedToPurchaseCents: bigint;
  propertyInAndalusia: boolean;
  purchaseDate: string;
  purchaseDeedIdentifiesDonationAndApplication: boolean;
  recipientMaintainsHabitualResidenceForThreeYears: boolean;
}

export interface DonationHousingGiftInput {
  date: string;
  donatedPropertyValueCents: bigint;
  taxableBaseCents: bigint;
  priorQualifiedBaseCents: bigint;
  donorIsAscendantOrEquivalent: boolean;
  recipientCondition: AndalusianDonationHousingCondition;
  preexistingWealthCents: bigint;
  recipientReceivesFullOwnership: boolean;
  propertyInAndalusia: boolean;
  propertyBecomesRecipientHabitualResidence: boolean;
  publicDeed: boolean;
  publicDeedStatesHabitualUseAndThreeYearCommitment: boolean;
  recipientMaintainsHabitualResidenceForThreeYears: boolean;
}

export interface AndalusianDonationReductionResult {
  eligible: boolean;
  eligibleBaseCents: bigint;
  reductionCents: bigint;
  remainingCapCents: bigint;
}

const ANDALUSIA_DONATION_REDUCTION_START = "2022-01-01";
const FIRST_PREEXISTING_WEALTH_BRACKET_CENTS = 40267811n;
const GENERAL_HOUSING_DONATION_CAP_CENTS = 15000000n;
const DISABILITY_HOUSING_DONATION_CAP_CENTS = 25000000n;

function validDonationReductionInputs(
  date: string,
  currentCents: bigint,
  priorCents: bigint,
  preexistingWealthCents: bigint,
): boolean {
  return isValidIsoDate(date)
    && date >= ANDALUSIA_DONATION_REDUCTION_START
    && currentCents > 0n
    && priorCents >= 0n
    && preexistingWealthCents >= 0n;
}

function isDonationHousingCondition(value: string): value is AndalusianDonationHousingCondition {
  return ["under35", "disability", "domestic_violence", "terrorism_victim_or_affected", "other_qualifying_condition", "none"].includes(value);
}

function isRelationshipGroup(value: string): value is "I" | "II" | "III" | "IV" {
  return ["I", "II", "III", "IV"].includes(value);
}

function validGroupIVTenure(employmentYears: number, managementYears: number): boolean {
  return Number.isFinite(employmentYears) && Number.isFinite(managementYears)
    && employmentYears >= 0 && managementYears >= 0;
}

function donationPurchaseWithinFilingPeriod(donationDate: string, purchaseDate: string): boolean {
  if (!isValidIsoDate(donationDate) || !isValidIsoDate(purchaseDate) || purchaseDate < donationDate) return false;
  const [year, month, day] = donationDate.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, day + 1));
  const deadlineBase = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  deadlineBase.setUTCMonth(deadlineBase.getUTCMonth() + 2);
  const lastDay = new Date(Date.UTC(deadlineBase.getUTCFullYear(), deadlineBase.getUTCMonth() + 1, 0)).getUTCDate();
  deadlineBase.setUTCDate(Math.min(start.getUTCDate(), lastDay));
  return purchaseDate <= deadlineBase.toISOString().slice(0, 10);
}

function donationHousingCap(condition: AndalusianDonationHousingCondition): bigint {
  return condition === "disability"
    ? DISABILITY_HOUSING_DONATION_CAP_CENTS
    : GENERAL_HOUSING_DONATION_CAP_CENTS;
}

function calculateDonationHousingReduction(
  currentCents: bigint,
  priorCents: bigint,
  capCents: bigint,
): AndalusianDonationReductionResult {
  const remainingCapCents = priorCents >= capCents ? 0n : capCents - priorCents;
  const eligibleBaseCents = currentCents < remainingCapCents ? currentCents : remainingCapCents;
  return {
    eligible: eligibleBaseCents > 0n,
    eligibleBaseCents,
    reductionCents: (eligibleBaseCents * 99n + 50n) / 100n,
    remainingCapCents,
  };
}

/** Article 32, Law 5/2021: money donated by an ascendant for an Andalusian habitual-home purchase. */
export function calculateDonationForHabitualHomePurchase(
  x: DonationHousingPurchaseInput,
): AndalusianDonationReductionResult {
  const valid = validDonationReductionInputs(
    x.date, x.taxableBaseCents, x.priorQualifiedBaseCents, x.preexistingWealthCents,
  );
  const qualifiesByPersonalCondition = isDonationHousingCondition(x.recipientCondition)
    && x.recipientCondition !== "none";
  const validDonationAmounts = x.donationCents > 0n && x.taxableBaseCents <= x.donationCents;
  const eligible = valid && validDonationAmounts
    && x.donorIsAscendantOrEquivalent
    && qualifiesByPersonalCondition
    && x.preexistingWealthCents <= FIRST_PREEXISTING_WEALTH_BRACKET_CENTS
    && x.amountAppliedToPurchaseCents === x.donationCents
    && x.propertyInAndalusia
    && donationPurchaseWithinFilingPeriod(x.date, x.purchaseDate)
    && x.purchaseDeedIdentifiesDonationAndApplication
    && x.recipientMaintainsHabitualResidenceForThreeYears;
  if (!eligible) {
    return { eligible: false, eligibleBaseCents: 0n, reductionCents: 0n, remainingCapCents: 0n };
  }
  return calculateDonationHousingReduction(
    x.taxableBaseCents,
    x.priorQualifiedBaseCents,
    donationHousingCap(x.recipientCondition),
  );
}

/** Article 33, Law 5/2021: full ownership of an Andalusian habitual dwelling donated by an ascendant. */
export function calculateDonationOfHabitualHome(
  x: DonationHousingGiftInput,
): AndalusianDonationReductionResult {
  const valid = validDonationReductionInputs(
    x.date, x.taxableBaseCents, x.priorQualifiedBaseCents, x.preexistingWealthCents,
  );
  const eligible = valid
    && isDonationHousingCondition(x.recipientCondition)
    && x.donatedPropertyValueCents > 0n
    && x.taxableBaseCents <= x.donatedPropertyValueCents
    && x.donorIsAscendantOrEquivalent
    && x.recipientCondition !== "none"
    && x.preexistingWealthCents <= FIRST_PREEXISTING_WEALTH_BRACKET_CENTS
    && x.recipientReceivesFullOwnership
    && x.propertyInAndalusia
    && x.propertyBecomesRecipientHabitualResidence
    && x.publicDeed
    && x.publicDeedStatesHabitualUseAndThreeYearCommitment
    && x.recipientMaintainsHabitualResidenceForThreeYears;
  if (!eligible) {
    return { eligible: false, eligibleBaseCents: 0n, reductionCents: 0n, remainingCapCents: 0n };
  }
  return calculateDonationHousingReduction(
    x.taxableBaseCents,
    x.priorQualifiedBaseCents,
    donationHousingCap(x.recipientCondition),
  );
}


export interface DonationBusinessCreationInput {
  date: string;
  donationCents: bigint;
  taxableBaseCents: bigint;
  priorQualifiedBaseCents: bigint;
  recipientGroup: "I" | "II" | "III" | "IV";
  amountAppliedExclusivelyToBusinessCents: bigint;
  businessManagementAndDirectionInAndalusia: boolean;
  managementAndDirectionMaintainedForThreeYears: boolean;
  businessEstablishedOrExpandedDate: string;
  publicDeedExpresslyStatesExclusiveBusinessPurpose: boolean;
  businessNotPrimarilyAssetManagement: boolean;
}

function businessCreatedWithinSixMonths(donationDate: string, businessDate: string): boolean {
  if (!isValidIsoDate(donationDate) || !isValidIsoDate(businessDate) || businessDate < donationDate) return false;
  const [year, month, day] = donationDate.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1, 1));
  target.setUTCMonth(target.getUTCMonth() + 6);
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return businessDate <= target.toISOString().slice(0, 10);
}

/** Article 34, Law 5/2021: money donated by a relative for business creation or expansion. */
export function calculateDonationForBusinessCreationExpansion(
  x: DonationBusinessCreationInput,
): AndalusianDonationReductionResult {
  const valid = validDonationReductionInputs(
    x.date, x.taxableBaseCents, x.priorQualifiedBaseCents, 0n,
  );
  const eligible = valid
    && x.donationCents > 0n
    && x.taxableBaseCents <= x.donationCents
    && ["I", "II", "III"].includes(x.recipientGroup)
    && x.amountAppliedExclusivelyToBusinessCents === x.donationCents
    && x.businessManagementAndDirectionInAndalusia
    && x.managementAndDirectionMaintainedForThreeYears
    && businessCreatedWithinSixMonths(x.date, x.businessEstablishedOrExpandedDate)
    && x.publicDeedExpresslyStatesExclusiveBusinessPurpose
    && x.businessNotPrimarilyAssetManagement;
  if (!eligible) {
    return { eligible: false, eligibleBaseCents: 0n, reductionCents: 0n, remainingCapCents: 0n };
  }
  return calculateDonationHousingReduction(
    x.taxableBaseCents,
    x.priorQualifiedBaseCents,
    100000000n,
  );
}


export interface DonationBusinessTransferInput {
  date: string;
  qualifyingNetValueCents: bigint;
  taxableBaseCents: bigint;
  recipientGroup: "I" | "II" | "III" | "IV";
  donorExercisedActivityHabituallyPersonallyAndDirectly: boolean;
  donorReceivedActivityIncome: boolean;
  donorRetiredOrAbsolutelyIncapacitated: boolean;
  eligibleRelativeContinuesActivityHabituallyPersonallyAndDirectlyWithIncomeIfDonorRetired: boolean;
  recipientMaintainsAcquiredAssetsForThreeYears: boolean;
  valuationReviewedUnderArticle11WealthTaxLaw: boolean;
  groupIVEmploymentOrServiceContractCurrent: boolean;
  groupIVEmploymentOrServiceSeniorityYears: number;
  groupIVManagementResponsibilityYears: number;
  groupIVManagementEvidenceReviewed: boolean;
}

/** Article 35, Law 5/2021: inter vivos acquisition of an individual business or professional practice. */
export function calculateDonationOfIndividualBusiness(
  x: DonationBusinessTransferInput,
): AndalusianDonationReductionResult {
  const valid = isValidIsoDate(x.date)
    && x.date >= ANDALUSIA_DONATION_REDUCTION_START
    && x.qualifyingNetValueCents > 0n
    && x.taxableBaseCents > 0n
    && x.qualifyingNetValueCents <= x.taxableBaseCents
    && isRelationshipGroup(x.recipientGroup)
    && validGroupIVTenure(x.groupIVEmploymentOrServiceSeniorityYears, x.groupIVManagementResponsibilityYears);
  const groupIVEligible = x.recipientGroup !== "IV" || (
    x.groupIVEmploymentOrServiceContractCurrent
    && x.groupIVEmploymentOrServiceSeniorityYears >= 5
    && x.groupIVManagementResponsibilityYears >= 3
    && x.groupIVManagementEvidenceReviewed
  );
  const activityEligible = x.donorRetiredOrAbsolutelyIncapacitated
    ? x.eligibleRelativeContinuesActivityHabituallyPersonallyAndDirectlyWithIncomeIfDonorRetired
    : x.donorExercisedActivityHabituallyPersonallyAndDirectly && x.donorReceivedActivityIncome;
  const eligible = valid && groupIVEligible && activityEligible
    && x.recipientMaintainsAcquiredAssetsForThreeYears
    && x.valuationReviewedUnderArticle11WealthTaxLaw;
  if (!eligible) {
    return { eligible: false, eligibleBaseCents: 0n, reductionCents: 0n, remainingCapCents: 0n };
  }
  return {
    eligible: true,
    eligibleBaseCents: x.qualifyingNetValueCents,
    reductionCents: (x.qualifyingNetValueCents * 99n + 50n) / 100n,
    remainingCapCents: x.qualifyingNetValueCents,
  };
}


export interface DonationEntityParticipationInput {
  date: string;
  qualifyingNetParticipationValueCents: bigint;
  taxableBaseCents: bigint;
  recipientGroup: "I" | "II" | "III" | "IV";
  donorIndividualParticipationBasisPoints: number;
  familyGroupParticipationBasisPoints: number;
  familyGroupRelationshipUpToSixthDegreeReviewed: boolean;
  donorOrFamilyMemberPerformsPaidManagement: boolean;
  entityNotPrimarilyAssetManagement: boolean;
  recipientMaintainsParticipationForThreeYears: boolean;
  valuationReviewedUnderArticle36: boolean;
  groupIVEmploymentOrServiceContractCurrent: boolean;
  groupIVEmploymentOrServiceSeniorityYears: number;
  groupIVManagementResponsibilityYears: number;
  groupIVManagementEvidenceReviewed: boolean;
}

/** Article 36, Law 5/2021: inter vivos acquisition of shares in an operating entity. */
export function calculateDonationOfEntityParticipation(
  x: DonationEntityParticipationInput,
): AndalusianDonationReductionResult {
  const valid = isValidIsoDate(x.date)
    && x.date >= ANDALUSIA_DONATION_REDUCTION_START
    && x.qualifyingNetParticipationValueCents > 0n
    && x.taxableBaseCents > 0n
    && x.qualifyingNetParticipationValueCents <= x.taxableBaseCents
    && Number.isInteger(x.donorIndividualParticipationBasisPoints)
    && x.donorIndividualParticipationBasisPoints >= 0
    && Number.isInteger(x.familyGroupParticipationBasisPoints)
    && x.familyGroupParticipationBasisPoints >= 0
    && x.donorIndividualParticipationBasisPoints <= 10000
    && x.familyGroupParticipationBasisPoints <= 10000
    && isRelationshipGroup(x.recipientGroup)
    && validGroupIVTenure(x.groupIVEmploymentOrServiceSeniorityYears, x.groupIVManagementResponsibilityYears);
  const ownershipThresholdMet = x.donorIndividualParticipationBasisPoints >= 500
    || (x.familyGroupRelationshipUpToSixthDegreeReviewed && x.familyGroupParticipationBasisPoints >= 2000);
  const groupIVEligible = x.recipientGroup !== "IV" || (
    x.groupIVEmploymentOrServiceContractCurrent
    && x.groupIVEmploymentOrServiceSeniorityYears >= 5
    && x.groupIVManagementResponsibilityYears >= 3
    && x.groupIVManagementEvidenceReviewed
  );
  const finalEligible = valid && groupIVEligible && ownershipThresholdMet
    && x.donorOrFamilyMemberPerformsPaidManagement
    && x.entityNotPrimarilyAssetManagement
    && x.recipientMaintainsParticipationForThreeYears
    && x.valuationReviewedUnderArticle36;
  if (!finalEligible) {
    return { eligible: false, eligibleBaseCents: 0n, reductionCents: 0n, remainingCapCents: 0n };
  }
  return {
    eligible: true,
    eligibleBaseCents: x.qualifyingNetParticipationValueCents,
    reductionCents: (x.qualifyingNetParticipationValueCents * 99n + 50n) / 100n,
    remainingCapCents: x.qualifyingNetParticipationValueCents,
  };
}
