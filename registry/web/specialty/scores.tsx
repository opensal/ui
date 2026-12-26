"use client"

import * as React from "react"

import { bandOf, scoreOf, scoresFigure, scoreSentence, toAsk, topScore, type Answers, type Band, type Questionnaire, type ScoreSeries, type TrendMedicine } from "../../shared/specialty/questionnaires"
import { Figure } from "../charts/figure"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { VisitCard, type VisitCardProps } from "./visit"

/** Small bars that fill up. The words beside them say the same. */
function Bars({ value, max, before, tone = "accent", small }: { value: number; max: number; /** Outlined up to here: what it was last time. */ before?: number; tone?: "accent" | "destructive"; small?: boolean }) {
  return <span aria-hidden="true" className={cn("flex gap-1.25", small && "gap-1")}>{Array.from({ length: max }, (_, i) => <span key={i} className={cn("h-2 w-4.5 rounded-sm", i < value ? (tone === "destructive" ? "bg-destructive" : "bg-accent-foreground") : before !== undefined && i < before ? "border border-accent-foreground" : tone === "destructive" ? "bg-border-strong" : "bg-border", small && "w-3.5")} />)}</span>
}
function Total({ score, max, band }: { score: number | null; max: number; band?: string }) {
  return score === null ? <span className="text-muted-foreground">Not scored. An answer is missing.</span> : <span className="text-lg/5 whitespace-nowrap tabular-nums"><b className="font-semibold">{score}</b> <span className="text-sm text-muted-foreground">of {max}{band && `, ${band.toLowerCase()}`}</span></span>
}

type ScoreTrendProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; dates: string[]; series: ScoreSeries[]; medicines?: TrendMedicine[] }
/** Scores from one visit to the next, over the bands each questionnaire publishes. */
function ScoreTrend({ title = "Scores over time", description = "The bands are the ones each questionnaire publishes", dates, series, medicines = [], ...props }: ScoreTrendProps) {
  const [table, setTable] = React.useState(false), figure = (w: number) => scoresFigure(series, dates, medicines, w), f = figure(760)
  const words = [...series.map((s) => scoreSentence(s, dates)), ...medicines.map((m) => `${m.name} started on ${dates[m.from]}.`)].join(" ")
  return (
    <VisitCard title={title} description={description} action={<Button variant="secondary" aria-pressed={table} onClick={() => setTable(!table)}>{table ? "View as chart" : "View as table"}</Button>} {...props}>
      {!table ? <Figure width={760} figure={figure} label={words} /> : (
        <table className="w-full border-separate border-spacing-0 tabular-nums [&_td]:h-11 [&_th]:h-11 [&_th]:text-left [&_tr>*]:border-t [&_tr>*]:border-border">
          <thead className="text-[13px] text-muted-foreground"><tr>{f.head.map((h) => <th key={h} scope="col" className="font-normal">{h}</th>)}</tr></thead>
          <tbody>{f.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row" className="font-semibold">{c}</th>))}</tr>)}</tbody>
        </table>
      )}
    </VisitCard>
  )
}

type AnswerListProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; form: Questionnaire; answers: Answers; /** Only a person can press it. Without it, the card still says to ask. */ onRecordAsked?: () => unknown; /** What a person wrote down after asking. */ asked?: React.ReactNode }
/** Today's answers. One that needs a person to ask about it is never left to the total. */
function AnswerList({ title = "Today’s answers", form, answers, onRecordAsked, asked, ...props }: AnswerListProps) {
  const score = scoreOf(form.questions.length, answers), ask = toAsk(form, answers)
  return (
    <VisitCard title={title} action={<Total score={score} max={topScore(form)} band={score === null ? undefined : bandOf(form.bands, score).name} />} {...props}>
      <ul className="flex flex-col">
        {form.questions.map((question, i) => {
          const a = answers[i] ?? null, red = ask.includes(question), words = a === null ? "No answer" : (form.answers[a].short ?? form.answers[a].text)
          return <li key={question.id} className={cn("flex min-h-9 items-center gap-3 border-border", red ? "mt-1.5 min-h-11 rounded-inset bg-destructive-surface px-2.5" : i > 0 && "border-t box-content")}><span className={cn("flex-1 py-1", red && "font-semibold")}>{question.short}</span><Bars value={a ?? 0} max={form.answers.length - 1} tone={red ? "destructive" : "accent"} /><span className={cn("w-31", red ? "font-semibold text-destructive" : "text-muted-foreground")}>{words}</span></li>
        })}
      </ul>
      {ask.length > 0 && (asked ? <p>{asked}</p> : (
        <div className="flex flex-col gap-2.5">
          <p><b className="font-semibold">Ask about this in person before the session ends.</b> <span className="text-muted-foreground">Only a person can record the answer.</span></p>
          {onRecordAsked && <Button personOnly onClick={onRecordAsked}>Record what you asked</Button>}
        </div>
      ))}
    </VisitCard>
  )
}

type SymptomScoreProps = Omit<VisitCardProps, "children"> & {
  /** Short names of the questions. The kit has none: many symptom scores need a license to use. */
  questions: { id: string; label: string }[]
  answers: Answers
  /** The highest answer to one question. */
  max: number
  bands: Band[]
  before?: { when: string; answers: Answers }
  /** One more answer, beside the score: how much it bothers them. */
  bother?: { value: number; max: number }
}
/** A symptom score with last time's answers in outline. */
function SymptomScore({ questions, answers, max, bands, before, bother, ...props }: SymptomScoreProps) {
  const score = scoreOf(questions.length, answers), was = before ? scoreOf(questions.length, before.answers) : null
  return (
    <VisitCard action={<Total score={score} max={questions.length * max} band={score === null ? undefined : bandOf(bands, score).name} />} {...props}>
      <ul>{questions.map((question, i) => <li key={question.id} className={cn("flex min-h-8.5 items-center gap-2.5 border-border", i > 0 && "border-t box-content")}><span className="flex-1">{question.label}</span><Bars small value={answers[i] ?? 0} max={max} before={before?.answers[i] ?? undefined} /><b className="w-3.5 text-right font-semibold tabular-nums">{answers[i] ?? "?"}</b></li>)}</ul>
      {(before || bother) && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-muted-foreground">{before && was !== null && <span>Outline shows {before.when}, when it was <b className="font-semibold text-foreground">{was}</b></span>}{bother && <span>Bother <b className="font-semibold text-foreground">{bother.value}</b> of {bother.max}</span>}</div>}
    </VisitCard>
  )
}

export { AnswerList, Bars, ScoreTrend, SymptomScore, type AnswerListProps, type ScoreTrendProps, type SymptomScoreProps }
export { GAD7, PHQ9, scoreOf, type Answers, type Band, type Questionnaire, type ScoreSeries } from "../../shared/specialty/questionnaires"
