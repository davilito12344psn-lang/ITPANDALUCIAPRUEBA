#!/usr/bin/env node
// Builds a NON-AUTOMATIC candidate list from the 2026 IGN/CNIG NGMEP files.
// Population in NGMEP 2026 is the official INE figure as of 1 Jan 2025.
// Geodesic centroid distance is only a reproducible candidate metric; the legal
// meaning of "less than 30 km" must be confirmed before any record is verified.
import { readFile, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";

export const CYL_PROVINCE_CODES = Object.freeze(["05","09","24","34","37","40","42","47","49"]);

function parseCsv(text) {
  const clean = String(text).replace(/^\uFEFF/, "");
  const firstLine = clean.split(/\r?\n/, 1)[0] ?? "";
  const semicolons = (firstLine.match(/;/g) ?? []).length;
  const commas = (firstLine.match(/,/g) ?? []).length;
  const delimiter = semicolons >= commas ? ";" : ",";
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (quoted) {
      if (ch === '"' && clean[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field.replace(/\r$/, "")); field = ""; if (row.some(v => v !== "")) rows.push(row); row = []; }
    else field += ch;
  }
  row.push(field.replace(/\r$/, ""));
  if (row.some(v => v !== "")) rows.push(row);
  if (rows.length < 2) throw new Error("CSV vacío o sin registros.");
  const headers = rows.shift().map(h => h.trim());
  return rows.map(values => Object.fromEntries(headers.map((h, i) => [h, (values[i] ?? "").trim()])));
}
const pick = (row, keys) => {
  for (const key of keys) if (row[key] !== undefined && row[key] !== "") return row[key];
  return "";
};
const numeric = value => {
  const n = Number(String(value).trim().replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
};
const normalize = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export function haversineKm(lat1, lon1, lat2, lon2) {
  const rad = value => value * Math.PI / 180;
  const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
export function buildCandidateCatalog(municipalitiesCsv, provincesCsv, options = {}, auxiliary = {}) {
  const provinceCodes = new Set((options.provinceCodes ?? CYL_PROVINCE_CODES).map(v => String(v).padStart(2, "0")));
  const municipalities = parseCsv(municipalitiesCsv);
  const provinces = parseCsv(provincesCsv);
  const entities = auxiliary.entitiesCsv ? parseCsv(auxiliary.entitiesCsv) : [];
  const eatims = auxiliary.eatimsCsv ? parseCsv(auxiliary.eatimsCsv) : [];
  const provinceMap = new Map();
  for (const province of provinces) {
    const code = String(pick(province, ["COD_PROV", "CODIGO_PROVINCIA"])).padStart(2, "0");
    if (!provinceCodes.has(code)) continue;
    const capital = pick(province, ["CAPITAL", "CAPITALIDAD"]);
    if (!capital) throw new Error(`Falta la capital provincial del código ${code}.`);
    const match = municipalities.find(m => String(pick(m, ["COD_PROV", "CODIGO_PROVINCIA"])).padStart(2, "0") === code &&
      normalize(pick(m, ["NOMBRE_ACTUAL", "MUNICIPIO", "NOMBRE"])) === normalize(capital));
    if (!match) throw new Error(`No se localiza el municipio capital ${capital} (${code}) en MUNICIPIOS.csv.`);
    const lat = numeric(pick(match, ["LATITUD_ETRS89/REGCAN95", "LATITUD_ETRS89_REGCAN95", "LATITUD_ETRS89", "LATITUD"]));
    const lon = numeric(pick(match, ["LONGITUD_ETRS89/REGCAN95", "LONGITUD_ETRS89_REGCAN95", "LONGITUD_ETRS89", "LONGITUD"]));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error(`Coordenadas ausentes para la capital ${capital}.`);
    provinceMap.set(code, { code, province: pick(province, ["PROVINCIA", "NOMBRE_PROVINCIA"]), capital, lat, lon });
  }
  if (provinceMap.size !== provinceCodes.size) throw new Error("Faltan una o varias provincias de Castilla y León en PROVINCIAS.csv.");
  const records = [];
  const seenMunicipalityCodes = new Set();
  for (const row of municipalities) {
    const provinceCode = String(pick(row, ["COD_PROV", "CODIGO_PROVINCIA"])).padStart(2, "0");
    if (!provinceCodes.has(provinceCode)) continue;
    const province = provinceMap.get(provinceCode);
    const code = pick(row, ["COD_INE", "CODIGOINE", "COD_MUNICIPIO"]);
    const name = pick(row, ["NOMBRE_ACTUAL", "MUNICIPIO", "NOMBRE"]);
    const population = numeric(pick(row, ["POBLACION_MUNI", "POBLACION"]));
    const lat = numeric(pick(row, ["LATITUD_ETRS89/REGCAN95", "LATITUD_ETRS89_REGCAN95", "LATITUD_ETRS89", "LATITUD"]));
    const lon = numeric(pick(row, ["LONGITUD_ETRS89/REGCAN95", "LONGITUD_ETRS89_REGCAN95", "LONGITUD_ETRS89", "LONGITUD"]));
    if (!/^\d{5}$/.test(code) || code.slice(0, 2) !== provinceCode || seenMunicipalityCodes.has(code) || !name || !Number.isInteger(population) || population < 0 || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new Error(`Registro municipal incompleto en provincia ${provinceCode}: ${name || "(sin nombre)"}.`);
    }
    seenMunicipalityCodes.add(code);
    const distance = haversineKm(lat, lon, province.lat, province.lon);
    const populationLimit = distance < 30 ? 3000 : 10000;
    records.push({
      entityType: "municipality", ineCode: code, provinceCode, province: province.province, municipality: name,
      population, populationReference: "2025-01-01",
      distanceKmToProvinceCapital: Math.round(distance * 100) / 100,
      distanceMethod: "geodesic-centroid-to-provincial-capital",
      populationLimitCandidate: populationLimit,
      candidateRural: population <= populationLimit,
      verified: false,
      verificationStatus: "candidate-only-distance-method-pending",
    });
  }
  if (eatims.length) {
    const entityMap = new Map(entities.map(entity => [pick(entity, ["CODIGOINE"]), entity]));
    const codeOwners = new Map();
    for (const eatim of eatims) {
      const codes = String(pick(eatim, ["CODINE"])).split(/[;,|\s]+/).filter(code => /^\d{11}$/.test(code));
      for (const code of codes) codeOwners.set(code, (codeOwners.get(code) ?? 0) + 1);
    }
    for (const eatim of eatims) {
      const provinceCode = String(pick(eatim, ["CODPROV", "COD_PROV"])).padStart(2, "0");
      if (!provinceCodes.has(provinceCode)) continue;
      const province = provinceMap.get(provinceCode);
      const name = pick(eatim, ["DENOMINACION", "NOMBRE"]);
      const parentMunicipality = pick(eatim, ["INEMUNICIPIO"]);
      const codes = String(pick(eatim, ["CODINE"])).split(/[;,|\s]+/).filter(code => /^\d{11}$/.test(code));
      const matched = codes.map(code => entityMap.get(code));
      const parentMunicipalityValid = /^\d{5}$/.test(parentMunicipality) && parentMunicipality.slice(0, 2) === provinceCode;
      const mappingValid = parentMunicipalityValid && codes.length > 0 && matched.every((entity, index) => entity &&
        Number.isInteger(numeric(pick(entity, ["POBLACION"]))) && numeric(pick(entity, ["POBLACION"])) >= 0 && pick(entity, ["INEMUNI"]) === parentMunicipality &&
        !["true", "1", "si", "sí", "s"].includes(normalize(pick(entity, ["SUPRIMIDA_INE"]))) &&
        !["true", "1", "si", "sí", "s"].includes(normalize(pick(entity, ["DISCREPANTE_INE"]))) &&
        codeOwners.get(codes[index]) === 1);
      const population = mappingValid ? matched.reduce((sum, entity) => sum + numeric(pick(entity, ["POBLACION"])), 0) : NaN;
      const lat = numeric(pick(eatim, ["LATITUD_ETRS89_REGCAN95", "LATITUD_ETRS89/REGCAN95", "LATITUD_ETRS89"]));
      const lon = numeric(pick(eatim, ["LONGITUD_ETRS89_REGCAN95", "LONGITUD_ETRS89/REGCAN95", "LONGITUD_ETRS89"]));
      const distance = Number.isFinite(lat) && Number.isFinite(lon) ? haversineKm(lat, lon, province.lat, province.lon) : NaN;
      const populationLimit = Number.isFinite(distance) && distance < 30 ? 3000 : 10000;
      records.push({
        entityType: "EATIM", registryCode: pick(eatim, ["CODINSCRIP"]), provinceCode,
        province: province.province, municipalityCode: parentMunicipality, municipality: name,
        population: mappingValid ? population : null, populationReference: "2025-01-01",
        mappedIneCodes: codes,
        distanceKmToProvinceCapital: Number.isFinite(distance) ? Math.round(distance * 100) / 100 : null,
        distanceMethod: "geodesic-centroid-to-provincial-capital",
        populationLimitCandidate: populationLimit,
        candidateRural: mappingValid && Number.isFinite(distance) && population <= populationLimit,
        verified: false,
        verificationStatus: mappingValid && Number.isFinite(distance) ? "candidate-only-distance-method-pending" : "eatim-population-mapping-review",
      });
    }
  }
  if (!records.length) throw new Error("No se han encontrado municipios de Castilla y León.");
  records.sort((a, b) => a.provinceCode.localeCompare(b.provinceCode) || a.municipality.localeCompare(b.municipality, "es"));
  return {
    schemaVersion: "1.0.0",
    catalogueVersion: "candidate-2026-03-31",
    status: "candidate-not-for-automatic-application",
    coverage: eatims.length ? "municipalities-and-EATIM-candidates; all records unverified" : "municipalities-only; EATIM/local entities not yet incorporated",
    populationEffectiveFrom: "2025-12-31",
    populationEffectiveTo: "2026-12-30",
    populationSource: "INE official municipal population 2025, reproduced in IGN/CNIG NGMEP 2026; EATIM population is the sum of its CODINE-linked INE entities",
    geospatialSource: "IGN/CNIG Nomenclátor Geográfico de Municipios y Entidades de Población 2026",
    distanceLegalStatus: "pending-legal-interpretation",
    distanceMethod: "Haversine distance between official NGMEP population-centroid coordinates of municipal capital and provincial capital; not a legal determination",
    license: "NGMEP CC-BY 4.0 IGN",
    sources: [
      "https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=9000004",
      "https://www.boe.es/eli/es/rd/2025/12/03/1117",
      "https://www.boe.es/eli/es/rd/2026/12/02/1089"
    ],
    recordCount: records.length,
    municipalityCount: records.filter(r => r.entityType === "municipality").length,
    eatimCount: records.filter(r => r.entityType === "EATIM").length,
    candidateCount: records.filter(r => r.candidateRural).length,
    records,
  };
}
async function main() {
  const inputDir = resolve(process.argv[2] ?? "data/cyl-rural-source");
  const output = resolve(process.argv[3] ?? "data/cyl-rural-catalog.candidate.json");
  const readOptional = async name => {
    try { return await readFile(resolve(inputDir, name), "utf8"); }
    catch (error) { if (error?.code === "ENOENT") return ""; throw error; }
  };
  const [municipalities, provinces, entities, eatims] = await Promise.all([
    readFile(resolve(inputDir, "MUNICIPIOS.csv"), "utf8"),
    readFile(resolve(inputDir, "PROVINCIAS.csv"), "utf8"),
    readOptional("ENTIDADES.csv"),
    readOptional("EATIMS.csv"),
  ]);
  const catalog = buildCandidateCatalog(municipalities, provinces, {}, {
    entitiesCsv: entities,
    eatimsCsv: eatims,
  });
  await writeFile(output, JSON.stringify(catalog, null, 2) + "\n", "utf8");
  process.stdout.write(`Catálogo candidato generado: ${catalog.recordCount} registros municipales/EATIM; ${catalog.candidateCount} candidatos rurales. NO habilitado para cálculo automático.\n`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
