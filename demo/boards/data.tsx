import * as React from "react"
import type { Coded } from "../../registry/shared/clinical"
import type { ClinicalAdapter } from "../../registry/shared/data/adapter"
import { ClinicalProvider, useActions, useBookingData, usePatient, useRecords } from "../../registry/shared/data/hooks"
import { createMockAdapter, MOCK_PATIENTS } from "../../registry/shared/data/mock"
import { Allergies } from "../../registry/web/blocks/allergies"
import { Booking } from "../../registry/web/blocks/booking"
import { LabResults } from "../../registry/web/blocks/lab-results"
import { Problems } from "../../registry/web/blocks/problems"
import { Alert } from "../../registry/web/ui/alert"
import { Segmented } from "../../registry/web/ui/segmented"
import { CONDITIONS } from "./record"

const TODAY = "2026-12-24"
/** The blocks on a made-up backend. "Bad connection" loses the next answer after the save was made. */
let lose = false
const mock = createMockAdapter({ delay: 60, today: TODAY, drop: (operation) => { if (!lose || operation !== "add") return false; lose = false; return true } })
// Rowan's records are slow, so a quick change of patient would show a mix-up.
const adapter: ClinicalAdapter = { ...mock, list: async (id, type, page) => { if (id === MOCK_PATIENTS.rowan) await new Promise((d) => setTimeout(d, 300)); return mock.list(id, type, page) } }

function Chart({ patientId }: { patientId: string }) {
  const { patient } = usePatient(patientId), allergies = useRecords(patientId, "allergies"), problems = useRecords(patientId, "problems"), labs = useRecords(patientId, "labs"), booking = useBookingData(patientId), act = useActions(patientId)
  return (
    <>
      <h1 className="text-xl font-semibold" data-testid="name">{patient?.name ?? "Loading"}</h1>
      {allergies.error && <Alert variant="destructive" title="These may be out of date.">{allergies.error}</Alert>}
      <div className="grid grid-cols-2 items-start gap-6" data-testid="chart" data-status={allergies.status}>
        <Allergies allergies={allergies.items} onAdd={allergies.add} onWithdraw={allergies.withdraw} />
        <Problems problems={problems.items} options={CONDITIONS as Coded[]} onAdd={problems.add} onWithdraw={problems.withdraw} />
      </div>
      {labs.items.length > 0 && <LabResults today={TODAY} panels={labs.items} onAcknowledge={async (p, note, o) => { const r = await act.acknowledge(p, note, o); await labs.reload(); return r }} />}
      {booking.services && <Booking services={booking.services} clinicians={booking.clinicians} loadSlots={booking.loadSlots} onBook={booking.onBook} onCancel={booking.onCancel} />}
    </>
  )
}
export function Data() {
  const [who, setWho] = React.useState(MOCK_PATIENTS.rowan)
  return (
    <ClinicalProvider adapter={adapter}>
      <main className="flex w-360 flex-col gap-6 bg-background px-16 py-14 text-sm text-foreground">
        <div className="flex gap-4"><Segmented aria-label="Patient" options={[{ value: MOCK_PATIENTS.rowan, label: "Rowan" }, { value: MOCK_PATIENTS.ada, label: "Ada" }]} value={who} onValueChange={setWho} /><button type="button" className="underline" onClick={() => { lose = true }}>Bad connection</button></div>
        <Chart key={who} patientId={who} />
        <Same patientId={who} />
      </main>
    </ClinicalProvider>
  )
}
/** Without a key, so the hook itself has to drop the other patient's records. */
function Same({ patientId }: { patientId: string }) {
  const problems = useRecords(patientId, "problems"), { patient } = usePatient(patientId)
  return <output data-testid="same">{`${patient?.name ?? "?"}: ${problems.status} ${problems.items.map((p) => p.problem.text).join("|")}`}</output>
}
