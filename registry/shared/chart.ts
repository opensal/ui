// One description of a chart that the web and React Native both draw. Plain data: no DOM, no React.
import { scaleLinear } from "d3-scale"

/** A color token, so every chart follows light and dark by itself. */
export type Ink =
  | "foreground" | "muted-foreground" | "background" | "card" | "muted" | "input" | "border" | "border-strong" | "ring" | "accent" | "accent-foreground" | "primary" | "primary-foreground"
  | "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-tint" | "chart-quiet" | "destructive"
  | "teal" | "teal-foreground" | "violet" | "violet-foreground" | "amber"
  | "status-draft" | "status-normal" | "status-normal-surface" | "status-high" | "status-high-surface" | "status-low" | "status-low-surface" | "status-pending" | "status-pending-surface" | "status-pending-border"
export type Mark =
  /** Straight lines only. */
  | { kind: "line"; d: string; stroke: Ink; width?: number; dash?: string }
  | { kind: "path"; d: string; fill?: Ink; fillOpacity?: number; stroke?: Ink; width?: number; dash?: string; opacity?: number; /** An outline in the card's color, so marks stay apart. */ ring?: boolean; butt?: boolean }
  | { kind: "rect"; x: number; y: number; width: number; height: number; r?: number; fill: Ink; stroke?: Ink; dash?: string }
  | { kind: "circle"; x: number; y: number; r: number; fill: Ink; stroke?: Ink }
  | { kind: "text"; x: number; y: number; text: string; /** Bold words at the end. */ strong?: string; /** Digits at the end that line up. */ digits?: string; anchor?: "middle" | "end"; ink?: Ink; size?: number; bold?: boolean; tabular?: boolean }
export type ReadingLevel = "high" | "low" | "critical"
export interface Reading {
  x: number
  label: string
  rows: { value: string; name: string; ink?: Ink; /** Drawn as its shape, beside the word. Put the word in `name` too. */ level?: ReadingLevel }[]
  /** The points of this reading. They grow while it is read, and the readout sits beside them. */
  dots?: { x: number; y: number; ink?: Ink }[]
  /** What changed, or what to know: "Up 0.4 since Mar". */
  note?: string
  /** The part of the chart that belongs to this reading: a box, or a shape. */
  area: { x: number; y: number; width: number; height: number } | string
  /** For a bar that runs sideways: the readout goes after its end, not over the bars above it. */
  after?: boolean
  /** Outlined while it is read. Without it, a line marks the place. */
  outline?: string
}
export interface Scene {
  width: number
  height: number
  marks: Mark[]
  readings: Reading[]
  /** Where the line that marks a reading starts and ends. */
  cross?: [number, number]
  /** The same numbers as a table. */
  head: string[]
  rows: string[][]
}

/** "Up 0.4 since Mar", in the numbers as they were reported. Nothing when there is nothing before it. */
export function change(now: number | null | undefined, before: number | null | undefined, since: string, digits = decimals([now, before])) {
  if (typeof now !== "number" || typeof before !== "number") return undefined
  const by = Math.abs(now - before).toFixed(digits)
  return Number(by) === 0 ? `Same as ${since}` : `${now > before ? "Up" : "Down"} ${by} since ${since}`
}
/** The part of a drawing that belongs to one reading. */
export const boxPath = (x: number, y: number, w: number, h: number, r = 0) => { const q = Math.max(0, Math.min(r, w / 2, h / 2)); return `M${round(x + q)} ${round(y)}h${round(w - 2 * q)}a${round(q)} ${round(q)} 0 0 1 ${round(q)} ${round(q)}v${round(h - 2 * q)}a${round(q)} ${round(q)} 0 0 1-${round(q)} ${round(q)}h-${round(w - 2 * q)}a${round(q)} ${round(q)} 0 0 1-${round(q)}-${round(q)}v-${round(h - 2 * q)}a${round(q)} ${round(q)} 0 0 1 ${round(q)}-${round(q)}z` }

export const SERIES: Ink[] = ["chart-1", "chart-2", "chart-3", "chart-4"]
/** Four colors, always in this order. Colors never repeat: a fifth series is grey, so group small ones as "Other". */
export const seriesInk = (i: number): Ink => SERIES[i] ?? "input"
export const round = (v: number) => Math.round(v * 10) / 10
export const pathOf = (points: [number, number][]) => points.length ? `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}` : ""
export const percent = (part: number, whole: number) => `${whole ? Math.round((part / whole) * 100) : 0}%`
/** Every number the way it was reported: 4.0 stays 4.0 next to 5.6. */
export const decimals = (values: (number | null | undefined)[]) => Math.max(0, ...values.map((v) => (typeof v === "number" ? (String(v).split(".")[1]?.length ?? 0) : 0)))
/** Which labels fit when they sit `step` apart and need `gap`. */
export const fits = (count: number, step: number, gap: number) => { const every = Math.max(1, Math.ceil(gap / Math.max(step, 0.1))); return Array.from({ length: count }, (_, i) => i).filter((i) => i % every === 0) }
export const place = (count: number, from: number, to: number) => Array.from({ length: count }, (_, i) => (count === 1 ? to : from + (i * (to - from)) / (count - 1)))
/** Splits the width between readings, so the nearest one answers the pointer. */
export function columns(xs: number[], height: number, width: number) {
  return xs.map((x, i) => { const half = xs.length > 1 ? Math.max((xs[1] - xs[0]) / 2, 22) : width, a = i ? (xs[i - 1] + x) / 2 : x - half, b = i < xs.length - 1 ? (xs[i + 1] + x) / 2 : x + half; return { x: a, y: 0, width: b - a, height } })
}
/** Lines across the plot, with their numbers on the left. */
export function gridLines(ticks: number[], y: (v: number) => number, left: number, right: number): Mark[] {
  return ticks.flatMap((t): Mark[] => [{ kind: "line", d: `M${left} ${round(y(t))}H${right}`, stroke: t ? "muted" : "border-strong" }, { kind: "text", x: left - 8, y: y(t) + 4, text: t.toLocaleString("en-US"), anchor: "end", tabular: true }])
}
/** A scale that starts at zero. `whole` also rounds the top up to a full step. */
export function fromZero(values: number[], bottom: number, top: number, whole = true) {
  const high = Math.max(1, ...values), scale = scaleLinear().domain([0, high]).range([bottom, top])
  return whole ? scale.nice(5) : scale
}
/** The reference range as a soft band with a ruler on its edges. */
export function rangeBand(left: number, right: number, top: number, bottom: number, steps: number): Mark[] {
  const step = (right - left) / steps, ruler = Array.from({ length: steps + 1 }, (_, i) => `M${round(left + i * step)} ${round(top)}v-${i % 4 ? 3 : 5}`).join("")
  return [{ kind: "rect", x: left, y: top, width: right - left, height: bottom - top, fill: "status-normal-surface" }, { kind: "line", d: `M${left} ${round(top)}H${right}M${left} ${round(bottom)}H${right}${ruler}`, stroke: "status-normal" }]
}
const month = (d: Date, year?: "2-digit" | "numeric") => `${d.toLocaleDateString("en-US", { month: "short" })}${year ? ` ${d.toLocaleDateString("en-US", { year })}` : ""}`
export const shortMonth = (d: Date) => month(d)
export const monthYear = (d: Date) => month(d, "numeric")
