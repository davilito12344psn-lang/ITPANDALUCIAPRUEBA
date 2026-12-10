export interface DonationBonusInput {
  date: string;
  base: bigint;
  thresholdPriorCents?: bigint;
  giftCash: boolean;
  giftArt12: boolean;
  giftDeferredInstallments: boolean;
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
  if (x.giftDeferredInstallments) {
    throw new Error("Las donaciones dinerarias con entregas aplazadas requieren una escritura única que incluya todas las entregas y reglas de simultaneidad específicas. Este supuesto queda fuera del cálculo automático.");
  }
  const thresholdBase = x.base + (x.thresholdPriorCents ?? 0n);
  const underThreshold = thresholdBase <= 500000n;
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
