// A small writer for plain papers, so an invoice can be saved without another library. It uses Helvetica, which every reader has.
type Item = { text: string; x: number; y: number; size?: number; bold?: boolean; /** The text ends at `x`. Only for amounts and dates. */ end?: boolean }
const WIDE: Record<string, number> = { " ": 278, ",": 278, ".": 278, "-": 333, ":": 278, "/": 278, i: 222, l: 222, j: 222, I: 278, t: 278, f: 278, r: 333, c: 500, v: 500, m: 833, w: 722, o: 556, n: 556, e: 556, b: 556 }
const width = (s: string, size: number, bold?: boolean) => ([...s].reduce((t, c) => t + (WIDE[c] ?? (/[A-Z]/.test(c) ? 690 : /[a-z]/.test(c) ? 510 : 556)), 0) / 1000) * size * (bold ? 1.03 : 1)
/** Letters that Helvetica doesn't have become a question mark. */
const escape = (s: string) => [...s.replace(/[−–—]/g, "-").replace(/[“”]/g, '"').replace(/[‘’]/g, "'")].map((c) => (c === "(" || c === ")" || c === "\\" ? `\\${c}` : c.charCodeAt(0) < 32 ? " " : c.charCodeAt(0) < 256 ? c : "?")).join("")
/** Cuts a line that is too long for the paper. */
export function fold(s: string, size: number, wide: number) { const out: string[] = []; for (const part of s.split("\n")) { let line = ""; for (const w of part.split(" ")) { if (line && width(`${line} ${w}`, size) > wide) { out.push(line); line = w } else line = line ? `${line} ${w}` : w } out.push(line) } return out }
/** Pages of words and lines, measured in points from the top left of a US Letter page. */
export function pdf(title: string, pages: { items: Item[]; rules: number[] }[]) {
  const parts: string[] = [], put = (s: string) => parts.push(s), n = pages.length
  put("<< /Type /Catalog /Pages 2 0 R >>"); put(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${5 + i * 2} 0 R`).join(" ")}] >>`)
  for (const f of ["Helvetica", "Helvetica-Bold"]) put(`<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`)
  pages.forEach((p, i) => {
    const body = [...p.rules.map((y) => `0.86 G 54 ${792 - y} m 558 ${792 - y} l S`), ...p.items.map((t) => { const size = t.size ?? 10.5; return `BT /F${t.bold ? 2 : 1} ${size} Tf ${(t.end ? t.x - width(t.text, size, t.bold) : t.x).toFixed(1)} ${792 - t.y} Td (${escape(t.text)}) Tj ET` })].join("\n")
    put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`); put(`<< /Length ${Buffer.byteLength(body, "latin1")} >>\nstream\n${body}\nendstream`)
  })
  put(`<< /Title (${escape(title)}) >>`)
  let out = "%PDF-1.4\n"; const at = parts.map((p, i) => { const o = out.length; out += `${i + 1} 0 obj\n${p}\nendobj\n`; return o }), start = out.length
  out += `xref\n0 ${parts.length + 1}\n0000000000 65535 f \n${at.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${parts.length + 1} /Root 1 0 R /Info ${parts.length} 0 R >>\nstartxref\n${start}\n%%EOF\n`
  return Buffer.from(out, "latin1")
}
