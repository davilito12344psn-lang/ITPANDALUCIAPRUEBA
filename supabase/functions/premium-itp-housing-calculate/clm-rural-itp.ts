import catalog from "./data/clm-rural-itp-catalog.json" with { type: "json" };

type ClmLocalities = Record<string, number | null>;
type ClmRecord = {
  ine: string;
  province: string;
  municipality: string;
  zoneCode: string;
  classification: string;
  rate: number | null;
  localities: ClmLocalities | null;
  observations: string | null;
};
type ClmCatalog = {
  catalogueVersion: string;
  featureCount: number;
  records: ClmRecord[];
};

const data = catalog as ClmCatalog;
if (!Array.isArray(data.records) || data.records.length !== data.featureCount || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(data.catalogueVersion)) throw new Error('Catálogo CLM incompleto o sin versión válida.');
const uniqueIne = new Set<string>();
for (const record of data.records) {
  if (!/^[0-9]{5}$/.test(record.ine) || uniqueIne.has(record.ine)) throw new Error('Catálogo CLM con código INE inválido o duplicado.');
  uniqueIne.add(record.ine);
  if (record.localities && record.rate !== null) throw new Error('Catálogo CLM ambiguo: un registro con localidades no puede tener tipo municipal único.');
  if (!record.localities && record.rate !== null && ![3, 4, 5].includes(record.rate)) throw new Error('Catálogo CLM contiene un tipo rural no permitido.');
}

export function normalizeClmTerritorialName(value: string): string {
  let normalized = value.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\((el|la|los|las)\)$/i, " $1")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const article of ["el", "la", "los", "las"]) {
    const suffix = " " + article;
    if (normalized.endsWith(suffix)) {
      normalized = article + " " + normalized.slice(0, -suffix.length).trim();
      break;
    }
  }
  return normalized;
}

export function resolveClmRuralRate(
  provinceInput: string,
  municipalityInput: string,
  localityInput = "",
): { rate: number | null; classification: string; zoneCode: string; ine: string; catalogueVersion: string; locality: string | null } {
  const province = provinceInput.trim().toUpperCase();
  if (municipalityInput.length > 100 || localityInput.length > 100) throw new Error('Castilla-La Mancha: municipio o núcleo demasiado largo.');
  const municipality = normalizeClmTerritorialName(municipalityInput);
  if (!["ALBACETE", "CIUDAD REAL", "CUENCA", "GUADALAJARA", "TOLEDO"].includes(province) || !municipality) {
    throw new Error("Castilla-La Mancha: selecciona provincia e introduce el nombre oficial del municipio para comprobar el catálogo territorial.");
  }
  const matches = data.records.filter((record) =>
    record.province === province && normalizeClmTerritorialName(record.municipality) === municipality
  );
  if (matches.length !== 1) {
    throw new Error(matches.length === 0
      ? "Castilla-La Mancha: el municipio no aparece en el catálogo territorial oficial. Comprueba provincia y denominación; no se asignará una zona por aproximación."
      : "Castilla-La Mancha: el municipio tiene más de una coincidencia territorial. Se requiere revisión manual.");
  }
  const record = matches[0];
  let rate = record.rate;
  let locality: string | null = null;
  if (record.localities) {
    const selected = normalizeClmTerritorialName(localityInput);
    if (!selected) {
      throw new Error("Castilla-La Mancha: este municipio contiene núcleos con tipos ITP distintos. Indica el núcleo o localidad exactos, incluido el casco principal si procede.");
    }
    const localMatch = Object.entries(record.localities).find(([name]) =>
      normalizeClmTerritorialName(name) === selected
    );
    if (!localMatch) {
      throw new Error("Castilla-La Mancha: el núcleo indicado no coincide con las localidades oficiales de este municipio. Comprueba el nombre o solicita revisión manual.");
    }
    locality = localMatch[0];
    rate = localMatch[1];
  }
  return {
    rate,
    classification: rate===5 ? 'EN RIESGO' : rate===4 ? 'INTENSA DESPOBLACIÓN' : rate===3 ? 'EXTREMA DESPOBLACIÓN' : record.classification,
    zoneCode: record.zoneCode,
    ine: record.ine,
    catalogueVersion: data.catalogueVersion,
    locality,
  };
}

export const CLM_RURAL_CATALOGUE_VERSION = data.catalogueVersion;
export const CLM_RURAL_CATALOGUE_FEATURE_COUNT = data.featureCount;
export const CLM_RURAL_CATALOGUE_RATE_COUNTS = { rate3: data.records.filter((record) => !record.localities && record.rate === 3).length, rate4: data.records.filter((record) => !record.localities && record.rate === 4).length, rate5: data.records.filter((record) => !record.localities && record.rate === 5).length, noRuralRate: data.records.filter((record) => !record.localities && record.rate === null).length, localityBreakdowns: data.records.filter((record) => Boolean(record.localities)).length };

