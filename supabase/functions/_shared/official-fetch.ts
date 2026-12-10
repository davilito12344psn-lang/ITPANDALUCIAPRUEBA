export class OfficialFetchError extends Error {
  constructor(message: string) { super(message); this.name = "OfficialFetchError"; }
}

export async function fetchOfficialText(
  input: string,
  allowedHosts: readonly string[],
  options: { maxBytes: number; timeoutMs: number; headers?: HeadersInit; allowedStatuses?: readonly number[] },
): Promise<{ response: Response; text: string }> {
  let url: URL;
  try { url = new URL(input); } catch { throw new OfficialFetchError("Invalid source URL"); }
  if (url.protocol !== "https:" || url.username || url.password || url.port ||
      !allowedHosts.includes(url.hostname.toLowerCase())) {
    throw new OfficialFetchError("Source URL is not on the HTTPS allowlist");
  }
  const response = await fetch(url.toString(), {
    method: "GET",
    redirect: "error",
    headers: options.headers,
    signal: AbortSignal.timeout(options.timeoutMs),
  });
  if (!response.ok && !options.allowedStatuses?.includes(response.status)) throw new OfficialFetchError("HTTP " + response.status);
  // Some official endpoints legitimately return 404 with no body (e.g. BOE days without publication).
  // Return the allowed status immediately so callers can handle it without a false empty-body error.
  if (options.allowedStatuses?.includes(response.status) && !response.body) return { response, text: "" };
  const declared = Number(response.headers.get("content-length") || 0);
  if (declared > options.maxBytes) {
    await response.body?.cancel();
    throw new OfficialFetchError("Official source response exceeds byte limit");
  }
  if (!response.body) throw new OfficialFetchError("Official source returned an empty body");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > options.maxBytes) {
        await reader.cancel();
        throw new OfficialFetchError("Official source response exceeds byte limit");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  let text: string;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { throw new OfficialFetchError("Official source is not valid UTF-8"); }
  return { response, text };
}
