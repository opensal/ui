import * as React from "react"

import { MedicineReview, type MedicineAnswer } from "@/components/opensal/specialty/medicine-review"

export default function Example() {
  const [answers, setAnswers] = React.useState<Record<string, MedicineAnswer>>({})
  return <MedicineReview title="What she really takes" onAnswer={(m, answer) => setAnswers({ ...answers, [m.id]: answer })} medicines={[{ id: "a", name: "Metformin", dose: "500 mg, twice a day", taking: "Misses the evening dose twice a week" }, { id: "b", name: "Ibuprofen", dose: "400 mg, as needed", taking: "Takes it 3 times a week", rule: "Clinic rule: avoid with kidney disease" }].map((m) => ({ ...m, answer: answers[m.id] ?? null }))} />
}
