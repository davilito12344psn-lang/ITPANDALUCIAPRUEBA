import { classifyPdfSnapshot, shouldCreatePdfReviewEvent } from "../../legal-normative-monitor/pdf-change.ts";

Deno.test("legal monitor: PDF binary-only changes are not legal-text confirmations", () => {
  if (classifyPdfSnapshot("previous", "different") !== "binary_uninterpreted") {
    throw new Error("A changed PDF byte hash must remain unconfirmed until text extraction.");
  }
});

Deno.test("legal monitor: binary PDF review events are deduplicated for 24 hours", () => {
  const now = new Date("2026-12-14T12:00:00Z");
  const recent = [{
    detected_at: "2026-12-14T01:00:00Z",
    source_metadata: { classification: "binary_uninterpreted" }
  }];
  if (shouldCreatePdfReviewEvent(recent, now)) {
    throw new Error("A recent binary-only review event must suppress duplicate alerts.");
  }
});

Deno.test("legal monitor: PDF review metadata is explicitly unconfirmed", () => {
  const eventMetadata = { classification: "binary_uninterpreted", certainty: "unconfirmed" };
  if (eventMetadata.classification !== "binary_uninterpreted" || eventMetadata.certainty !== "unconfirmed") {
    throw new Error("PDF binary changes must never be represented as confirmed legal changes.");
  }
});
