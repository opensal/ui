// Menstrual cycles, day by day. It shows what was written down. It predicts nothing.
import type { SaveOptions, SaveResult } from "../clinical"
import { boxPath, round, type Mark, type Reading } from "../chart"
import { addDays, daysBetween, formatDate, type PlainDate } from "../dates"
import type { Figure } from "../figure"

export type Flow = "spotting" | "light" | "medium" | "heavy"
export const FLOWS: { value: Flow; label: string }[] = [{ value: "spotting", label: "Spotting" }, { value: "light", label: "Light" }, { value: "medium", label: "Medium" }, { value: "heavy", label: "Heavy" }]
/** How tall each one is drawn. */
export const FLOW_HEIGHT: Record<Flow, number> = { spotting: 5, light: 11, medium: 20, heavy: 30 }
export interface CycleDay { /** 1 is the first day of bleeding. */ day: number; flow?: Flow; cramps?: boolean }
export interface Cycle { start: PlainDate; days: CycleDay[] }
export type CycleSymptom = { id: string; label: string }
export interface CycleEntry { flow: Flow; symptoms: string[] }
export type SaveCycleDay = (entry: CycleEntry, options: SaveOptions) => SaveResult | Promise<SaveResult>

/** Days until the next one started. The cycle she is in has no length yet. */
export const cycleLength = (cycles: Cycle[], i: number) => (cycles[i + 1] ? daysBetween(cycles[i].start, cycles[i + 1].start) - 1 : null)
export const dayOfCycle = (cycle: Cycle, on: PlainDate) => daysBetween(cycle.start, on)
/** The period itself: bleeding from day 1 with no dry day in between. Spotting later on doesn't make it longer. */
export function periodDays({ days }: Cycle) { let n = 0; while (days.some((d) => d.day === n + 1 && d.flow)) n++; return n }
const spread = (list: number[]) => { const a = Math.min(...list), b = Math.max(...list); return a === b ? String(a) : `${a} to ${b}` }
export function cycleSummary(cycles: Cycle[]) {
  const lengths = cycles.flatMap((_, i) => cycleLength(cycles, i) ?? []), heavy = cycles.map((c) => c.days.filter((d) => d.flow === "heavy").length)
  return { lengths: lengths.length ? spread(lengths) : null, bleeding: cycles.length ? spread(cycles.map(periodDays)) : null, heavy: Math.max(0, ...heavy) }
}
export function cyclesFigure(cycles: Cycle[], today: PlainDate, width: number): Figure {
  const spans = cycles.map((c, i) => cycleLength(cycles, i) ?? dayOfCycle(c, today)), columns = Math.max(32, ...spans.map((n) => n + 2)), tight = width < 760, step = tight ? width / columns : (width - 144) / columns, row = tight ? 84 : 58, x = (d: number) => (tight ? 0 : 132) + (d - 1) * step, wide = step * (26 / 34), mid = (d: number) => x(d) + wide / 2, marks: Mark[] = []
  for (let d = 1; d <= columns; d++) if (d === 1 || d % 5 === 0) marks.push({ kind: "text", x: mid(d), y: 14, text: d === 1 && !tight ? "Day 1" : String(d), anchor: "middle", size: 13, tabular: true })
  cycles.forEach((c, r) => {
    const y = (tight ? 88 : 60) + r * row, now = r === cycles.length - 1, period = periodDays(c)
    marks.push({ kind: "text", x: 0, y: tight ? y - 46 : y - 6, text: formatDate(c.start).slice(0, -5), ink: "foreground", size: 14, bold: true, tabular: true }, { kind: "text", x: tight ? 56 : 0, y: tight ? y - 46 : y + 11, text: now ? `Now, day ${spans[r]}` : `${spans[r]} days`, ink: now ? "accent-foreground" : "muted-foreground", size: 13, bold: now, tabular: true })
    for (let d = 1; d <= spans[r]; d++) {
      const day = c.days.find((v) => v.day === d), tall = day?.flow ? FLOW_HEIGHT[day.flow] : 5
      marks.push({ kind: "rect", x: round(x(d)), y: y - tall, width: round(wide), height: tall, r: Math.min(8, tall / 2, wide / 2), fill: day?.flow ? "accent-foreground" : "muted" })
      if (day?.cramps) marks.push({ kind: "path", d: tight ? `M${round(mid(d))} ${y + 6}l${round(wide / 2)} 8h-${round(wide)}z` : `M${round(mid(d))} ${y + 6}l5 9h-10z`, fill: "status-high", butt: true })
    }
    if (now) marks.push({ kind: "path", d: tight ? box(x(spans[r]) - 1.5, y - 33, wide + 3, 38, Math.min(4, wide / 2)) : box(x(spans[r]) - 3, y - 34, wide + 6, 40, 10), stroke: "accent-foreground", width: 1.5 }, { kind: "text", x: x(spans[r] + 1) + (tight ? 4 : 8), y: y - 1, text: "Today", ink: "accent-foreground", size: 13, bold: true })
    for (const d of c.days) if (d.flow === "spotting" && d.day > period) marks.push({ kind: "text", x: mid(d.day), y: y - 12, text: "Spotting", anchor: "middle", size: 13 })
  })
  const readings = cycles.flatMap((c, r) => Array.from({ length: spans[r] }, (_, i): Reading => {
    const d = i + 1, y = (tight ? 88 : 60) + r * row, day = c.days.find((v) => v.day === d)
    return { x: mid(d), label: formatDate(addDays(c.start, i)), area: { x: x(d) - (step - wide) / 2, y: y - 38, width: step, height: 56 }, outline: boxPath(x(d) - 1.5, y - 33, wide + 3, 38, 6), rows: [{ value: `Day ${d}`, name: day ? (day.flow ? `${day.flow} ${day.flow === "spotting" ? "" : "bleeding"}`.trim() : "no bleeding") : "nothing written down", ink: day?.flow ? "accent-foreground" : undefined }], note: day?.cramps ? "Bad cramps" : undefined }
  }))
  const words = (c: Cycle) => c.days.map((d) => [`Day ${d.day}: ${d.flow ?? "no bleeding"}`, d.cramps && "bad cramps"].filter(Boolean).join(", ")).join(". ")
  return { width, height: (tight ? 106 : 80) + Math.max(0, cycles.length - 1) * row, marks, readings, head: ["Started", "Length", "Days written down"], rows: cycles.map((c, i) => [formatDate(c.start), i === cycles.length - 1 ? `Day ${spans[i]} today` : `${spans[i]} days`, words(c)]) }
}
const box = (x: number, y: number, w: number, h: number, r: number) => `M${round(x + r)} ${y}H${round(x + w - r)}q${r} 0 ${r} ${r}V${y + h - r}q0 ${r} -${r} ${r}H${round(x + r)}q-${r} 0 -${r} -${r}V${y + r}q0 -${r} ${r} -${r}z`
/** Monday to Sunday around a day. */
export function weekOf(day: PlainDate): PlainDate[] { const at = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => addDays(day, i - at)) }
