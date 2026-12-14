import { normalizePdfText, extractPdfText, isPdfHeader } from "./pdf-text.ts";

function expect(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + String(expected) + ", received " + String(actual));
}

Deno.test("normaliza texto PDF sin alterar acentos ni signos", () => {
  expect(normalizePdfText("  Artículo  12  \n\n\n  Tipo: 7 % "), "Artículo 12\n\nTipo: 7 %", "normalización");
});

Deno.test("rechaza respuestas que no son PDF", async () => {
  let rejected = false;
  try {
    await extractPdfText(new TextEncoder().encode("not a pdf"));
  } catch {
    rejected = true;
  }
  expect(rejected, true, "cabecera PDF inválida");
});

Deno.test("rechaza PDF que supera el límite de tamaño antes de parsearlo", async () => {
  const bytes = new Uint8Array(4 * 1024 * 1024 + 1);
  bytes.set(new TextEncoder().encode("%PDF-"));
  let rejected = false;
  try {
    await extractPdfText(bytes);
  } catch (error) {
    rejected = error instanceof Error && error.message.includes("4 MB");
  }
  expect(rejected, true, "límite de tamaño");
});

Deno.test("detecta una página HTML anti-bot aunque la URL termine en .pdf", () => {
  const challenge = new TextEncoder().encode("<html><title>Verify you are human</title></html>");
  expect(isPdfHeader(challenge), false, "página anti-bot no es PDF");
});

Deno.test("reconoce la cabecera de un PDF real", () => {
  const header = new TextEncoder().encode("%PDF-1.7\\n");
  expect(isPdfHeader(header), true, "cabecera PDF");
});
