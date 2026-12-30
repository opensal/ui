// The day of an operation, drawn as one line from arriving to going home.
import { boxPath, round, type Ink, type Mark, type Reading } from "../chart"
import type { Figure } from "../figure"

/** Times are "HH:MM", in the clinic's own time. */
export interface DayStage { name: string; from: string; to: string; state?: "done" | "now" | "operation" }
const hour = (at: string) => { const [h, m] = at.split(":").map(Number); return h + m / 60 }
/** "8:18 AM" */
export const clockText = (at: string) => { const [h, m] = at.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` }
const LOOK: Record<string, { fill: Ink; ink: Ink; stroke?: Ink }> = { done: { fill: "status-normal-surface", ink: "status-normal" }, now: { fill: "accent", ink: "accent-foreground", stroke: "accent-foreground" }, operation: { fill: "foreground", ink: "card" }, later: { fill: "muted", ink: "status-draft" } }
export function dayFigure(stages: DayStage[], now: string | undefined, width: number): Figure {
  const first = Math.floor(hour(stages[0]?.from ?? "07:00")), last = Math.ceil(hour(stages[stages.length - 1]?.to ?? "16:00")), x = (h: number) => 20 + ((h - first) * (width - 40)) / (last - first || 1), marks: Mark[] = []
  for (const s of stages) {
    const a = x(hour(s.from)), b = x(hour(s.to)), look = LOOK[s.state ?? "later"], need = s.name.length * 7.4 + 12
    marks.push({ kind: "rect", x: round(a + 2), y: 26, width: round(b - a - 4), height: 44, r: Math.min(22, (b - a - 4) / 2), ...{ fill: look.fill, stroke: look.stroke } })
    // Every stage keeps its name. A short one gets smaller words, never none.
    const room = b - a - 4
    marks.push({ kind: "text", x: (a + b) / 2, y: 52.5, text: s.name, anchor: "middle", ink: look.ink, size: room >= need ? 14 : room >= need * 0.88 ? 13 : 11, bold: true })
  }
  const every = width / (last - first) < 60 ? 2 : 1
  for (let h = first; h <= last; h += every) marks.push({ kind: "text", x: x(h), y: 94, text: `${((h + 11) % 12) + 1} ${h % 24 < 12 ? "AM" : "PM"}`, anchor: "middle", size: 13, tabular: true })
  if (now) { const n = x(hour(now)), [h, m] = now.split(":").map(Number); marks.push({ kind: "line", d: `M${round(n)} 14V27M${round(n)} 69V80`, stroke: "destructive", width: 2 }, { kind: "text", x: n, y: 10, text: `Now, ${h % 12 || 12}:${String(m).padStart(2, "0")}`, anchor: "middle", ink: "destructive", size: 13, bold: true, tabular: true }) }
  const readings = stages.map((s): Reading => { const a = x(hour(s.from)), b = x(hour(s.to)), minutes = Math.round((hour(s.to) - hour(s.from)) * 60), h = Math.floor(minutes / 60), m = minutes % 60; return { x: (a + b) / 2, label: s.name, area: { x: a, y: 14, width: b - a, height: 66 }, outline: boxPath(a + 2, 26, b - a - 4, 44, 22), rows: [{ value: `${clockText(s.from)} to ${clockText(s.to)}`, name: "" }], note: [[h && `${h} h`, m && `${m} min`].filter(Boolean).join(" "), s.state === "done" ? "done" : s.state === "now" ? "now" : ""].filter(Boolean).join(", ") } })
  return { width, height: 100, readings, marks, head: ["Stage", "From", "To"], rows: stages.map((s) => [s.name + (s.state === "done" ? ", done" : s.state === "now" ? ", now" : ""), s.from, s.to]) }
}

/** True when every name fits in its own part of the line at this width. */
export const dayFits = (stages: DayStage[], width: number) => { const a = Math.floor(hour(stages[0]?.from ?? "07:00")), b = Math.ceil(hour(stages[stages.length - 1]?.to ?? "16:00")); return stages.every((s) => ((hour(s.to) - hour(s.from)) * (width - 40)) / (b - a || 1) - 4 >= (s.name.length * 7.4 + 12) * 0.88) }

export interface CheckItem { id: string; text: string; /** Who checked it and when, or what is known. */ detail?: string; /** "stopped" means the operation can't start until someone decides. */ state: "done" | "todo" | "waiting" | "stopped"; /** "Waiting for lab" */ status?: string }
export interface CheckPhase { id: string; label: string; items: CheckItem[] }
export const doneCount = (items: CheckItem[]) => items.filter((i) => i.state === "done").length
export const allDone = (items: CheckItem[]) => items.length > 0 && doneCount(items) === items.length
