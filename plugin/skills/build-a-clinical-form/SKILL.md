---
name: build-a-clinical-form
description: Use when building a form that records something about a patient, such as an allergy, a dose, a reading or an answer.
---

# Build a clinical form

**Look for a block first.** `allergies`, `problems`, `reported-medicines`, `vitals-entry`, `immunizations`, `goals`, `intake` and `consent` already hold the hard rules. For a form people fill in before a visit there are whole screens, `fill-page-screen`, `fill-scale-screen` and `fill-body-screen`, and for making one, `form-build-screen`. Build a form of your own only when none fits.

## When you build your own

1. **Start every clinical choice empty.** Severity, side, route and yes or no have no default. `SegmentedField` takes `null` for "not answered yet".
2. **Check doses with `doseProblem`.** It refuses .5 and 5.0, and says how to write them safely.
3. **Say what is wrong beside the field**, in a sentence that says what to do.
4. **Keep the words when a save fails.** Clear the form only after the backend has answered.
5. **Send one key for one entry.** Make it once, and send the same one again on a retry, so it can't be recorded twice.
6. **Never use the browser's own date box.** `DateOfBirth` is for a birthday and shows the age, `DateField` for any other day, and `DatePicker` for a day near today. All three are in `date-picker`.
7. **Say what really happened.** `outcomeWords` has a sentence for on the record, waiting for review, draft and not sent yet.

```tsx
import * as React from "react"
import { doseProblem, outcomeWords, SEVERITIES, type SaveResult, type Severity } from "@/components/opensal/shared/clinical"
import { newKey } from "@/components/opensal/shared/blocks/use-entry"
import { Alert } from "@/components/opensal/ui/alert"
import { Button } from "@/components/opensal/ui/button"
import { Field, FieldError, FieldLabel, Input } from "@/components/opensal/ui/field"
import { SegmentedField } from "@/components/opensal/ui/segmented"

type Reaction = { dose: string; severity: Severity | null }

export function ReactionForm({ onSave }: { onSave: (reaction: Reaction, key: string) => Promise<SaveResult> }) {
  const [dose, setDose] = React.useState(""), [severity, setSeverity] = React.useState<Severity | null>(null), [tried, setTried] = React.useState(false), [result, setResult] = React.useState<SaveResult | null>(null)
  const key = React.useRef(newKey()), problem = doseProblem(dose)

  async function send() {
    setTried(true)
    if (problem) return
    const answer = await onSave({ dose, severity }, key.current)
    setResult(answer)
    if ("error" in answer) return
    setDose(""); setSeverity(null); setTried(false); key.current = newKey()
  }
  return (
    <div className="flex flex-col gap-4">
      <Field invalid={tried && !!problem}><FieldLabel>Dose, mg</FieldLabel><Input inputMode="decimal" value={dose} onChange={(e) => { setDose(e.target.value); key.current = newKey() }} /><FieldError>{problem}</FieldError></Field>
      <SegmentedField label="Severity" options={SEVERITIES} value={severity} onValueChange={(v) => { setSeverity(v); key.current = newKey() }} />
      {result && ("error" in result ? <Alert variant="destructive" title="Not saved.">{result.error}</Alert> : <Alert title={outcomeWords("The reaction", result.outcome).title} />)}
      <Button agentConfirm={`Sends a reaction to ${dose || "no dose"} mg to the clinic for review`} onClick={send}>Send for review</Button>
    </div>
  )
}
```

Finish with `safety_checklist`.
