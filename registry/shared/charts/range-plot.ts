import { change, columns, pathOf, round, type Ink, type Mark, type Reading, type Scene } from "../chart"

export type Level = "normal" | "high" | "low" | "critical"
export interface PlotRange { /** Leave out when there is no lower limit. */ low?: number; /** Leave out when there is no upper limit. */ high?: number }
export interface RangePlotData { points: { label: string; value: number }[]; range?: PlotRange; levelOf?: (value: number, index: number) => Level }
export const levelFor = (value: number, range?: PlotRange): Level => (range?.high !== undefined && value > range.high ? "high" : range?.low !== undefined && value < range.low ? "low" : "normal")
export const LEVEL_INK: Record<Level, Ink> = { normal: "foreground", high: "status-high", low: "status-low", critical: "destructive" }

export function levelMark(level: Level, x: number, y: number, r: number): Mark {
  const [cx, cy, fill] = [round(x), round(y), LEVEL_INK[level]]
  if (level === "high") return { kind: "path", d: `M${cx} ${round(cy - r - 2)}l${r + 2} ${2 * r + 2}h${-2 * r - 4}z`, fill, ring: true }
  if (level === "low") return { kind: "path", d: `M${cx} ${round(cy + r + 2)}l${-r - 2} ${-2 * r - 2}h${2 * r + 4}z`, fill, ring: true }
  if (level === "critical") return { kind: "path", d: `M${cx} ${round(cy - r - 4)}l${r + 4} ${r + 4}l${-r - 4} ${r + 4}l${-r - 4} ${-r - 4}z`, fill, ring: true }
  return { kind: "circle", x: cx, y: cy, r: r - 1, fill, stroke: "card" }
}

/** The shape of a trend beside its latest number, for a summary. No scale, because the number is next to it. */
export function glanceScene({ values, range, level }: { values: number[]; range: { low: number; high: number }; level: Level }, width = 328, height = 100): Scene {
  const low = Math.min(range.low, ...values), high = Math.max(range.high, ...values), y = (v: number) => round(height - 9.6 - ((v - low) / (high - low || 1)) * (height - 24.4)), right = width - 4, top = y(range.high), bottom = y(range.low), xs = values.map((_, i) => 14 + (i * (width - 28)) / Math.max(1, values.length - 1)), last = values.length - 1
  const marks: Mark[] = [{ kind: "rect", x: 4, y: top, width: right - 4, height: bottom - top, fill: "status-normal-surface" }, { kind: "line", d: `M4 ${top}H${right}M4 ${bottom}H${right}${Array.from({ length: 21 }, (_, i) => `M${round(4 + (i * (right - 4)) / 20)} ${top}v-4`).join("")}`, stroke: "status-normal" }, { kind: "path", d: pathOf(xs.map((x, i) => [x, y(values[i])])), stroke: "foreground", width: 2.5, butt: true }]
  if (last >= 0) marks.push(level === "critical" ? { kind: "path", d: `M${round(xs[last])} ${round(y(values[last]) - 9)}l9 9-9 9-9-9z`, fill: "destructive" } : levelMark(level, xs[last], y(values[last]), 6))
  return { width, height, marks, readings: [], head: [], rows: [] }
}

/** A few earlier readings against a range that can be open at one end. */
export function rangePlotScene({ points, range, levelOf = (v) => levelFor(v, range) }: RangePlotData, width: number, height: number): Scene | null {
  if (!points.length) return null
  const values = points.map((p) => p.value), middle = values.reduce((sum, v) => sum + v, 0) / values.length, edges = [range?.low, range?.high].filter((v) => v !== undefined), all = [...values, ...(edges.length ? edges : [middle * 0.95, middle * 1.05])]
  const a = Math.min(...all), b = Math.max(...all), pad = (b - a) * 0.14 || 1, y = (v: number) => round(14 + (height - 44) * (1 - (v - a + pad) / (b - a + 2 * pad))), xs = points.map((_, i) => round(52 + (i * (width - 78)) / Math.max(1, points.length - 1)))
  const marks: Mark[] = [], right = width - 4, scale: Mark[] = [], name = (value: number, at: number) => scale.push({ kind: "text", x: 30, y: at + 4, text: String(value), anchor: "end", tabular: true })
  if (edges.length) {
    const { low, high } = range as PlotRange, top = Math.max(8, high === undefined ? y(b + pad) : y(high)), bottom = Math.min(height - 26, low === undefined ? y(a - pad) : y(low))
    marks.push({ kind: "path", d: `M38 ${top}H${right}V${bottom}H38Z`, fill: "status-normal-surface" })
    const lines = (high === undefined ? "" : `M38 ${top}H${right}${Array.from({ length: 13 }, (_, i) => `M${round(38 + (i * (width - 42)) / 12)} ${top}v${i % 4 ? -3 : -5}`).join("")}`) + (low === undefined ? "" : `M38 ${bottom}H${right}`)
    marks.push({ kind: "path", d: lines, stroke: "status-normal", width: 1, butt: true })
    if (high !== undefined) name(high, top)
    if (low !== undefined) name(low, bottom)
  } else for (const v of [a, b]) name(Math.round(v), y(v))
  marks.push({ kind: "path", d: pathOf(xs.map((x, i) => [x, y(values[i])])), stroke: "foreground", width: 2, butt: true })
  values.forEach((v, i) => marks.push(levelMark(levelOf(v, i), xs[i], y(v), i === values.length - 1 ? 6 : 4)))
  points.forEach((p, i) => marks.push({ kind: "text", x: xs[i], y: height - 4, text: p.label, anchor: "middle" }))
  const areas = columns(xs, height, width), usual = range && (range.low !== undefined && range.high !== undefined ? `Range ${range.low} to ${range.high}` : range.high !== undefined ? `Range up to ${range.high}` : range.low !== undefined ? `Range from ${range.low}` : undefined)
  const readings = points.map((p, i): Reading => { const level = levelOf(p.value, i), said = level === "normal" ? (usual ? "in range" : "") : level; return { x: xs[i], label: p.label, area: areas[i], dots: [{ x: xs[i], y: y(p.value), ink: LEVEL_INK[level] }], rows: [{ value: String(p.value), name: said, ...(level !== "normal" && { level }) }], note: [i ? change(p.value, values[i - 1], points[i - 1].label) : undefined, usual].filter(Boolean).join(". ") || undefined } })
  return { width, height, marks: [...marks, ...scale], cross: [4, height - 20], readings, head: [], rows: [] }
}
