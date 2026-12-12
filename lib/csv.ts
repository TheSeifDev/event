const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
const CSV_QUOTE_RE = /[",\r\n]/;

/** Neutralizes spreadsheet formula injection and escapes RFC 4180 CSV cells. */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";

  let raw = value instanceof Date ? value.toISOString() : String(value);
  if (FORMULA_PREFIX_RE.test(raw) || FORMULA_PREFIX_RE.test(raw.trimStart())) {
    raw = `'${raw}`;
  }

  if (CSV_QUOTE_RE.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }

  return raw;
}

export function formatCsvRow(cells: unknown[]): string {
  return `${cells.map(escapeCsvCell).join(",")}\r\n`;
}

/** Streams UTF-8 BOM + CSV header + batched rows safely over a Web ReadableStream. */
export function createCsvStream<T>(
  headers: string[],
  fetchBatch: (offset: number, batchSize: number) => Promise<T[]>,
  mapRow: (row: T) => unknown[],
  batchSize = 500,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let offset = 0;
  let sentHeader = false;

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (!sentHeader) {
        sentHeader = true;
        controller.enqueue(encoder.encode(`\uFEFF${formatCsvRow(headers)}`));
      }

      const rows = await fetchBatch(offset, batchSize);
      if (rows.length > 0) {
        const chunk = rows.map((row) => formatCsvRow(mapRow(row))).join("");
        controller.enqueue(encoder.encode(chunk));
        offset += rows.length;
      }

      if (rows.length < batchSize) {
        controller.close();
      }
    },
  });
}
