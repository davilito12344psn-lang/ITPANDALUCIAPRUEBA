export interface CanariasHousingInput {
  date: string;
  base: number;
  use: string;
  profile: string;
  eligibleBuyerShare: number;
  canariasTpoConfirmed: boolean;
  canariasPropertyScopeConfirmed: boolean;
  canariasLaPalmaProperty: boolean;
  canariasLaPalmaAffectedBuyer: boolean;
  canariasLaPalmaZeroRequirements: boolean;
  canariasAllBuyers: boolean;
  canariasNoHome: boolean;
  canariasPriorHomeSold: boolean;
  canariasMinimumFamily: number;
  canariasIncome: number;
  canariasArt35GeneralIncome: number;
  canariasSavingsIncome: number;
  canariasFamilyExtra: number;
  canariasFamilyTitle: boolean;
  canariasVpoCertificate: boolean;
  canariasVawg: boolean;
  canariasNoOtherProperty: boolean;
  canariasAuction: boolean;
  canariasDisabilityProof: boolean;
  canariasSingleParentTitle: boolean;
  canariasBonusAge: number;
  canariasFirstHome: boolean;
  residenceCommitment: boolean;
}

export function validateCanariasSpecialOperation(input: { canariasOptionPurchase: boolean; canarias35bis: boolean }): void {
  if (input.canariasOptionPurchase) throw new Error("Canarias: la constitución de una opción de compra tiene un hecho imponible y una base imponible propios (art. 31.1.c). Se deriva a revisión específica; no se calculará como una transmisión ordinaria.");
  if (input.canarias35bis) throw new Error("Canarias: la operación puede encajar en las bonificaciones especiales del artículo 35 bis (dación en pago, arrendamiento con opción o recompra). Requiere revisión documental y no se calculará como una compraventa ordinaria.");
}

export interface CanariasArt35AgeInputCheck {
  fivePercentPossible: boolean;
  canariasFirstHome: boolean;
  canariasNoOtherProperty: boolean;
  canariasVawg: boolean;
  profile: string;
  canariasFamilyTitle: boolean;
  canariasFamilyExtra: number;
  canariasIncome: number;
  canariasArt35GeneralIncome: number;
  canariasBonusAge: number;
  canariasMinimumFamily: number;
  canariasDisabilityProof: boolean;
  canariasSingleParentTitle: boolean;
  canariasVpoCertificate: boolean;
}

export function shouldRequireCanariasArt35AgeInputs(x: CanariasArt35AgeInputCheck): boolean {
  const familyLimit = 46455 + 18200 * x.canariasFamilyExtra;
  const dependentLimit = 46455 + 6825 * x.canariasMinimumFamily;
  const art35IncomeLimit = dependentLimit;
  const generalIncomeAlreadyOverLimit = x.canariasArt35GeneralIncome >= 0 && x.canariasArt35GeneralIncome > art35IncomeLimit;
  const ageAlreadyOverLimit = x.canariasBonusAge > 40;
  const familyBenefitApplies = x.profile === "family" && x.canariasFamilyTitle &&
    x.canariasIncome >= 0 && x.canariasIncome <= familyLimit;
  const disabilityBenefitApplies = x.profile === "disability65" && x.canariasDisabilityProof &&
    x.canariasIncome >= 0 && x.canariasIncome <= dependentLimit;
  const singleParentBenefitApplies = x.profile === "singleParent" && x.canariasSingleParentTitle &&
    x.canariasIncome >= 0 && x.canariasIncome <= dependentLimit;
  const vpoBenefitApplies = x.profile === "vpo" && x.canariasVpoCertificate && x.canariasFirstHome;
  return x.fivePercentPossible && x.canariasFirstHome && x.canariasNoOtherProperty && !x.canariasVawg &&
    !familyBenefitApplies && !disabilityBenefitApplies && !singleParentBenefitApplies && !vpoBenefitApplies &&
    !generalIncomeAlreadyOverLimit && !ageAlreadyOverLimit;
}

export interface CanariasHousingResult {
  tax: number;
  reason: string;
  source: string;
}

export function calculateCanariasHousingITP(x: CanariasHousingInput): CanariasHousingResult {
  const {
    date, base, use, profile, eligibleBuyerShare, canariasTpoConfirmed, canariasPropertyScopeConfirmed, canariasLaPalmaProperty, canariasLaPalmaAffectedBuyer, canariasLaPalmaZeroRequirements, canariasAllBuyers, canariasNoHome, canariasPriorHomeSold,
    canariasMinimumFamily, canariasIncome, canariasArt35GeneralIncome, canariasSavingsIncome, canariasFamilyExtra, canariasFamilyTitle,
    canariasVpoCertificate, canariasVawg, canariasNoOtherProperty, canariasAuction,
    canariasDisabilityProof, canariasSingleParentTitle, canariasBonusAge, canariasFirstHome, residenceCommitment,
  } = x;
  const parsedAccrualDate = new Date(date + "T00:00:00Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsedAccrualDate.getTime()) || parsedAccrualDate.toISOString().slice(0, 10) !== date) {
    throw new Error("Canarias: introduce una fecha de devengo real y válida en formato AAAA-MM-DD.");
  }
  if (date < "2026-01-01" || date > "2026-12-10") throw new Error("Canarias: la normativa parametrizada está verificada para devengos entre 01/01/2026 y 10/12/2026. Las fechas anteriores o posteriores requieren revisar la versión normativa antes de calcular.");
  if (canariasTpoConfirmed !== true) throw new Error("Canarias: confirma que se trata de una compraventa ordinaria o adquisición en subasta de segunda o ulterior entrega de vivienda usada sujeta a TPO; permutas, daciones en pago, aportaciones societarias, extinciones de condominio y otros negocios especiales requieren cálculo específico.");
  if (canariasPropertyScopeConfirmed !== true) throw new Error("Canarias: confirma que la participación adquirida corresponde al pleno dominio de una vivienda usada; los anejos incluidos deben transmitirse conjuntamente y estar situados en el mismo edificio. El usufructo, la nuda propiedad y los anejos situados en otro edificio o transmitidos por separado requieren cálculo separado.");
  if (!Number.isFinite(base) || base <= 0) throw new Error("Canarias: base imponible inválida.");
  if (!Number.isFinite(eligibleBuyerShare) || eligibleBuyerShare < 0 || eligibleBuyerShare > 1) {
    throw new Error("Canarias: la participación elegible debe estar entre 0 y 100 %.");
  }
  // Keep the autonomous calculation module fail-closed even when called outside the Edge Function.
  for (const [label, value] of [
    ["renta de los arts. 32, 33 y 33 bis", canariasIncome],
    ["base general del art. 35", canariasArt35GeneralIncome],
    ["base del ahorro del art. 35", canariasSavingsIncome],
  ] as const) {
    if (!Number.isFinite(value) || (value !== -1 && (value < 0 || value > 1e9))) {
      throw new Error("Canarias: valor inválido para " + label + ".");
    }
  }
  if (!Number.isInteger(canariasMinimumFamily) || canariasMinimumFamily < 0 || canariasMinimumFamily > 30) {
    throw new Error("Canarias: el mínimo familiar debe ser un entero entre 0 y 30.");
  }
  if (!Number.isInteger(canariasFamilyExtra) || canariasFamilyExtra < 0 || canariasFamilyExtra > 20) {
    throw new Error("Canarias: los hijos adicionales deben ser un entero entre 0 y 20.");
  }
  if (!Number.isInteger(canariasBonusAge) || canariasBonusAge < -1 || canariasBonusAge > 120) {
    throw new Error("Canarias: la edad debe ser un entero entre 0 y 120, o -1 si no se ha informado.");
  }

  const source = "Real Decreto Legislativo 1/1993, arts. 7, 8, 10, 46 y 49; Decreto Legislativo 1/2009, arts. 17, 31 a 35, 38 y 39, redacción 2026; Ley 9/2025; Decreto-ley 12/2021, art. 6.1.b, modificado por Ley 6/2021";
  const generalRate = canariasAuction ? 0.07 : 0.065;
  const propertyRule = canariasNoHome || canariasPriorHomeSold || canariasNoOtherProperty;
  const share = eligibleBuyerShare;
  // La participación restante no hereda automáticamente el beneficio personal.
  // Este cálculo representa un solo perfil; no sumar resultados de simulaciones distintas.
  const mixedRate = (reducedRate: number, eligibleShare: number) =>
    base * (reducedRate * eligibleShare + generalRate * (1 - eligibleShare));
  if (canariasLaPalmaProperty === true && canariasLaPalmaAffectedBuyer === true) {
    if (canariasLaPalmaZeroRequirements !== true) {
      throw new Error("La Palma: para aplicar el tipo cero del art. 6.1.b del Decreto-ley 12/2021 debes acreditar la titularidad como persona física de una vivienda destruida por la lava, que la vivienda adquirida está en La Palma, que es la única vivienda acogida por persona y que se entrega la declaración al transmitente antes o simultáneamente (incorporada a la escritura pública cuando proceda). Si no puedes confirmarlo, requiere revisión fiscal específica.");
    }
    if (date >= "2026-12-31") throw new Error("La Palma: el tipo cero del art. 6.1.b del Decreto-ley 12/2021 exige devengo anterior al 31/12/2026.");
    if (share <= 0) throw new Error("La Palma: indica la participación de los adquirentes afectados que cumplen los requisitos del tipo cero.");
    const tax = mixedRate(0, share);
    return {
      tax,
      reason: "Tipo cero especial de La Palma (art. 6.1.b del Decreto-ley 12/2021) aplicado a la participación de los adquirentes personas físicas propietarias, usufructuarias o nudas propietarias de vivienda destruida por la lava, con vivienda adquirida situada en La Palma, devengo anterior al 31/12/2026, límite de una vivienda por persona y declaración al transmitente. La participación restante se liquida al tipo general.",
      source,
    };
  }
  const familyIncomeLimit = 46455 + 18200 * canariasFamilyExtra;
  const dependentIncomeLimit = 46455 + 6825 * canariasMinimumFamily;
  const familyIncomeOk = canariasIncome >= 0 && canariasIncome <= familyIncomeLimit;
  const dependentIncomeOk = canariasIncome >= 0 && canariasIncome <= dependentIncomeLimit;

  let tax = base * generalRate;
  let reason = canariasAuction
    ? "Tipo general canario del 7 % para transmisión de inmueble en subasta judicial, administrativa o notarial (art. 31.1.f)."
    : "Tipo general canario del 6,5 % (art. 31.1.a).";

  // The €200,000 ceiling applies to the taxable base of the whole transfer
  // (including jointly transferred garages/annexes); with several taxpayers,
  // the sum of their attributable taxable bases must not exceed that ceiling.
  // The reduced 5% rate is then prorated only to the qualifying taxpayer's share.
  if (use === "habitual" && canariasAllBuyers && propertyRule && residenceCommitment && base <= 200000 && share > 0) {
    tax = mixedRate(0.05, share);
    reason = "Tipo canario del 5 % sobre la participación elegible (" +
      (share * 100).toLocaleString("es-ES") +
      " %) por vivienda habitual, base imponible de la adquisición ≤200.000 €, adquirente persona física y ausencia de otra vivienda o compromiso de transmitir en escritura pública todas las viviendas o derechos incompatibles dentro de dos años (art. 31.1." +
      (canariasAuction ? "f" : "a") +
      "). La parte no elegible tributa al tipo general del " +
      (generalRate * 100).toLocaleString("es-ES") + " %.";

    const bonusShare = share;
    const bonusIncomeLimit = 46455 + 6825 * canariasMinimumFamily;
    const bonusIncome = canariasArt35GeneralIncome + canariasSavingsIncome;
    const bonusAgeOk = canariasBonusAge >= 0 && canariasBonusAge <= 40 && canariasArt35GeneralIncome >= 0 && canariasSavingsIncome >= 0 && bonusIncome <= bonusIncomeLimit;
    if (canariasFirstHome && canariasNoOtherProperty && bonusShare > 0 && (bonusAgeOk || canariasVawg)) {
      tax -= base * bonusShare * 0.05 * 0.20;
      reason += " Se aplica una bonificación adicional del 20 % de la cuota correspondiente a la participación elegible para el art. 35 (primera vivienda habitual, ausencia de titularidad sobre cualquier otro bien inmueble y edad/renta o condición acreditada de víctima de violencia de género). Participación bonificada: " +
        (bonusShare * 100).toLocaleString("es-ES") + " %.";
    }
  }

  if (use === "habitual" && propertyRule && residenceCommitment && base > 200000) {
    reason += " No se aplica el tipo del 5 % del art. 31.1.a/f porque la base imponible total de la transmisión supera los 200.000 €.";
  }
  if (use === "habitual" && !propertyRule && residenceCommitment && base <= 200000) {
    reason += " No se aplica el tipo del 5 % ni los tipos personales del 1 % porque no se ha declarado la ausencia de otra vivienda ni el compromiso de transmitir en escritura pública todas las viviendas o derechos incompatibles dentro de dos años.";
  }
  if (use === "habitual" && !residenceCommitment && base <= 200000) {
    reason += " No se aplican los tipos reducidos vinculados a vivienda habitual porque no se ha confirmado el destino y compromiso de vivienda habitual.";
  }
  if (use === "habitual" && !canariasAllBuyers && propertyRule && residenceCommitment && base <= 200000) {
    reason += " No se aplica el tipo reducido del 5 % porque no se ha confirmado que todos los adquirentes sean personas físicas y que la vivienda vaya a ser habitual para todos ellos (art. 31.1.a y f).";
  }

  // Personal/family benefits are evaluated for each taxpayer and prorated.
  if (use === "habitual" && residenceCommitment && share > 0 && profile === "vpo" && canariasFirstHome && canariasVpoCertificate) {
    tax = mixedRate(0, share);
    reason = "Tipo del 0 % para la participación elegible en vivienda protegida, pública o privada, que constituye la primera vivienda habitual del contribuyente (art. 34). La parte no elegible tributa al tipo general del " +
      (generalRate * 100).toLocaleString("es-ES") + " %.";
  } else if (use === "habitual" && residenceCommitment && propertyRule && share > 0 && profile === "family" && canariasFamilyTitle && familyIncomeOk) {
    tax = mixedRate(0.01, share);
    reason = "Tipo reducido canario del 1 % para la participación elegible de miembro de familia numerosa con título oficial y renta familiar dentro del límite de 46.455 € más 18.200 € por cada hijo que exceda del mínimo legal (art. 32). La parte no elegible tributa al tipo general del " +
      (generalRate * 100).toLocaleString("es-ES") + " %.";
  } else if (use === "habitual" && residenceCommitment && propertyRule && share > 0 && profile === "disability65" && canariasDisabilityProof && dependentIncomeOk) {
    tax = mixedRate(0.01, share);
    reason = "Tipo reducido canario del 1 % para la participación elegible por discapacidad legal igual o superior al 65 % del adquirente o de persona por la que se aplica el mínimo familiar, con renta dentro del límite de 46.455 € más 6.825 € por cada persona adicional con derecho al mínimo familiar (art. 33). La parte no elegible tributa al tipo general del " +
      (generalRate * 100).toLocaleString("es-ES") + " %.";
  } else if (use === "habitual" && residenceCommitment && propertyRule && share > 0 && profile === "singleParent" && canariasSingleParentTitle && dependentIncomeOk) {
    tax = mixedRate(0.01, share);
    reason = "Tipo reducido canario del 1 % para la participación elegible de familia monoparental legalmente acreditada conforme al art. 11-ter, con renta dentro del límite de 46.455 € más 6.825 € por cada persona adicional con derecho al mínimo familiar (art. 33 bis). La parte no elegible tributa al tipo general del " +
      (generalRate * 100).toLocaleString("es-ES") + " %.";
  }

  if (use === "habitual" && profile === "family" && canariasFamilyTitle && !familyIncomeOk) {
    reason += " No se aplica el 1 % de familia numerosa: falta acreditar la renta dentro del límite legal.";
  }
  if (use === "habitual" && profile === "disability65" && canariasDisabilityProof && !dependentIncomeOk) {
    reason += " No se aplica el 1 % por discapacidad: falta acreditar la renta dentro del límite legal.";
  }
  if (use === "habitual" && profile === "singleParent" && canariasSingleParentTitle && !dependentIncomeOk) {
    reason += " No se aplica el 1 % de familia monoparental: falta acreditar la renta dentro del límite legal.";
  }
  if (tax < base * generalRate) {
    reason += " La aplicación de tipos reducidos y bonificaciones exige certificación acreditativa de los requisitos (art. 38.1).";
    reason += " Si posteriormente se incumple un requisito del beneficio fiscal, debe presentarse la declaración correspondiente dentro de un mes desde el día siguiente al hecho determinante y una autoliquidación complementaria con los intereses de demora (art. 39.2).";
  }
  if (use === "habitual" && canariasPriorHomeSold && !canariasNoHome) {
    reason += " Se ha declarado el compromiso de transmitir la vivienda anterior en escritura pública dentro de dos años desde el devengo. Si no se cumple, deberá regularizarse el beneficio fiscal con los intereses que procedan.";
  }
  reason += " Plazo general de presentación de la autoliquidación del Modelo 600: un mes desde el momento en que se cause el acto o contrato (art. 39.1).";
  return { tax, reason, source };
}
