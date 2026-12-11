import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const source = "https://govern.cat/govern/docs/2025/07/16/14/35/f8ef139f-1113-42b3-b3e8-440671147eb4.pdf";
const target = "supabase/functions/premium-itp-housing-calculate/data/catalonia-historical-rural-2025.json";
const expected = { rural: 213, rural_special: 381, assimilated: 2, incorporated: 12 };

function fail(message) {
  throw new Error(`Catálogo histórico de Cataluña: ${message}`);
}

function parseRows(text) {
  const categories = [
    ["Rural Assimilat", "assimilated"],
    ["Rural EA", "rural_special"],
    ["Incorporat", "incorporated"],
    ["Rural", "rural"],
  ];
  const candidates = [];
  const unmatchedCategoryLines = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/[\u00a0\u202f]/g, " ").trim().replace(/\s+\d+$/, "");
    if (!line) continue;
    const splitColumns = line.split(/\s{2,}/).filter(Boolean);
    const categoryColumn = splitColumns.findIndex((column) => categories.some(([name]) => column.trim() === name));
    if (categoryColumn >= 0) {
      const categoryName = splitColumns[categoryColumn].trim();
      const category = categories.find(([name]) => name === categoryName)[1];
      candidates.push({ line, category, columns: splitColumns.slice(0, categoryColumn) });
      continue;
    }
    const match = categories.find(([suffix]) => line.endsWith(suffix));
    if (!match) {
      if (line.includes("Rural EA") || line.includes("Incorporat") || line.includes("Rural Assimilat")) unmatchedCategoryLines.push(line);
      continue;
    }
    const [suffix, category] = match;
    const columns = line.slice(0, -suffix.length).trim().split(/\s{2,}/).filter(Boolean);
    candidates.push({ line, category, columns });
  }

  const rows = [];
  const pending = [];
  for (const candidate of candidates) {
    const { columns, category } = candidate;
    if (columns.length >= 3) {
      rows.push({
        name: columns.slice(0, -2).join(" ").trim(),
        comarca: columns.at(-2).trim(),
        vegueria: columns.at(-1).trim(),
        category,
      });
    } else {
      pending.push(candidate);
    }
  }

  const comarcas = [...new Set(rows.map((row) => row.comarca))].sort((a, b) => b.length - a.length);
  const vegueries = [...new Set(rows.map((row) => row.vegueria))].sort((a, b) => b.length - a.length);
  const skippedCandidates = [];
  for (const candidate of pending) {
    const combined = candidate.columns.join(" ").trim();
    let vegueria = candidate.columns.length >= 2 ? candidate.columns.at(-1) : "";
    let municipalityAndComarca = candidate.columns.length >= 2
      ? candidate.columns.slice(0, -1).join(" ").trim()
      : combined;
    if (!vegueria) {
      vegueria = vegueries.find((name) => municipalityAndComarca.endsWith(" " + name)) ?? "";
      if (vegueria) municipalityAndComarca = municipalityAndComarca.slice(0, -vegueria.length).trim();
    }
    const comarca = comarcas.find((name) => municipalityAndComarca.endsWith(" " + name)) ?? "";
    if (!vegueria || !comarca) {
      skippedCandidates.push(candidate.line);
      continue;
    }
    const municipality = municipalityAndComarca.slice(0, -comarca.length).trim();
    if (!municipality) {
      skippedCandidates.push(candidate.line);
      continue;
    }
    rows.push({ name: municipality, comarca, vegueria, category: candidate.category });
  }
  return { rows, skippedCandidates, unmatchedCategoryLines };
}

const headers = {
  "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
  "Referer": "https://govern.cat/",
  "Accept": "application/pdf,application/octet-stream;q=0.9,*/*;q=0.8",
  "Accept-Language": "ca-ES,ca;q=0.9,es-ES;q=0.8,en;q=0.7",
};
let response = await fetch(source, { headers, redirect: "follow" });
if (!response.ok) response = await fetch(source + "?download=1", { headers, redirect: "follow" });
if (!response.ok) fail(`la Generalitat respondió HTTP ${response.status} al descargar el PDF oficial.`);
const pdf = new Uint8Array(await response.arrayBuffer());
if (pdf.length < 10000 || new TextDecoder().decode(pdf.slice(0, 4)) !== "%PDF") fail("el archivo recibido no parece ser el PDF oficial.");
const pdfSha256 = createHash("sha256").update(pdf).digest("hex");
const temp = await readFile(await (async () => {
  const dir = await import("node:fs/promises");
  const tempDir = await dir.mkdtemp(path.join(os.tmpdir(), "catalonia-rural-"));
  const pdfPath = path.join(tempDir, "estat-municipis-rurals.pdf");
  await dir.writeFile(pdfPath, pdf);
  const textPath = path.join(tempDir, "estat-municipis-rurals.txt");
  execFileSync("pdftotext", ["-layout", pdfPath, textPath]);
  return textPath;
})(), "utf8");

const parsed = parseRows(temp);
const rows = parsed.rows;
const unique = new Map();
for (const row of rows) {
  const key = row.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (unique.has(key)) fail(`el PDF contiene una fila municipal duplicada: ${row.name}.`);
  unique.set(key, row);
}
const counts = Object.fromEntries(Object.keys(expected).map((category) => [category, rows.filter((row) => row.category === category).length]));
console.log(JSON.stringify({ extractedRows: rows.length, counts, skippedCandidates: parsed.skippedCandidates, unmatchedCategoryLines: parsed.unmatchedCategoryLines }, null, 2));
for (const [category, count] of Object.entries(expected)) {
  if (counts[category] !== count) fail(`recuento ${category}: esperado ${count}, extraído ${counts[category] ?? 0}. No se publicará un catálogo incompleto.`);
}
if (rows.length !== 608) fail(`se esperaban 608 municipios y se extrajeron ${rows.length}.`);

const catalogue = {
  source,
  documentDate: "2025-07-16",
  pdfSha256,
  counts,
  total: rows.length,
  municipalities: rows.sort((a, b) => a.name.localeCompare(b.name, "ca")).map(({ name, category }) => ({ name, category })),
};
await writeFile(target, JSON.stringify(catalogue, null, 2) + "\n", "utf8");
console.log(JSON.stringify({ target, pdfSha256, total: catalogue.total, counts, samples: Object.fromEntries(Object.keys(expected).map((category) => [category, catalogue.municipalities.filter((row) => row.category === category).slice(0, 3)])) }, null, 2));
