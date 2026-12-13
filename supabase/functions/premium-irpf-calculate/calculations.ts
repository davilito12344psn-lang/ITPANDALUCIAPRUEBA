export type TaxBand = [number, number];

/** Progressive quota helper used by the Premium IRPF endpoint. */
export function progressive(base: number, scale: TaxBand[]): number {
  if (!Number.isFinite(base) || base < 0) throw new Error("Base imponible no válida.");
  let total = 0;
  let lower = 0;
  for (const [upper, rate] of scale) {
    if (!Number.isFinite(rate) || rate < 0 || rate > 1 || upper <= lower) {
      if (upper !== Infinity || !Number.isFinite(rate) || rate < 0 || rate > 1) throw new Error("Tramo fiscal no válido.");
    }
    const slice = Math.max(0, Math.min(base, upper) - lower);
    total += slice * rate;
    if (base <= upper) break;
    lower = upper;
  }
  return Math.round(total * 100) / 100;
}

/** Article 20 work-income reduction schedule currently used by the endpoint. */
export function workReduction(rnt: number): number {
  if (!Number.isFinite(rnt) || rnt < 0) throw new Error("Rendimiento neto del trabajo no válido.");
  if (rnt <= 14852) return 7302;
  if (rnt <= 17673.52) return 7302 - 1.75 * (rnt - 14852);
  if (rnt < 19747.5) return 2364.34 - 1.14 * (rnt - 17673.52);
  return 0;
}
