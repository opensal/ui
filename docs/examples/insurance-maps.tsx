import { checkCoverage, emptyCoverage, whoPaysFirst } from "@/components/opensal/shared/insurance/coverage"
import { fhirCoverage, fillCoverage } from "@/components/opensal/shared/insurance/maps"
import { benefitsFromStedi, stediCoverageCheck } from "@/components/opensal/shared/insurance/stedi"

const patient = { id: "rowan", name: { first: "Rowan", last: "Sample" }, born: "1968-03-14", sex: "F" as const, address: { street: "14 Sample Street", city: "Exampletown", state: "NY", zip: "10001" } }

// In: from your own record. Our field on the left, yours on the right.
const row = { carrier: "Sample Health", carrier_no: "SAMPLE1", policy_no: "SHP 009 118 0245", since: "2026-01-01" }
const plan = fillCoverage(row, patient, { insurer: "carrier", payer: "carrier_no", member: "policy_no", from: "since", plan: () => "Choice PPO 500" })

// Out: a question for Stedi, and a FHIR Coverage. Send the question on your server.
const question = stediCoverageCheck(plan, patient, { npi: "1234567893" }), fhir = fhirCoverage.to(plan, patient)
// Back in: what the insurer said.
const benefits = benefitsFromStedi({ plans: [{ benefits: { statuses: [{ status: "ACTIVE_COVERAGE", service: { value: "30" } }], coPayment: [{ amount: "25", service: { value: "98", definition: "Office visit" }, network: { indicator: "IN_NETWORK" } }] } }] }, { on: "2026-12-28" })
const first = whoPaysFirst({ blackLung: false, work: false, accident: false, because: "age", group: true, working: true, size: "100 or more" })

export default function Example() {
  const open = checkCoverage({ ...plan, benefits }, { today: "2026-12-28" }).filter((c) => !c.ok)
  return <div className="flex w-full flex-col gap-3 text-sm"><p>{first?.[0].first} pays first. {open.length} things to fix, and {checkCoverage(emptyCoverage("c2", 2, patient), { today: "2026-12-28" }).filter((c) => !c.ok).length} on an empty plan.</p><pre className="max-h-60 overflow-auto rounded-inset bg-muted p-4 font-mono text-xs/5">{JSON.stringify({ question, benefits, fhir }, null, 2)}</pre></div>
}
