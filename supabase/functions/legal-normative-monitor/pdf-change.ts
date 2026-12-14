export type PdfSnapshotClassification =
  | "initial_capture"
  | "unchanged_binary"
  | "binary_uninterpreted"
  | "text_baseline_migration"
  | "text_unchanged"
  | "text_changed"
  | "text_unavailable";

export function classifyPdfSnapshot(
  previousHash: string | null,
  currentHash: string,
  hasSelectableText: boolean,
  previousFormat: string | null,
): PdfSnapshotClassification {
  if (!hasSelectableText) {
    if (!previousHash) return "initial_capture";
    return previousHash === currentHash ? "unchanged_binary" : "binary_uninterpreted";
  }
  if (!previousHash) return "initial_capture";
  if (previousFormat !== "pdf_text") return "text_baseline_migration";
  return previousHash === currentHash ? "text_unchanged" : "text_changed";
}

export interface PdfReviewEvent {
  detected_at: string;
  source_metadata?: Record<string, unknown> | null;
}

export function shouldCreatePdfReviewEvent(events: PdfReviewEvent[], now: Date, windowMs = 24 * 60 * 60 * 1000): boolean {
  const cutoff = now.getTime() - windowMs;
  return !events.some((event) => {
    const classification = event.source_metadata?.classification;
    if (classification !== "binary_uninterpreted" && classification !== "text_changed") return false;
    const detectedAt = Date.parse(event.detected_at);
    return Number.isFinite(detectedAt) && detectedAt >= cutoff && detectedAt <= now.getTime();
  });
}
