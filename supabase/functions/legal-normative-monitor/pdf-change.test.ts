import { classifyPdfSnapshot, shouldCreatePdfReviewEvent } from "./pdf-change.ts";

function expect(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) throw new Error(label + ": expected " + String(expected) + ", received " + String(actual));
}

Deno.test("primera captura PDF no se clasifica como reforma normativa", () => {
  expect(classifyPdfSnapshot(null, "abc"), "initial_capture", "clasificación inicial");
});

Deno.test("mismo hash binario no genera cambio", () => {
  expect(classifyPdfSnapshot("abc", "abc"), "unchanged_binary", "hash idéntico");
});

Deno.test("hash binario distinto queda como cambio no interpretado", () => {
  expect(classifyPdfSnapshot("abc", "def"), "binary_uninterpreted", "hash distinto");
});

Deno.test("deduplica cambios binarios dentro de 24 horas", () => {
  const now = new Date("2026-12-14T12:00:00Z");
  const events = [{ detected_at: "2026-12-14T01:00:00Z", source_metadata: { classification: "binary_uninterpreted" } }];
  expect(shouldCreatePdfReviewEvent(events, now), false, "evento reciente");
});

Deno.test("permite nueva revisión cuando la última alerta supera 24 horas", () => {
  const now = new Date("2026-12-15T02:00:00Z");
  const events = [{ detected_at: "2026-12-14T01:00:00Z", source_metadata: { classification: "binary_uninterpreted" } }];
  expect(shouldCreatePdfReviewEvent(events, now), true, "evento antiguo");
});

Deno.test("no confunde eventos de cambios textuales con revisiones PDF", () => {
  const now = new Date("2026-12-14T12:00:00Z");
  const events = [{ detected_at: "2026-12-14T11:00:00Z", source_metadata: { classification: "text_content_changed" } }];
  expect(shouldCreatePdfReviewEvent(events, now), true, "evento textual");
});
