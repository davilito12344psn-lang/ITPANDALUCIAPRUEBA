import { BodyTooLargeError, hmacSha256Hex, readBodyWithinLimit, resolveRateLimitIdentity } from "../security.ts";

Deno.test("accepts a request body below the byte ceiling", async () => {
  const req = new Request("https://example.test", { method: "POST", body: '{"message":"hola"}' });
  const actual = await readBodyWithinLimit(req, 64);
  if (actual !== '{"message":"hola"}') throw new Error("Unexpected body");
});

Deno.test("rejects an oversized stream even when Content-Length is absent", async () => {
  const req = new Request("https://example.test", {
    method: "POST",
    body: new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode("x".repeat(128)));
        controller.close();
      }
    })
  });
  let rejected = false;
  try { await readBodyWithinLimit(req, 32); } catch (error) { rejected = error instanceof BodyTooLargeError; }
  if (!rejected) throw new Error("Oversized body accepted");
});

Deno.test("creates stable HMAC digests instead of storing raw IPs", async () => {
  const first = await hmacSha256Hex("test-secret", "192.0.2.1");
  const second = await hmacSha256Hex("test-secret", "192.0.2.1");
  if (first !== second || !/^[0-9a-f]{64}$/.test(first) || first.includes("192.0.2.1")) throw new Error("Invalid HMAC");
});

Deno.test("uses a unique fallback when the trusted proxy IP header is unavailable", () => {
  const first = resolveRateLimitIdentity(null, "request-one");
  const second = resolveRateLimitIdentity(null, "request-two");
  if (first === second || !first.startsWith("unavailable:")) throw new Error("Missing IP fallback is shared across visitors");
});

Deno.test("accepts only a bounded proxy IP value and falls back for malformed headers", () => {
  if (resolveRateLimitIdentity("192.0.2.10", "fallback") !== "192.0.2.10") throw new Error("Trusted IP was not retained");
  if (resolveRateLimitIdentity("not-an-ip", "fallback") !== "unavailable:fallback") throw new Error("Malformed IP was trusted");
});
