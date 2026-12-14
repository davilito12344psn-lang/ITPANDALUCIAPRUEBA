import { classifyPdfSnapshot, shouldCreatePdfReviewEvent } from "./pdf-change.ts";

function expect(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + String(expected) + ", received " + String(actual));
}

Deno.test("primera captura PDF no se clasifica como reforma normativa", () => {
  expect(classifyPdfSnapshot(null, "abc", true, null), "initial_capture", "captura inicial");
});

Deno.test("PDF sin texto seleccionable queda pendiente de revisión binaria", () => {
  expect(classifyPdfSnapshot("abc", "def", false, "pdf_binary"), "binary_uninterpreted", "PDF sin texto");
});

Deno.test("PDF binario idéntico no genera cambio", () => {
  expect(classifyPdfSnapshot("abc", "abc", false, "pdf_binary"), "unchanged_binary", "hash idéntico");
});

Deno.test("primera extracción de texto migra la línea base binaria sin alerta", () => {
  expect(classifyPdfSnapshot("binary-hash", "text-hash", true, "pdf_binary"), "text_baseline_migration", "migración de línea base");
});

Deno.test("texto PDF idéntico no genera cambio", () => {
  expect(classifyPdfSnapshot("text-hash", "text-hash", true, "pdf_text"), "text_unchanged", "texto idéntico");
});

Deno.test("texto PDF diferente crea revisión jurídica, no reforma automática", () => {
  expect(classifyPdfSnapshot("old-text", "new-text", true, "pdf_text"), "text_changed", "texto diferente");
});

Deno.test("deduplica alertas de cambios dentro de 24 horas", () => {
  const now = new Date("2026-12-14T12:00:00Z");
  const events = [{ detected_at: "2026-12-14T01:00:00Z", source_metadata: { classification: "text_changed" } }];
  expect(shouldCreatePdfReviewEvent(events, now), false, "evento reciente");
});

Deno.test("permite nueva revisión cuando la última alerta supera 24 horas", () => {
  const now = new Date("2026-12-15T02:00:00Z");
  const events = [{ detected_at: "2026-12-14T01:00:00Z", source_metadata: { classification: "binary_uninterpreted" } }];
  expect(shouldCreatePdfReviewEvent(events, now), true, "evento antiguo");
});

Deno.test("no confunde eventos de cambios HTML/XML con revisiones PDF", () => {
  const now = new Date("2026-12-14T12:00:00Z");
  const events = [{ detected_at: "2026-12-14T11:00:00Z", source_metadata: { classification: "text_content_changed" } }];
  expect(shouldCreatePdfReviewEvent(events, now), true, "evento textual");
});
