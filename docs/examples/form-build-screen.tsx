import * as React from "react"

import { FormBuildScreen, type FormQuestion } from "@/components/opensal/main/form-build"

const NOTHING = () => undefined

export default function Example() {
  const [questions, setQuestions] = React.useState<FormQuestion[]>([
    { id: "q1", text: "What brings you in today?", kind: "text", required: true, options: [], goesTo: "Reason for visit" },
    { id: "q2", text: "Do you smoke?", kind: "one", required: true, options: ["No, never", "I used to", "Yes"], goesTo: "Smoking" },
    { id: "q3", text: "Has a medicine ever made you ill?", kind: "many", options: ["Penicillin", "Aspirin", "Something else"], goesTo: "Allergies" },
    { id: "q4", text: "How well do you sleep?", kind: "rate", options: [], goesTo: "Sleep" },
  ])
  return (
    <FormBuildScreen
      title="New patient form" saved="Saved"
      sections={[{ label: "Questions", href: "#questions", current: true }, { label: "Paths", href: "#paths" }, { label: "After it is sent", href: "#sent" }, { label: "Answers", href: "#answers" }, { label: "Settings", href: "#settings" }]}
      onUndo={NOTHING} onRedo={NOTHING} onShare={NOTHING} onPublish={NOTHING} onBack={NOTHING}
      page={{ at: 1, of: 3, title: "About you", detail: "It takes about four minutes. You can stop and finish later." }}
      questions={questions} onQuestionsChange={setQuestions} defaultOpen="q2"
    />
  )
}
