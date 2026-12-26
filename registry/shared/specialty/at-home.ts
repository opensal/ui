// What a patient answers at home, before or after a visit. Shared by the web and React Native.
import * as React from "react"

import type { SaveOptions, SaveResult } from "../clinical"
import type { Answers, Questionnaire } from "./questionnaires"
import { useSend } from "./use-send"

type Save = SaveResult | Promise<SaveResult>
export interface QuestionnaireOptions { form: Questionnaire; defaultAnswers?: Answers; defaultQuestion?: number; onSubmit: (answers: number[], options: SaveOptions) => Save }
/** One question at a time. It can't go on without an answer, and it never picks one. */
export function useQuestionnaire({ form, defaultAnswers = [], defaultQuestion = 0, onSubmit }: QuestionnaireOptions) {
  const [answers, setAnswers] = React.useState<Answers>(() => form.questions.map((_, i) => defaultAnswers[i] ?? null)), [at, setAt] = React.useState(defaultQuestion), s = useSend()
  const question = form.questions[at], answer = answers[at], last = at === form.questions.length - 1
  return {
    ...s, question, answer, at, last, count: form.questions.length,
    /** Someone who answers yes to a question about harming themselves sees who to call at once. */
    needsHelp: !!question.askInPerson && (answer ?? 0) > 0,
    choose: (v: number) => { s.changed(); setAnswers((l) => l.map((x, i) => (i === at ? v : x))) },
    back: at > 0 ? () => setAt(at - 1) : undefined,
    next: () => { if (answer === null) return; if (!last) return setAt(at + 1); if (answers.every((a) => a !== null)) return s.send((o) => onSubmit(answers as number[], o)) },
  }
}

export type Urge = "none" | "some" | "rush" | "leak"
export const URGES: { value: Urge; label: string }[] = [{ value: "none", label: "No" }, { value: "some", label: "A little" }, { value: "rush", label: "Had to rush" }, { value: "leak", label: "Leaked" }]
export const stepAmount = (ml: number, by: number) => Math.max(0, Math.min(1500, ml + by))

export type MilestoneAnswer = "yes" | "not_yet" | "not_sure"
export const MILESTONE_ANSWERS: { value: MilestoneAnswer; label: string }[] = [{ value: "yes", label: "Yes" }, { value: "not_yet", label: "Not yet" }, { value: "not_sure", label: "Not sure" }]

const PAIN = ["No pain", "Mild", "Mild", "Mild", "Moderate", "Moderate", "Moderate", "Severe", "Severe", "Severe", "Worst"]
export const painWord = (score: number) => PAIN[score] ?? ""
export const PAIN_SCORES = PAIN.map((_, i) => i)

export type Taking = "as_written" | "misses" | "differently" | "stopped"
export const TAKING: { value: Taking; label: string }[] = [{ value: "as_written", label: "Every day, as written" }, { value: "misses", label: "I miss some doses" }, { value: "differently", label: "I take it a different way" }, { value: "stopped", label: "I stopped taking it" }]
