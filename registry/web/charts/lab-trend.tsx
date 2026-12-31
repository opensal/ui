"use client"

import { change, columns, monthYear, type Ink, type Mark, type Scene } from "../../shared/chart"
import { decimalsOf, trendGeometry, trendSummary, WEB_LAYOUT, type PointStatus, type TrendPoint, type TrendRange } from "../../shared/lab-trend"
import { STATUS } from "../../shared/status"
import { Chart, type ChartProps } from "./chart"

type LabTrendProps = Omit<ChartProps, "scene" | "legend" | "startWidth" | "description"> & {
  /** The test's name, as it reads in the table and to a screen reader. */
  name: string
  unit: string
  points: TrendPoint[]
  range?: TrendRange
  /** "time" keeps real gaps between dates. "even" suits results taken at regular intervals. */
  spacing?: "time" | "even"
  height?: number
  formatDate?: (date: Date) => string
  formatFullDate?: (date: Date) => string
}

const INK: Record<PointStatus, Ink> = { normal: "foreground", high: "status-high", low: "status-low", critical: "destructive" }
const shortDate = (d: Date) => `${d.toLocaleDateString("en-US", { month: "short" })} ${d.toLocaleDateString("en-US", { year: "2-digit" })}`

function LabTrend({ name, unit, points, range, spacing, height = 282, formatDate = shortDate, formatFullDate = monthYear, ...props }: LabTrendProps) {
  const digits = decimalsOf(points, range), show = (v: number) => v.toFixed(digits)
  const scene = (width: number): Scene | null => {
    const g = trendGeometry(points, { width, height, layout: WEB_LAYOUT, range, spacing })
    if (!g) return null
    const { dots, band } = g, last = dots[dots.length - 1], areas = columns(dots.map((d) => d.x), height, width)
    const marks: Mark[] = [
      ...(band ? [{ kind: "rect", ...band, fill: "status-normal-surface" }, { kind: "line", d: g.ruler, stroke: "status-normal" }] as Mark[] : []),
      ...g.scale.map((s): Mark => ({ kind: "text", x: g.left - 8, y: s.y + 4, text: show(s.value), anchor: "end", tabular: true })),
      ...(band ? [{ kind: "text", x: g.left + 8, y: band.y + band.height - 8, text: "Reference range", ink: "status-normal", size: 13 }] as Mark[] : []),
      ...g.gaps.map((d): Mark => ({ kind: "path", d, stroke: "input", width: 1.5, dash: "3 4" })),
      { kind: "path", d: g.path, stroke: "foreground", width: 2, butt: true },
      ...dots.map((d): Mark => (d.shape ? { kind: "path", d: d.shape, fill: INK[d.status], ring: true } : { kind: "circle", x: d.x, y: d.y, r: WEB_LAYOUT.mark.dot, fill: INK[d.status], stroke: "card" })),
      { kind: "text", x: last.x + 6, y: last.y - 16, text: show(last.value), anchor: "end", ink: INK[last.status], size: 16, bold: true, tabular: true },
      ...g.dates.map((d): Mark => ({ kind: "text", x: d.x, y: height - 8, text: d.label ?? formatDate(d.at), anchor: "middle", tabular: true })),
    ]
    return {
      width, height, marks, cross: [0, height - 28], head: ["Date", `${name} ${unit}`, "Status"], rows: dots.map((d) => [formatFullDate(d.at), show(d.value), STATUS[d.status].label]),
      readings: dots.map((d, i) => ({ x: d.x, label: formatFullDate(d.at), area: areas[i], dots: [{ x: d.x, y: d.y, ink: INK[d.status] }], rows: [{ value: show(d.value), name: `${unit}, ${STATUS[d.status].label.toLowerCase()}`, ...(d.status !== "normal" && { level: d.status }) }], note: [i ? change(d.value, dots[i - 1].value, formatDate(dots[i - 1].at), digits) : undefined, range && `Range ${show(range.low)} to ${show(range.high)}`].filter(Boolean).join(". ") || undefined })),
    }
  }
  return <Chart {...props} description={trendSummary(points, { name, unit, range })} scene={scene} />
}

export { LabTrend, type LabTrendProps }
