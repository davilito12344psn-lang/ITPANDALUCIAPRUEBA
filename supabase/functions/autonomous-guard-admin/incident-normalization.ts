export type IncidentInput = Record<string, unknown>;

export function normalizeIncidentRows<T extends IncidentInput>(
  rows: T[],
): Array<T & { cause: string; correction: string }> {
  return rows.map((row) => ({
    ...row,
    cause: typeof row.cause === "string" && row.cause.trim().length > 0
      ? row.cause.trim()
      : "No documentada; pendiente de diagnóstico.",
    correction: typeof row.correction === "string" && row.correction.trim().length > 0
      ? row.correction.trim()
      : "No consta una corrección aplicada; pendiente de validación.",
  }));
}
