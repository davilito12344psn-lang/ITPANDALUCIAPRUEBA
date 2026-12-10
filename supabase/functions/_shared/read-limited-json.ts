export class RequestBodyTooLargeError extends Error {
  constructor() {
    super("La solicitud es demasiado grande.");
    this.name = "RequestBodyTooLargeError";
  }
}

export async function readLimitedJson(
  request: Request,
  maxBytes: number,
): Promise<Record<string, unknown>> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1) {
    throw new TypeError("maxBytes debe ser un entero positivo.");
  }

  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    if (!/^\d+$/.test(declaredLength)) {
      throw new SyntaxError("Content-Length no válido.");
    }
    if (Number(declaredLength) > maxBytes) {
      throw new RequestBodyTooLargeError();
    }
  }

  if (!request.body) throw new SyntaxError("Cuerpo JSON requerido.");

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new RequestBodyTooLargeError();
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

  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  const parsed: unknown = JSON.parse(text);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new SyntaxError("El cuerpo debe ser un objeto JSON.");
  }
  return parsed as Record<string, unknown>;
}

/** Backwards-compatible name for the site-activity object reader. */
export async function readLimitedJsonObject(
  request: Request,
  maxBytes: number,
): Promise<Record<string, unknown>> {
  return readLimitedJson(request, maxBytes);
}
