// Growth on a zoomed part of the curves, so one visit to the next can be seen.
import { change, columns, pathOf, round, type Mark } from "../chart"
import { ageText, percentileOf, percentileText, type GrowthReference } from "../charts/growth"
import type { Figure } from "../figure"

const CURVES: [string, number][] = [["5th", -1.645], ["25th", -0.6745], ["50th", 0], ["75th", 0.6745], ["95th", 1.645]]
const valueAt = ([, l, m, s]: readonly number[], z: number) => (l ? m * (1 + l * s * z) ** (1 / l) : m * Math.exp(s * z))
/** Age in months. */
export type GrowthPoint = { months: number; value: number }
export interface GrowthMeasure { id: string; label: string; unit: string; points: GrowthPoint[]; /** Without one the points show on their own, and the card says so. */ reference?: GrowthReference }
export const growthNow = (m: GrowthMeasure) => { const p = m.points[m.points.length - 1]; return p && { point: p, percentile: m.reference ? percentileText(percentileOf(m.reference, p.months, p.value)) : null } }

export function growthFigure(measure: GrowthMeasure, from: number, to: number, width: number, height = 392): Figure {
  const { points, reference, unit } = measure, seen = points.filter((p) => p.months >= from && p.months <= to), rows = (reference?.rows ?? []).filter((r) => r[0] >= from && r[0] <= to + 0.5)
  const all = [...seen.map((p) => p.value), ...(rows.length ? [valueAt(rows[0], -1.645), valueAt(rows[rows.length - 1], 1.645)] : [])], spread = Math.max(...all) - Math.min(...all), step = spread > 25 ? 10 : spread > 10 ? 5 : spread > 4 ? 2 : 1
  const low = Math.floor(Math.min(...all) / (step / 2)) * (step / 2), high = Math.ceil(Math.max(...all) / (step / 2)) * (step / 2), right = width - 56
  const x = (m: number) => 44 + ((m - from) * (right - 44)) / (to - from), y = (v: number) => height - 34 - ((v - low) * (height - 48)) / (high - low || 1), marks: Mark[] = []
  const curve = (z: number): [number, number][] => rows.map((r) => [x(r[0]), y(valueAt(r, z))])
  if (rows.length) marks.push({ kind: "path", d: `${pathOf(curve(1.645))}L${pathOf(curve(-1.645).reverse()).slice(1)}z`, fill: "background", butt: true })
  for (let v = Math.ceil(low / step) * step; v <= high; v += step) if (v > low && v < high) marks.push({ kind: "line", d: `M44 ${round(y(v))}H${right}`, stroke: "border" }, { kind: "text", x: 34, y: y(v) + 4.5, text: String(v), anchor: "end", size: 13, tabular: true })
  marks.push({ kind: "text", x: 0, y: 14, text: unit, size: 13 })
  if (rows.length) for (const [name, z] of CURVES) { const line = curve(z), end = line[line.length - 1]; marks.push({ kind: "path", d: pathOf(line), stroke: z ? "chart-quiet" : "muted-foreground", width: z ? 1.25 : 1.75, butt: true }, { kind: "text", x: end[0] + 8, y: end[1] + 4.5, text: name, size: 13, tabular: true }) }
  marks.push({ kind: "path", d: pathOf(seen.map((p) => [x(p.months), y(p.value)])), stroke: "accent-foreground", width: 2.25, butt: true }, ...seen.map((p, i): Mark => ({ kind: "circle", x: x(p.months), y: y(p.value), r: i === seen.length - 1 ? 6 : 4, fill: "accent-foreground" })))
  const now = seen[seen.length - 1]
  if (now) {
    const nx = x(now.months), ny = y(now.value), flip = nx + 118 > width, tx = flip ? nx - 116 : nx + 8, words = reference ? percentileText(percentileOf(reference, now.months, now.value)) : ageText(now.months)
    marks.push({ kind: "line", d: `M${round(nx)} ${round(ny + 12)}V${height - 34}`, stroke: "accent-foreground", dash: "3 4" }, { kind: "rect", x: round(tx), y: round(ny + 10), width: 104, height: 42, r: 10, fill: "background" })
    marks.push({ kind: "text", x: tx + 4, y: ny + 26, text: `${now.value.toFixed(1)} ${unit}`, ink: "accent-foreground", size: 16, bold: true, tabular: true }, { kind: "text", x: tx + 4, y: ny + 45, text: words, ink: "accent-foreground", size: 13, tabular: true })
  }
  const year = now && Math.round(now.months / 12) * 12
  for (let m = from; m <= to; m += 12) marks.push({ kind: "text", x: x(m), y: height - 12, text: width < 560 ? String(m / 12) : `${m / 12} years`, anchor: "middle", ink: m === year ? "accent-foreground" : "muted-foreground", size: 13, bold: m === year, tabular: true })
  const areas = columns(seen.map((p) => x(p.months)), height, width)
  const readings = seen.map((p, i) => ({ x: x(p.months), label: ageText(p.months), area: areas[i], dots: [{ x: x(p.months), y: y(p.value), ink: "accent-foreground" as const }], rows: [{ value: p.value.toFixed(1), name: reference ? `${unit}, ${percentileText(percentileOf(reference, p.months, p.value))}` : unit }], note: i ? change(p.value, seen[i - 1].value, ageText(seen[i - 1].months), 1) : undefined }))
  return { width, height, cross: [8, height - 34], readings, marks, head: ["Age", `${measure.label}, ${unit}`, ...(reference ? ["Percentile"] : [])], rows: points.map((p) => [ageText(p.months), p.value.toFixed(1), ...(reference ? [percentileText(percentileOf(reference, p.months, p.value))] : [])]) }
}
