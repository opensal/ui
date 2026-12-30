import { change, columns, fits, fromZero, gridLines, pathOf, place, seriesInk, type Mark, type Scene } from "../chart"

export interface LineSeries { name: string; values: (number | null)[] }
export interface LineData {
  series: LineSeries[]
  /** One label for each value, as it reads under the chart: "Jan". */
  labels: string[]
  /** The same labels in full, for the readout: "Jan 2026". */
  fullLabels?: string[]
  /** What the labels are, for the table: "Month". */
  labelName: string
}

export function lineScene({ series, labels, fullLabels = labels, labelName }: LineData, width: number, height = 250): Scene | null {
  const values = series.flatMap((s) => s.values.filter((v) => v !== null))
  if (!values.length || !labels.length) return null
  const named = width >= 560, bottom = height - 28, right = width - (named ? 112 : 6), y = fromZero(values, bottom, 17), xs = place(labels.length, 44, right - 10), step = xs.length > 1 ? xs[1] - xs[0] : width
  const marks: Mark[] = [...gridLines(y.ticks(5), y, 36, right), ...fits(labels.length, step, Math.max(...labels.map((l) => l.length)) * 6 + 20).map((i): Mark => ({ kind: "text", x: xs[i], y: height - 6, text: labels[i], anchor: "middle", tabular: true }))]
  const ends = series.map((s, i) => { const at = s.values.reduce((last: number, v, j) => (v === null ? last : j), -1); return { i, at, y: at < 0 ? 0 : y(s.values[at] as number) } }).filter((e) => e.at >= 0).sort((a, b) => a.y - b.y)
  // Two lines that end close together still get their own label.
  const at = new Map<number, number>()
  ends.forEach((e, k) => { at.set(e.i, k ? Math.max(e.y, (at.get(ends[k - 1].i) as number) + 16) : e.y) })
  series.forEach((s, i) => {
    let run: [number, number][] = [], before: [number, number] | null = null
    const runs: [number, number][][] = [], gaps: string[] = []
    s.values.forEach((v, j) => {
      if (v === null) { if (run.length) runs.push(run); run = []; return }
      const p: [number, number] = [xs[j], y(v)]
      if (!run.length && before) gaps.push(pathOf([before, p]))
      run.push(p); before = p
    })
    if (run.length) runs.push(run)
    gaps.forEach((d) => marks.push({ kind: "path", d, stroke: "input", width: 1.5, dash: "3 4" }))
    if (runs.length) marks.push({ kind: "path", d: runs.map(pathOf).join(""), stroke: seriesInk(i), width: 2 })
    const end = ends.find((e) => e.i === i)
    if (!end) return
    marks.push({ kind: "circle", x: xs[end.at], y: end.y, r: 4.5, fill: seriesInk(i), stroke: "card" })
    if (named) marks.push({ kind: "text", x: right + 10, y: (at.get(i) as number) + 5, text: s.name, strong: String(s.values[end.at]), ink: "foreground", size: 13 })
  })
  const areas = columns(xs, height, width), say = (v: number | null | undefined) => (v === null || v === undefined ? "No data" : v.toLocaleString("en-US"))
  return {
    width, height, marks, cross: [0, bottom], head: [labelName, ...series.map((s) => s.name)], rows: labels.map((l, i) => [l, ...series.map((s) => say(s.values[i]))]),
    readings: xs.map((x, i) => ({ x, label: fullLabels[i], area: areas[i], dots: series.flatMap((s, k) => { const v = s.values[i]; return v === null || v === undefined ? [] : [{ x, y: y(v), ink: seriesInk(k) }] }), rows: series.map((s, k) => ({ value: say(s.values[i]), name: s.name, ink: seriesInk(k) })), note: series.length === 1 && i ? change(series[0].values[i], series[0].values[i - 1], labels[i - 1]) : undefined })),
  }
}
