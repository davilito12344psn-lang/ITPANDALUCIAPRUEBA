export function validateSociedadesRateSelection(
  rateType: string,
  manualRateVerified: boolean,
): void {
  if (rateType === "new") {
    throw new Error("El tipo del 15 % para entidades de nueva creación está temporalmente desactivado: el simulador aún no verifica el primer período con base imponible positiva ni las exclusiones del artículo 29.1 LIS.");
  }
  if (rateType === "manual" && !manualRateVerified) {
    throw new Error("Para utilizar un tipo manual, confirma que has verificado el porcentaje aplicable al período y a la entidad en la normativa vigente.");
  }
}
