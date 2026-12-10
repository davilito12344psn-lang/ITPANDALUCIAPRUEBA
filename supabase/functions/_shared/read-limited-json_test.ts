import {
  readLimitedJson,
  RequestBodyTooLargeError,
} from "./read-limited-json.ts";

Deno.test("acepta objeto JSON dentro del límite", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "hola" }),
  });
  const result = await readLimitedJson(request, 100);
  if (result.message !== "hola") throw new Error("No se conservó el JSON.");
});

Deno.test("rechaza Content-Length superior al límite", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    headers: { "content-length": "101" },
    body: "{}",
  });
  let rejected = false;
  try { await readLimitedJson(request, 100); }
  catch (error) { rejected = error instanceof RequestBodyTooLargeError; }
  if (!rejected) throw new Error("Debió rechazar Content-Length.");
});

Deno.test("rechaza un stream grande sin Content-Length", async () => {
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
  if (!rejected) throw new Error("Debió limitar el tamaño real del stream.");
});

Deno.test("rechaza arrays JSON", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    body: "[]",
  });
  let rejected = false;
  try { await readLimitedJson(request, 100); }
  catch (error) { rejected = error instanceof SyntaxError; }
  if (!rejected) throw new Error("Debió rechazar arrays.");
});

Deno.test("rechaza UTF-8 inválido", async () => {
  const request = new Request("https://example.test", {
    method: "POST",
    body: new Uint8Array([0xff, 0xfe]),
  });
  let rejected = false;
  try { await readLimitedJson(request, 100); }
  catch (error) { rejected = error instanceof TypeError; }
  if (!rejected) throw new Error("Debió rechazar UTF-8 inválido.");
});
