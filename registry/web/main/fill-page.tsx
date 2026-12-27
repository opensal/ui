"use client"

import * as React from "react"

import { pickMany, unanswered, type FillAnswers, type FillQuestion } from "../../shared/main/form"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { PhoneFoot, PhoneTop, PillButton, Press, RING } from "./parts"

type FillPageScreenProps = {
  title: string
  /** Such as "Example Clinic. Saved as you go". */
  detail?: string
  page: { at: number; of: number }
  questions: FillQuestion[]
  /** Starts empty. Nothing is chosen for the patient. */
  answers: FillAnswers
  onAnswer: (question: FillQuestion, answer: string | string[]) => void
  onBack: () => void
  onNext: () => unknown
  next?: string
}

/** A page of an intake form for the patient, on any size of screen. */
function FillPageScreen({ title, detail, page, questions, answers, onAnswer, onBack, onNext, next = "Next" }: FillPageScreenProps) {
  const id = React.useId(), [tried, setTried] = React.useState(false), missing = tried ? unanswered(questions, answers).map((q) => q.id) : []
  return (
    <div className="@container/main flex min-h-svh min-w-0 flex-1 flex-col bg-background text-base/5.5 text-foreground">
      <PhoneTop title={title} detail={detail} onBack={onBack} className="mx-auto w-full max-w-160" />
      <main className="mx-auto flex w-full max-w-160 flex-1 flex-col gap-4 px-4 pt-0.5 pb-6">
        <div role="img" aria-label={`Page ${page.at} of ${page.of}`} className="flex items-center gap-1.5">{Array.from({ length: page.of }, (_, i) => <span key={i} className={cn("h-2 flex-1 rounded-full", i < page.at ? "bg-primary" : "bg-blue-soft")} />)}</div>
        {questions.map((q) => { const name = `${id}-${q.id}`, now = answers[q.id], need = missing.includes(q.id) && <p role="alert" className="mt-2 font-semibold text-destructive">Please answer this one</p>
          if (q.kind === "text") return <div key={q.id}><label htmlFor={name} className="mb-2 block text-lg/5.5 font-semibold">{q.text}</label><textarea id={name} rows={2} value={typeof now === "string" ? now : ""} onChange={(e) => onAnswer(q, e.target.value)} aria-invalid={missing.includes(q.id) || undefined} className={cn("block field-sizing-content min-h-18.5 w-full resize-none rounded-[22px] border border-input bg-card px-4.5 py-3 text-base/6 aria-invalid:border-destructive", RING)} />{need}</div>
          if (q.kind === "one") return <div key={q.id} role="radiogroup" aria-labelledby={name}><p id={name} className="mb-2 text-lg/5.5 font-semibold">{q.text}</p><div className="flex flex-col gap-2">{q.options?.map((o) => { const on = now === o; return <Press key={o} role="radio" aria-checked={on} onClick={() => onAnswer(q, o)} className={cn("flex min-h-12.5 w-full cursor-pointer items-center rounded-[25px] border px-5 py-2 text-left text-base/5.5", RING, on ? "border-accent-foreground bg-accent font-semibold text-accent-foreground" : "border-input bg-card font-medium")}>{o}</Press> })}</div>{need}</div>
          const list = Array.isArray(now) ? now : []
          return <div key={q.id} role="group" aria-labelledby={name}><p id={name} className="text-lg/5.5 font-semibold">{q.text}</p><p className="mb-2 text-muted-foreground">{q.hint ?? "Tap all that fit"}</p><div className="flex flex-wrap items-center gap-2">{q.options?.map((o) => { const on = list.includes(o); return <PillButton key={o} aria-pressed={on} onClick={() => onAnswer(q, pickMany(list, o, q.none))} className={cn("h-11.5 text-base/5", on ? "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground" : "bg-accent text-accent-foreground")}>{o}</PillButton> })}</div>{need}</div>
        })}
      </main>
      <PhoneFoot className="justify-center"><Button size="lg" onClick={() => { if (unanswered(questions, answers).length) return setTried(true); return onNext() }} className="w-full max-w-152">{next}</Button></PhoneFoot>
    </div>
  )
}

export { FillPageScreen, type FillPageScreenProps }
export type { FillAnswers, FillQuestion } from "../../shared/main/form"
