import * as React from "react"

import { FillPageScreen, type FillAnswers } from "@/components/opensal/main/fill-page"

const NOTHING = () => undefined

export default function Example() {
  const [answers, setAnswers] = React.useState<FillAnswers>({ why: "My left knee hurts on the stairs", smoke: "No, never", ill: ["Penicillin"] })
  return (
    <FillPageScreen
      title="New patient form" detail="Example Clinic. Saved as you go" page={{ at: 1, of: 3 }}
      questions={[
        { id: "why", kind: "text", text: "What brings you in today?", required: true },
        { id: "smoke", kind: "one", text: "Do you smoke?", options: ["No, never", "I used to", "Yes"], required: true },
        { id: "ill", kind: "many", text: "Has a medicine ever made you ill?", options: ["Penicillin", "Aspirin", "Latex", "Something else", "None of these"], none: "None of these" },
      ]}
      answers={answers} onAnswer={(q, answer) => setAnswers((all) => ({ ...all, [q.id]: answer }))} onBack={NOTHING} onNext={NOTHING}
    />
  )
}
