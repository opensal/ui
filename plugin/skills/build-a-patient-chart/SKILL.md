---
name: build-a-patient-chart
description: Use when building a screen that shows one patient, such as a summary, results, medicines or a chart with several blocks.
---

# Build a patient chart

1. **Put what needs action first.** A critical result comes above everything else, then allergies, then the rest.
2. **Always show whose chart it is.** The name, the birth date and the record number stay in view.
3. **Use the blocks.** `patient-summary`, `lab-results`, `allergies`, `problems`, `prescriptions`, `reported-medicines` and `vitals-history` already say when something is missing, waiting or old.
4. **Load with `useRecords`.** It drops one patient's records before showing the next one's. If you fetch by yourself, do the same: a slow answer must never land under another name.
5. **Handle every state.** Loading, nothing recorded, failed, and failed with older records still on screen. The last one needs words, because old data must not look new.

```tsx
import { Allergies } from "@/components/opensal/blocks/allergies"
import { LabResults } from "@/components/opensal/blocks/lab-results"
import { useActions, usePatient, useRecords } from "@/components/opensal/shared/data/hooks"
import { Alert } from "@/components/opensal/ui/alert"
import { Spinner } from "@/components/opensal/ui/spinner"

export function Chart({ patientId }: { patientId: string }) {
  const { patient, error } = usePatient(patientId), labs = useRecords(patientId, "labs"), allergies = useRecords(patientId, "allergies"), act = useActions(patientId)
  if (error) return <Alert variant="destructive">{error}</Alert>
  if (!patient) return <Spinner />
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{patient.name} <span className="font-mono text-base text-muted-foreground">{patient.recordNumber}</span></h1>
      {labs.items.length > 0 && <LabResults panels={labs.items} onAcknowledge={async (panel, note, options) => { const done = await act.acknowledge(panel, note, options); await labs.reload(); return done }} />}
      {allergies.error && <Alert variant="destructive" title="This list may be out of date.">{allergies.error}</Alert>}
      {allergies.status === "ready" && <Allergies allergies={allergies.items} onAdd={allergies.add} onWithdraw={allergies.withdraw} />}
    </div>
  )
}
```

Don't add up, grade or explain results yourself. Reference ranges and critical flags come from the lab or the clinic.
