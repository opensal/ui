/** One cell. A spreadsheet runs a cell that starts with one of these signs, so they get a mark in front. */
const cell = (v: string | number) => { const s = typeof v === "number" ? String(v) : /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
export const csv = (rows: (string | number)[][]) => `${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`
