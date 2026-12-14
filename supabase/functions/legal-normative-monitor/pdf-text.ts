import { getDocument } from "npm:pdfjs-dist@4.10.38/legacy/build/pdf.mjs";

export const PDF_MAX_BYTES = 4 * 1024 * 1024;
export const PDF_MAX_PAGES = 40;
export const PDF_MAX_TEXT_CHARS = 50_000;

export interface PdfTextExtraction {
  text: string;
  pages: number;
  hasSelectableText: boolean;
}

export function isPdfHeader(bytes: Uint8Array): boolean {
  return bytes.byteLength >= 8 && new TextDecoder().decode(bytes.subarray(0, 5)) === "%PDF-";
}

export function normalizePdfText(value: string): string {
  return value
    .normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractPdfText(bytes: Uint8Array): Promise<PdfTextExtraction> {
  if (!isPdfHeader(bytes)) {
    throw new Error("La respuesta no contiene una cabecera PDF válida.");
  }
  if (bytes.byteLength > PDF_MAX_BYTES) {
    throw new Error("El PDF supera el límite seguro de 4 MB.");
  }

  const pdf = await getDocument({
    data: bytes,
    isEvalSupported: false,
    useSystemFonts: true,
  }).promise;

  try {
    if (pdf.numPages < 1 || pdf.numPages > PDF_MAX_PAGES) {
      throw new Error("El PDF supera el límite de 40 páginas por extracción.");
    }
    const pages: string[] = [];
    let length = 0;
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item: any) => typeof item.str === "string" ? item.str : "")
        .join(" ");
      const remaining = PDF_MAX_TEXT_CHARS - length;
      if (remaining <= 0) break;
      const clipped = pageText.slice(0, remaining);
      pages.push(clipped);
      length += clipped.length;
    }
    const text = normalizePdfText(pages.join("\n\n")).slice(0, PDF_MAX_TEXT_CHARS);
    return { text, pages: pdf.numPages, hasSelectableText: text.length >= 80 };
  } finally {
    await pdf.destroy();
  }
}
