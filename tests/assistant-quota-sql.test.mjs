import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("per-IP rejected requests do not consume global minute or daily quota", async () => {
  const migration = await readFile(new URL("../supabase/migrations/20261210090847_itprf_assistant_shared_quotas.sql", import.meta.url), "utf8");
  const ipGate = migration.indexOf("if v_ip_count > 8 then");
  const globalMinuteInsert = migration.indexOf("values ('global', 'global_minute'");
  const minuteGate = migration.indexOf("if v_global_minute_count > 40 then");
  const globalDayInsert = migration.indexOf("values ('global', 'global_day'");
  assert.ok(ipGate >= 0 && globalMinuteInsert > ipGate, "IP rejection must precede global minute upsert");
  assert.ok(minuteGate > globalMinuteInsert && globalDayInsert > minuteGate, "global minute rejection must precede daily upsert");
  assert.match(migration.slice(ipGate, globalMinuteInsert), /return false/);
  assert.match(migration.slice(minuteGate, globalDayInsert), /return false/);
  assert.match(migration, /return v_global_day_count <= 500/);
});

test("shared quota remains private and callable only by service_role", async () => {
  const migration = await readFile(new URL("../supabase/migrations/20261210090847_itprf_assistant_shared_quotas.sql", import.meta.url), "utf8");
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /revoke all on private\.itprf_assistant_rate_limits from public, anon, authenticated/i);
  assert.match(migration, /security definer[\s\S]*set search_path = ''/i);
  assert.match(migration, /revoke all on function public\.consume_itprf_assistant_quota\(text\) from public, anon, authenticated/i);
  assert.match(migration, /grant execute on function public\.consume_itprf_assistant_quota\(text\) to service_role/i);
});
