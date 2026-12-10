/**
 * Official Cantabria depopulation delimitation.
 * Order PRE/1/2025, of 2 January (BOC no. 2, 03/01/2025), Annex.
 * The order applies for taxable events from 01/01/2025 and provides for
 * biennial updating. This dataset distinguishes the three legal classes.
 *
 * For ITP/AJD rural reduced rates, ordinary and severe depopulation classes
 * are treated as qualifying. "Special and differentiated treatment" is
 * intentionally not treated as equivalent to depopulation risk pending
 * explicit legal confirmation of the wording in the tax provisions.
 */
export type CantabriaMunicipalityClass =
  | "risk"
  | "severe_risk"
  | "special_treatment"
  | "not_listed"
  | "date_not_covered";

const normalize = (value: string) => {
  let s = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  for (const article of ["el", "la", "los", "las"]) {
    const suffix = " " + article;
    if (s.endsWith(suffix)) s = article + " " + s.slice(0, -suffix.length).trim();
  }
  return s;
};

const RISK = new Set([
  "Anievas", "Arenas de Iguña", "Arredondo", "Bárcena de Pie de Concha",
  "Cabuérniga", "Camaleño", "Campoo de Yuso", "Cieza", "Escalante",
  "Hermandad de Campoo de Suso", "Herrerías", "Miera", "Molledo",
  "Polaciones", "Rasines", "Rionansa", "Ruesga", "San Miguel de Aguayo",
  "San Roque de Riomiera", "Selaya", "Tudanca", "Valdeolea",
  "Valdeprado del Río", "Vega de Pas", "Villacarriedo", "Villafufre",
].map(normalize));

const SEVERE_RISK = new Set([
  "Cabezón de Liébana", "Lamasón", "Luena", "Peñarrubia", "Pesaguero",
  "Pesquera", "Las Rozas de Valdearroyo", "San Pedro del Romeral",
  "Santiurde de Reinosa", "Soba", "Los Tojos", "Valderredible",
  "Vega de Liébana",
].map(normalize));

const SPECIAL = new Set(["Tresviso", "Valle de Villaverde"].map(normalize));

export const CANTABRIA_RISK_MUNICIPALITY_COUNT = RISK.size;
export const CANTABRIA_SEVERE_RISK_MUNICIPALITY_COUNT = SEVERE_RISK.size;
export const CANTABRIA_SPECIAL_TREATMENT_MUNICIPALITY_COUNT = SPECIAL.size;

export function cantabriaMunicipalityClass(name: string, taxableDate: string): CantabriaMunicipalityClass {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(taxableDate) || taxableDate < "2025-01-01") {
    return "date_not_covered";
  }
  const parsedDate = new Date(taxableDate + "T00:00:00Z");
  if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== taxableDate) {
    return "date_not_covered";
  }
  const normalized = normalize(name);
  if (!normalized) return "not_listed";
  if (RISK.has(normalized)) return "risk";
  if (SEVERE_RISK.has(normalized)) return "severe_risk";
  if (SPECIAL.has(normalized)) return "special_treatment";
  return "not_listed";
}

export function isCantabriaDepopulationMunicipality(name: string, taxableDate: string): boolean {
  const category = cantabriaMunicipalityClass(name, taxableDate);
  return category === "risk" || category === "severe_risk";
}

export const CANTABRIA_DEPOPULATION_LIST_EFFECTIVE_FROM = "2025-01-01";
export const CANTABRIA_DEPOPULATION_LIST_ORDER = "Orden PRE/1/2025, de 2 de enero";
