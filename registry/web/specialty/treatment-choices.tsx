"use client"

import * as React from "react"

import { Segmented } from "../ui/segmented"
import { VisitCard, type VisitCardProps } from "./visit"

type ChoiceAnswer = "yes" | "maybe" | "no"
const ANSWERS: { value: ChoiceAnswer; label: string }[] = [{ value: "yes", label: "Yes" }, { value: "maybe", label: "Maybe" }, { value: "no", label: "No" }]
/** The list and its words come from your clinic. The kit suggests no treatment. */
type TreatmentChoice = { id: string; name: string; /** What it does, in plain words. */ about: string; /** The answer to the question at the top of the column. */ fact: string; /** Null until the patient has been asked. */ answer: ChoiceAnswer | null }
type TreatmentChoicesProps = Omit<VisitCardProps, "children"> & { /** What matters most when choosing: "Can still try for a baby" */ question: string; choices: TreatmentChoice[]; /** What the patient said. An agent can never answer for them. */ onAnswer: (choice: TreatmentChoice, answer: ChoiceAnswer) => unknown }
const ROW = "grid items-center gap-x-5 gap-y-2 @3xl:grid-cols-[1fr_172px_210px]"

/** The choices side by side, and what the patient says about each. Nothing is chosen for them. */
function TreatmentChoices({ description = "The list comes from your clinic. Nothing is chosen for her", question, choices, onAnswer, ...props }: TreatmentChoicesProps) {
  const left = choices.filter((c) => c.answer === null).length
  return (
    <VisitCard description={description} action={<span className="whitespace-nowrap text-muted-foreground">{left ? `${left} of ${choices.length} left to ask` : `All ${choices.length} answered`}</span>} {...props}>
      <div className="@container -mt-1">
        <div aria-hidden="true" className={`${ROW} hidden pb-2 text-[13px]/4.5 text-muted-foreground @3xl:grid`}><span>Choice</span><span>{question}</span><span>What she says</span></div>
        <ul>{choices.map((c) => (
          <li key={c.id} className={`${ROW} box-content min-h-18 border-t border-border py-3 @3xl:py-0`}>
            <span><b className="font-semibold">{c.name}</b><br /><span className="text-muted-foreground">{c.about}</span></span>
            <span><span className="text-muted-foreground @3xl:sr-only">{question}: </span><b className="font-semibold">{c.fact}</b></span>
            <Segmented size="default" personOnly aria-label={c.name} options={ANSWERS} value={c.answer} onValueChange={(v) => onAnswer(c, v)} />
          </li>
        ))}</ul>
      </div>
    </VisitCard>
  )
}

export { TreatmentChoices, type ChoiceAnswer, type TreatmentChoice, type TreatmentChoicesProps }
