export type PdfSnapshotClassification = "initial_capture" | "unchanged_binary" | "binary_uninterpreted";

export function classifyPdfSnapshot(previousHash: string | null, currentHash: string): PdfSnapshotClassification {
  if (!previousHash) return "initial_capture";
  return previousHash === currentHash ? "unchanged_binary" : "binary_uninterpreted";
}

export interface PdfReviewEvent {
  detected_at: string;
  source_metadata?: Record<string, unknown> | null;
}

export function shouldCreatePdfReviewEvent(events: PdfReviewEvent[], now: Date, windowMs = 24 * 60 * 60 * 1000): boolean {
  const cutoff = now.getTime() - windowMs;
  return !events.some((event) => {
    if (event.source_metadata?.classification !== "binary_uninterpreted") return false;
    const detectedAt = Date.parse(event.detected_at);
    return Number.isFinite(detectedAt) && detectedAt >= cutoff && detectedAt <= now.getTime();
  });
}
