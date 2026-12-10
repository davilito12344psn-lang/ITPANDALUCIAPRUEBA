import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const MANIFEST_PATH = "versions/manifest.json";
const runGit = (args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const isSha = (value) => /^[0-9a-f]{40}$/i.test(value || "");

export function bumpSemver(version, kind = "patch") {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version || "");
  if (!match) throw new Error("Invalid semantic version: " + version);
  let [major, minor, patch] = match.slice(1).map(Number);
  if (kind === "major") { major += 1; minor = 0; patch = 0; }
  else if (kind === "minor") { minor += 1; patch = 0; }
  else if (kind === "patch") patch += 1;
  else throw new Error("Invalid version increment type: " + kind);
  return [major, minor, patch].join(".");
}

export function classifyBump(message = "") {
  if (/(^|\n)BREAKING CHANGE:/i.test(message) || /(?:^|\n)(?:feat|fix|refactor|perf|build|chore)(?:\([^)\n]+\))?!:/i.test(message)) return "major";
  if (/(?:^|\n)feat(?:\([^)\n]+\))?:/i.test(message)) return "minor";
  return "patch";
}

export function isBaselineRecovery(existing) {
  return Boolean(existing && !existing.source_path);
}

function sourceFilesUnder(prefix) {
  return runGit(["ls-tree", "-r", "--name-only", "HEAD", "--", prefix]).split("\n").filter(Boolean).sort();
}

function hashFiles(paths) {
  const hash = createHash("sha256");
  for (const path of [...paths].sort()) {
    hash.update(path, "utf8");
    hash.update("\0");
    hash.update(readFileSync(join(process.cwd(), path)));
    hash.update("\0");
  }
  return hash.digest("hex");
}

function isAppSource(path) {
  if (path.startsWith(".github/") || path.startsWith("scripts/") || path.startsWith("versions/") ||
      path.startsWith("supabase/") || path.startsWith("docs/")) return false;
  return /\.(?:html|css|m?js|ts|json|svg|webmanifest|png|jpe?g|webp|avif|woff2?)$/i.test(path);
}

export function isDatabaseMigration(path) {
  return path.startsWith("supabase/migrations/") && path.endsWith(".sql");
}

export function isPlatformConfig(path) {
  return path === "supabase/config.toml";
}

function selfTest() {
  assert.equal(bumpSemver("0.0.0", "patch"), "0.0.1");
  assert.equal(bumpSemver("1.2.9", "patch"), "1.2.10");
  assert.equal(bumpSemver("1.2.9", "minor"), "1.3.0");
  assert.equal(bumpSemver("1.2.9", "major"), "2.0.0");
  assert.equal(classifyBump("feat: add calculator"), "minor");
  assert.equal(classifyBump("fix: correct rounding"), "patch");
  assert.equal(classifyBump("feat!: change public API"), "major");
  assert.equal(classifyBump("refactor(core)!: replace interface"), "major");
  assert.equal(classifyBump("fix: safe\n\nBREAKING CHANGE: remove field"), "major");
  assert.equal(isBaselineRecovery({ version: "0.0.0", source_path: null }), true);
  assert.equal(isBaselineRecovery({ version: "0.0.0", source_path: "supabase/functions/x/index.ts" }), false);
  assert.equal(isAppSource("index.html"), true);
  assert.equal(isAppSource("helper.ts"), true);
  assert.equal(isAppSource("versions/manifest.json"), false);
  assert.equal(isAppSource("supabase/functions/example/index.ts"), false);
  assert.equal(isDatabaseMigration("supabase/migrations/001_schema.sql"), true);
  assert.equal(isDatabaseMigration("supabase/functions/example/index.ts"), false);
  assert.equal(isPlatformConfig("supabase/config.toml"), true);
  assert.equal(isPlatformConfig("supabase/functions/example/index.ts"), false);
  console.log("Automatic versioning self-test: 18 checks passed.");
}

function main() {
  if (process.argv.includes("--self-test")) return selfTest();
  if (!existsSync(MANIFEST_PATH)) throw new Error("Missing " + MANIFEST_PATH);
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  const head = runGit(["rev-parse", "HEAD"]);
  const before = process.env.GITHUB_EVENT_BEFORE || "";
  let changed = [];
  if (isSha(before) && before !== "0000000000000000000000000000000000000000") {
    try { changed = runGit(["diff", "--name-only", "--diff-filter=ACDMRTUXB", before, head]).split("\n").filter(Boolean); }
    catch { changed = []; }
  } else {
    try { changed = runGit(["diff", "--name-only", "--diff-filter=ACDMRTUXB", "HEAD^", "HEAD"]).split("\n").filter(Boolean); }
    catch { changed = runGit(["ls-tree", "-r", "--name-only", "HEAD"]).split("\n").filter(Boolean); }
  }

  const changedEngines = new Set();
  for (const path of changed) {
    const match = /^supabase\/functions\/([a-z][a-z0-9-]{2,63})\//.exec(path);
    if (match) changedEngines.add(match[1]);
  }
  const appChanged = changed.some(isAppSource);
  const databaseChanged = changed.some(isDatabaseMigration);
  const platformChanged = changed.some(isPlatformConfig);
  if (!changedEngines.size && !appChanged && !databaseChanged && !platformChanged) {
    console.log("No application or engine source changes detected. Versions remain unchanged.");
    return;
  }

  const commitMessage = runGit(["log", "-1", "--format=%B", "HEAD"]);
  const increment = classifyBump(commitMessage);
  const timestamp = new Date().toISOString();

  for (const key of [...changedEngines].sort()) {
    const path = "supabase/functions/" + key;
    const files = sourceFilesUnder(path);
    const previous = manifest.engines[key] || {
      display_name: key,
      version: "0.0.0",
      release_number: 0,
      status: "inventory_pending",
      source_path: path + "/index.ts"
    };
    const recoveredBaseline = isBaselineRecovery(manifest.engines[key]);
    if (!recoveredBaseline) {
      previous.version = bumpSemver(previous.version || "0.0.0", increment);
      previous.release_number = Number(previous.release_number || 0) + 1;
      previous.last_change = increment;
    }
    previous.source_path = previous.source_path || path + "/index.ts";
    previous.source_commit = head;
    previous.artifact_sha256 = hashFiles(files);
    previous.updated_at = timestamp;
    manifest.engines[key] = previous;
    console.log(key + ": " + previous.version + " (release #" + previous.release_number + ", " + (recoveredBaseline ? "source baseline recovered" : increment) + ")");
  }

  if (platformChanged) {
    const previous = manifest.platform || { version: "0.0.0", release_number: 0, status: "inventory_pending" };
    previous.version = bumpSemver(previous.version || "0.0.0", increment);
    previous.release_number = Number(previous.release_number || 0) + 1;
    previous.source_commit = head;
    previous.artifact_sha256 = hashFiles(["supabase/config.toml"]);
    previous.updated_at = timestamp;
    previous.last_change = increment;
    manifest.platform = previous;
    console.log("PLATFORM: " + previous.version + " (release #" + previous.release_number + ", " + increment + ")");
  }

  if (databaseChanged) {
    const previous = manifest.database || { version: "0.0.0", release_number: 0, status: "inventory_pending" };
    previous.version = bumpSemver(previous.version || "0.0.0", increment);
    previous.release_number = Number(previous.release_number || 0) + 1;
    previous.source_commit = head;
    previous.artifact_sha256 = hashFiles(runGit(["ls-tree", "-r", "--name-only", "HEAD", "--", "supabase/migrations"]).split("\n").filter((path) => path.endsWith(".sql")));
    previous.updated_at = timestamp;
    previous.last_change = increment;
    manifest.database = previous;
    console.log("DATABASE: " + previous.version + " (release #" + previous.release_number + ", " + increment + ")");
  }

  if (appChanged) {
    const previous = manifest.app || { version: "0.0.0", release_number: 0, status: "inventory_pending" };
    previous.version = bumpSemver(previous.version || "0.0.0", increment);
    previous.release_number = Number(previous.release_number || 0) + 1;
    previous.source_commit = head;
    previous.artifact_sha256 = hashFiles(runGit(["ls-tree", "-r", "--name-only", "HEAD"]).split("\n").filter(isAppSource));
    previous.updated_at = timestamp;
    previous.last_change = increment;
    manifest.app = previous;
    console.log("APP: " + previous.version + " (release #" + previous.release_number + ", " + increment + ")");
  }

  manifest.last_automation = { commit: head, increment, updated_at: timestamp, changed_files: changed.length };
  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");
}

main();
