import { columns, decimals, fits, pathOf, rangeBand, type Mark, type Reading, type Scene } from "../chart"
import { scaleLinear } from "d3-scale"

export interface VitalSeries {
  name: string
  unit: string
  /** One for each time. Null when it was not taken. */
  values: (number | null)[]
  range: { low: number; high: number }
  /** The lowest and highest number on the scale. It grows when a reading falls outside. */
  scale?: [number, number]
  /** A shorter heading for the table. */
  short?: string
}
export interface VitalsData { times: (string | Date)[]; vitals: VitalSeries[]; /** Decides what "Today" and "Yesterday" mean. */ now: string | Date }

const clock = (d: Date) => {
  const h = d.getHours(), m = d.getMinutes()
  return m === 0 && h === 0 ? "Midnight" : m === 0 && h === 12 ? "Noon" : `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`
}
const dayOf = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000
const dayName = (d: Date, now: Date) => { const ago = dayOf(now) - dayOf(d); return ago === 0 ? "Today" : ago === 1 ? "Yesterday" : `${d.getDate()} ${d.toLocaleDateString("en-US", { month: "short" })}` }

/** Several vital signs on one time line, each on its own scale. */
export function vitalsScene({ times, vitals, now }: VitalsData, width: number): Scene | null {
  const at = times.map((t) => new Date(t)), today = new Date(now)
  if (!at.length || !vitals.some((v) => v.values.some((x) => x !== null))) return null
  const narrow = width < 560, panel = narrow ? 158 : 124, left = narrow ? 14 : 176, right = width - (narrow ? 76 : 100), height = 20 + vitals.length * panel + 12
  const start = at[0].getTime(), span = at[at.length - 1].getTime() - start, xs = at.map((d) => (span ? left + ((d.getTime() - start) / span) * (right - left) : right)), marks: Mark[] = [], last = at.length - 1
  const shown = vitals.map((v) => { const digits = decimals([v.range.low, v.range.high, ...v.values]); return { ...v, say: (n: number) => n.toFixed(digits), rangeText: `${v.range.low.toFixed(decimals([v.range.low, v.range.high, ...v.values]))}–${v.range.high.toFixed(digits)}` } })
  const off = (v: VitalSeries, n: number) => (n > v.range.high ? "high" : n < v.range.low ? "low" : null)
  const dots: Reading["dots"][] = at.map(() => [])
  shown.forEach((v, j) => {
    const top = 20 + j * panel + (narrow ? 40 : 0), seen = v.values.filter((n) => n !== null), pad = (v.range.high - v.range.low) * 0.4, scale = v.scale ?? [v.range.low - pad, v.range.high + pad]
    const y = scaleLinear().domain([Math.min(scale[0], ...seen), Math.max(scale[1], ...seen)]).range([top + 88, top])
    if (j) marks.push({ kind: "line", d: `M0 ${20 + j * panel - 18}H${width}`, stroke: "border" })
    marks.push(...rangeBand(left - 14, right + 14, y(v.range.high), y(v.range.low), 24))
    const runs: [number, number][][] = [[]]
    v.values.forEach((n, i) => { if (n === null) runs.push([]); else runs[runs.length - 1].push([xs[i], y(n)]) })
    const solid = runs.filter((r) => r.length)
    marks.push({ kind: "path", d: solid.map(pathOf).join(""), stroke: "foreground", width: 2, butt: true })
    solid.slice(1).forEach((r, i) => marks.push({ kind: "path", d: pathOf([solid[i][solid[i].length - 1], r[0]]), stroke: "input", width: 1.5, dash: "3 4" }))
    v.values.forEach((n, i) => {
      if (n === null) return
      const x = Math.round(xs[i] * 10) / 10, cy = Math.round(y(n) * 10) / 10, kind = off(v, n)
      dots[i]?.push({ x, y: cy, ink: kind === "high" ? "status-high" : kind === "low" ? "status-low" : "foreground" })
      if (kind === "high") marks.push({ kind: "path", d: `M${x} ${cy - 6}l6 10h-12z`, fill: "status-high", ring: true })
      else if (kind === "low") marks.push({ kind: "path", d: `M${x} ${cy + 6}l-6 -10h12z`, fill: "status-low", ring: true })
      else if (i === last) marks.push({ kind: "circle", x, y: cy, r: 4, fill: "foreground", stroke: "card" })
    })
    const ty = narrow ? 20 + j * panel + 10 : top + 38
    marks.push({ kind: "text", x: 0, y: ty, text: v.name, ink: "foreground", size: 15, bold: true })
    marks.push({ kind: "text", x: narrow ? width : 0, y: narrow ? ty : top + 58, text: `${v.unit}, `, digits: v.rangeText, size: 13, anchor: narrow ? "end" : undefined })
    // Name the reading that is furthest outside its range.
    const far = v.values.reduce((best: { i: number; by: number }, n, i) => { const by = n === null ? 0 : Math.max(n - v.range.high, v.range.low - n); return by > best.by ? { i, by } : best }, { i: -1, by: 0 })
    if (far.i >= 0) { const n = v.values[far.i] as number, high = n > v.range.high; marks.push({ kind: "text", x: xs[far.i], y: y(n) + (high ? -13 : 22), text: v.say(n), anchor: "middle", ink: high ? "status-high" : "status-low", size: 13, bold: true, tabular: true }) }
    const end = v.values[last]
    if (end !== null) marks.push({ kind: "text", x: right + 30 - (narrow ? 12 : 0), y: y(end) + 5, text: v.say(end), ink: "foreground", size: 18, bold: true, tabular: true })
  })
  const names = at.map(clock), step = xs.length > 1 ? (right - left) / last : width
  marks.push(...fits(at.length, step, Math.max(...names.map((n) => n.length)) * 6 + 20).map((i): Mark => ({ kind: "text", x: xs[i], y: height - 6, text: names[i], anchor: "middle" })))
  const areas = columns(xs, height, width)
  return {
    width, height, marks, cross: [4, height - 26], head: ["Time", ...shown.map((v) => v.short ?? v.name)], rows: at.map((_, i) => [names[i], ...shown.map((v) => { const n = v.values[i]; return n === null ? "Not taken" : v.say(n) })]),
    readings: at.map((d, i): Reading => ({ x: xs[i], label: `${dayName(d, today)}, ${names[i]}`, area: areas[i], dots: dots[i], rows: shown.map((v) => { const n = v.values[i], kind = n === null ? null : off(v, n); return { value: n === null ? "Not taken" : v.say(n), name: v.name + (kind ? `, ${kind}` : ""), ...(kind && { level: kind }) } }) })),
  }
}
