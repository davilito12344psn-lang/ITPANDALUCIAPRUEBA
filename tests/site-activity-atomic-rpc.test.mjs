import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("site activity uses the atomic database RPC, not a split count and insert", async () => {
  const endpoint = await readFile(new URL("../supabase/functions/site-activity/index.ts", import.meta.url), "utf8");
  assert.match(endpoint, /admin\.rpc\("record_site_activity_event"/);
  const trackBlock = endpoint.split('if (action === "track") {')[1]?.split('if (action !== "list")')[0] ?? "";
  assert.match(trackBlock, /admin\.rpc\("record_site_activity_event"/);
  assert.doesNotMatch(trackBlock, /count:\s*"exact"/);
  assert.doesNotMatch(trackBlock, /\.insert\(/);
  assert.match(endpoint, /error instanceof RequestBodyTooLargeError/);
  assert.match(trackBlock, /recorded !== true[\s\S]*429/);
  assert.match(trackBlock, /recordError[\s\S]*503/);
});

test("migration serializes each user and enforces the rolling quota inside the insert transaction", async () => {
  const migration = await readFile(new URL("../supabase/migrations/20261210093247_site_activity_atomic_rate_limit.sql", import.meta.url), "utf8");
  assert.match(migration, /pg_advisory_xact_lock/);
  assert.match(migration, /created_at >= v_now - interval '60 seconds'/);
  assert.match(migration, /if v_count >= 120 then\s+return false/);
  assert.match(migration, /security invoker/);
  assert.match(migration, /grant execute[\s\S]*to service_role/);
  assert.match(migration, /from public, anon, authenticated/);
});
