import { readLimitedJsonObject } from "./read-limited-json.ts";

Deno.test("accepts JSON object within byte limit", async () => {
  const req = new Request("https://example.test", { method: "POST", body: JSON.stringify({ text: "ok" }) });
  const result = await readLimitedJsonObject(req, 100);
  if (result.text !== "ok") throw new Error("JSON object was not parsed");
});

Deno.test("rejects declared content length above limit", async () => {
  const req = new Request("https://example.test", { method: "POST", headers: { "content-length": "20" }, body: "{}" });
  let rejected = false;
  try { await readLimitedJsonObject(req, 10); } catch (error) { rejected = error instanceof Error && error.message === "Request too large"; }
  if (!rejected) throw new Error("Oversized declared body was accepted");
});

Deno.test("rejects streamed body above limit without content length", async () => {
  const req = new Request("https://example.test", { method: "POST", body: JSON.stringify({ text: "this is too large" }) });
  let rejected = false;
  try { await readLimitedJsonObject(req, 8); } catch (error) { rejected = error instanceof Error && error.message === "Request too large"; }
  if (!rejected) throw new Error("Oversized streamed body was accepted");
});

Deno.test("rejects non-object JSON", async () => {
  const req = new Request("https://example.test", { method: "POST", body: "[]" });
  let rejected = false;
  try { await readLimitedJsonObject(req, 10); } catch (error) { rejected = error instanceof Error && error.message === "Invalid JSON object"; }
  if (!rejected) throw new Error("JSON array was accepted");
});
