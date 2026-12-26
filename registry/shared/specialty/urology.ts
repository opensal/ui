// The bladder diary and the flow test, shared by the web and React Native.
import { pathOf, round, type Mark } from "../chart"
import type { Figure } from "../figure"

/** Times are "HH:MM", as the clock on the wall said. */
export interface Void { at: string; ml: number; /** A sudden need to go. */ urge?: boolean; /** They leaked before they got there. */ leaked?: boolean }
export interface Drink { at: string; ml: number; what: string }
export interface DiaryDay { voids: Void[]; drinks: Drink[]; bed: { from: string; to: string } }
const START = 6
/** Hours since the diary day began at 6 AM, so 1 AM comes after 11 PM. */
const hour = (at: string) => { const [h, m] = at.split(":").map(Number), v = h + m / 60; return v < START ? v + 24 : v }
const clock = (at: string) => { const [h, m] = at.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` }
const wake = (day: DiaryDay) => { const e = hour(day.bed.to); return e <= hour(day.bed.from) ? 30 : e }
export const inBed = (at: string, day: DiaryDay) => hour(at) >= hour(day.bed.from) && hour(at) < wake(day)
export function diaryTotals(day: DiaryDay) {
  const night = day.voids.filter((v) => inBed(v.at, day)), sum = (list: Void[]) => list.reduce((s, v) => s + v.ml, 0), total = sum(day.voids)
  return { byDay: day.voids.length - night.length, byNight: night.length, total, nightShare: total ? Math.round((sum(night) / total) * 100) : 0, urgent: day.voids.filter((v) => v.urge).length }
}
export function diaryFigure(day: DiaryDay, width: number): Figure {
  const left = 96, right = width - 32, x = (h: number) => left + ((h - START) * (right - left)) / 24, high = Math.max(...day.voids.map((v) => v.ml), 0), each = high > 350 ? 140 / high : 0.4, y = (ml: number) => 178 - ml * each, tight = width < 760
  const bed = [x(hour(day.bed.from)), x(wake(day))], marks: Mark[] = [{ kind: "rect", x: round(bed[0]), y: 8, width: round(bed[1] - bed[0]), height: 276, r: 12, fill: "muted" }, { kind: "text", x: bed[0] + 14, y: 30, text: "In bed", ink: "status-draft", size: 13, bold: true }]
  for (let v = 100; v <= Math.max(300, high - (high % 100)); v += 100) marks.push({ kind: "line", d: `M${left} ${round(y(v))}H${right}`, stroke: "border" }, { kind: "text", x: left - 10, y: y(v) + 4.5, text: String(v), anchor: "end", size: 13, tabular: true })
  marks.push({ kind: "line", d: `M${left} 178H${right}`, stroke: "input", width: 1.5 })
  for (const [text, at] of [["Passed", 24], ["Drinks", 216]] as const) marks.push({ kind: "text", x: 0, y: at, text, ink: "foreground", size: 14, bold: true }, { kind: "text", x: 0, y: at + 18, text: "mL", size: 13 })
  const bar = tight ? 12 : 22
  for (const v of day.voids) {
    const at = x(hour(v.at)), top = y(v.ml)
    marks.push({ kind: "rect", x: round(at - bar / 2), y: round(top), width: bar, height: round(178 - top), r: tight ? 4 : 7, fill: inBed(v.at, day) ? "foreground" : "accent-foreground" }, { kind: "text", x: at, y: top - 7, text: String(v.ml), anchor: "middle", ink: "foreground", size: tight ? 11 : 13, bold: true, tabular: true })
    if (v.urge) marks.push({ kind: "path", d: `M${round(at)} ${round(top - 36)}l7 12h-14z`, fill: "status-high" })
  }
  for (const d of day.drinks) { const at = x(hour(d.at)), tall = round(d.ml * 0.11); marks.push({ kind: "rect", x: round(at - (tight ? 8 : 14)), y: 188, width: tight ? 16 : 28, height: tall, r: 7, fill: "status-low-surface", stroke: "status-low" }, { kind: "text", x: at, y: 188 + tall + 17, text: tight ? String(d.ml) : `${d.what} ${d.ml}`, anchor: "middle", ink: "status-low", size: tight ? 11 : 13 }) }
  for (let h = START; h <= 30; h += tight ? 6 : 3) { const k = h % 24; marks.push({ kind: "text", x: x(h), y: 304, text: k === 12 ? "Noon" : k === 0 ? "Midnight" : `${k % 12} ${k < 12 ? "AM" : "PM"}`, anchor: "middle", size: 13 }) }
  const rows = [...day.voids.map((v) => ({ h: hour(v.at), r: [clock(v.at), `Passed ${v.ml} mL`, [v.urge && "sudden urge", v.leaked && "leaked", inBed(v.at, day) && "in bed"].filter(Boolean).join(", ")] })), ...day.drinks.map((d) => ({ h: hour(d.at), r: [clock(d.at), `Drank ${d.ml} mL`, d.what] }))]
  return { width, height: 310, marks, head: ["Time", "What", "Details"], rows: rows.sort((a, b) => a.h - b.h).map((r) => r.r) }
}

/** Everything in the order it happened, for a narrow screen. */
export const diaryEntries = (day: DiaryDay) => [...day.voids.map((v) => ({ ...v, what: undefined as string | undefined })), ...day.drinks.map((d) => ({ ...d, urge: false, leaked: false }))].map((e) => ({ ...e, clock: clock(e.at), hour: hour(e.at), bed: inBed(e.at, day) })).sort((a, b) => a.hour - b.hour)

/** Seconds, and mL a second. */
export type FlowPoint = [number, number]
export const flowPeak = (points: FlowPoint[]) => points.reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0] as FlowPoint)
export function flowFigure(points: FlowPoint[], limit: number, width: number): Figure {
  const peak = flowPeak(points), end = points[points.length - 1]?.[0] ?? 0, span = Math.max(15, Math.ceil(end / 15) * 15), high = Math.max(20, Math.ceil((Math.max(peak[1], limit) + 2) / 5) * 5), left = 44, right = width - 8
  const x = (t: number) => left + (t * (right - 14 - left)) / span, y = (v: number) => 196 - (v * 180) / high, line = pathOf(points.map(([t, v]) => [x(t), y(v)])), marks: Mark[] = []
  for (let v = high / 4; v <= high; v += high / 4) marks.push({ kind: "line", d: `M${left} ${round(y(v))}H${right}`, stroke: "border" }, { kind: "text", x: left - 10, y: y(v) + 4.5, text: String(v), anchor: "end", size: 13, tabular: true })
  marks.push({ kind: "line", d: `M${left} ${round(y(limit))}H${right}`, stroke: "status-normal", dash: "4 4" }, { kind: "text", x: right, y: y(limit) - 8, text: `Clinic’s line, ${limit}`, anchor: "end", ink: "status-normal", size: 13, tabular: true })
  if (points.length > 1) marks.push({ kind: "path", d: `${line}L${round(x(end))} 196H${left}z`, fill: "accent", butt: true }, { kind: "path", d: line, stroke: "accent-foreground", width: 2.25, butt: true })
  marks.push({ kind: "line", d: `M${left} 196H${right}`, stroke: "input" })
  if (points.length > 1) marks.push({ kind: "circle", x: x(peak[0]), y: y(peak[1]), r: 5, fill: "accent-foreground" }, { kind: "text", x: x(peak[0]), y: y(peak[1]) - 12, text: String(peak[1]), anchor: "middle", ink: "accent-foreground", size: 16, bold: true, tabular: true })
  for (let i = 0; i <= 3; i++) marks.push({ kind: "text", x: x((span * i) / 3), y: 216, text: `${(span * i) / 3} s`, anchor: "middle", size: 13, tabular: true })
  return { width, height: 222, marks, head: ["Second", "mL a second"], rows: points.filter((_, i) => i % 5 === 0 || i === points.length - 1).map(([t, v]) => [String(t), String(v)]) }
}
