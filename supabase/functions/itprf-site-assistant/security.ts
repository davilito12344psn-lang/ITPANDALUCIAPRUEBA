export class BodyTooLargeError extends Error {
  constructor() {
    super("Request body exceeds configured limit");
    this.name = "BodyTooLargeError";
  }
}

export async function readBodyWithinLimit(req: Request | Response, maxBytes: number): Promise<string> {
  const declared = Number(req.headers.get("content-length") || 0);
  if (Number.isFinite(declared) && declared > maxBytes) throw new BodyTooLargeError();
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch { /* The size rejection remains authoritative. */ }
        throw new BodyTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export async function hmacSha256Hex(secret: string, value: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Uses only the trusted Cloudflare client-IP header. If it is absent or malformed,
 * generate a per-request fallback so unrelated visitors never share one "unknown"
 * bucket. Global quotas remain active in that case; per-IP limiting is unavailable.
 */
export function resolveRateLimitIdentity(cfConnectingIp: string | null, fallbackId: string): string {
  const candidate = cfConnectingIp?.trim() ?? "";
  return candidate && candidate.length <= 80 && /^[0-9a-fA-F:.]+$/.test(candidate)
    ? candidate
    : "unavailable:" + fallbackId;
}
