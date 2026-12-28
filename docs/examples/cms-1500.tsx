import * as React from "react"
import { Cms1500Editor, toCms1500 } from "@/components/opensal/clinical/cms-1500"
import { fillClaim } from "@/components/opensal/shared/claims/claim"

// Your own record, whatever it looks like.
const visit = { id: "C-2207", plan: { title: "Sample Health PPO", number: "SAMPLE1" }, person: { family: "Sample", given: "Rowan", dob: "1968-03-14", card: "SHP 009 118 0245" }, codes: ["E87.5"], fees: [{ cpt: "99214", dollars: 185 }], day: "2026-12-28" }
const home = { street: "14 Sample Street", city: "Exampletown", state: "NY", zip: "10001" }, clinic = { name: "Example Clinic", address: { ...home, street: "1 Main Street" }, npi: "1234567893" }

// Our field on the left, yours on the right: a path, or a function.
const claim = fillClaim(visit, {
  "plan.name": "plan.title", "plan.payer": "plan.number", member: "person.card", "patient.account": "id", "patient.name.last": "person.family", "patient.name.first": "person.given", "patient.born": "person.dob", "patient.sex": () => "F", "patient.address": () => home,
  "insured.name": (v) => ({ last: v.person.family, first: v.person.given }), "insured.born": "person.dob", "insured.sex": () => "F", "insured.address": () => home, diagnoses: "codes",
  lines: (v) => v.fees.map((f) => ({ from: v.day, place: "11", code: f.cpt, diagnoses: v.codes, charge: f.dollars * 100, units: 1, npi: "1234567893" })),
  signed: () => ({ patient: "Signature on file", insured: "Signature on file" }), clinician: () => ({ last: "Test", first: "Dana" }), tax: () => ({ id: "00-0000000", kind: "EIN" }), place: () => clinic, billing: () => clinic,
})

export default function Example() {
  const [form, setForm] = React.useState(() => toCms1500(claim)), [sent, setSent] = React.useState(false)
  return <Cms1500Editor className="w-full" form={form} onFormChange={setForm} readOnly={sent} payer={claim.plan.name} payerId={claim.plan.payer} doctor="Dana Test" known={{ member: visit.person.card }} onSend={() => setSent(true)} />
}
