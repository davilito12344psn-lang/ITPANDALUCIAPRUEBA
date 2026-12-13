export function qualifiesForProfessionalRetentionExemption(
  agriculturalActivity: boolean,
  professionalActivity: boolean,
  retentionRate: number,
): boolean {
  return !agriculturalActivity &&
    professionalActivity &&
    Number.isFinite(retentionRate) &&
    retentionRate >= 70;
}
