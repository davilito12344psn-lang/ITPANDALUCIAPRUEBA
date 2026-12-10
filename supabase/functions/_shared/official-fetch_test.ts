import { assertEquals, assertRejects } from "jsr:@std/assert";
import { fetchOfficialText } from "./official-fetch.ts";

Deno.test("rejects non-allowlisted and non-HTTPS URLs before network access", async () => {
  await assertRejects(() => fetchOfficialText("http://example.com", ["example.com"], { maxBytes: 100, timeoutMs: 1000 }));
  await assertRejects(() => fetchOfficialText("https://evil.example", ["boe.es"], { maxBytes: 100, timeoutMs: 1000 }));
});
Deno.test("rejects oversized declared response", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response("x".repeat(20), { headers: { "content-length": "20" } });
  try {
    await assertRejects(() => fetchOfficialText("https://www.boe.es/a", ["www.boe.es"], { maxBytes: 10, timeoutMs: 1000 }));
  } finally { globalThis.fetch = original; }
});
Deno.test("rejects oversized streamed response without content length", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response(new ReadableStream({
    start(controller) { controller.enqueue(new TextEncoder().encode("123456")); controller.close(); }
  }));
  try {
    await assertRejects(() => fetchOfficialText("https://www.boe.es/a", ["www.boe.es"], { maxBytes: 5, timeoutMs: 1000 }));
  } finally { globalThis.fetch = original; }
});
Deno.test("accepts bounded official response and disables redirects", async () => {
  const original = globalThis.fetch;
  let redirect = "";
  globalThis.fetch = async (_input, init) => { redirect = String(init?.redirect); return new Response("ok"); };
  try {
    const result = await fetchOfficialText("https://www.boe.es/a", ["www.boe.es"], { maxBytes: 10, timeoutMs: 1000 });
    assertEquals(result.text, "ok");
    assertEquals(redirect, "error");
  } finally { globalThis.fetch = original; }
});

Deno.test("returns an explicitly allowed 404 even when the response has no body", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response(null, { status: 404 });
  try {
    const result = await fetchOfficialText("https://www.boe.es/a", ["www.boe.es"], {
      maxBytes: 10, timeoutMs: 1000, allowedStatuses: [404],
    });
    assertEquals(result.response.status, 404);
    assertEquals(result.text, "");
  } finally { globalThis.fetch = original; }
});
