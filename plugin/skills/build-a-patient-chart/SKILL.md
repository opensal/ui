---
name: build-a-patient-chart
description: Use when building a screen that shows one patient, such as a summary, results, medicines or a chart with several blocks.
---

# Build a patient chart

**Look for a whole screen first.** `chart-visit-screen`, `chart-story-screen` and `chart-body-screen` are three designs of a finished chart, and each specialty has its own, such as `pediatrics-screen` or `internal-medicine-screen`. Build your own page from blocks when none fits.

1. **Put what needs action first.** A critical result comes above everything else, then allergies, then the rest.
2. **Always show whose chart it is.** The name, the birth date and the record number stay in view while the page scrolls.
3. **Use the blocks.** `lab-results`, `allergies`, `problems`, `prescriptions`, `reported-medicines` and `vitals-history` already say when something is missing, waiting or old. `patient-summary` shows allergies, problems and medicines too, so use it on an overview, not beside the same blocks.
4. **Load with `useRecords`.** It drops one patient's records before showing the next one's. If you fetch by yourself, do the same: a slow answer must never land under another name.
5. **Handle every state**, for every list: loading, failed, failed with older records still on screen, and not available from this backend. A list that failed must never look like an empty one. The blocks have their own words for "nothing recorded".

```tsx
import * as React from "react"
import { Allergies } from "@/components/opensal/blocks/allergies"
import { LabResults } from "@/components/opensal/blocks/lab-results"
import { formatDate } from "@/components/opensal/shared/dates"
import { ClinicalProvider, useActions, usePatient, useRecords } from "@/components/opensal/shared/data/hooks"
import { createMockAdapter, MOCK_PATIENTS } from "@/components/opensal/shared/data/mock"
import { Alert } from "@/components/opensal/ui/alert"
import { Button } from "@/components/opensal/ui/button"
import { Spinner } from "@/components/opensal/ui/spinner"

const adapter = createMockAdapter()
type List = { status: "loading" | "ready" | "error" | "unsupported"; error: string | null; reload: () => Promise<void> }

/** Every list goes through here, so none of them can fail without saying so. */
function Loaded({ name, list, children }: { name: string; list: List; children: React.ReactNode }) {
  if (list.status === "unsupported") return null
  if (list.status === "loading") return <p role="status" className="flex items-center gap-2"><Spinner />Loading {name}</p>
  const failed = list.error && <Alert variant="destructive" title={list.status === "error" ? `The ${name} did not load.` : `The ${name} may be out of date.`}>{list.error} <Button variant="link" size="link" onClick={list.reload}>Try again</Button></Alert>
  return <div className="flex flex-col gap-3">{failed}{list.status === "ready" && children}</div>
}

function Chart({ patientId }: { patientId: string }) {
  const { patient, error } = usePatient(patientId), labs = useRecords(patientId, "labs"), allergies = useRecords(patientId, "allergies"), act = useActions(patientId)
  if (error) return <Alert variant="destructive" title="This chart did not load.">{error}</Alert>
  if (!patient) return <Spinner />
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-border bg-card px-4 py-3">
        <h1 className="text-lg font-semibold">{patient.name}</h1>
        <p className="text-sm text-muted-foreground">{patient.birthDate ? `Born ${formatDate(patient.birthDate)}` : "Birth date not recorded"}, record <span className="font-mono">{patient.recordNumber ?? "not recorded"}</span></p>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 p-4">
        <Loaded name="lab results" list={labs}><LabResults panels={labs.items} onAcknowledge={async (panel, note, options) => { const done = await act.acknowledge(panel, note, options); if (!("error" in done)) await labs.reload(); return done }} /></Loaded>
        <Loaded name="allergies" list={allergies}><Allergies allergies={allergies.items} onAdd={allergies.add} onWithdraw={allergies.withdraw} /></Loaded>
      </main>
    </>
  )
}

export default function App() {
  return <ClinicalProvider adapter={adapter}><Chart patientId={MOCK_PATIENTS.rowan} /></ClinicalProvider>
}
```

On a phone, a tablet and a desktop the blocks lay themselves out: give them the whole width. For trends, read `show-numbers-in-charts`.

Don't add up, grade or explain results yourself. Reference ranges and critical flags come from the lab or the clinic.
