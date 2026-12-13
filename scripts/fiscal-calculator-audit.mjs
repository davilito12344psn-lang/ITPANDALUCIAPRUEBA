import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
const root = process.cwd();
const entries = await readdir(join(root, "supabase/functions"), { withFileTypes: true });
const calculators = entries.filter(e => e.isDirectory() && e.name.startsWith("premium-")).map(e => e.name).sort();
const rows = [];
for (const name of calculators) {
  const tests = [];
  const walk = async (p) => { for (const e of await readdir(p, { withFileTypes: true })) { const full = join(p, e.name); if (e.isDirectory()) await walk(full); else if (/\.(test|spec)\.(ts|js|mjs)$/.test(e.name)) tests.push(full.slice(root.length + 1)); } };
  await walk(join(root, "supabase/functions", name));
  rows.push({ name, tests });
}
const missing = rows.filter(x => x.tests.length === 0);
const lines = ["# Informe automático de auditoría fiscal de calculadoras", "", "- Fecha UTC: " + new Date().toISOString(), "- Motores Premium inventariados: " + rows.length, "- Motores con pruebas locales específicas: " + (rows.length - missing.length), "- Motores sin pruebas específicas localizadas: " + missing.length, "", "> Este control comprueba cobertura técnica y ejecutabilidad de pruebas. No certifica por sí solo la corrección jurídica de tipos, reducciones, bonificaciones, límites, plazos o reglas territoriales. Los cambios fiscales requieren fuente oficial vigente, fecha de entrada en vigor, pruebas de contraste y revisión antes de desplegar.", "", "| Motor | Pruebas específicas | Estado |", "|---|---:|---|", ...rows.map(x => "| `" + x.name + "` | " + x.tests.length + " | " + (x.tests.length ? "Con pruebas localizadas" : "FALTA crear pruebas") + " |"), "", "## Archivos de prueba encontrados", ...rows.flatMap(x => x.tests.map(t => "- `" + t + "`")), "", "## Criterio de corrección", "1. No alterar fórmulas fiscales por heurística ni por diferencias detectadas sin identificar la norma aplicable.", "2. Para cada cambio registrar norma, artículo, publicación oficial, fecha de vigencia, territorio, ejercicio y supuesto.", "3. Añadir casos de prueba de frontera y ejemplos contrastados con documentación oficial.", "4. Bloquear la regla cuando falte evidencia suficiente; no extrapolar ejercicios ni comunidades.", "5. Proponer cambios en rama/PR; no desplegar ni fusionar automáticamente motores fiscales.", ""];
const report = lines.join("\n");
await writeFile(join(root, "fiscal-audit-report.md"), report);
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, report);
console.log(report);
if (missing.length) console.log("::warning::" + missing.length + " motores Premium no tienen pruebas específicas localizadas.");