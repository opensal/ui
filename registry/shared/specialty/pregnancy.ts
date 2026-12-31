// Weeks of pregnancy, counted from the due date. A clinician sets the due date; this only counts.
import { change, columns, pathOf, round, type Mark, type Reading } from "../chart"
import { addDays, daysBetween, formatDate, type PlainDate } from "../dates"
import type { Figure } from "../figure"

export const TERM_DAYS = 280
export interface PregnancyEvent { id: string; name: string; /** 32 is the start of week 32. */ week: number; done?: boolean }
const shortDate = (d: PlainDate) => formatDate(d).slice(0, -5)
/** "16 Jan" */
export const eventDay = (due: PlainDate, e: PregnancyEvent) => shortDate(addDays(due, Math.round(e.week * 7) - TERM_DAYS))
export const daysAlong = (due: PlainDate, on: PlainDate) => TERM_DAYS - (daysBetween(on, due) - 1)
export const daysLeft = (due: PlainDate, on: PlainDate) => daysBetween(on, due) - 1
export function weeksText(days: number) { const w = Math.floor(days / 7), d = days % 7; return `${w} ${w === 1 ? "week" : "weeks"}${d ? `, ${d} ${d === 1 ? "day" : "days"}` : ""}` }
const TRIMESTERS = [[0, 13, "First trimester"], [13, 27, "Second trimester"], [27, 40, "Third trimester"]] as const

export function pregnancyFigure(due: PlainDate, today: PlainDate, events: PregnancyEvent[], width: number): Figure {
  const start = addDays(due, -TERM_DAYS), days = daysAlong(due, today), now = Math.max(0, Math.min(42, days / 7)), end = Math.max(40, now), x = (w: number) => 16 + (w * (width - 32)) / end, marks: Mark[] = [], tight = width < 718
  const bar = (a: number, b: number, gap: number, fill: "muted" | "accent"): Mark => ({ kind: "rect", x: round(x(a) + 1.5), y: 58, width: round(Math.max(0, x(b) - x(a) - gap)), height: 36, r: 18, fill })
  for (const [a, b] of TRIMESTERS) marks.push(bar(a, b, 3, "muted"))
  for (const [a, b] of TRIMESTERS) if (now > a) marks.push(bar(a, Math.min(b, now), now < b ? 1.5 : 3, "accent"))
  for (const [a, b, name] of TRIMESTERS) {
    const inside = now > a && now < b, right = inside && b - now >= now - a, text = tight ? name.split(" ")[0] : name
    marks.push({ kind: "text", x: inside ? (right ? (x(now) + x(b)) / 2 + 6 : (x(a) + x(now)) / 2) : (x(a) + x(b)) / 2, y: 80.5, text, anchor: "middle", ink: right || now <= a ? "status-draft" : "accent-foreground", size: tight ? 13 : 14, bold: true })
  }
  for (let w = 0; w <= 40; w += tight ? 8 : 4) marks.push({ kind: "line", d: `M${round(x(w))} 98v5`, stroke: "input" }, { kind: "text", x: x(w), y: 120, text: String(w), anchor: w === 0 ? undefined : w === 40 ? "end" : "middle", size: 13, tabular: true })
  for (const e of [...events].sort((a, b) => Number(!!b.done) - Number(!!a.done) || a.week - b.week)) {
    const at = x(e.week)
    if (e.done) marks.push({ kind: "circle", x: at, y: 148, r: 10, fill: "status-normal" }, { kind: "path", d: `M${round(at - 3.75)} 148.4l2.475 2.475L${round(at + 3.75)} 145.5`, stroke: "card", width: 1.875 })
    else marks.push({ kind: "path", d: `M${round(at - 9.25)} 148a9.25 9.25 0 1 0 18.5 0a9.25 9.25 0 1 0 -18.5 0z`, stroke: "input", width: 1.5 })
    // The names of the scans need room. Without it they are in the list for a screen reader and in the visits below.
    if (!tight) marks.push({ kind: "text", x: at, y: 177, text: e.name, anchor: "middle", ink: "foreground", size: 13, bold: true }, { kind: "text", x: at, y: 194, text: e.done ? `Week ${Math.floor(e.week)}` : shortDate(addDays(start, Math.round(e.week * 7))), anchor: "middle", size: 13, tabular: true })
  }
  const at = x(now)
  marks.push({ kind: "line", d: `M${round(at)} 44V136`, stroke: "accent-foreground", width: 2 }, { kind: "circle", x: at, y: 148, r: 11, fill: "accent-foreground" }, { kind: "circle", x: at, y: 148, r: 4, fill: "primary-foreground" })
  marks.push({ kind: "text", x: at, y: 177, text: "Today", anchor: "middle", ink: "accent-foreground", size: 13, bold: true }, { kind: "text", x: Math.max(tight ? 80 : 0, Math.min(at, width - (tight ? 90 : 70))), y: 36, text: weeksText(days), anchor: "middle", ink: "accent-foreground", size: 18, bold: true, tabular: true })
  // Next to the due date there is no room for both, so the week moves the due date to the card's words.
  if (at < width - 190) marks.push({ kind: "text", x: x(40), y: tight ? 14 : 36, text: `Due ${shortDate(due)}`, anchor: "end", ink: "foreground", size: 16, bold: true, tabular: true })
  if (at > 250) marks.push({ kind: "text", x: x(0), y: tight ? 14 : 36, text: `Last period ${shortDate(start)}`, size: 13, tabular: true })
  const told = [...events.map((e) => ({ week: e.week, name: e.name, note: e.done ? "Done" : "Not done yet" })), { week: now, name: "Today", note: weeksText(days) }].sort((a, b) => a.week - b.week), spots = columns(told.map((e) => x(e.week)), 200, width)
  const readings = told.map((e, i): Reading => ({ x: x(e.week), label: e.name, area: spots[i], dots: [{ x: x(e.week), y: 148, ink: e.name === "Today" ? "accent-foreground" : e.note === "Done" ? "status-normal" : "muted-foreground" }], rows: [{ value: `Week ${Math.floor(e.week)}`, name: shortDate(addDays(start, Math.round(e.week * 7))) }], note: e.note }))
  return { width, height: 200, readings, marks, head: ["What", "When", "Done"], rows: events.map((e) => [e.name, `Week ${Math.floor(e.week)}, ${shortDate(addDays(start, Math.round(e.week * 7)))}`, e.done ? "Yes" : "No"]) }
}

export interface BellyPoint { week: number; cm: number }
/** The clinic says how far from the week is still fine. */
export const bellyOff = ({ week, cm }: BellyPoint, within: number) => (cm > week + within ? "high" : cm < week - within ? "low" : null)
export function bellyFigure(points: BellyPoint[], within: number, width: number, height = 340): Figure {
  const x = (w: number) => 40 + ((w - 16) * (width - 64)) / 24, y = (cm: number) => height - 34 - ((cm - 12) * (height - 52)) / 30, marks: Mark[] = []
  for (let v = 15; v <= 40; v += 5) marks.push({ kind: "line", d: `M40 ${round(y(v))}H${width - 12}`, stroke: "border" }, { kind: "text", x: 30, y: y(v) + 4.5, text: String(v), anchor: "end", size: 13, tabular: true })
  const at = (w: number, off: number) => `${round(x(w))} ${round(y(w + off))}`
  marks.push({ kind: "path", d: `M${at(20, within)}L${at(38, within)}L${at(38, -within)}L${at(20, -within)}z`, fill: "status-normal-surface", butt: true }, { kind: "line", d: `M${at(20, within)}L${at(38, within)}M${at(38, -within)}L${at(20, -within)}`, stroke: "status-normal" })
  marks.push({ kind: "text", x: x(40), y: y(17.4) + 4, text: `Week, plus or minus ${within} cm`, anchor: "end", ink: "status-normal", size: 13, tabular: true })
  marks.push({ kind: "path", d: pathOf(points.map((p) => [x(p.week), y(p.cm)])), stroke: "accent-foreground", width: 2.25, butt: true }, ...points.map((p, i): Mark => ({ kind: "circle", x: x(p.week), y: y(p.cm), r: i === points.length - 1 ? 6 : 4, fill: "accent-foreground" })))
  const now = points[points.length - 1]
  if (now) marks.push({ kind: "text", x: x(now.week) - 10, y: y(now.cm) - 14, text: `${now.cm} cm`, anchor: "end", ink: "accent-foreground", size: 16, bold: true, tabular: true })
  for (let w = 16; w <= 40; w += 4) marks.push({ kind: "text", x: x(w), y: height - 10, text: String(w), anchor: "middle", size: 13, tabular: true })
  const areas = columns(points.map((p) => x(p.week)), height, width)
  const readings = points.map((p, i): Reading => { const off = bellyOff(p, within); return { x: x(p.week), label: `Week ${Math.floor(p.week)}`, area: areas[i], dots: [{ x: x(p.week), y: y(p.cm), ink: "accent-foreground" }], rows: [{ value: `${p.cm} cm`, name: off ?? "as expected", ...(off && { level: off }) }], note: i ? change(p.cm, points[i - 1].cm, `week ${Math.floor(points[i - 1].week)}`) : undefined } })
  return { width, height, cross: [8, height - 30], readings, marks, head: ["Week", "Height in cm"], rows: points.map((p) => [String(Math.floor(p.week)), String(p.cm)]) }
}
