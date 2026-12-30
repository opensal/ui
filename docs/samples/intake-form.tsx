import * as React from "react"
import { FillPageScreen, type FillAnswers, type FillQuestion } from "@/components/opensal/main/fill-page"

const QUESTIONS: FillQuestion[] = [
  { id: "why", kind: "text", text: "What brings you in today?", required: true },
  { id: "ill", kind: "many", text: "Has a medicine ever made you ill?", options: ["Penicillin", "Aspirin", "Something else", "None of these"], none: "None of these" },
]

// Your own server. It checks the link, and that the form belongs to this person.
declare function sendForm(answers: FillAnswers): Promise<void>
declare function goBack(): void

export default function IntakePage() {
  const [answers, setAnswers] = React.useState<FillAnswers>({})
  return (
    <FillPageScreen
      title="New patient form" page={{ at: 1, of: 1 }} questions={QUESTIONS} answers={answers}
      onAnswer={(question, answer) => setAnswers((all) => ({ ...all, [question.id]: answer }))}
      onBack={goBack} onNext={() => void sendForm(answers)}
    />
  )
}
