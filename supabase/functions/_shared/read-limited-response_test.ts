import {
  readLimitedResponseText,
  ResponseBodyTooLargeError,
} from "./read-limited-response.ts";

Deno.test("lee una respuesta dentro del límite", async () => {
  const response = new Response("respuesta válida");
  const text = await readLimitedResponseText(response, 100);
  if (text !== "respuesta válida") throw new Error("No se conservó el contenido.");
});

Deno.test("rechaza Content-Length excesivo", async () => {
  const response = new Response("{}", { headers: { "content-length": "101" } });
  let rejected = false;
  try { await readLimitedResponseText(response, 100); }
  catch (error) { rejected = error instanceof ResponseBodyTooLargeError; }
  if (!rejected) throw new Error("Debió rechazar Content-Length.");
});

Deno.test("rechaza stream excesivo aunque no declare Content-Length", async () => {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode("x".repeat(120)));
      controller.close();
    },
  });
  const response = new Response(body);
  let rejected = false;
  try { await readLimitedResponseText(response, 100); }
  catch (error) { rejected = error instanceof ResponseBodyTooLargeError; }
  if (!rejected) throw new Error("Debió limitar los bytes reales.");
});

Deno.test("rechaza UTF-8 inválido", async () => {
  const response = new Response(new Uint8Array([0xff, 0xfe]));
  let rejected = false;
  try { await readLimitedResponseText(response, 100); }
  catch (error) { rejected = error instanceof TypeError; }
  if (!rejected) throw new Error("Debió rechazar UTF-8 inválido.");
});
