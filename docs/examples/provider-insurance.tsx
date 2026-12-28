import * as React from "react"
import { ProviderInsurance, type ProviderProfile } from "@/components/opensal/clinical/provider-insurance"

const address = { street: "1 Main Street", city: "Exampletown", state: "NY", zip: "10001-0001" }
const start: ProviderProfile = {
  id: "dt", kind: "person", name: "Dana Test", person: { first: "Dana", last: "Test" }, credentials: "MD", npi: "1234567893", tax: { id: "000006789", kind: "EIN" }, newPatients: true, specialties: [{ code: "207R00000X", name: "Internal medicine", main: true }],
  contact: { name: "Bo Trial", role: "Billing", email: "bo.trial@example.com", phone: "212-555-0104", address }, caqh: { id: "00000000", signed: "2026-09-14" }, billing: { name: "Example Clinic", npi: "1234567893", address, phone: "212-555-0100", accepts: true },
  licenses: [{ id: "l1", kind: "State license", number: "000000", state: "NY", from: "2009-08-01", to: "2027-08-31" }, { id: "l2", kind: "DEA registration", number: "AT1234563", state: "NY", from: "2024-02-15", to: "2027-02-14" }],
  places: [{ id: "p1", name: "Main Street", kind: "Private office", address, phone: "212-555-0100", main: true, newPatients: true }], joined: [{ id: "j1", insurer: "Sample Health", state: "in", number: "SH-44120", from: "2016-06-01", again: "2027-02-20" }, { id: "j2", insurer: "Demo Mutual", state: "applied", from: "2026-11-20" }],
  liability: [{ id: "i1", carrier: "Example Liability", policy: "EL-000123", each: 100000000, total: 300000000, from: "2026-04-01", to: "2027-04-01", kind: "Claims made" }], past: [{ id: "h1", kind: "School", name: "Example Medical School", from: "2001-08-15", to: "2005-05-20" }, { id: "h2", kind: "Work", name: "Example Clinic", from: "2005-07-01" }], hospitals: [], answers: {}, papers: [],
}

export default function Example() {
  const [profile, setProfile] = React.useState(start)
  return <ProviderInsurance className="w-full" profile={profile} today="2026-12-28" me="Dana Test" onSave={setProfile} onPaper={async (_, file) => ({ name: file.name })} />
}
