export function qualifiesForRetentionExemption(
  activity: string,
  professionalActivity: boolean,
  retentionRate: number,
): boolean {
  const eligible = activity === "agri" || (activity === "direct" && professionalActivity);
  return eligible && Number.isFinite(retentionRate) && retentionRate >= 70;
}


export function qualifiesFor2027NoPayment(
  turnover: number,
  priorDifferential: number,
  priorPayments: number,
): boolean {
  return Number.isFinite(turnover) &&
    Number.isFinite(priorDifferential) &&
    Number.isFinite(priorPayments) &&
    turnover >= 0 &&
    priorDifferential < 0 &&
    priorPayments >= 0 &&
    turnover < 85000 &&
    Math.abs(priorDifferential) >= priorPayments;
}
