import * as React from "react"
import type { Allergy, Coded, Prescription, Problem, ReportedMedicine } from "../../registry/shared/clinical"
import { Allergies } from "../../registry/web/blocks/allergies"
import { PatientSummary } from "../../registry/web/blocks/patient-summary"
import { Prescriptions } from "../../registry/web/blocks/prescriptions"
import { Problems } from "../../registry/web/blocks/problems"
import { Block } from "../../registry/web/blocks/record-list"
import { ReportedMedicines } from "../../registry/web/blocks/reported-medicines"
import { SaveStatus } from "../../registry/web/clinical/save-status"

const ICD = "http://hl7.org/fhir/sid/icd-10-cm", icd = (text: string, code: string): Coded => ({ text, codings: [{ system: ICD, code }] })
export const CONDITIONS = [icd("Asthma", "J45.909"), icd("High blood pressure", "I10"), icd("High cholesterol", "E78.5"), icd("Iron deficiency anemia", "D50.9"), icd("Migraine", "G43.909"), icd("Osteoarthritis of the knee", "M17.9"), icd("Type 2 diabetes", "E11.9"), icd("Underactive thyroid", "E03.9")]
const PRESCRIPTIONS: Prescription[] = [
  { id: "r1", medicine: { text: "Lisinopril" }, strength: "20 mg", directions: "One tablet, once a day", frequency: "once a day", prescriber: "Dr. Test", date: "2026-02-03", refills: 3 },
  { id: "r2", medicine: { text: "Metformin" }, strength: "500 mg", directions: "One tablet, twice a day with food", frequency: "twice a day", prescriber: "Dr. Test", date: "2026-02-03", refills: 3 },
  { id: "r3", medicine: { text: "Atorvastatin" }, strength: "40 mg", directions: "One tablet, at night", frequency: "at night", prescriber: "Dr. Mock", date: "2026-06-09", refills: 5 },
  { id: "r4", medicine: { text: "Naproxen" }, strength: "250 mg", directions: "One tablet, as needed", prescriber: "Dr. Mock", date: "2026-01-12", ended: "2026-09-28" },
]
const SAVES = [["applied", "On the record now", ""], ["pending_review", "Received, not accepted", "A clinician decides"], ["draft", "Unsigned", "A clinician finishes it"], ["queued", "On this device only", "Sends when online"], ["failed", "Refused", "Says why, keeps the text"]] as const

export function Record() {
  const [allergies, setAllergies] = React.useState<Allergy[]>([{ id: "a1", substance: { text: "Penicillin" }, reaction: "Hives", source: "Confirmed 3 Feb 2026" }, { id: "a2", substance: { text: "Shellfish" }, reaction: "Lip swelling", source: "From intake form", review: "pending" }])
  const [problems, setProblems] = React.useState<Problem[]>([{ id: "p1", problem: icd("Type 2 diabetes", "E11.9"), since: "2019" }, { id: "p2", problem: icd("High blood pressure", "I10"), since: "2017" }, { id: "p3", problem: icd("Kidney disease, stage 3a", "N18.31"), since: "2024" }])
  const [medicines, setMedicines] = React.useState<ReportedMedicine[]>([{ id: "m1", medicine: { text: "Ibuprofen" }, dose: "400 mg", frequency: "As needed", source: "Reported today", review: "pending" }]), [keys, setKeys] = React.useState<string[]>([])
  const extra = { source: "Reported today", review: "pending" as const }
  // Typing "Offline test" shows what a failed save does: it fails once, then works.
  const answer = (name: string, key: string, add: () => void) => { setKeys((k) => [...k, key]); if (name === "Offline test" && !keys.includes(key)) return { error: "The clinic could not be reached. Your words are still here." }; add(); return { outcome: "pending_review" as const } }
  return (
    <main className="flex w-360 flex-col gap-6 bg-background px-16 py-14 text-sm text-foreground">
      <div className="grid grid-cols-3 items-start gap-6">
        <Allergies data-spec="Allergies" defaultOpen allergies={allergies} onAdd={(a, { idempotencyKey: id }) => answer(a.substance.text, id, () => setAllergies((l) => [...l, { ...a, ...extra, id }]))} onWithdraw={(a) => setAllergies((l) => l.filter((x) => x !== a))} />
        <Problems data-spec="Problems" defaultOpen options={CONDITIONS} problems={problems} onAdd={(p, { idempotencyKey: id }) => answer(p.problem.text, id, () => setProblems((l) => [...l, { ...p, ...extra, id }]))} onWithdraw={(p) => setProblems((l) => l.filter((x) => x !== p))} />
        <ReportedMedicines data-spec="Reported medicine" defaultOpen medicines={medicines} onAdd={(m, { idempotencyKey: id }) => answer(m.medicine.text, id, () => setMedicines((l) => [...l, { ...m, ...extra, id }]))} onWithdraw={(m) => setMedicines((l) => l.filter((x) => x !== m))} />
      </div>
      <div className="grid grid-cols-3 items-start gap-6">
        <Prescriptions data-spec="Prescriptions" className="col-span-2" prescriptions={PRESCRIPTIONS} />
        <Block data-spec="What a save can say" title="What a save can say" className="gap-3 pb-2"><div>{SAVES.map(([outcome, name, text]) => <div key={outcome} className="box-content flex min-h-14.5 items-center gap-3.5 border-t border-border"><span className="w-34 shrink-0"><SaveStatus outcome={outcome} /></span><span><b className="font-semibold">{name}</b>{text && <><br /><span className="text-muted-foreground">{text}</span></>}</span></div>)}</div></Block>
      </div>
      <PatientSummary data-spec="Rowan Sample" today="2026-12-24" patient={{ name: "Rowan Sample", sex: "Female", birthDate: "1968-03-14", recordNumber: "DEMO-0042" }} allergies={allergies} problems={problems} prescriptions={PRESCRIPTIONS} reported={medicines} nextVisit={{ id: "v1", reason: "Follow-up", at: "2027-01-05T10:30", clinician: "Dr. Test" }} pastVisits={[{ id: "v2", reason: "Follow-up", at: "2026-11-26" }, { id: "v3", reason: "Blood test", at: "2026-10-22" }]} notes={[{ id: "n1", title: "Follow-up", status: "draft" }, { id: "n2", title: "Follow-up", status: "signed", date: "2026-11-26" }]} />
      <output data-testid="keys" className="hidden">{keys.join(" ")}</output>
    </main>
  )
}
