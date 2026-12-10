export interface DonationBonusInput {
  date: string;
  base: bigint;
  thresholdPriorCents?: bigint;
  giftCash: boolean;
  giftArt12: boolean;
  giftDeferredInstallments: boolean;
  giftDeedIncludesAllInstallments: boolean;
  giftRequiresDeed: boolean;
  publicDeed: boolean;
  giftDeliverySimultaneous: boolean;
  giftDeedTimely: boolean;
  fundsOrigin: boolean;
  voluntary: boolean;
}

export function donationBonusEligible(x: DonationBonusInput): boolean {
  if (x.giftCash && x.giftArt12) {
    throw new Error("Selecciona si el objeto es metálico o un bien/derecho del artículo 12; no marques ambas categorías.");
  }
  const thresholdBase = x.base + (x.thresholdPriorCents ?? 0n);
  const underThreshold = thresholdBase <= 500000n;
  if (x.giftDeferredInstallments) {
    if (x.date < "2026-01-01") throw new Error("Las donaciones dinerarias con entregas aplazadas anteriores a 2026 requieren revisión de la normativa temporal aplicable.");
    if (!x.giftCash) throw new Error("El régimen especial de entregas aplazadas del artículo 40 se refiere a donaciones en metálico.");
    if (!x.giftDeedIncludesAllInstallments || !x.publicDeed || !x.giftDeedTimely) return false;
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
