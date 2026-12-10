import catalog from "../../supabase/functions/premium-itp-housing-calculate/data/clm-rural-itp-catalog.json" with { type: "json" };
import { normalizeClmTerritorialName } from "../../supabase/functions/premium-itp-housing-calculate/clm-rural-itp.ts";

type RecordRow = {
  ine: string;
  province: string;
  municipality: string;
  rate: number | null;
  localities: Record<string, number | null> | null;
};
const records = (catalog as { records: RecordRow[] }).records;
const files = [
  { province: "ALBACETE", code: "02", path: "artifacts/provincial/municipios_ab_itpajd.txt", url: "https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_ab_itpajd.pdf" },
  { province: "CIUDAD REAL", code: "13", path: "artifacts/provincial/municipios_cr_itpajd.txt", url: "https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_cr_itpajd.pdf" },
  { province: "CUENCA", code: "16", path: "artifacts/provincial/municipios_cu_itpajd.txt", url: "https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_cu_itpajd.pdf" },
  { province: "GUADALAJARA", code: "19", path: "artifacts/provincial/municipios_gu_itpajd.txt", url: "https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_gu_itpajd.pdf" },
  { province: "TOLEDO", code: "45", path: "artifacts/provincial/municipios_to_itpajd.txt", url: "https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_to_itpajd.pdf" },
];
const rateByClassification: Record<string, number> = {
  "EN RIESGO": 5,
  "INTENSA DESPOBLACIÓN": 4,
  "EXTREMA DESPOBLACIÓN": 3,
};
const expected = new Set<string>();
for (const record of records) {
  if (record.localities) {
    for (const [name, rate] of Object.entries(record.localities)) {
      if (rate !== null) expected.add(record.ine + "|" + normalizeClmTerritorialName(name));
    }
  } else if (record.rate !== null) {
    expected.add(record.ine + "|*");
  }
}
const seen = new Set<string>();
const provinceCounts: Record<string, number> = {};
const nameDifferences: Array<{ ine: string; catalogueName: string; listName: string }> = [];
const matchedRows: Array<{ ine: string; province: string; rate: number; locality: string | null }> = [];
for (const file of files) {
  const text = await Deno.readTextFile(file.path);
  let rows = 0;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    const match = line.match(/^(EN RIESGO|INTENSA DESPOBLACIÓN|EXTREMA DESPOBLACIÓN)\s+(\d{2})\s+(\d{3})\s+(\d{5})\s+(.+?)\s*$/);
    if (!match) continue;
    const classification = match[1];
    const provinceCode = match[2];
    const ine = match[4];
    const listName = match[5].trim();
    if (provinceCode !== file.code || !ine.startsWith(file.code)) throw new Error("Código provincial/INE incoherente en " + file.province + ": " + line);
    const record = records.find((item) => item.ine === ine);
    if (!record || record.province !== file.province) throw new Error("INE de listado provincial ausente o asignado a otra provincia en catálogo: " + ine);
    const expectedRate = rateByClassification[classification];
    let locality: string | null = null;
    let actualRate: number | null = record.rate;
    if (record.localities) {
      const separator = listName.indexOf(".-");
      if (separator < 0) throw new Error("Fila de núcleo sin separador reconocible: " + line);
      locality = listName.slice(separator + 2).trim();
      const entry = Object.entries(record.localities).find(([name]) =>
        normalizeClmTerritorialName(name) === normalizeClmTerritorialName(locality!)
      );
      if (!entry) throw new Error("Núcleo del listado provincial no está en F10 para INE " + ine + ": " + locality);
      actualRate = entry[1];
      if (normalizeClmTerritorialName(record.municipality) !== normalizeClmTerritorialName(listName.slice(0, separator))) {
        throw new Error("Municipio cabecera del núcleo no coincide con el catálogo: " + line);
      }
    } else if (normalizeClmTerritorialName(record.municipality) !== normalizeClmTerritorialName(listName)) {
      nameDifferences.push({ ine, catalogueName: record.municipality, listName });
    }
    if (actualRate !== expectedRate) throw new Error("Discrepancia de tipo entre PDF provincial y F10 para " + ine + " " + listName + ": PDF " + expectedRate + " %, F10 " + actualRate + " %.");
    const key = ine + "|" + (locality ? normalizeClmTerritorialName(locality) : "*");
    if (seen.has(key)) throw new Error("Fila duplicada en listados provinciales: " + key);
    seen.add(key);
    rows++;
    matchedRows.push({ ine, province: file.province, rate: expectedRate, locality });
  }
  if (rows === 0) throw new Error("No se pudieron interpretar filas de " + file.path + "; revisar formato PDF/pdftotext.");
  provinceCounts[file.province] = rows;
}
const missing = [...expected].filter((key) => !seen.has(key));
const extra = [...seen].filter((key) => !expected.has(key));
if (missing.length || extra.length) {
  throw new Error("Diferencia entre capa F10 y listados provinciales. Faltan en PDF: " + JSON.stringify(missing.slice(0,30)) + "; sobran en PDF: " + JSON.stringify(extra.slice(0,30)));
}
const report = {
  auditDate: new Date().toISOString(),
  catalogueVersion: (catalog as { catalogueVersion: string }).catalogueVersion,
  expectedF10EligibleRows: expected.size,
  matchedProvincialRows: seen.size,
  provinceCounts,
  nameDifferences,
  sources: files.map((file) => file.url),
  result: "MATCH",
  matchedRows,
};
await Deno.writeTextFile("artifacts/clm-provincial-itp-audit.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ result: report.result, expectedF10EligibleRows: expected.size, matchedProvincialRows: seen.size, provinceCounts, nameDifferences: nameDifferences.length }));

