import { Allergies } from "@/components/opensal/blocks/allergies"
import { LabResults } from "@/components/opensal/blocks/lab-results"
import { Problems } from "@/components/opensal/blocks/problems"
import { ClinicalProvider, useActions, usePatient, useRecords } from "@/components/opensal/shared/data/hooks"
import { createHttpAdapter } from "@/components/opensal/shared/data/http"

// Make it once, outside your components.
const adapter = createHttpAdapter({ url: "/api/clinical" })

function Chart({ patientId }: { patientId: string }) {
  const { patient, error } = usePatient(patientId)
  const allergies = useRecords(patientId, "allergies"), problems = useRecords(patientId, "problems"), labs = useRecords(patientId, "labs"), { acknowledge } = useActions(patientId)
  if (error) return <p role="alert">{error}</p>
  return (
    <main className="flex flex-col gap-6">
      <h1>{patient?.name ?? "Loading"}</h1>
      <Allergies allergies={allergies.items} onAdd={allergies.add} onWithdraw={allergies.withdraw} />
      <Problems problems={problems.items} onAdd={problems.add} />
      <LabResults panels={labs.items} onAcknowledge={acknowledge} />
    </main>
  )
}

export default function ChartPage({ patientId }: { patientId: string }) {
  return <ClinicalProvider adapter={adapter}><Chart patientId={patientId} /></ClinicalProvider>
}
