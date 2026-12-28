import * as React from "react"
import { ProviderEnrollment, type Enrollment } from "@/components/opensal/clinical/provider-enrollment"

const contact = { name: "Bo Trial", email: "bo.trial@example.com", phone: "212-555-0104", address: { street: "1 Main Street", city: "Exampletown", state: "NY", zip: "10001" } }
const start: Enrollment[] = [{
  id: "e1", kind: "files", files: ["payments"], provider: { id: "ec", name: "Example Clinic", npi: "1234567893", tax: "6789" }, insurer: { name: "Sample Health", payer: "SAMPLE1" }, state: "yours", contact, email: "bo.trial@example.com", made: "2026-12-14", sent: "2026-12-14", papers: [],
  tasks: [{ id: "t1", title: "Sign the insurer’s form", what: "Let the owner sign it, and add the signed copy here.", whose: "you", fields: [{ key: "FORM", name: "The signed form", kind: "paper" }] }], steps: [{ state: "sent", on: "2026-12-14", by: "Bo Trial" }, { state: "working", on: "2026-12-15" }, { state: "yours", on: "2026-12-18" }],
}]

export default function Example() {
  const [all, setAll] = React.useState(start), put = (e: Enrollment) => setAll((o) => [e, ...o.filter((x) => x.id !== e.id)])
  // On your server: checkEnrollment first, then stediEnrollments for the clearinghouse.
  return <ProviderEnrollment className="w-full" enrollments={all} today="2026-12-28" me="Dana Test" email="bo.trial@example.com" providers={[{ id: "ec", name: "Example Clinic", npi: "1234567893", tax: "000006789", contact }]} insurers={[{ name: "Sample Health", payer: "SAMPLE1", files: ["payments"], dates: true }, { name: "Demo Mutual", payer: "DEMO02", files: ["professional", "payments"] }]} onSave={put} onSend={put} onTask={(e, t) => put({ ...e, state: "working", tasks: e.tasks.map((x) => (x.id === t.id ? { ...x, done: true } : x)) })} />
}
