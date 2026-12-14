import { assertEquals } from "jsr:@std/assert";
import { classifyPdfSnapshot, shouldCreatePdfReviewEvent } from "./pdf-change.ts";

Deno.test("primera captura PDF no se clasifica como reforma normativa", () => {
  assertEquals(classifyPdfSnapshot(null, "abc"), "initial_capture");
});

Deno.test("mismo hash binario no genera cambio", () => {
  assertEquals(classifyPdfSnapshot("abc", "abc"), "unchanged_binary");
});

Deno.test("hash binario distinto queda como cambio no interpretado", () => {
  assertEquals(classifyPdfSnapshot("abc", "def"), "binary_uninterpreted");
});

Deno.test("deduplica cambios binarios dentro de 24 horas", () => {
  const now = new Date("2026-12-14T12:00:00Z");
  const events = [{ detected_at: "2026-12-14T01:00:00Z", source_metadata: { classification: "binary_uninterpreted" } }];
  assertEquals(shouldCreatePdfReviewEvent(events, now), false);
});

Deno.test("permite nueva revisión cuando la última alerta supera 24 horas", () => {
  const now = new Date("2026-12-15T02:00:00Z");
  const events = [{ detected_at: "2026-12-14T01:00:00Z", source_metadata: { classification: "binary_uninterpreted" } }];
  assertEquals(shouldCreatePdfReviewEvent(events, now), true);
});

Deno.test("no confunde eventos de cambios textuales con revisiones PDF", () => {
  const now = new Date("2026-12-14T12:00:00Z");
  const events = [{ detected_at: "2026-12-14T11:00:00Z", source_metadata: { classification: "text_content_changed" } }];
  assertEquals(shouldCreatePdfReviewEvent(events, now), true);
});
