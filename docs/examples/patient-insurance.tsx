import * as React from "react"
import { PatientInsurance, type InsuranceProfile } from "@/components/opensal/clinical/patient-insurance"

const address = { street: "14 Sample Street", city: "Exampletown", state: "NY", zip: "10001" }, rowan = { name: { first: "Rowan", last: "Sample" }, born: "1968-03-14", sex: "F" as const, address, phone: "212-555-0142" }
const start: InsuranceProfile = {
  patient: { id: "rowan", ...rowan },
  coverages: [{
    id: "c1", order: 1, kind: "Group health plan", type: "PPO", insurer: "Sample Health", payer: "SAMPLE1", plan: "Choice PPO 500", member: "SHP 009 118 0245", group: "EX-2200", from: "2026-01-01", network: "in", holder: { relation: "Self", ...rowan }, approvals: [],
    permissions: { assign: { on: "2026-01-12", by: "Rowan Sample" }, release: { on: "2026-01-12", by: "Rowan Sample" } },
    benefits: { on: "2026-12-28", at: "8:02 AM", state: "active", deductible: [{ scope: "person", network: "in", total: 50000, left: 8000 }], most: [{ scope: "person", network: "in", total: 300000, left: 164000 }], costs: [{ care: "Office visit", in: "$25 copay" }, { care: "MRI and CT", in: "20% after the deductible", approval: "needed" }], limits: [{ care: "Physical therapy", total: 30, used: 11, unit: "visits a year" }] },
  }],
}

export default function Example() {
  const [profile, setProfile] = React.useState(start)
  // Save on your server, and ask the insurer there too, with stediCoverageCheck and benefitsFromStedi.
  return <PatientInsurance className="w-full" profile={profile} today="2026-12-28" me="Frankie Desk" onSave={setProfile} onAsk={async () => {}} onPicture={async () => "/api/cards/rowan-front"} />
}
