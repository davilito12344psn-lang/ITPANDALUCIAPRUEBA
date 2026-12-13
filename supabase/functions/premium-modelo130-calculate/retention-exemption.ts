export function qualifiesForRetentionExemption(
  activity: string,
  professionalActivity: boolean,
  retentionRate: number,
): boolean {
  const eligible = activity === "agri" || (activity === "direct" && professionalActivity);
  return eligible && Number.isFinite(retentionRate) && retentionRate >= 70;
}
