import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const versionPath = "IRPF-MODELO100-VERSION.txt";
const current = readFileSync(versionPath, "utf8").trim();
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current);
if (!match) throw new Error("IRPF-MODELO100-VERSION.txt debe contener MAJOR.MINOR.PATCH");
const lastVersionCommit = execFileSync("git", ["log", "-n", "1", "--format=%H", "--", versionPath], { encoding: "utf8" }).trim();
const pendingUpdates = Number(execFileSync("git", ["rev-list", "--count", lastVersionCommit + "..HEAD"], { encoding: "utf8" }).trim());
if (!Number.isInteger(pendingUpdates) || pendingUpdates <= 0) {
  process.stdout.write("No hay actualizaciones IRPF pendientes de versionar.\\n");
  process.exit(0);
}
const next = [match[1], match[2], String(Number(match[3]) + pendingUpdates)].join(".");

function replaceExactlyOne(path, pattern, replacement) {
  const source = readFileSync(path, "utf8");
  const globalPattern = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g");
  const matches = [...source.matchAll(globalPattern)];
  if (matches.length !== 1) {
    throw new Error(path + ": se esperaba una coincidencia para " + pattern + ", encontradas " + matches.length);
  }
  writeFileSync(path, source.replace(pattern, replacement));
}

replaceExactlyOne(
  "supabase/functions/premium-irpf-calculate/index.ts",
  /const ENGINE_VERSION="[^"]+";/,
  'const ENGINE_VERSION="' + next + '";'
);
replaceExactlyOne(
  "irpf-modelo100-server.js",
  /const EXPECTED_ENGINE_VERSION="[^"]+";/,
  'const EXPECTED_ENGINE_VERSION="' + next + '";'
);
replaceExactlyOne(
  "irpf-gratis.js",
  /const BASIC_ENGINE_VERSION="[^"]+";/,
  'const BASIC_ENGINE_VERSION="' + next + '";'
);
replaceExactlyOne(
  "irpf-premium.html",
  /id="premium-irpf-version">Motor IRPF Modelo 100 Premium v[^<]+<\/p>/,
  'id="premium-irpf-version">Motor IRPF Modelo 100 Premium v' + next + '</p>'
);
replaceExactlyOne(
  "irpf.html",
  /id="free-irpf-version">Motor IRPF Modelo 100 Básico v[^<]+<\/p>/,
  'id="free-irpf-version">Motor IRPF Modelo 100 Básico v' + next + '</p>'
);
replaceExactlyOne(
  "irpf-premium.html",
  /irpf-modelo100-server\.js\?v=[^"]+/,
  "irpf-modelo100-server.js?v=" + next
);
replaceExactlyOne(
  "irpf.html",
  /irpf-gratis\.js\?v=[^"]+/,
  "irpf-gratis.js?v=" + next
);
replaceExactlyOne(
  "IRPF-MODELO100-AUDITORIA.md",
  /Versión de los motores IRPF Básico\/Premium: .+/,
  "Versión de los motores IRPF Básico/Premium: " + next
);
writeFileSync(versionPath, next + "\n");
process.stdout.write("IRPF Modelo 100 version: " + current + " -> " + next + "\n");
