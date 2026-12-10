const endpoint = "https://services-eu1.arcgis.com/LVA9E9zjh6QfM7Mo/ArcGIS/rest/services/MedidasRetoDemografico2025_gdb/FeatureServer/0/query";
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
for (const feature of features) {
  for (const field of required) {
    if (!(field in feature.attributes)) throw new Error(`Falta campo requerido ${field}`);
  }
}
const byIne = new Map<string, Feature[]>();
for (const feature of features) {
  const ine = String(feature.attributes["F02_Código_INE"] ?? "");
  if (!ine) throw new Error("Registro sin código INE.");
  const rows = byIne.get(ine) ?? [];
  rows.push(feature);
  byIne.set(ine, rows);
}
const f10Counts: Record<string, number> = {};
for (const feature of features) {
  const value = String(feature.attributes["F10_ITP_AJD_red_adq_1VH"] ?? "<null>").trim() || "<empty>";
  f10Counts[value] = (f10Counts[value] ?? 0) + 1;
}
const duplicateIne = [...byIne.entries()]
  .filter(([, rows]) => rows.length > 1)
  .map(([ine, rows]) => ({ ine, count: rows.length, rows: rows.map(x => x.attributes) }));
const result = {
  source: endpoint,
  retrievedAt: new Date().toISOString(),
  layer: "MedidasRetoDemografico2025",
  layerId: 0,
  pageSize,
  featureCount: features.length,
  f10Counts,
  duplicateIneCount: duplicateIne.length,
  duplicateIne,
  features: features.map(x => x.attributes),
};
await Deno.mkdir("artifacts", { recursive: true });
await Deno.writeTextFile("artifacts/clm-arcgis-itp-attributes.json", JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify({ featureCount: result.featureCount, f10Counts, duplicateIneCount: result.duplicateIneCount }));
