const OFFICIAL_PAGE_HOSTS = new Set([
  "sede.agenciatributaria.gob.es",
  "www.hacienda.gob.es",
  "www.boe.es",
]);

export function assertOfficialPageUrl(raw: string): URL {
  if (typeof raw !== "string" || raw.length < 10 || raw.length > 2048) throw new Error("Official page URL rejected");
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error("Official page URL rejected"); }
  if (url.protocol !== "https:" || url.username || url.password || url.port || !OFFICIAL_PAGE_HOSTS.has(url.hostname.toLowerCase())) {
    throw new Error("Official page host or URL scheme is not allowlisted");
  }
  url.hash = "";
  return url;
}

export async function fetchOfficialPage(raw: string): Promise<Response> {
  let target = assertOfficialPageUrl(raw);
  for (let redirects = 0; redirects <= 3; redirects++) {
    const response = await fetch(target, {
      headers: { "User-Agent": "ITPRF-Andalucia-OfficialTaxPageMonitor/2.0", "Accept": "text/html,application/xhtml+xml", "Cache-Control": "no-cache" },
      signal: AbortSignal.timeout(15000),
      redirect: "manual",
    });
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    const location = response.headers.get("location");
    await response.body?.cancel();
    if (!location || redirects === 3) throw new Error("Official page redirect rejected");
    target = assertOfficialPageUrl(new URL(location, target).toString());
  }
  throw new Error("Official page redirect limit exceeded");
}

export async function readLimitedText(response: Response, maxBytes = 8 * 1024 * 1024): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader(), chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); throw new Error("Official page response exceeds size limit"); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder().decode(bytes);
}

export async function discardRequestLimited(req: Request, maxBytes = 1024): Promise<void> {
  const declared = Number(req.headers.get("content-length") || 0);
  if (Number.isFinite(declared) && declared > maxBytes) throw new Error("Request body too large");
  if (!req.body) return;
  const reader = req.body.getReader();
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); throw new Error("Request body too large"); }
    }
  } finally { reader.releaseLock(); }
}
