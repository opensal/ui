// A made-up claim, for demos and tests.
import type { Claim } from "./claim"

export const SAMPLE_CLAIM: Claim = {
  plan: { kind: "Group health plan", name: "Sample Health PPO", payer: "SAMPLE1", address: "PO Box 1000, Exampletown, NY 10001", group: "EX-2200" }, member: "SHP 009 118 0245",
  patient: { name: { last: "Sample", first: "Rowan", middle: "J" }, born: "1968-03-14", sex: "F", address: { street: "14 Sample Street", city: "Exampletown", state: "NY", zip: "10001" }, phone: "555-0142", account: "C2207R0" }, insured: { relation: "Self", name: { last: "Sample", first: "Rowan", middle: "J" }, born: "1968-03-14", sex: "F", address: { street: "14 Sample Street", city: "Exampletown", state: "NY", zip: "10001" }, phone: "555-0142" },
  related: { job: false, auto: false, other: false }, signed: { patient: "Signature on file", patientOn: "2026-12-28", insured: "Signature on file", clinicianOn: "2026-12-28" }, diagnoses: ["E87.5", "E11.22"],
  lines: [{ from: "2026-12-28", place: "11", code: "99214", modifiers: ["25"], diagnoses: ["E87.5", "E11.22"], charge: 18500, units: 1, npi: "1234567893" }, { from: "2026-12-28", place: "11", code: "93000", diagnoses: ["E87.5"], charge: 5000, units: 1, npi: "1234567893" }],
  tax: { id: "00-0000000", kind: "EIN" }, acceptsAssignment: true, paid: 2500, clinician: { last: "Test", first: "Dana" }, place: { name: "Example Clinic", address: { street: "1 Main Street", city: "Exampletown", state: "NY", zip: "10001" }, npi: "1987654328" }, billing: { name: "Example Clinic", address: { street: "1 Main Street", city: "Exampletown", state: "NY", zip: "10001" }, phone: "555-0100", npi: "1987654328" },
}
