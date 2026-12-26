import * as React from "react"

import { TreatmentChoices, type ChoiceAnswer } from "@/components/opensal/specialty/treatment-choices"

export default function Example() {
  const [answers, setAnswers] = React.useState<Record<string, ChoiceAnswer>>({})
  // Sample wording. Your clinicians write the real one.
  return <TreatmentChoices title="Choices for heavy periods" question="Can still try for a baby" onAnswer={(c, answer) => setAnswers({ ...answers, [c.id]: answer })} choices={[{ id: "a", name: "Tablets on heavy days", about: "She takes them only while she bleeds.", fact: "Yes" }, { id: "b", name: "Hormone coil", about: "Lighter periods for years. It also prevents pregnancy.", fact: "After it is taken out" }].map((c) => ({ ...c, answer: answers[c.id] ?? null }))} />
}
