import {
  readLimitedJson,
  readLimitedJsonObject,
  RequestBodyTooLargeError,
} from "./read-limited-json.ts";

Deno.test("accepts a bounded JSON object", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action: "track", message: "hola" }),
  });
  const result = await readLimitedJson(request, 1024);
  if (result.action !== "track" || result.message !== "hola") throw new Error("JSON object was not parsed");
});

Deno.test("rejects Content-Length above the byte limit", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    headers: { "content-length": "101" },
    body: "{}",
  });
  let rejected = false;
  try { await readLimitedJson(request, 100); }
  catch (error) { rejected = error instanceof RequestBodyTooLargeError; }
  if (!rejected) throw new Error("Oversized Content-Length was accepted");
});

Deno.test("rejects a streamed body above the byte limit without Content-Length", async () => {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"x":"' + "a".repeat(120) + '"}'));
      controller.close();
    },
  });
  const request = new Request("https://example.test", { method: "POST", body });
  let rejected = false;
  try { await readLimitedJson(request, 100); }
  catch (error) { rejected = error instanceof RequestBodyTooLargeError; }
  if (!rejected) throw new Error("Oversized stream was accepted");
});

Deno.test("rejects JSON arrays", async () => {
  const request = new Request("https://example.test", { method: "POST", body: "[]" });
  let rejected = false;
  try { await readLimitedJson(request, 100); }
  catch (error) { rejected = error instanceof SyntaxError; }
  if (!rejected) throw new Error("JSON array was accepted");
});

Deno.test("rejects invalid UTF-8", async () => {
  const request = new Request("https://example.test", { method: "POST", body: new Uint8Array([0xff, 0xfe]) });
  let rejected = false;
  try { await readLimitedJson(request, 100); }
  catch (error) { rejected = error instanceof TypeError; }
  if (!rejected) throw new Error("Invalid UTF-8 was accepted");
});

Deno.test("site activity object-reader alias uses the same bounded parser", async () => {
  const request = new Request("https://example.test", { method: "POST", body: JSON.stringify({ action: "track" }) });
  const result = await readLimitedJsonObject(request, 1024);
  if (result.action !== "track") throw new Error("Site activity object reader failed");
});
