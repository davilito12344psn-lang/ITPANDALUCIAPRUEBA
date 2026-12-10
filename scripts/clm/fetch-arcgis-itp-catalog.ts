const endpoint = "https://services-eu1.arcgis.com/LVA9E9zjh6QfM7Mo/ArcGIS/rest/services/MedidasRetoDemografico2025_gdb/FeatureServer/0/query";
const layerUrl = endpoint.split("/query")[0];
const metadataResponse = await fetch(`${layerUrl}?f=json`);
if (!metadataResponse.ok) throw new Error(`ArcGIS metadata HTTP ${metadataResponse.status}`);
const layerMetadata = await metadataResponse.json();
if (layerMetadata.error) throw new Error(`ArcGIS metadata error: ${JSON.stringify(layerMetadata.error)}`);
if (!Array.isArray(layerMetadata.fields)) throw new Error("Metadatos ArcGIS sin definición de campos.");
const layerFieldNames = new Set(layerMetadata.fields.map((field: { name: string }) => field.name));
for (const requiredField of ["F01_Provincia","F02_Código_INE","F03_Municipio","F04_Código_Zona","F05_Clasificación_Zona","F10_ITP_AJD_red_adq_1VH","F19_Observaciones"]) {
  if (!layerFieldNames.has(requiredField)) throw new Error(`La capa oficial ya no expone el campo requerido ${requiredField}.`);
}
const sourceLayerLastEdited = Number.isFinite(layerMetadata.editingInfo?.lastEditDate)
  ? new Date(layerMetadata.editingInfo.lastEditDate).toISOString().slice(0,10)
  : "unknown";
const fields = [
  "OBJECTID",
  "F01_Provincia",
  "F02_Código_INE",
  "F03_Municipio",
  "F04_Código_Zona",
  "F05_Clasificación_Zona",
  "F10_ITP_AJD_red_adq_1VH",
  "F19_Observaciones",
].join(",");

type Feature = { attributes: Record<string, unknown> };
const features: Feature[] = [];
const pageSize = 2000;
let offset = 0;
let exceeded = false;
let pageCount = 0;

do {
  const params = new URLSearchParams({
    where: "1=1",
    outFields: fields,
    returnGeometry: "false",
    resultRecordCount: String(pageSize),
    resultOffset: String(offset),
    orderByFields: "OBJECTID ASC",
    f: "json",
  });
  const response = await fetch(`${endpoint}?${params.toString()}`);
  if (!response.ok) throw new Error(`ArcGIS HTTP ${response.status} en offset ${offset}`);
  const payload = await response.json();
  if (payload.error) throw new Error(`ArcGIS error: ${JSON.stringify(payload.error)}`);
  if (!Array.isArray(payload.features)) throw new Error("Respuesta ArcGIS sin array features.");
  const page = payload.features as Feature[];
  pageCount += 1;
  if (page.length === 0 && offset === 0) throw new Error("La consulta ArcGIS no devolvió registros.");
  for (const feature of page) {
    if (!feature.attributes || typeof feature.attributes !== "object") throw new Error("Registro ArcGIS sin atributos.");
    features.push(feature);
  }
  exceeded = payload.exceededTransferLimit === true;
  offset += page.length;
  if (page.length === 0) break;
  if (offset > 100000) throw new Error("Límite de seguridad de paginación superado.");
} while (exceeded || features.length === offset && offset % pageSize === 0);

const required = ["F01_Provincia","F02_Código_INE","F03_Municipio","F04_Código_Zona","F05_Clasificación_Zona","F10_ITP_AJD_red_adq_1VH","F19_Observaciones"];
const byIne = new Map<string, Feature>();
const f10Counts: Record<string, number> = {};
const provinceNames = new Set(["ALBACETE","CIUDAD REAL","CUENCA","GUADALAJARA","TOLEDO"]);
const classRate: Record<string, string> = {
  "EN RIESGO": "5",
  "INTENSA DESPOBLACIÓN": "4",
  "EXTREMA DESPOBLACIÓN": "3",
};
const records: Record<string, unknown>[] = [];
for (const feature of features) {
  const a = feature.attributes;
  for (const field of required) if (!(field in a)) throw new Error(`Falta campo requerido ${field}`);
  const ine = String(a["F02_Código_INE"] ?? "").trim();
  const province = String(a["F01_Provincia"] ?? "").trim();
  const classification = String(a["F05_Clasificación_Zona"] ?? "").trim();
  const municipality = String(a["F03_Municipio"] ?? "").trim();
  const zoneCode = String(a["F04_Código_Zona"] ?? "").trim();
  const f10 = String(a["F10_ITP_AJD_red_adq_1VH"] ?? "").trim();
  if (!/^\d{5}$/.test(ine) || !provinceNames.has(province) || !municipality || !zoneCode) throw new Error(`Identidad territorial inválida: ${JSON.stringify(a)}`);
  if (byIne.has(ine)) throw new Error(`Código INE repetido en la capa: ${ine}; requiere revisión antes de generar catálogo.`);
  byIne.set(ine, feature);
  f10Counts[f10 || "<empty>"] = (f10Counts[f10 || "<empty>"] ?? 0) + 1;
  let rate: number | null = null;
  let localities: Record<string, number | null> | null = null;
  if (/^[345]$/.test(f10)) {
    if (classRate[classification] !== f10) throw new Error(`F10 ${f10} no concuerda con la clasificación ${classification} para ${ine}.`);
    rate = Number(f10);
  } else if (f10 === "-") {
    if (classRate[classification]) throw new Error(`Zona elegible ${classification} sin tipo F10 para ${ine}.`);
  } else {
    if (classification !== "Varias") throw new Error(`Valor F10 no reconocido para ${ine}: ${f10}`);
    localities = {};
    for (const part of f10.split(",")) {
      const match = part.trim().match(/^(.+?):\s*([345-]|-)$/);
      if (!match) throw new Error(`Entrada de núcleo F10 no reconocida para ${ine}: ${part}`);
      const name = match[1].trim();
      const rawRate = match[2].trim();
      if (localities[name] !== undefined) throw new Error(`Núcleo duplicado en F10 para ${ine}: ${name}`);
      localities[name] = rawRate === "-" ? null : Number(rawRate);
    }
    if (!Object.keys(localities).length) throw new Error(`Registro de zonas múltiples vacío para ${ine}`);
  }
  records.push({
    ine, province, municipality, zoneCode, classification, f10,
    rate, localities, observations: a["F19_Observaciones"] ?? null,
    objectId: a["OBJECTID"],
  });
}
const duplicateIneCount = 0;
const result = {
  source: endpoint,
  retrievedAt: new Date().toISOString(),
  layer: "MedidasRetoDemografico2025",
  layerId: 0,
  pageSize,
  pageCount,
  featureCount: features.length,
  sourceLayerLastEdited,
  sourceLayerMaxRecordCount: layerMetadata.maxRecordCount ?? null,
  f10Counts,
  duplicateIneCount,
  features: features.map(x => x.attributes),
};
const catalog = {
  schemaVersion: "1.0.0",
  catalogueVersion: new Date().toISOString().slice(0,10),
  sourceLayer: "MedidasRetoDemografico2025 / FeatureServer/0",
  sourceLayerLastEdited,
  sourceUrl: "https://services-eu1.arcgis.com/LVA9E9zjh6QfM7Mo/ArcGIS/rest/services/MedidasRetoDemografico2025_gdb/FeatureServer/0",
  sourceField: "F10_ITP_AJD_red_adq_1VH",
  retrievedAt: result.retrievedAt.slice(0,10),
  featureCount: records.length,
  records,
};
await Deno.mkdir("artifacts", { recursive: true });
await Deno.writeTextFile("artifacts/clm-arcgis-itp-attributes.json", JSON.stringify(result, null, 2) + "\n");
await Deno.mkdir("supabase/functions/premium-itp-housing-calculate/data", { recursive: true });
const auditScriptSource = "import catalog from \"../../supabase/functions/premium-itp-housing-calculate/data/clm-rural-itp-catalog.json\" with { type: \"json\" };\nimport { normalizeClmTerritorialName } from \"../../supabase/functions/premium-itp-housing-calculate/clm-rural-itp.ts\";\n\ntype RecordRow = {\n  ine: string;\n  province: string;\n  municipality: string;\n  rate: number | null;\n  localities: Record<string, number | null> | null;\n};\nconst records = (catalog as { records: RecordRow[] }).records;\nconst files = [\n  { province: \"ALBACETE\", code: \"02\", path: \"artifacts/provincial/municipios_ab_itpajd.txt\", url: \"https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_ab_itpajd.pdf\" },\n  { province: \"CIUDAD REAL\", code: \"13\", path: \"artifacts/provincial/municipios_cr_itpajd.txt\", url: \"https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_cr_itpajd.pdf\" },\n  { province: \"CUENCA\", code: \"16\", path: \"artifacts/provincial/municipios_cu_itpajd.txt\", url: \"https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_cu_itpajd.pdf\" },\n  { province: \"GUADALAJARA\", code: \"19\", path: \"artifacts/provincial/municipios_gu_itpajd.txt\", url: \"https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_gu_itpajd.pdf\" },\n  { province: \"TOLEDO\", code: \"45\", path: \"artifacts/provincial/municipios_to_itpajd.txt\", url: \"https://portaltributario.jccm.es/sites/default/files/documentos/pdf/20220223/municipios_to_itpajd.pdf\" },\n];\nconst rateByClassification: Record<string, number> = {\n  \"EN RIESGO\": 5,\n  \"INTENSA DESPOBLACIÓN\": 4,\n  \"EXTREMA DESPOBLACIÓN\": 3,\n};\nconst expected = new Set<string>();\nfor (const record of records) {\n  if (record.localities) {\n    for (const [name, rate] of Object.entries(record.localities)) {\n      if (rate !== null) expected.add(record.ine + \"|\" + normalizeClmTerritorialName(name));\n    }\n  } else if (record.rate !== null) {\n    expected.add(record.ine + \"|*\");\n  }\n}\nconst seen = new Set<string>();\nconst provinceCounts: Record<string, number> = {};\nconst nameDifferences: Array<{ ine: string; catalogueName: string; listName: string }> = [];\nconst matchedRows: Array<{ ine: string; province: string; rate: number; locality: string | null }> = [];\nfor (const file of files) {\n  const text = await Deno.readTextFile(file.path);\n  let rows = 0;\n  for (const rawLine of text.split(/\\r?\\n/)) {\n    const line = rawLine.trim();\n    const match = line.match(/^(EN RIESGO|INTENSA DESPOBLACIÓN|EXTREMA DESPOBLACIÓN)\\s+(\\d{2})\\s+(\\d{3})\\s+(\\d{5})\\s+(.+?)\\s*$/);\n    if (!match) continue;\n    const classification = match[1];\n    const provinceCode = match[2];\n    const ine = match[4];\n    const listName = match[5].trim();\n    if (provinceCode !== file.code || !ine.startsWith(file.code)) throw new Error(\"Código provincial/INE incoherente en \" + file.province + \": \" + line);\n    const record = records.find((item) => item.ine === ine);\n    if (!record || record.province !== file.province) throw new Error(\"INE de listado provincial ausente o asignado a otra provincia en catálogo: \" + ine);\n    const expectedRate = rateByClassification[classification];\n    let locality: string | null = null;\n    let actualRate: number | null = record.rate;\n    if (record.localities) {\n      const separator = listName.indexOf(\".-\");\n      if (separator < 0) throw new Error(\"Fila de núcleo sin separador reconocible: \" + line);\n      locality = listName.slice(separator + 2).trim();\n      const entry = Object.entries(record.localities).find(([name]) =>\n        normalizeClmTerritorialName(name) === normalizeClmTerritorialName(locality!)\n      );\n      if (!entry) throw new Error(\"Núcleo del listado provincial no está en F10 para INE \" + ine + \": \" + locality);\n      actualRate = entry[1];\n      if (normalizeClmTerritorialName(record.municipality) !== normalizeClmTerritorialName(listName.slice(0, separator))) {\n        throw new Error(\"Municipio cabecera del núcleo no coincide con el catálogo: \" + line);\n      }\n    } else if (normalizeClmTerritorialName(record.municipality) !== normalizeClmTerritorialName(listName)) {\n      nameDifferences.push({ ine, catalogueName: record.municipality, listName });\n    }\n    if (actualRate !== expectedRate) throw new Error(\"Discrepancia de tipo entre PDF provincial y F10 para \" + ine + \" \" + listName + \": PDF \" + expectedRate + \" %, F10 \" + actualRate + \" %.\");\n    const key = ine + \"|\" + (locality ? normalizeClmTerritorialName(locality) : \"*\");\n    if (seen.has(key)) throw new Error(\"Fila duplicada en listados provinciales: \" + key);\n    seen.add(key);\n    rows++;\n    matchedRows.push({ ine, province: file.province, rate: expectedRate, locality });\n  }\n  if (rows === 0) throw new Error(\"No se pudieron interpretar filas de \" + file.path + \"; revisar formato PDF/pdftotext.\");\n  provinceCounts[file.province] = rows;\n}\nconst missing = [...expected].filter((key) => !seen.has(key));\nconst extra = [...seen].filter((key) => !expected.has(key));\nif (missing.length || extra.length) {\n  throw new Error(\"Diferencia entre capa F10 y listados provinciales. Faltan en PDF: \" + JSON.stringify(missing.slice(0,30)) + \"; sobran en PDF: \" + JSON.stringify(extra.slice(0,30)));\n}\nconst report = {\n  auditDate: new Date().toISOString(),\n  catalogueVersion: (catalog as { catalogueVersion: string }).catalogueVersion,\n  expectedF10EligibleRows: expected.size,\n  matchedProvincialRows: seen.size,\n  provinceCounts,\n  nameDifferences,\n  sources: files.map((file) => file.url),\n  result: \"MATCH\",\n  matchedRows,\n};\nawait Deno.writeTextFile(\"artifacts/clm-provincial-itp-audit.json\", JSON.stringify(report, null, 2) + \"\\n\");\nconsole.log(JSON.stringify({ result: report.result, expectedF10EligibleRows: expected.size, matchedProvincialRows: seen.size, provinceCounts, nameDifferences: nameDifferences.length }));\n";
await Deno.writeTextFile("scripts/clm/audit-provincial-itp-lists.ts", auditScriptSource + "\n");
const helperSource = "import catalog from \"./data/clm-rural-itp-catalog.json\" with { type: \"json\" };\n\ntype ClmLocalities = Record<string, number | null>;\ntype ClmRecord = {\n  ine: string;\n  province: string;\n  municipality: string;\n  zoneCode: string;\n  classification: string;\n  rate: number | null;\n  localities: ClmLocalities | null;\n  observations: string | null;\n};\ntype ClmCatalog = {\n  catalogueVersion: string;\n  featureCount: number;\n  records: ClmRecord[];\n};\n\nconst data = catalog as ClmCatalog;\nif (!Array.isArray(data.records) || data.records.length !== data.featureCount || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(data.catalogueVersion)) throw new Error('Catálogo CLM incompleto o sin versión válida.');\nconst uniqueIne = new Set<string>();\nfor (const record of data.records) {\n  if (!/^[0-9]{5}$/.test(record.ine) || uniqueIne.has(record.ine)) throw new Error('Catálogo CLM con código INE inválido o duplicado.');\n  uniqueIne.add(record.ine);\n  if (record.localities && record.rate !== null) throw new Error('Catálogo CLM ambiguo: un registro con localidades no puede tener tipo municipal único.');\n  if (!record.localities && record.rate !== null && ![3, 4, 5].includes(record.rate)) throw new Error('Catálogo CLM contiene un tipo rural no permitido.');\n}\n\nexport function normalizeClmTerritorialName(value: string): string {\n  let normalized = value.normalize(\"NFD\")\n    .replace(/[\\u0300-\\u036f]/g, \"\")\n    .toLowerCase()\n    .replace(/\\((el|la|los|las)\\)$/i, \" $1\")\n    .replace(/[^a-z0-9 ]/g, \" \")\n    .replace(/\\s+/g, \" \")\n    .trim();\n  for (const article of [\"el\", \"la\", \"los\", \"las\"]) {\n    const suffix = \" \" + article;\n    if (normalized.endsWith(suffix)) {\n      normalized = article + \" \" + normalized.slice(0, -suffix.length).trim();\n      break;\n    }\n  }\n  return normalized;\n}\n\nexport function resolveClmRuralRate(\n  provinceInput: string,\n  municipalityInput: string,\n  localityInput = \"\",\n): { rate: number | null; classification: string; zoneCode: string; ine: string; catalogueVersion: string; locality: string | null } {\n  const province = provinceInput.trim().toUpperCase();\n  if (municipalityInput.length > 100 || localityInput.length > 100) throw new Error('Castilla-La Mancha: municipio o núcleo demasiado largo.');\n  const municipality = normalizeClmTerritorialName(municipalityInput);\n  if (![\"ALBACETE\", \"CIUDAD REAL\", \"CUENCA\", \"GUADALAJARA\", \"TOLEDO\"].includes(province) || !municipality) {\n    throw new Error(\"Castilla-La Mancha: selecciona provincia e introduce el nombre oficial del municipio para comprobar el catálogo territorial.\");\n  }\n  const matches = data.records.filter((record) =>\n    record.province === province && normalizeClmTerritorialName(record.municipality) === municipality\n  );\n  if (matches.length !== 1) {\n    throw new Error(matches.length === 0\n      ? \"Castilla-La Mancha: el municipio no aparece en el catálogo territorial oficial. Comprueba provincia y denominación; no se asignará una zona por aproximación.\"\n      : \"Castilla-La Mancha: el municipio tiene más de una coincidencia territorial. Se requiere revisión manual.\");\n  }\n  const record = matches[0];\n  let rate = record.rate;\n  let locality: string | null = null;\n  if (record.localities) {\n    const selected = normalizeClmTerritorialName(localityInput);\n    if (!selected) {\n      throw new Error(\"Castilla-La Mancha: este municipio contiene núcleos con tipos ITP distintos. Indica el núcleo o localidad exactos, incluido el casco principal si procede.\");\n    }\n    const localMatch = Object.entries(record.localities).find(([name]) =>\n      normalizeClmTerritorialName(name) === selected\n    );\n    if (!localMatch) {\n      throw new Error(\"Castilla-La Mancha: el núcleo indicado no coincide con las localidades oficiales de este municipio. Comprueba el nombre o solicita revisión manual.\");\n    }\n    locality = localMatch[0];\n    rate = localMatch[1];\n  }\n  return {\n    rate,\n    classification: rate===5 ? 'EN RIESGO' : rate===4 ? 'INTENSA DESPOBLACIÓN' : rate===3 ? 'EXTREMA DESPOBLACIÓN' : record.classification,\n    zoneCode: record.zoneCode,\n    ine: record.ine,\n    catalogueVersion: data.catalogueVersion,\n    locality,\n  };\n}\n\nexport const CLM_RURAL_CATALOGUE_VERSION = data.catalogueVersion;\nexport const CLM_RURAL_CATALOGUE_FEATURE_COUNT = data.featureCount;\nexport const CLM_RURAL_CATALOGUE_RATE_COUNTS = { rate3: data.records.filter((record) => !record.localities && record.rate === 3).length, rate4: data.records.filter((record) => !record.localities && record.rate === 4).length, rate5: data.records.filter((record) => !record.localities && record.rate === 5).length, noRuralRate: data.records.filter((record) => !record.localities && record.rate === null).length, localityBreakdowns: data.records.filter((record) => Boolean(record.localities)).length };\n";
await Deno.writeTextFile("supabase/functions/premium-itp-housing-calculate/clm-rural-itp.ts", helperSource + "\n");
await Deno.writeTextFile("supabase/functions/premium-itp-housing-calculate/data/clm-rural-itp-catalog.json", JSON.stringify(catalog, null, 2) + "\n");
console.log(JSON.stringify({ featureCount: catalog.featureCount, pageCount, f10Counts, specialLocalityRecords: records.filter(x => x.localities).length }));
