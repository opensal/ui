import * as React from "react"

import { FillScaleScreen } from "@/components/opensal/main/fill-scale"

const NOTHING = () => undefined

export default function Example() {
  // Start your own with null, so the patient has to answer.
  const [pain, setPain] = React.useState<number | null>(7)
  return (
    <FillScaleScreen
      question="How bad is the pain in your left knee?" page={{ at: 3, of: 5 }} value={pain} onValueChange={setPain}
      urgentFrom={7} urgentMessage="Your clinic will see this at once. If you need help now, call your local emergency number."
      language="English" onLanguage={NOTHING} onBack={NOTHING} onNext={NOTHING}
    />
  )
}
