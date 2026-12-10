import { readLimitedJsonObject } from "./read-limited-json.ts";

Deno.test("accepts a small JSON object", async () => {
  const req = new Request("https://example.test", { method: "POST", body: JSON.stringify({ action: "track" }) });
  const result = await readLimitedJsonObject(req, 1024);
  if (result.action !== "track") throw new Error("Request was not parsed");
});

Deno.test("rejects oversized streamed body", async () => {
  const req = new Request("https://example.test", { method: "POST", body: JSON.stringify({ action: "track", data: "x".repeat(200) }) });
  let rejected = false;
  try { await readLimitedJsonObject(req, 64); } catch (error) { rejected = error instanceof Error && error.message === "Request too large"; }
  if (!rejected) throw new Error("Oversized body was accepted");
});

Deno.test("rejects non-object JSON", async () => {
  const req = new Request("https://example.test", { method: "POST", body: "[]" });
  let rejected = false;
  try { await readLimitedJsonObject(req, 16); } catch (error) { rejected = error instanceof Error && error.message === "Invalid JSON object"; }
  if (!rejected) throw new Error("JSON array was accepted");
});
