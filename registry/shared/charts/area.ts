import { change, columns, fits, fromZero, gridLines, pathOf, place, type Mark, type Scene } from "../chart"

export interface AreaData {
  points: { label: string; value: number }[]
  /** What is counted: "waiting". */
  noun: string
  labelName: string
}

/** One amount over time. The highest value and the latest one are labelled. */
export function areaScene({ points, noun, labelName }: AreaData, width: number, height = 236): Scene | null {
  if (!points.length) return null
  const values = points.map((p) => p.value), bottom = height - 30, y = fromZero(values, bottom, 22, false), xs = place(points.length, 34, width - 15), last = points.length - 1, peak = values.indexOf(Math.max(...values))
  const line = xs.map((x, i): [number, number] => [x, y(values[i])]), d = pathOf(line)
  const marks: Mark[] = [...gridLines(y.ticks(4), y, 26, width - 9), { kind: "path", d: `${d}V${bottom}H${xs[0]}Z`, fill: "chart-1", fillOpacity: 0.12 }, { kind: "path", d, stroke: "chart-1", width: 2 }]
  // When the peak sits right beside the latest value, only the latest is labelled.
  for (const i of peak !== last && xs[last] - xs[peak] > 28 ? [peak, last] : [last])
    marks.push({ kind: "circle", x: xs[i], y: y(values[i]), r: 4.5, fill: "chart-1", stroke: "card" }, { kind: "text", x: xs[i] + (i === last ? 4 : 0), y: y(values[i]) - 10, text: String(values[i]), anchor: i === last ? "end" : "middle", ink: "foreground", size: 13, bold: true, tabular: true })
  const named = fits(points.length, xs.length > 1 ? xs[1] - xs[0] : width, 80).filter((i) => i !== last && xs[last] - xs[i] >= 80)
  marks.push(...named.map((i): Mark => ({ kind: "text", x: xs[i], y: height - 6, text: points[i].label, anchor: "middle" })), { kind: "text", x: xs[last] + 4, y: height - 6, text: points[last].label, anchor: "end" })
  const areas = columns(xs, height, width)
  return { width, height, marks, cross: [0, bottom], head: [labelName, noun[0].toUpperCase() + noun.slice(1)], rows: points.map((p) => [p.label, String(p.value)]), readings: points.map((p, i) => ({ x: xs[i], label: p.label, area: areas[i], dots: [{ x: xs[i], y: y(p.value), ink: "chart-1" }], rows: [{ value: String(p.value), name: noun, ink: "chart-1" }], note: i ? change(p.value, points[i - 1].value, points[i - 1].label) : undefined })) }
}
