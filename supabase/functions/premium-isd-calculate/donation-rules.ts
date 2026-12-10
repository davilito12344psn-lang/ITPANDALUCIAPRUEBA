import { } from "./money.ts";

export interface DonationBonusInput {
  date: string;
  base: bigint;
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
  const is2026 = x.date >= "2026-01-01";
  let formalized: boolean;
  if (!is2026) {
    formalized = x.publicDeed && (x.giftCash ? x.giftDeedTimely : x.giftDeliverySimultaneous);
  } else if (x.giftCash || x.giftArt12) {
    formalized = x.base <= 500000n && !x.giftRequiresDeed
      ? true
      : x.publicDeed && (x.base <= 500000n || x.giftDeedTimely);
  } else if (x.giftRequiresDeed) {
    formalized = x.publicDeed;
  } else {
    formalized = x.base <= 500000n || (x.publicDeed && x.giftDeliverySimultaneous);
  }
  const fundsOk = !(x.giftCash || x.giftArt12)
    || (is2026 && x.base <= 500000n)
    || x.fundsOrigin;
  return formalized && x.voluntary && fundsOk;
}
