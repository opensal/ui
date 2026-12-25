import { round, shortMonth, type Ink, type Mark, type Scene } from "../chart"

export interface MedicineCourse {
  /** Leave out, or give a date before `start`, when it began before the chart does. */
  from?: string | Date
  /** Leave out while it is still being taken. */
  to?: string | Date
  /** "500 mg", as it was prescribed. Leave out when nobody knows. */
  dose?: string
  /** What fits on a short bar: "20". */
  short?: string
  /** For comparing doses of this medicine. A bigger number is a darker bar. */
  amount?: number
  /** What happened and when: "Raised 16 Sep". */
  when: string
}
export interface TimelineMedicine {
  name: string
  how: string
  courses: MedicineCourse[]
  /** Said after the last bar: "Stopped" or "Finished". */
  ended?: string
  /** Reported, and nobody has checked it yet. */
  pending?: boolean
}
export interface MedicinesData { medicines: TimelineMedicine[]; start: string | Date; now: string | Date }

const TINT: { fill: Ink; text: Ink }[] = [{ fill: "accent", text: "accent-foreground" }, { fill: "chart-tint", text: "foreground" }, { fill: "primary", text: "primary-foreground" }]
/** Months are equally wide, so a course reads the same in February and in March. */
const months = (d: Date) => { const y = d.getFullYear(), m = d.getMonth(), first = new Date(y, m, 1).getTime(), next = new Date(y, m + 1, 1).getTime(); return y * 12 + m + (d.getTime() - first) / (next - first) }

export function medicinesScene({ medicines, start, now }: MedicinesData, width: number): Scene | null {
  if (!medicines.length) return null
  const narrow = width < 560, left = narrow ? 10 : 190, row = narrow ? 77 : 53, right = width - 26, from = months(new Date(start)), today = months(new Date(now)), unit = (right - left) / Math.max(0.1, today - from), x = (m: number) => left + (m - from) * unit
  const height = medicines.length * row + 35, bottom = height - 32, marks: Mark[] = [], readings: Scene["readings"] = [], rows: string[][] = []
  const every = Math.max(1, Math.ceil(40 / unit))
  // On a narrow screen the names sit above the bars, so the lines only cross the bars.
  const across = (at: number) => (narrow ? medicines.map((_, j) => `M${round(at)} ${28 + j * row}v36`).join("") : `M${round(at)} 0V${bottom}`)
  for (let m = Math.ceil(from); m <= today; m++) {
    marks.push({ kind: "line", d: across(x(m)), stroke: "muted" })
    if ((m - Math.ceil(from)) % every === 0 && (x(today) - x(m) > 48)) marks.push({ kind: "text", x: x(m) + 4, y: height - 10, text: shortMonth(new Date(Math.floor(m / 12), m % 12, 1)) })
  }
  medicines.forEach((med, j) => {
    const top = 6 + j * row, bar = top + (narrow ? 26 : 4), doses = [...new Set(med.courses.flatMap((c) => (c.amount === undefined ? [] : [c.amount])))].sort((a, b) => a - b)
    marks.push({ kind: "text", x: 0, y: top + 15, text: med.name, ink: "foreground", size: 15, bold: true }, { kind: "text", x: narrow ? width : 0, y: top + (narrow ? 15 : 34), text: med.how, size: 13, anchor: narrow ? "end" : undefined })
    let end = 0
    med.courses.forEach((c, i) => {
      // A bar that starts a little early says the course began before the chart does.
      const a = c.from ? Math.max(from - 0.1, months(new Date(c.from))) : from - 0.1, b = c.to ? Math.min(today, months(new Date(c.to))) : today
      rows.push([med.name, c.dose ?? "Dose not given", c.when])
      if (b <= a) return
      const xa = x(a), w = Math.max(12, x(b) - xa - (i < med.courses.length - 1 ? 2 : 0)), tint = TINT[Math.min(2, Math.max(0, doses.indexOf(c.amount ?? NaN)))], text = med.pending ? "Pending review" : w > 60 ? (c.dose ?? "Dose not given") : (c.short ?? c.dose ?? ""), wide = w > 60
      end = xa + w
      marks.push({ kind: "rect", x: xa, y: bar, width: w, height: 28, r: 6, fill: med.pending ? "status-pending-surface" : tint.fill, ...(med.pending && { stroke: "status-pending-border" as Ink, dash: "4 3" }) })
      if (text.length * 7.5 + (wide ? 14 : 2) <= w) marks.push({ kind: "text", x: xa + (wide ? 10 : w / 2), y: bar + 19, text, anchor: wide ? undefined : "middle", ink: med.pending ? "status-pending" : tint.text, size: 13, bold: true })
      readings.push({ x: xa + w / 2, label: med.name, area: { x: xa, y: bar - 8, width: w, height: 44 }, rows: [{ value: c.dose ?? "Dose not given", name: c.when[0].toLowerCase() + c.when.slice(1) }], outline: `M${round(xa + 6)} ${bar}h${round(w - 12)}a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6h-${round(w - 12)}a6 6 0 0 1-6-6v-16a6 6 0 0 1 6-6z` })
    })
    if (med.ended && end) {
      const room = right + 26 - end > 14 + med.ended.length * 7.5
      marks.push({ kind: "line", d: `M${round(end + 6)} ${bar}v28`, stroke: "foreground", width: 2 }); if (room) marks.push({ kind: "text", x: end + 14, y: bar + 19, text: med.ended, size: 13 })
    }
  })
  marks.push({ kind: "line", d: across(x(today)), stroke: "accent-foreground", width: 1.5 }, { kind: "text", x: x(today), y: height - 10, text: "Today", anchor: "middle", ink: "accent-foreground", size: 12, bold: true })
  return { width, height, marks, readings, head: ["Medicine", "Dose", "When"], rows }
}
