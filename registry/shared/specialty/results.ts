// A small trend of one lab value, with the lab's own range behind it.
import { change, columns, pathOf, round, type Mark, type Reading } from "../chart"
import type { Figure } from "../figure"
import type { StatusKind } from "../status"

export interface ResultPoint { /** "2025", "Today" */ when: string; value: number; /** What the lab or the clinic called it. The kit never decides. */ status?: Extract<StatusKind, "high" | "low" | "critical"> }
export interface ResultRange { low?: number; high?: number }
const nice = (v: number) => { const p = 10 ** Math.floor(Math.log10(v)), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p }
const INK = { high: "status-high", low: "status-low", critical: "destructive" } as const
/** A triangle up, a triangle down or a diamond, around a point. */
export const pointShape = (kind: "high" | "low" | "critical", x: number, y: number) => (kind === "high" ? `M${round(x)} ${round(y - 9)}l8 14h-16z` : kind === "low" ? `M${round(x)} ${round(y + 9)}l-8 -14h16z` : `M${round(x)} ${round(y - 9)}l9 9l-9 9l-9 -9z`)
export function resultFigure(points: ResultPoint[], range: ResultRange, width: number, digits = 1, from = 0): Figure {
  // An axis that starts higher never hides a point below it.
  const base = Math.min(from, ...points.map((p) => p.value), range.low ?? from), left = 44, right = width - 8, step = nice(Math.max(...points.map((p) => p.value - base), (range.high ?? 0) - base, 0.1) / (base ? 3.5 : 3)), high = base + Math.max(3, Math.ceil((Math.max(...points.map((p) => p.value), range.high ?? 0) - base) / step)) * step, y = (v: number) => 196 - ((v - base) * 168) / (high - base)
  const gap = points.length > 1 ? (right - left - 60) / (points.length - 1) : 0, x = (i: number) => left + 30 + i * gap, last = points.length - 1, every = Math.max(1, Math.ceil(38 / Math.max(gap, 1))), show = (v: number) => v.toFixed(digits), marks: Mark[] = []
  if (range.high !== undefined || range.low !== undefined) {
    const top = y(range.high ?? high), foot = y(range.low ?? base)
    marks.push({ kind: "rect", x: left, y: round(top), width: right - left, height: round(foot - top), fill: "status-normal-surface" })
    if (range.high !== undefined) marks.push({ kind: "line", d: `M${left} ${round(top)}H${right}`, stroke: "status-normal" })
    if (range.low !== undefined) marks.push({ kind: "line", d: `M${left} ${round(foot)}H${right}`, stroke: "status-normal" })
    marks.push({ kind: "text", x: left + 10, y: range.low === undefined ? foot - 8 : top + 18, text: `Lab range, ${range.low === undefined ? `up to ${show(range.high as number)}` : range.high === undefined ? `from ${show(range.low)}` : `${show(range.low)} to ${show(range.high)}`}`, ink: "status-normal", size: 13, tabular: range.low !== undefined })
  }
  for (let v = base; v <= high + step / 10; v += step) marks.push({ kind: "text", x: left - 10, y: y(v) + 4.5, text: String(round(v)), anchor: "end", size: 13, tabular: true })
  marks.push({ kind: "path", d: pathOf(points.map((p, i) => [x(i), y(p.value)])), stroke: "foreground", width: 2, butt: true })
  points.forEach((p, i) => {
    const ink = p.status ? INK[p.status] : "foreground", now = i === last
    marks.push(p.status ? { kind: "path", d: pointShape(p.status, x(i), y(p.value)), fill: ink } : { kind: "circle", x: x(i), y: y(p.value), r: 4, fill: ink })
    marks.push({ kind: "text", x: x(i), y: p.status === "low" ? y(p.value) + 27 : y(p.value) - (p.status ? 17 : 11), text: show(p.value), anchor: "middle", ink, size: now ? 16 : 13, bold: true, tabular: true }, ...((last - i) % every ? [] : [{ kind: "text", x: x(i), y: 216, text: p.when, anchor: "middle", ink: now ? "accent-foreground" : "muted-foreground", size: 13, bold: now, tabular: true } as Mark]))
  })
  const xs = points.map((_, i) => x(i)), areas = columns(xs, 222, width)
  const readings = points.map((p, i): Reading => ({ x: xs[i], label: p.when, area: areas[i], dots: [{ x: xs[i], y: y(p.value), ink: p.status ? INK[p.status] : "foreground" }], rows: [{ value: show(p.value), name: p.status ?? "", ...(p.status && { level: p.status }) }], note: i ? change(p.value, points[i - 1].value, points[i - 1].when, digits) : undefined }))
  return { width, height: 222, cross: [8, 196], readings, marks, head: ["When", "Value"], rows: points.map((p) => [p.when, `${show(p.value)}${p.status ? `, ${p.status}` : ""}`]) }
}
