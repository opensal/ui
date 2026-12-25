// How the intake form behaves, shared by the web and React Native.
import * as React from "react"

import type { SaveOptions, SaveResult } from "../clinical"
import { newKey } from "./use-entry"

export type Answer = "yes" | "no" | "unsure"
export interface IntakeAnswers { preferredName: string; phone: string; hasAllergies: Answer | null; allergicTo: string; reaction: string; takesMedicines: Answer | null; medicines: string }
export const ANSWERS: { value: Answer; label: string }[] = [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }, { value: "unsure", label: "Not sure" }]
export const INTAKE_STEPS = ["You", "Allergies", "Medicines", "Check"]
const EMPTY: IntakeAnswers = { preferredName: "", phone: "", hasAllergies: null, allergicTo: "", reaction: "", takesMedicines: null, medicines: "" }

export interface IntakeOptions { defaultAnswers?: Partial<IntakeAnswers>; defaultStep?: number; onSubmit: (answers: IntakeAnswers, options: SaveOptions) => SaveResult | Promise<SaveResult> }
export function useIntake({ defaultAnswers, defaultStep = 0, onSubmit }: IntakeOptions) {
  const start = { ...EMPTY, ...defaultAnswers }, [answers, setAnswers] = React.useState(start), [step, setStep] = React.useState(defaultStep), [tried, setTried] = React.useState(false), [done, setDone] = React.useState(false), [error, setError] = React.useState<string | null>(null)
  const key = React.useRef<string | null>(null), running = React.useRef(false), a = answers
  const unanswered = (step === 1 && !a.hasAllergies) || (step === 2 && !a.takesMedicines), noAllergy = step === 1 && a.hasAllergies === "yes" && !a.allergicTo.trim(), go = (to: number) => { setStep(to); setTried(false); setError(null) }
  const next = async () => {
    if (unanswered || noAllergy) return setTried(true)
    if (step < 3) return go(step + 1)
    if (running.current) return
    running.current = true; setError(null)
    let result: SaveResult
    // A detail typed before the answer changed is not an answer, so it isn't sent.
    const clean = { ...a, ...(a.hasAllergies !== "yes" && { allergicTo: "", reaction: "" }), ...(a.takesMedicines !== "yes" && { medicines: "" }) }
    try { result = await onSubmit(clean, { idempotencyKey: (key.current ??= newKey()) }) } catch { result = { error: "Check your connection and try again. Your answers are still here." } }
    running.current = false
    if ("error" in result) setError(result.error)
    else setDone(true)
  }
  const waiting = Number(a.hasAllergies === "yes") + Number(a.takesMedicines === "yes"), said = (answer: Answer | null, yes: string) => (answer === "yes" ? yes : answer === "no" ? "None reported" : "Not sure")
  return {
    answers, step, done, error, next, last: step === 3, back: () => go(step - 1), edit: go,
    set: (change: Partial<IntakeAnswers>) => { key.current = null; setTried(false); setAnswers((s) => ({ ...s, ...change })) },
    needsAnswer: tried && unanswered, needsAllergy: tried && noAllergy ? "Add at least one" : undefined,
    review: [
      { question: "Preferred name", answer: a.preferredName.trim() || "Not given", step: 0 }, { question: "Phone", answer: a.phone.trim() || "Not given", step: 0 },
      { question: "Allergies", answer: said(a.hasAllergies, a.allergicTo.trim() + (a.reaction.trim() ? `, ${a.reaction.trim().toLowerCase()}` : "")), step: 1 },
      { question: "Medicines", answer: said(a.takesMedicines, a.medicines.trim() || "Yes, not listed"), step: 2 },
    ],
    doneText: waiting ? `${waiting === 1 ? "1 answer waits" : `${waiting} answers wait`} for a clinician to review before joining your record.` : "A clinician reads your answers before your visit.",
    restart: () => { setAnswers(start); setDone(false); key.current = null; go(0) },
  }
}
