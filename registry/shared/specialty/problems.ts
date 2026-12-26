// The small trend beside each problem.
import { pathOf, round, type Mark } from "../chart"
import type { Figure } from "../figure"

export interface ProblemTrend { values: number[]; /** Where it should be. It comes from the clinic. */ goal?: [number, number]; /** The lowest and highest number the drawing has room for. */ scale?: [number, number]; status?: "high" | "low" | "critical" }
export function sparkFigure({ values, goal, scale, status }: ProblemTrend, width = 210, height = 64): Figure {
  const all = [...values, ...(goal ?? [])], [low, high] = scale ?? [Math.min(...all), Math.max(...all)], y = (v: number) => height - 10 - ((v - low) * (height - 26)) / (high - low || 1), x = (i: number) => 8 + (i * (width - 52)) / Math.max(values.length - 1, 1), marks: Mark[] = []
  if (goal) { const top = y(Math.min(goal[1], high)), foot = y(Math.max(goal[0], low)); marks.push({ kind: "rect", x: 0, y: round(top), width: width - 36, height: round(foot - top), r: 4, fill: "status-normal-surface" }) }
  marks.push({ kind: "path", d: pathOf(values.map((v, i) => [x(i), y(v)])), stroke: "foreground", width: 2, butt: true })
  values.forEach((v, i) => {
    const a = x(i), b = y(v), last = i === values.length - 1
    if (!last || !status) marks.push({ kind: "circle", x: a, y: b, r: 3, fill: "foreground" })
    else marks.push({ kind: "path", d: status === "high" ? `M${round(a)} ${round(b - 7)}l7 12h-14z` : status === "low" ? `M${round(a)} ${round(b + 7)}l-7 -12h14z` : `M${round(a)} ${round(b - 7)}l7 7l-7 7l-7 -7z`, fill: status === "high" ? "status-high" : status === "low" ? "status-low" : "destructive", butt: true })
  })
  return { width, height, marks, head: ["Reading", "Value"], rows: values.map((v, i) => [String(i + 1), String(v)]) }
}
export type MedicineAnswer = "keep" | "change" | "stop"
export const MEDICINE_ANSWERS: { value: MedicineAnswer; label: string }[] = [{ value: "keep", label: "Keep" }, { value: "change", label: "Change" }, { value: "stop", label: "Stop" }]
