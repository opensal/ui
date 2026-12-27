import * as React from "react"

import { FormChartScreen, type ChartQuestion } from "@/components/opensal/main/form-chart"
import { NightIcon } from "@/components/opensal/shared/app-icons"
import { AllergyIcon, CapsuleIcon, PhoneIcon, UserIcon } from "@/components/opensal/shared/icons"
import { CreditCardIcon, SignatureIcon } from "@/components/opensal/shared/main-icons"

const NOTHING = () => undefined
const QUESTIONS: ChartQuestion[] = [
  { id: "q1", group: "About you", icon: UserIcon, short: "Your name and birthday", text: "What is your name and birthday?", help: "As they are on your card.", hue: "blue", kind: "other", example: "Rowan Sample, 14 March 1968", goesTo: "Name and birthday", becomes: "Rowan Sample, 58", showIf: "Always" },
  { id: "q2", group: "About you", icon: PhoneIcon, short: "Best way to reach you", text: "How can we best reach you?", help: "We only write about your care.", hue: "green", kind: "other", example: "Text me, 555 0188", goesTo: "Contact", becomes: "Texts, 555 0188", showIf: "Always" },
  { id: "q3", group: "Your health", icon: CapsuleIcon, short: "What do you take?", text: "What do you take?", help: "Tablets, creams, vitamins. A photo of the box is fine too.", hue: "teal", kind: "medicines", example: "", goesTo: "Medicines she reports", health: true, required: true, showIf: "Always" },
  { id: "q4", group: "Your health", icon: AllergyIcon, short: "What makes you ill?", text: "What has made you ill before?", help: "Medicines, foods, anything.", hue: "rose", kind: "allergies", example: "", goesTo: "Allergies", health: true, showIf: "Always" },
  { id: "q5", group: "Your health", icon: UserIcon, short: "Where does it hurt?", text: "Where does it hurt?", help: "Tap the spot. Tap again to take it away.", hue: "blue", kind: "body", example: "Left shoulder", goesTo: "Reason for visit", becomes: "Pain, left shoulder", health: true, showIf: "She came with pain" },
  { id: "q6", group: "Your health", icon: NightIcon, short: "How do you sleep?", text: "How well do you sleep?", help: "Think of the last two weeks.", hue: "violet", kind: "other", example: "About 6 hours, I wake up often", health: true, showIf: "Always" },
  { id: "q7", group: "To finish", icon: CreditCardIcon, short: "Your insurance card", text: "Can we see your insurance card?", help: "Front and back. Good light helps.", hue: "amber", kind: "other", example: "A photo of the card", goesTo: "Insurance", becomes: "Example Health, member 0042", showIf: "She has insurance" },
  { id: "q8", group: "To finish", icon: SignatureIcon, short: "Read and sign", text: "Read this and sign", help: "It says how we look after your details.", hue: "green", kind: "other", example: "Signed with a finger", goesTo: "Files", becomes: "Privacy form, signed", showIf: "Always" },
]

export default function Example() {
  const [questions, setQuestions] = React.useState(QUESTIONS)
  return (
    <FormChartScreen
      title="New patient form" saved="Saved"
      sections={[{ label: "Questions", href: "#questions", current: true }, { label: "Paths", href: "#paths" }, { label: "After it is sent", href: "#sent" }, { label: "Answers", href: "#answers" }, { label: "Settings", href: "#settings" }]}
      onUndo={NOTHING} onRedo={NOTHING} onShare={NOTHING} onPublish={NOTHING} onBack={NOTHING}
      questions={questions} onQuestionsChange={setQuestions} defaultOpen="q3" who="She"
      trial={{
        medicines: [{ name: "Metformin", dose: "500 mg, twice a day" }, { name: "Lisinopril", dose: "20 mg, mornings" }], suggestions: [{ name: "Ibuprofen", dose: "as needed" }, { name: "Aspirin", dose: "75 mg" }, { name: "Vitamin D", dose: "one a day" }, { name: "Something else", dose: "" }],
        allergies: ["Penicillin", "Aspirin", "Shellfish", "Nuts", "Latex", "Nothing I know of"], none: "Nothing I know of", picked: ["Penicillin"],
      }}
      onAddQuestion={NOTHING} onChangeRule={NOTHING}
    />
  )
}
