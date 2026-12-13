const endpoint = new URL("https://analisi.transparenciacatalunya.cat/resource/7gqm-722r.json");
endpoint.searchParams.set("$limit", "1000");
endpoint.searchParams.set("$select", "municipi,classificacio,codi");
const response = await fetch(endpoint, { headers: { Accept: "application/json" } });
if (!response.ok) throw new Error(`Dades Obertes Catalunya respondió HTTP ${response.status}`);
const rows = await response.json();
if (!Array.isArray(rows) || rows.length < 590) {
  throw new Error(`Catálogo PRE/415/2026 incompleto: ${rows?.length ?? "respuesta no válida"} registros`);
}
const normalize = (value) => {
  let name = String(value ?? "").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  for (const article of ["el", "la", "los", "las"]) {
    const suffix = " " + article;
    if (name.endsWith(suffix)) name = article + " " + name.slice(0, -suffix.length).trim();
  }
  return name;
};
const seen = new Set();
const categories = new Map();
for (const row of rows) {
  const name = normalize(row.municipi);
  const classification = String(row.classificacio ?? "").trim().toLowerCase();
  if (!name || !classification || seen.has(name)) {
    throw new Error("Catálogo oficial con municipio vacío, clasificación ausente o duplicado.");
  }
  if (!classification.includes("rural") && !classification.includes("règim especial") && !classification.includes("regim especial")) {
    throw new Error(`Clasificación oficial desconocida para ${row.municipi}: ${classification}`);
  }
  seen.add(name);
  categories.set(classification, (categories.get(classification) ?? 0) + 1);
}
const specialRegimeMunicipalities = [
  "Alguaire", "Arbeca", "Avià", "Bagà", "Bellvís", "Falset",
  "el Perelló", "el Pont de Suert", "Prats de Lluçanès",
  "Santa Coloma de Queralt", "Sort", "Torregrossa",
];
const rowsByName = new Map(rows.map(row => [normalize(row.municipi), row]));
for (const name of specialRegimeMunicipalities) {
  const row = rowsByName.get(normalize(name));
  const classification = String(row?.classificacio ?? "").toLowerCase();
  if (!row || (!classification.includes("règim especial") && !classification.includes("regim especial"))) {
    throw new Error(`PRE/3375/2026: falta ${name} o su clasificación oficial de régimen especial en el catálogo vivo.`);
  }
}
for (const name of ["Artesa de Segre", "Tremp"]) {
  if (!seen.has(normalize(name))) throw new Error(`Falta el municipio de aplicación parcial: ${name}`);
}
console.log(JSON.stringify({ records: rows.length, categories: Object.fromEntries(categories), partialMunicipalities: ["Artesa de Segre", "Tremp"], status: "valid" }, null, 2));
