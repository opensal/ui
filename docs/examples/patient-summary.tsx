import { PatientSummary } from "@/components/opensal/blocks/patient-summary"

export default function Example() {
  return (
    <PatientSummary
      className="w-full"
      today="2026-12-24"
      patient={{ name: "Rowan Sample", sex: "Female", birthDate: "1968-03-14", recordNumber: "DEMO-0042" }}
      allergies={[{ id: "a1", substance: { text: "Penicillin" }, reaction: "Hives" }, { id: "a2", substance: { text: "Shellfish" }, review: "pending" }]}
      problems={[{ id: "p1", problem: { text: "Type 2 diabetes" }, since: "2019" }]}
      nextVisit={{ id: "v1", reason: "Follow-up", at: "2027-01-05T10:30", clinician: "Dr. Test" }}
    />
  )
}
