import { pathOf, type Mark, type Scene } from "../chart"

export interface PlotData {
  /** Null when there was no reading. It shows as a dotted gap, never as zero. */
  points: { at: number | string | Date; value: number | null }[]
  /** The lowest and highest number on the scale. */
  scale: [number, number]
  from?: number | string | Date
  to?: number | string | Date
  stale?: boolean
}

/** A small plot without numbers, for a card or a table. It says plainly when data is missing, late or old. */
export function plotScene({ points, scale: [low, high], from, to, stale }: PlotData, width: number, height = 120): Scene {
  const time = (v: number | string | Date) => new Date(v).getTime(), all = points.map((p) => ({ at: time(p.at), value: p.value })).sort((a, b) => a.at - b.at), base = height - 16, right = width - 13
  const a = from === undefined ? all[0]?.at : time(from), b = to === undefined ? all[all.length - 1]?.at : time(to), x = (t: number) => 20 + (b === a ? 1 : (t - a) / (b - a)) * (right - 20), y = (v: number) => base - ((v - low) / (high - low)) * (base - 44)
  const marks: Mark[] = [{ kind: "line", d: `M16 ${base}H${right}`, stroke: "border-strong" }, { kind: "line", d: `M16 ${base - 30}H${right}M16 ${base - 60}H${right}`, stroke: "muted" }], runs: [number, number][][] = [[]]
  all.forEach((p) => { if (p.value === null) runs.push([]); else runs[runs.length - 1].push([x(p.at), y(p.value)]) })
  const solid = runs.filter((r) => r.length)
  if (solid.length) marks.push({ kind: "path", d: solid.map(pathOf).join(""), stroke: stale ? "input" : "foreground", width: 2, butt: true })
  solid.slice(1).forEach((r, i) => marks.push({ kind: "path", d: pathOf([solid[i][solid[i].length - 1], r[0]]), stroke: "input", width: 1.5, dash: "3 4", butt: true }))
  if (stale && solid.length) { const end = solid[solid.length - 1], [cx, cy] = end[end.length - 1]; marks.push({ kind: "circle", x: cx, y: cy, r: 4.5, fill: "card", stroke: "muted-foreground" }) }
  return { width, height, marks, readings: [], head: [], rows: [] }
}

/** Twelve numbers in the space of a word. */
export function sparkScene(values: number[], width = 112, height = 36): Scene {
  const low = Math.min(...values), high = Math.max(...values), points = values.map((v, i): [number, number] => [values.length > 1 ? 4 + (i * (width - 12)) / (values.length - 1) : width - 8, high === low ? height / 2 : height - 6 - ((v - low) / (high - low)) * (height - 12)])
  const end = points[points.length - 1]
  return { width, height, marks: end ? [{ kind: "path", d: pathOf(points), stroke: "input", width: 2 }, { kind: "circle", x: end[0], y: end[1], r: 4, fill: "chart-1" }] : [], readings: [], head: [], rows: [] }
}
