// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T08:40Z | Version: 1
// CSV as the migration inventory stores it (engineering/migration/*.csv, F-005): comma-separated,
// double-quoted where needed, LF line endings. Read and written here only, so a file rewritten by
// a script differs from the original only where a value changed. Pure.

/** A CSV file as rows of fields: commas, double-quoted fields and doubled quotes. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      if (row.some((f) => f !== '')) rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  row.push(field)
  if (row.some((f) => f !== '')) rows.push(row)
  return rows
}

const quote = (field: string) =>
  /[",\r\n]/.test(field) || field !== field.trim() ? `"${field.replace(/"/g, '""')}"` : field

/** Rows back to CSV text, quoting only the fields that need it, ending with a line break. */
export function formatCsv(rows: string[][]): string {
  return rows.map((r) => r.map(quote).join(',')).join('\n') + '\n'
}

/** The rows as records keyed by the header. */
export function records(text: string): { header: string[]; rows: Record<string, string>[] } {
  const [header = [], ...rows] = parseCsv(text)
  return {
    header,
    rows: rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? '']))),
  }
}
