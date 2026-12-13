/** Andalusian progressive ISD tariff currently used by the Premium endpoint. */
export function tariff(base: number): number {
  if (!Number.isFinite(base) || base < 0) throw new Error("Base liquidable no válida.");
  const rows: [[number, number, number], ...Array<[number, number, number]>] = [
    [8000,560,.07],[15000,1120,.08],[30000,2620,.10],[50000,5020,.12],
    [70000,7820,.14],[100000,12620,.16],[150000,21620,.18],[200000,31620,.20],
    [400000,75620,.22],[800000,171620,.24],[Infinity,0,.26]
  ];
  let lower=0, quota=0;
  for (const [upper,nextQuota,rate] of rows) {
    if (base<=upper) return Math.round((quota+Math.max(0,base-lower)*rate)*100)/100;
    lower=upper; quota=nextQuota;
  }
  return Math.round((quota+Math.max(0,base-lower)*.26)*100)/100;
}
