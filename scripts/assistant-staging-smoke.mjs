import { readFileSync } from "node:fs";

const endpoint = `${process.env.STAGING_SUPABASE_URL}/functions/v1/itprf-site-assistant`;
const origin = "https://davilito12344psn-lang.github.io";
const source = readFileSync("supabase/functions/itprf-site-assistant/index.ts", "utf8");
const key = source.match(/const PUBLISHABLE_KEY = "([^"]+)"/)?.[1];
if (!process.env.STAGING_SUPABASE_URL || !key) throw new Error("Missing staging URL or publishable key declaration.");

async function request(name, init, expected) {
  const response = await fetch(endpoint, init);
  const text = await response.text();
  if (response.status !== expected) {
    throw new Error(`${name}: expected HTTP ${expected}, received ${response.status}; response=${text.slice(0, 300)}`);
  }
  return { response, text };
}

const preflight = await request("CORS preflight", {
  method: "OPTIONS",
  headers: { Origin: origin, "Access-Control-Request-Method": "POST" }
}, 200);
if (preflight.response.headers.get("access-control-allow-origin") !== origin) {
  throw new Error("CORS preflight did not return the configured origin.");
}

await request("reject foreign Origin", {
  method: "POST",
  headers: { Origin: "https://invalid.example", apikey: key, "Content-Type": "application/json" },
  body: JSON.stringify({ message: "hola" })
}, 403);

await request("reject invalid publishable key", {
  method: "POST",
  headers: { Origin: origin, apikey: "invalid-public-key", "Content-Type": "application/json" },
  body: JSON.stringify({ message: "hola" })
}, 401);

const local = await request("local FAQ without paid AI", {
  method: "POST",
  headers: { Origin: origin, apikey: key, "Content-Type": "application/json" },
  body: JSON.stringify({ message: "hola" })
}, 200);
const payload = JSON.parse(local.text);
if (payload.mode !== "local" || typeof payload.answer !== "string" || !payload.answer.includes("ITPRF Andalucía")) {
  throw new Error("FAQ smoke test did not return the expected local assistant response.");
}

await request("reject oversized streamed body", {
  method: "POST",
  headers: { Origin: origin, apikey: key, "Content-Type": "application/json" },
  body: JSON.stringify({ message: "x".repeat(17000) })
}, 413);

console.log("STAGING HTTP SMOKE PASSED: CORS, Origin rejection, public-key rejection, local FAQ, and 16 KiB body limit. No OpenAI request was made.");
