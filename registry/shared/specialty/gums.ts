// The gum depth chart: a bar for each spot, hanging from the edge of the gum.
import { boxPath, round, type Mark, type Reading } from "../chart"
import type { Figure } from "../figure"
import type { GumDepth, Tooth } from "./teeth"

export function gumFigure(teeth: GumDepth[], /** The clinic's own line, in millimeters. */ limit: number, name: (n: Tooth) => string, width: number): Figure {
  const deep = Math.max(6, ...teeth.flatMap((t) => t.depths.map((d) => d ?? 0))), step = width / Math.max(teeth.length, 1), foot = 26 + 13 * deep, pitch = Math.min(17, (step - 5) / 3), bar = pitch * (11 / 17), start = (step - (pitch * 2 + bar + 3)) / 2, size = pitch < 14 ? 12 : 13
  const marks: Mark[] = [{ kind: "line", d: `M0 26H${width}`, stroke: "input", width: 1.5 }]
  for (let v = 2; v <= deep; v += 2) marks.push({ kind: "line", d: `M0 ${26 + 13 * v}H${width}`, stroke: "muted" })
  marks.push({ kind: "line", d: `M0 ${26 + 13 * limit}H${width}`, stroke: "status-normal", dash: "4 4" })
  teeth.forEach((t, i) => {
    const x = i * step + start
    t.depths.forEach((d, j) => {
      const over = d !== null && d > limit
      if (d) marks.push({ kind: "rect", x: round(x + j * pitch), y: 26, width: round(bar), height: d * 13, r: 4, fill: over ? "status-high" : "chart-quiet" })
      marks.push({ kind: "text", x: x + j * pitch + bar / 2, y: foot + 24, text: d === null ? "?" : String(d), anchor: "middle", ink: over ? "status-high" : "muted-foreground", size, bold: over, tabular: true })
    })
    marks.push({ kind: "text", x: x + pitch + bar / 2, y: 16, text: name(t.tooth), anchor: "middle", ink: "foreground", size: 13, bold: true, tabular: true })
  })
  const readings = teeth.map((t, i): Reading => ({ x: (i + 0.5) * step, label: `Tooth ${name(t.tooth)}`, area: { x: i * step, y: 0, width: step, height: foot + 32 }, outline: boxPath(i * step + 1, 2, step - 2, foot + 28, 8), rows: [...t.depths.map((d, k) => ({ value: d === null ? "?" : `${d} mm`, name: `${["first", "middle", "last"][k]} spot${d === null ? ", not measured" : d > limit ? `, over ${limit} mm` : ""}`, ...(d !== null && d > limit && { level: "high" as const }) }))], note: t.bleeding ? "Bleeding" : "No bleeding" }))
  return { width, height: foot + 32, readings, marks, head: ["Tooth", "Depths in mm", "Bleeding"], rows: teeth.map((t) => [name(t.tooth), t.depths.map((d) => d ?? "not measured").join(", "), t.bleeding ? "Yes" : "No"]) }
}
export const spotsOver = (teeth: GumDepth[], limit: number) => teeth.reduce((n, t) => n + t.depths.filter((d) => d !== null && d > limit).length, 0)
export const listWords = (words: string[]) => (words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`)
