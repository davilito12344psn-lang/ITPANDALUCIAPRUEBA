export type CataloniaInput = Record<string, unknown> & {
  base: number; propertyValue: number; eligibleBuyerShare: number; date: string;
  use: string; profile: string; age: number;
};
const finite = (v: unknown, fallback = 0) => {
  const n = Number(v ?? fallback);
  return Number.isFinite(n) ? n : NaN;
};
const yes = (v: unknown) => v === true;
const progressive = (value: number, date: string) => {
  if (date < "2025-06-27") {
    const tax = Math.min(value, 1_000_000) * .10 + Math.max(0, value - 1_000_000) * .11;
    return tax;
  }
  return Math.min(value,600_000)*.10
    + Math.max(0,Math.min(value,900_000)-600_000)*.11
    + Math.max(0,Math.min(value,1_500_000)-900_000)*.12
    + Math.max(0,value-1_500_000)*.13;
};
export function calculateCataloniaITP(x: CataloniaInput) {
  const {base,propertyValue,eligibleBuyerShare,date,use,profile,age}=x;
  if (!Number.isFinite(base)||base<=0||!Number.isFinite(propertyValue)||propertyValue<=0)
    throw new Error("Cataluña: indica la base de la participación y el valor fiscal total del inmueble.");
  if (!Number.isFinite(eligibleBuyerShare)||eligibleBuyerShare<0||eligibleBuyerShare>1)
    throw new Error("Cataluña: porcentaje de participación elegible fuera de rango.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+"T00:00:00Z"))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)
    throw new Error("Cataluña: fecha de devengo no válida.");
  if (base > propertyValue + .01)
    throw new Error("Cataluña: la base de la participación no puede superar el valor fiscal total del inmueble.");
  const source = "Decreto legislativo 1/2024, libro sexto del Código tributario de Cataluña; Decreto-ley 5/2025; Ley 8/2025; Resolución PRE/415/2026; criterios ATC/DGTJ vigentes según fecha de devengo.";
  const isHabitual = use === "habitual";
  const income = finite(x.cataloniaIncome,-1);
  const extraChildren = finite(x.cataloniaExtraChildren,0);
  if (!Number.isInteger(extraChildren)||extraChildren<0||extraChildren>20)
    throw new Error("Cataluña: número de hijos adicionales no válido.");
  const incomeBaseLimit = date >= "2023-03-18" ? 36_000 : 30_000;
  const incomeChildIncrement = date >= "2023-03-18" ? 14_000 : 12_000;
  const incomeLimit = incomeBaseLimit + (["family","singleParent"].includes(profile) ? incomeChildIncrement*extraChildren : 0);
  const incomeOk = income >= 0 && income <= incomeLimit;
  const allBuyers = yes(x.cataloniaAllBuyers);
  const residence = yes(x.cataloniaResidenceCommitment);
  const fullOwnership = x.cataloniaRight === "full" || x.cataloniaRight == null;
  const occupancyOk = residence;
  const fullPropertyTax = progressive(propertyValue,date);
  const meanRatePercent = Math.round((fullPropertyTax/propertyValue)*100*1000)/1000;
  const ordinaryTax = Math.abs(base-propertyValue)<.01 ? fullPropertyTax : base*(meanRatePercent/100);
  const defaultResult = {tax:ordinaryTax,reason:"Tipo general progresivo catalán aplicado al valor total del inmueble y prorrateado a la participación adquirida.",source};
  if (profile==="vpo" && yes(x.cataloniaVpoProof)) return {tax:base*.07,reason:"Tarifa THP del 7 % para vivienda de protección oficial acreditada.",source};
  if (["rural","special","rehab-rural","rehab-special"].includes(String(x.cataloniaRuralType??""))) throw new Error("Cataluña: el catálogo municipal/núcleo rural y los requisitos de rehabilitación todavía no están integrados como validación oficial de servidor. No se concede automáticamente el 3 % o 4 %; requiere revisión documental.");
  if (date >= "2025-06-27" && yes(x.cataloniaLargeHolder) && !isHabitual) {
    const ownedHomes = finite(x.cataloniaOwnedHomes,0);
    const ownedSurface = finite(x.cataloniaOwnedSurface,0);
    const tensionedUnits = finite(x.cataloniaTensionedUnits,0);
    const sameZoneUnits = finite(x.cataloniaTensionedSameZone,0);
    if (![ownedHomes,ownedSurface,tensionedUnits,sameZoneUnits].every(v=>Number.isFinite(v)&&v>=0)) throw new Error("Cataluña: los datos del cómputo de gran tenedor deben ser números válidos y no negativos.");
    if (!yes(x.cataloniaHolderHabitualExcluded)||!yes(x.cataloniaHolderExclusionsClear)) throw new Error("Cataluña: confirma la exclusión de vivienda habitual propia cuando proceda y que no concurre una exclusión legal de TGT.");
    const tensionedThreshold = date >= "2026-07-14" ? tensionedUnits >= 5 : sameZoneUnits >= 5;
    if (!(ownedHomes>10 || ownedSurface>1500 || tensionedThreshold)) throw new Error("Cataluña: los datos declarados no alcanzan los umbrales de gran tenedor (más de 10 viviendas, más de 1.500 m² residenciales o 5 viviendas equivalentes en zona tensionada según la fecha).");
    const share = finite(x.cataloniaLargeHolderShare,100)/100;
    if (share<0||share>1) throw new Error("Cataluña: participación del gran tenedor fuera de rango.");
    if (yes(x.cataloniaWholeBuilding) && share < 1) throw new Error("Cataluña: varios adquirentes con condición distinta y edificio completo; separar las tarifas TGT/TEH por sujeto pasivo.");
    return {tax:base*.20*share + ordinaryTax*(1-share),reason:"Tarifa TGT del 20 % solo sobre la participación del adquirente que ya era gran tenedor antes del devengo; resto a tarifa general. Verificar número de inmuebles, superficie catastral residencial, zonas tensionadas y vivienda habitual excluida.",source};
  }
  if (yes(x.cataloniaWholeBuilding)) {
    if (date < "2025-06-27") return defaultResult;
    if (isHabitual) throw new Error("Cataluña: edificio completo destinado a vivienda habitual; comprueba la excepción para persona física, máximo de cuatro viviendas y destino habitual de todos los adquiridos. Requiere revisión individual.");
    if (!yes(x.cataloniaWholeBuildingSingleBuyer)) throw new Error("Cataluña: la tarifa TEH exige revisar quién adquiere el edificio. Si hay varios adquirentes, cada uno tributa según su condición; separa sus participaciones y utiliza revisión individual.");
    if (!yes(x.cataloniaWholeBuildingExclusionsClear)) throw new Error("Cataluña: confirma que no concurre una exclusión legal de la tarifa TEH.");
    const residentialValue=finite(x.cataloniaBuildingResidentialValue,-1);
    const otherValue=finite(x.cataloniaBuildingOtherValue,-1);
    if (!Number.isFinite(residentialValue)||!Number.isFinite(otherValue)||residentialValue<0||otherValue<0||Math.abs(residentialValue+otherValue-propertyValue)>.01)
      throw new Error("Cataluña: desglosa el valor total del edificio entre superficie residencial y otros usos; ambos importes deben sumar el valor fiscal total.");
    if (Math.abs(base-propertyValue)>.01) throw new Error("Cataluña: la adquisición de edificio completo por una sola persona debe calcularse sobre el 100 % del valor total; revisa participaciones.");
    if (yes(x.cataloniaMixedUse)!==(otherValue>0)) throw new Error("Cataluña: el indicador de usos mixtos no coincide con el desglose de valores.");
    const otherUseTax=otherValue>0?progressive(otherValue,date):0;
    return {tax:residentialValue*.20+otherUseTax,reason:"Tarifa TEH del 20 % únicamente sobre el valor de uso residencial; los locales y otros usos tributan por la tarifa general calculada sobre su propio valor, conforme a la Consulta DGTJ 21/2026. Se han verificado el desglose declarado, adquirente único y exclusiones.",source};
  }
  if (!isHabitual) return defaultResult;
  if (!fullOwnership && ["family","singleParent","under36","disability65","vpo","domesticViolence","cataloniaVawg"].includes(profile))
    throw new Error("Cataluña: el derecho adquirido no es pleno dominio; los tipos personales reducidos no se conceden automáticamente para nuda propiedad/usufructo.");
  if (!occupancyOk && ["family","singleParent","under36","disability65","domesticViolence","cataloniaVawg"].includes(profile))
    return defaultResult;
  if (profile==="under36" && age>=1 && age<=(date >= "2025-06-27" ? 35 : 32) && incomeOk && allBuyers)
    return {tax:base*.05,reason:"Tarifa TUJ del 5 %: adquirente de 35 años o menos, renta computable ≤36.000 € y requisitos de vivienda habitual acreditados para todos los adquirentes.",source};
  if (profile==="family" && yes(x.cataloniaFamilyTitle) && incomeOk && allBuyers)
    return {tax:base*.05,reason:"Tarifa TUF del 5 %: familia numerosa acreditada y renta computable dentro del límite de 36.000 € más 14.000 € por cada hijo que exceda del mínimo legal.",source};
  if (profile==="singleParent" && yes(x.cataloniaSingleParent) && incomeOk && allBuyers)
    return {tax:base*.05,reason:"Tarifa TMP del 5 %: familia monoparental acreditada y renta computable dentro del límite de 36.000 € más el incremento legal de 14.000 € por cada hijo que exceda del mínimo de categoría especial.",source};
  if (profile==="disability65" && yes(x.cataloniaDisabilityProof) && incomeOk && allBuyers)
    return {tax:base*.05,reason:"Tarifa TUM del 5 %: discapacidad igual o superior al 65 % acreditada en la unidad familiar y renta computable ≤36.000 €.",source};
  if (date >= "2025-06-27" && profile==="cataloniaVawg" && yes(x.cataloniaVawgChange) && yes(x.cataloniaVawgProof) && income>=0 && income<=36_000 && allBuyers)
    return {tax:base*.05,reason:"Tarifa TVV del 5 %: víctima de violencia machista acreditada, cambio de domicilio motivado por esa circunstancia y renta computable ≤36.000 €.",source};
  const rural = String(x.cataloniaRuralType??"");
  if (["rural","special"].includes(rural) && yes(x.cataloniaRuralVerified) && yes(x.cataloniaRuralFamily) && income>=0 && income<=36_000 && yes(x.cataloniaRuralSchooling) && fullOwnership && residence) {
    const rate = rural==="special"?.03:.04;
    return {tax:base*rate,reason:"Tarifa "+(rural==="special"?"TEA 3 %":"TMR 4 %")+" para vivienda habitual en municipio/núcleo rural verificado en el catálogo oficial vigente, con unidad familiar, escolarización y renta ≤36.000 €.",source};
  }
  if (["rehab-rural","rehab-special"].includes(rural)) {
    const rate = rural==="rehab-special"?.03:.04;
    const builtYear = finite(x.cataloniaBuiltYear,0), rehabCost=finite(x.cataloniaRehabCost,-1), comparison=finite(x.cataloniaRehabComparisonValue,-1);
    if (yes(x.cataloniaRuralVerified)&&builtYear>0&&builtYear<1970&&income>=0&&income<=36_000&&yes(x.cataloniaRehabQualifying)&&rehabCost>comparison*.25&&comparison>0&&residence&&fullOwnership)
      return {tax:base*rate,reason:"Tarifa "+(rate===.03?"TRA 3 %":"TRR 4 %")+" para vivienda rural anterior a 1970 con rehabilitación cualificada superior al 25 % de la magnitud legal de comparación, renta y destino habitual acreditados.",source};
  }
  if (profile!=="none"||rural) return {...defaultResult,reason:defaultResult.reason+" No se concede el tipo reducido: faltan requisitos o acreditaciones; revisar documentación y compatibilidad."};
  return defaultResult;
}
