import { claimMap, fillClaim, mapClaim, totalOf } from "@/components/opensal/shared/claims/claim"
import { toCms1500 } from "@/components/opensal/shared/claims/cms-1500"
import { fhirClaim } from "@/components/opensal/shared/claims/fhir"
import { stediClaim } from "@/components/opensal/shared/claims/stedi"
import { to837P } from "@/components/opensal/shared/claims/x12-837"

const row = { member_id: "SHP0091180245", last_name: "Sample", first_name: "Rowan", icd: ["E87.5"], payer: "SAMPLE1", claim_no: "C2207", npi: "1234567893" }
const address = { street: "1 Main Street", city: "Exampletown", state: "NY", zip: "10001" }, person = { name: { last: "Sample", first: "Rowan" }, born: "1968-03-14", sex: "F" as const, address }

// In: from your own record to one claim.
const claim = fillClaim(row, { member: "member_id", "plan.payer": "payer", "plan.name": () => "Sample Health PPO", diagnoses: "icd", patient: (r) => ({ ...person, account: r.claim_no }), insured: () => ({ ...person, relation: "Self" }), lines: (r) => [{ from: "2026-12-28", place: "11", code: "99214", diagnoses: r.icd, charge: 18500, units: 1, npi: r.npi }], tax: () => ({ id: "00-0000000", kind: "EIN" }), clinician: () => ({ last: "Test", first: "Dana" }), billing: (r) => ({ name: "Example Clinic", address, npi: r.npi, phone: "555-0100" }) })

// Out: to the form, a file for any clearinghouse, FHIR, or Stedi.
const file = to837P([claim], { sender: { id: "CLINIC1", name: "Example Clinic", contact: "Frankie Desk", phone: "555-0100" }, receiver: { id: "CLEARING", name: "Example Clearinghouse" }, control: 1, test: true, on: { day: "2026-12-28", time: "10:30" } })
const outputs = { form: toCms1500(claim), fhir: fhirClaim.to(claim, { created: "2026-12-28" }), stedi: stediClaim.to(claim) }

// A service that isn't here: say which field goes where.
const mine = claimMap<{ patient: { surname: string }; amount: number }>({ name: "My clearinghouse", to: (c) => mapClaim(c, { "patient.surname": "patient.name.last", amount: (x) => totalOf(x) / 100 }) })

export default function Example() {
  return <div className="flex w-full flex-col gap-3 text-sm"><p>One claim, {Object.keys(outputs).length + 2} ways out.</p><pre className="max-h-60 overflow-auto rounded-inset bg-muted p-4 font-mono text-xs/5">{JSON.stringify(mine.to(claim), null, 2)}{"\n\n"}{file}</pre></div>
}
