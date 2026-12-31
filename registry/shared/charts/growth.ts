import { change, pathOf, round, type Mark, type Scene } from "../chart"

export interface GrowthReference {
  measure: string
  unit: string
  domain: [number, number]
  source: string
  /** Age in months, then the L, M and S values the reference publishes. */
  rows: [number, number, number, number][]
}
export interface GrowthData { reference: GrowthReference; /** Age in months. */ points: { months: number; value: number }[] }

const CURVES = [[5, -1.644854], [10, -1.281552], [25, -0.67449], [50, 0], [75, 0.67449], [90, 1.281552], [95, 1.644854]] as const
const NUDGE: Record<number, number> = { 95: -1, 90: 7, 10: 1, 5: 8 }

function lms(reference: GrowthReference, months: number) {
  const { rows } = reference
  if (months < rows[0][0] || months > rows[rows.length - 1][0]) return null
  const i = Math.max(1, rows.findIndex((r) => r[0] >= months)), [a, b] = [rows[i - 1], rows[i]], k = (months - a[0]) / (b[0] - a[0])
  return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * k) as [number, number, number]
}
/** The normal distribution, to seven places. */
function normal(z: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z / Math.SQRT2)), e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2)
  return 0.5 * (1 + (z < 0 ? -e : e))
}
export function percentileOf(reference: GrowthReference, months: number, value: number): number | null {
  const at = lms(reference, months)
  if (!at || !(value > 0)) return null
  const [l, m, s] = at
  return 100 * normal(l ? ((value / m) ** l - 1) / (l * s) : Math.log(value / m) / s)
}
/** "35th", and never "0th" or "100th". */
export function percentileText(p: number | null) {
  if (p === null) return "no percentile at this age"
  const n = Math.round(p)
  if (n < 1) return "below 1st percentile"
  if (n > 99) return "above 99th percentile"
  return `${n}${n % 100 >= 10 && n % 100 <= 20 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th")} percentile`
}
export function ageText(months: number) {
  const y = Math.floor(months / 12), m = Math.round(months % 12)
  return [y || !m ? `${y} ${y === 1 ? "year" : "years"}` : "", m ? `${m} ${m === 1 ? "month" : "months"}` : ""].filter(Boolean).join(" ")
}

export function growthScene({ reference, points }: GrowthData, width: number, height = 536): Scene | null {
  const { rows, measure, unit } = reference, first = rows[0][0], last = rows[rows.length - 1][0], all = [...points].sort((a, b) => a.months - b.months)
  const seen = all.filter((p) => p.months >= first && p.months <= last)
  if (!seen.length) return null
  const [low, high] = [Math.min(reference.domain[0], ...seen.map((p) => p.value)), Math.max(reference.domain[1], ...seen.map((p) => p.value))], right = width - 56, bottom = height - 30
  const x = (m: number) => 44 + ((m - first) / (last - first)) * (right - 44), y = (v: number) => bottom - ((v - low) / (high - low)) * (bottom - 8)
  const curve = (z: number): [number, number][] => rows.map(([m, l, mid, s]) => [x(m), y(l ? mid * (1 + l * s * z) ** (1 / l) : mid * Math.exp(s * z))]), marks: Mark[] = []
  for (let v = Math.ceil(low / 20) * 20; v <= high; v += 20) marks.push({ kind: "line", d: `M44 ${round(y(v))}H${right}`, stroke: "muted" }, { kind: "text", x: 36, y: y(v) + 4, text: String(v), anchor: "end", tabular: true })
  const years = width < 560 ? 4 : 2
  for (let m = first; m <= last; m += years * 12) marks.push({ kind: "line", d: `M${round(x(m))} 8V${bottom}`, stroke: "muted" }, { kind: "text", x: x(m), y: height - 8, text: String(m / 12), anchor: "middle", tabular: true })
  marks.push({ kind: "path", d: `${pathOf(curve(CURVES[2][1]))}L${pathOf(curve(CURVES[4][1]).reverse()).slice(1)}Z`, fill: "status-normal-surface" })
  for (const [p, z] of CURVES) {
    const line = curve(z)
    marks.push({ kind: "path", d: pathOf(line), stroke: "status-normal", width: p === 50 ? 1.75 : 1, opacity: p === 5 || p === 50 || p === 95 ? undefined : 0.55, butt: true }, { kind: "text", x: right + 8, y: line[line.length - 1][1] + (NUDGE[p] ?? 4), text: `${p}th`, ink: "status-normal", bold: p === 50 })
  }
  marks.push({ kind: "path", d: pathOf(seen.map((p) => [x(p.months), y(p.value)])), stroke: "foreground", width: 2, butt: true }, ...seen.map((p): Mark => ({ kind: "circle", x: x(p.months), y: y(p.value), r: 5, fill: "foreground", stroke: "card" })))
  const now = seen[seen.length - 1], say = (v: number) => v.toFixed(1), nx = x(now.months), flip = nx > width - 230, tx = nx + (flip ? -10 : 10), anchor = flip ? ("end" as const) : undefined, words = percentileText(percentileOf(reference, now.months, now.value))
  // The note hangs below the last point, or above it when there is no room.
  const under = y(now.value) + 109 < bottom - 20, foot = under ? y(now.value) + 109 : y(now.value) - 60
  if (width < 560) marks.push({ kind: "text", x: right - 12, y: height - 84, text: `Latest ${say(now.value)} ${unit}`, anchor: "end", ink: "foreground", size: 14, bold: true }, { kind: "text", x: right - 12, y: height - 65, text: words, anchor: "end", size: 13 })
  else marks.push({ kind: "line", d: `M${round(nx)} ${round(y(now.value) + (under ? 8 : -8))}V${round(foot)}`, stroke: "input" }, { kind: "text", x: tx, y: foot - 14.1, text: `${say(now.value)} ${unit} at ${ageText(now.months)}`, anchor, ink: "foreground", size: 14, bold: true }, { kind: "text", x: tx, y: foot + 4.9, text: words, anchor, size: 13 })
  marks.push({ kind: "text", x: 56, y: 24, text: `${measure} in ${unit}` }, { kind: "text", x: right - 12, y: height - 40, text: "Age in years", anchor: "end" })
  const step = (12 / (last - first)) * (right - 44)
  return {
    width, height, marks, cross: [8, bottom], head: ["Age", `${measure} ${unit}`, "Percentile"], rows: all.map((p) => [ageText(p.months), say(p.value), percentileText(percentileOf(reference, p.months, p.value)).replace(" percentile", "")]),
    readings: seen.map((p, i) => { const a = i ? (x(seen[i - 1].months) + x(p.months)) / 2 : x(p.months) - step / 2, b = i < seen.length - 1 ? (x(seen[i + 1].months) + x(p.months)) / 2 : x(p.months) + step / 2; return { x: x(p.months), label: ageText(p.months), area: { x: a, y: 0, width: b - a, height }, dots: [{ x: x(p.months), y: y(p.value) }], note: i ? change(p.value, seen[i - 1].value, ageText(seen[i - 1].months), 1) : undefined, rows: [{ value: say(p.value), name: `${unit}, ${percentileText(percentileOf(reference, p.months, p.value))}` }] } }),
  }
}
