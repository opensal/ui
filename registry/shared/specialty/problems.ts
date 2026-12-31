// The small trend beside each problem.
import { change, columns, pathOf, round, type Mark, type Reading } from "../chart"
import type { Figure } from "../figure"

export interface ProblemTrend { values: number[]; /** When each one was taken: "Mar". With them, each value can be read. */ labels?: string[]; /** Where it should be. It comes from the clinic. */ goal?: [number, number]; /** The lowest and highest number the drawing has room for. */ scale?: [number, number]; status?: "high" | "low" | "critical" }
export function sparkFigure({ values, labels, goal, scale, status }: ProblemTrend, width = 210, height = 64): Figure {
  const all = [...values, ...(goal ?? [])], [low, high] = scale ?? [Math.min(...all), Math.max(...all)], y = (v: number) => height - 10 - ((v - low) * (height - 26)) / (high - low || 1), x = (i: number) => 8 + (i * (width - 52)) / Math.max(values.length - 1, 1), marks: Mark[] = []
  if (goal) { const top = y(Math.min(goal[1], high)), foot = y(Math.max(goal[0], low)); marks.push({ kind: "rect", x: 0, y: round(top), width: width - 36, height: round(foot - top), r: 4, fill: "status-normal-surface" }) }
  marks.push({ kind: "path", d: pathOf(values.map((v, i) => [x(i), y(v)])), stroke: "foreground", width: 2, butt: true })
  values.forEach((v, i) => {
    const a = x(i), b = y(v), last = i === values.length - 1
    if (!last || !status) marks.push({ kind: "circle", x: a, y: b, r: 3, fill: "foreground" })
    else marks.push({ kind: "path", d: status === "high" ? `M${round(a)} ${round(b - 7)}l7 12h-14z` : status === "low" ? `M${round(a)} ${round(b + 7)}l-7 -12h14z` : `M${round(a)} ${round(b - 7)}l7 7l-7 7l-7 -7z`, fill: status === "high" ? "status-high" : status === "low" ? "status-low" : "destructive", butt: true })
  })
  const areas = labels ? columns(values.map((_, i) => x(i)), height, width) : []
  const readings = labels && values.map((v, i): Reading => { const level = i === values.length - 1 ? status : undefined; return { x: x(i), label: labels[i] ?? "", area: areas[i], dots: [{ x: x(i), y: y(v), ink: level ? (level === "critical" ? "destructive" : `status-${level}`) : "foreground" }], rows: [{ value: String(v), name: level ?? "", ...(level && { level }) }], note: [i ? change(v, values[i - 1], labels[i - 1] ?? "") : undefined, goal && `Goal ${goal[0]} to ${goal[1]}`].filter(Boolean).join(". ") || undefined } })
  return { width, height, cross: [2, height - 4], readings, marks, head: [labels ? "When" : "Reading", "Value"], rows: values.map((v, i) => [labels?.[i] ?? String(i + 1), String(v)]) }
}
export type MedicineAnswer = "keep" | "change" | "stop"
export const MEDICINE_ANSWERS: { value: MedicineAnswer; label: string }[] = [{ value: "keep", label: "Keep" }, { value: "change", label: "Change" }, { value: "stop", label: "Stop" }]
