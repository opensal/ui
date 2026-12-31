// Questionnaires and their scores. A score needs every answer: a missing one is never counted as zero.
import type { Mark } from "../chart"
import { columns, pathOf, round, type Reading } from "../chart"
import type { Figure } from "../figure"

export interface Band { /** The lowest score in this band. */ from: number; name: string; /** For a narrow space: "Mod. severe" */ short?: string }
export interface Question { id: string; text: string; /** For a list of answers: "Sleep" */ short: string; /** Any answer but the first has to be talked about in person. */ askInPerson?: boolean }
export interface Questionnaire { id: string; /** What it measures: "Depression" */ measures: string; name: string; lead: string; answers: { text: string; short?: string }[]; questions: Question[]; bands: Band[]; source: string }
/** The answer to each question, counted from 0. Null means not answered. */
export type Answers = (number | null)[]

const ANSWERS = [{ text: "Not at all" }, { text: "Several days" }, { text: "More than half the days", short: "Over half the days" }, { text: "Nearly every day" }]
const LEAD = "Over the last 2 weeks, how often have you been bothered by", SOURCE = "Developed by Drs. Robert L. Spitzer, Janet B.W. Williams, Kurt Kroenke and colleagues, with an educational grant from Pfizer Inc. No permission required to reproduce, translate, display or distribute."
const q = (id: string, short: string, text: string, askInPerson?: boolean): Question => ({ id, short, text, askInPerson })
export const PHQ9: Questionnaire = {
  id: "phq-9", measures: "Depression", name: "PHQ-9", lead: LEAD, answers: ANSWERS, source: SOURCE,
  bands: [{ from: 0, name: "Minimal" }, { from: 5, name: "Mild" }, { from: 10, name: "Moderate" }, { from: 15, name: "Moderately severe", short: "Mod. severe" }, { from: 20, name: "Severe" }],
  questions: [
    q("interest", "Little interest", "Little interest or pleasure in doing things"), q("mood", "Feeling down", "Feeling down, depressed, or hopeless"), q("sleep", "Sleep", "Trouble falling or staying asleep, or sleeping too much"),
    q("energy", "Low energy", "Feeling tired or having little energy"), q("appetite", "Appetite", "Poor appetite or overeating"), q("failure", "Feeling like a failure", "Feeling bad about yourself, or that you are a failure or have let yourself or your family down"),
    q("focus", "Focus", "Trouble concentrating on things, such as reading the newspaper or watching television"), q("pace", "Moving or speaking slowly", "Moving or speaking so slowly that other people could have noticed. Or the opposite: being so fidgety or restless that you have been moving around a lot more than usual"),
    q("self-harm", "Thoughts of self-harm", "Thoughts that you would be better off dead, or of hurting yourself in some way", true),
  ],
}
export const GAD7: Questionnaire = {
  id: "gad-7", measures: "Anxiety", name: "GAD-7", lead: LEAD, answers: ANSWERS, source: SOURCE,
  bands: [{ from: 0, name: "Minimal" }, { from: 5, name: "Mild" }, { from: 10, name: "Moderate" }, { from: 15, name: "Severe" }],
  questions: [
    q("nervous", "Nervous", "Feeling nervous, anxious, or on edge"), q("control", "Can’t stop worrying", "Not being able to stop or control worrying"), q("worry", "Worrying too much", "Worrying too much about different things"), q("relax", "Trouble relaxing", "Trouble relaxing"),
    q("restless", "Restless", "Being so restless that it is hard to sit still"), q("irritable", "Easily annoyed", "Becoming easily annoyed or irritable"), q("afraid", "Feeling afraid", "Feeling afraid, as if something awful might happen"),
  ],
}

export const topScore = (form: Pick<Questionnaire, "questions" | "answers">) => form.questions.length * (form.answers.length - 1)
export const bandOf = (bands: Band[], score: number) => [...bands].reverse().find((b) => score >= b.from) ?? bands[0]
/** Null until every question has an answer. */
export const scoreOf = (count: number, answers: Answers) => (answers.length === count && answers.every((a) => a !== null) ? answers.reduce<number>((s, a) => s + (a as number), 0) : null)
/** Questions a person has to bring up, whatever the total is. */
export const toAsk = (form: Questionnaire, answers: Answers) => form.questions.filter((item, i) => item.askInPerson && (answers[i] ?? 0) > 0)

export interface ScoreSeries { form: Questionnaire; /** One for each date. Null means it wasn't filled in. */ scores: (number | null)[] }
export interface TrendMedicine { name: string; /** Which date it started on, counted from 0. */ from: number; to?: number }
export function scoresFigure(series: ScoreSeries[], dates: string[], medicines: TrendMedicine[], width: number): Figure {
  const tight = width < 480, left = tight ? 84 : 132, edge = tight ? 12 : 24, right = width - (tight ? 4 : 16), xs = dates.map((_, i) => left + edge + (dates.length > 1 ? (i * (right - left - edge * 2)) / (dates.length - 1) : right - left - edge * 2)), marks: Mark[] = [], last = dates.length - 1
  let top = 34
  const at: NonNullable<Reading["dots"]>[] = dates.map(() => [])
  series.forEach(({ form, scores }, n) => {
    const height = n ? 110 : 186, high = topScore(form), y = (v: number) => top + height - (v * height) / high
    form.bands.forEach((b, i) => {
      const to = form.bands[i + 1]?.from ?? high
      marks.push({ kind: "rect", x: left, y: round(y(to)), width: right - left, height: round(y(b.from) - y(to)), fill: i % 2 ? "muted" : "background" }, { kind: "text", x: left - 10, y: (y(b.from) + y(to)) / 2 + 4.5, text: b.short ?? b.name, anchor: "end", size: tight ? 12 : 13 })
    })
    const points = scores.map((v, i) => ({ v, i })).filter((p): p is { v: number; i: number } => p.v !== null)
    // A missing score leaves a gap, never a line through it.
    let run: [number, number][] = []; const runs = [run]
    scores.forEach((v, i) => { if (v === null) runs.push((run = [])); else run.push([xs[i], y(v)]) })
    for (const r of runs) if (r.length > 1) marks.push({ kind: "path", d: pathOf(r), stroke: "foreground", width: 2, butt: true })
    for (const { v, i } of points) { at[i]?.push({ x: xs[i], y: y(v), ink: i === last ? "accent-foreground" : "foreground" }); const now = i === last, ink = now ? "accent-foreground" : "foreground"; marks.push({ kind: "circle", x: xs[i], y: y(v), r: now ? 5 : 4, fill: ink }, { kind: "text", x: xs[i], y: y(v) - 11, text: String(v), anchor: "middle", ink, size: now ? 16 : 13, bold: true, tabular: true }) }
    marks.push({ kind: "text", x: 0, y: top - 14, text: form.measures, ink: "foreground", size: 15, bold: true }, { kind: "text", x: form.measures.length * 8.4 + 6, y: top - 14, text: `${form.name}, out of ${high}`, size: 13, tabular: true })
    top += height + 48
  })
  const foot = top - 26
  const gap = dates.length > 1 ? (right - left - edge * 2) / (dates.length - 1) : 100, every = Math.max(1, Math.ceil(56 / gap))
  dates.forEach((d, i) => (last - i) % every || marks.push({ kind: "text", x: tight && i === last ? right + 4 : xs[i], y: foot, text: d, anchor: tight && i === last ? "end" : "middle", ink: i === last ? "accent-foreground" : "muted-foreground", size: 13, bold: i === last, tabular: true }))
  medicines.forEach((m, i) => { const y = foot + 14 + i * 32, x = xs[m.from]; marks.push({ kind: "rect", x, y, width: (m.to === undefined ? right : xs[m.to]) - x, height: 26, r: 13, fill: "accent" }, { kind: "text", x: x + (tight ? 8 : 14), y: y + 17.5, text: right - x > (m.name.length + 20) * 6.6 ? `${m.name}, started ${dates[m.from]}` : m.name, ink: "accent-foreground", size: tight ? 12 : 13 }, ...(i ? [] : [{ kind: "text", x: left - 10, y: y + 17.5, text: "Medicine", anchor: "end", size: 13 } as Mark])) })
  const areas = columns(xs, foot, width)
  const readings = dates.map((d, i): Reading => ({ x: xs[i], label: d, area: areas[i], dots: at[i], rows: series.map((s) => { const v = s.scores[i]; return v === null || v === undefined ? { value: "Not filled in", name: s.form.name } : { value: String(v), name: `${s.form.name}, ${bandOf(s.form.bands, v).name.toLowerCase()}` } }), note: medicines.filter((m) => m.from <= i && (m.to === undefined || m.to >= i)).map((m) => (m.from === i ? `${m.name} started` : `Taking ${m.name}`)).join(", ") || undefined }))
  return { width, cross: [20, foot - 18], readings, height: foot + (medicines.length ? 12 + 32 * medicines.length : 4), marks, head: ["Date", ...series.map((s) => `${s.form.measures}, ${s.form.name}`)], rows: dates.map((d, i) => [d, ...series.map((s) => (s.scores[i] === null || s.scores[i] === undefined ? "Not filled in" : `${s.scores[i]}, ${bandOf(s.form.bands, s.scores[i] as number).name.toLowerCase()}`))]) }
}
export const scoreSentence = ({ form, scores }: ScoreSeries, dates: string[]) => {
  const seen = scores.flatMap((v, i) => (v === null ? [] : [{ v, d: dates[i] }])), a = seen[0], b = seen[seen.length - 1]
  if (!a) return `No ${form.measures.toLowerCase()} score yet.`
  return `${form.measures} score ${seen.length < 2 || a.v === b.v ? `is ${b.v}` : `${b.v < a.v ? "fell" : "rose"} from ${a.v} on ${a.d} to ${b.v}`}, ${bandOf(form.bands, b.v).name.toLowerCase()}.`
}
