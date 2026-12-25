// Chart geometry shared by the web and React Native. Plain numbers and path strings: no DOM, no React.
import { scaleLinear, scaleTime } from "d3-scale"
import { line } from "d3-shape"

export type PointStatus = "normal" | "high" | "low" | "critical"
export interface TrendPoint {
  at: string | number | Date
  /** Leave out or pass null when there was no result. It shows as a dotted gap, never as zero. */
  value?: number | null
  /** High and low come from the range. Only you can say a result is critical. */
  status?: PointStatus
  /** Replaces the date under the chart, for example "Today". */
  label?: string
}
export interface TrendRange { low: number; high: number }
export interface TrendLayout {
  /** The plot's edges, then how far inside them the first and last results sit. */
  left: number; right: number; first: number; last: number; top: number; bottom: number
  /** The ruler along the top of the range. */
  steps: number; long: number; short: number
  mark: { dot: number; up: number; side: number; diamond: number }
  labelGap: number
  /** Also mark the highest or lowest result on the scale when it is outside the range. */
  extremes: boolean
}
export const WEB_LAYOUT: TrendLayout = { left: 34, right: 9, first: 14, last: 18, top: 25.4, bottom: 50.8, steps: 16, long: 5, short: 3, mark: { dot: 4, up: 6, side: 6, diamond: 8 }, labelGap: 64, extremes: true }
export const PHONE_LAYOUT: TrendLayout = { left: 32, right: 16, first: 10, last: 22, top: 32, bottom: 52, steps: 20, long: 6, short: 4, mark: { dot: 4.5, up: 10, side: 9, diamond: 12 }, labelGap: 60, extremes: false }

export const statusOf = (value: number, range?: TrendRange, status?: PointStatus): PointStatus =>
  status ?? (range ? (value > range.high ? "high" : value < range.low ? "low" : "normal") : "normal")

export interface TrendOptions {
  width: number
  height: number
  layout: TrendLayout
  range?: TrendRange
  /** "time" keeps real gaps between dates. "even" suits results taken at regular intervals. */
  spacing?: "time" | "even"
}

export function trendGeometry(points: TrendPoint[], { width, height, layout: L, range, spacing = "time" }: TrendOptions) {
  const rows = points
    .map((p) => ({ ...p, at: new Date(p.at), value: typeof p.value === "number" && Number.isFinite(p.value) ? p.value : null }))
    .sort((a, b) => a.at.getTime() - b.at.getTime())
  const values = rows.flatMap((r) => (r.value === null ? [] : [r.value]))
  if (!values.length) return null
  const n = (v: number) => Math.round(v * 10) / 10
  const low = Math.min(...values, range?.low ?? Infinity), high = Math.max(...values, range?.high ?? -Infinity)
  const y = scaleLinear().domain(low === high ? [low - 1, high + 1] : [low, high]).range([height - L.bottom, L.top])
  const left = L.left, right = width - L.right, from = left + L.first, to = right - L.last, times = rows.map((r) => r.at.getTime()), end = rows.length - 1
  const byTime = scaleTime().domain([times[0], times[end]]).range([from, to]), byStep = scaleLinear().domain([0, end]).range([from, to])
  const x = (i: number) => (times[0] === times[end] ? to : spacing === "even" ? byStep(i) : byTime(times[i]))
  const all = rows.map((r, i) => ({ ...r, x: x(i), y: r.value === null ? null : y(r.value) }))
  const dots = all.flatMap((r) => {
    if (r.value === null || r.y === null) return []
    const status = statusOf(r.value, range, r.status), { up, side, diamond: d } = L.mark, cx = n(r.x), cy = n(r.y), tall = up === side ? 10 : 15
    const shape = status === "high" ? `M${cx} ${n(cy - up)}l${side} ${tall}h-${side * 2}z` : status === "low" ? `M${cx} ${n(cy + up)}l-${side} -${tall}h${side * 2}z` : status === "critical" ? `M${cx} ${n(cy - d)}l${d} ${d}l-${d} ${d}l-${d} -${d}z` : null
    return [{ x: cx, y: cy, value: r.value, at: r.at, label: r.label, status, shape }]
  })
  const gaps = all.flatMap((r, i) => {
    if (r.y === null || i === 0 || all[i - 1].y !== null) return []
    const before = all.slice(0, i).filter((q) => q.y !== null).pop()
    return before ? [`M${n(before.x)} ${n(before.y as number)}L${n(r.x)} ${n(r.y)}`] : []
  })
  let ruler = ""
  if (range) {
    const top = n(y(range.high)), step = (right - left) / L.steps
    ruler = `M${left} ${top}H${right}M${left} ${n(y(range.low))}H${right}` + Array.from({ length: L.steps + 1 }, (_, i) => `M${n(left + i * step)} ${top}v-${i % 4 ? L.short : L.long}`).join("")
  }
  const scale: { value: number; y: number }[] = []
  for (const value of [range?.high, range?.low, !range || (L.extremes && high > range.high) ? high : undefined, !range || (L.extremes && low < range.low) ? low : undefined])
    if (value !== undefined && scale.every((s) => Math.abs(s.y - y(value)) >= 14)) scale.push({ value, y: n(y(value)) })
  const dates: { x: number; at: Date; label?: string }[] = []
  all.forEach((r, i) => {
    const room = !dates.length || r.x - dates[dates.length - 1].x >= L.labelGap
    if (i === 0 || i === end ? i === 0 || r.x > from : room && to - r.x >= L.labelGap) dates.push({ x: n(r.x), at: r.at, label: r.label })
  })
  return {
    path: line<(typeof all)[number]>().defined((r) => r.y !== null).x((r) => n(r.x)).y((r) => n(r.y ?? 0))(all) ?? "",
    gaps, dots, ruler, scale, dates, left, right,
    band: range ? { x: left, y: n(y(range.high)), width: right - left, height: n(y(range.low) - y(range.high)) } : null,
  }
}

/** Every result the way it was reported: 4.0 stays 4.0 next to 5.6. */
export function decimalsOf(points: TrendPoint[], range?: TrendRange) {
  const count = (v?: number | null) => (typeof v === "number" ? (String(v).split(".")[1]?.length ?? 0) : 0)
  return Math.max(0, count(range?.low), count(range?.high), ...points.map((p) => count(p.value)))
}

/** One sentence for people who can't see the chart. */
export function trendSummary(points: TrendPoint[], { name, unit, range }: { name: string; unit: string; range?: TrendRange }) {
  const rows = points.filter((p) => typeof p.value === "number").sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
  if (!rows.length) return `${name}: no readings recorded.`
  const digits = decimalsOf(points, range), last = rows[rows.length - 1], value = last.value as number, missing = points.length - rows.length
  return `${name}: ${rows.length} ${rows.length === 1 ? "reading" : "readings"}${missing ? `, ${missing} missing` : ""}. Latest ${value.toFixed(digits)} ${unit}, ${statusOf(value, range, last.status)}.${range ? ` The reference range is ${range.low.toFixed(digits)} to ${range.high.toFixed(digits)}.` : ""}`
}
