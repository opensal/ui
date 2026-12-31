import { columns, fits, monthYear, place, round, shortMonth, type Mark, type Scene } from "../chart"

export interface PressureData {
  readings: { at: string | Date; systolic: number; diastolic: number }[]
  target?: { systolic: number; diastolic: number }
  /** "time" keeps real gaps between dates. "even" suits readings taken at regular intervals. */
  spacing?: "time" | "even"
  formatDate?: (date: Date) => string
  formatFullDate?: (date: Date) => string
}

/** Each reading is one line from systolic down to diastolic. */
export function pressureScene({ readings, target, spacing = "time", formatDate = shortMonth, formatFullDate = monthYear }: PressureData, width: number, height = 404): Scene | null {
  const all = readings.map((r) => ({ ...r, at: new Date(r.at) })).sort((a, b) => a.at.getTime() - b.at.getTime())
  if (!all.length) return null
  const nums = all.flatMap((r) => [r.systolic, r.diastolic]), low = Math.min(60, Math.floor(Math.min(...nums) / 20) * 20), high = Math.max(160, Math.ceil(Math.max(...nums) / 20) * 20)
  const bottom = height - 52, right = width - 5, y = (v: number) => bottom - ((v - low) / (high - low)) * (bottom - 27), last = all.length - 1
  const span = all[last].at.getTime() - all[0].at.getTime(), to = right - 14, xs = spacing === "even" || !span ? place(all.length, 52, to) : all.map((r) => 52 + ((r.at.getTime() - all[0].at.getTime()) / span) * (to - 52))
  const targets = target ? [target.systolic, target.diastolic] : [], marks: Mark[] = []
  const across = (v: number) => `M36 ${round(y(v))}H${right}`, name = (v: number): Mark => ({ kind: "text", x: 28, y: y(v) + 4, text: String(v), anchor: "end", tabular: true })
  for (let v = low; v <= high; v += 20) if (targets.every((t) => Math.abs(t - v) >= 5)) marks.push({ kind: "line", d: across(v), stroke: "muted" }, name(v))
  for (const v of targets) marks.push({ kind: "line", d: across(v), stroke: "status-normal", width: 1.5, dash: "6 4" }, { ...name(v), ink: "status-normal" } as Mark)
  const named = spacing === "even" || !span ? fits(all.length, xs.length > 1 ? xs[1] - xs[0] : width, 36) : xs.reduce((keep: number[], x, i) => (!keep.length || x - xs[keep[keep.length - 1]] >= 36 ? [...keep, i] : keep), [])
  all.forEach((r, i) => {
    const ink = i === last ? "foreground" : "input", x = round(xs[i]), a = round(y(r.systolic)), b = round(y(r.diastolic))
    marks.push({ kind: "line", d: `M${x} ${a}V${b}`, stroke: ink, width: 2 }, { kind: "path", d: `M${round(x - 7)} ${round(a - 4)}h14l-7 9z`, fill: ink }, { kind: "path", d: `M${round(x - 7)} ${round(b + 4)}h14l-7-9z`, fill: ink })
    if (named.includes(i)) marks.push({ kind: "text", x, y: height - 24, text: formatDate(r.at), anchor: "middle" })
  })
  const now = all[last], areas = columns(xs, height, width)
  marks.push({ kind: "text", x: right + 2, y: y(now.diastolic) + 30, text: `${now.systolic}/${now.diastolic}`, anchor: "end", ink: "foreground", size: 14, bold: true, tabular: true })
  return {
    width, height, marks, cross: [0, height - 44], head: ["Date", "Systolic", "Diastolic"], rows: all.map((r) => [formatFullDate(r.at), String(r.systolic), String(r.diastolic)]),
    readings: all.map((r, i) => ({ x: xs[i], label: formatFullDate(r.at), area: areas[i], dots: [{ x: xs[i], y: y(r.systolic) }, { x: xs[i], y: y(r.diastolic) }], rows: [{ value: String(r.systolic), name: "systolic" }, { value: String(r.diastolic), name: "diastolic" }], note: target ? `Target ${target.systolic}/${target.diastolic}` : undefined })),
  }
}
