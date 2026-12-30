import * as React from "react"
import { Cms1500Editor, toCms1500 } from "@/components/opensal/clinical/cms-1500"
import { fillClaim } from "@/components/opensal/shared/claims/claim"
import { fromCms1500, type Cms1500Form } from "@/components/opensal/shared/claims/cms-1500"
import { to837P } from "@/components/opensal/shared/claims/x12-837"

/** A visit, the way your own database keeps it. */
export interface Visit { id: string; plan: string; payer: string; card: string; last: string; first: string; born: string; day: string; diagnoses: string[]; code: string; cents: number; npi: string }

// Our field on the left. Yours on the right: a path, or a function.
export const claimOf = (visit: Visit) => fillClaim(visit, {
  "plan.name": "plan", "plan.payer": "payer", member: "card", "patient.account": "id",
  "patient.name.last": "last", "patient.name.first": "first", "patient.born": "born", diagnoses: "diagnoses",
  lines: (v) => [{ from: v.day, place: "11", code: v.code, diagnoses: v.diagnoses, charge: v.cents, units: 1, npi: v.npi }],
})

/** A test file for a clearinghouse that takes 837P. */
export const fileOf = (form: Cms1500Form, payer: string) => to837P([fromCms1500(form, { payer })], {
  sender: { id: "CLINIC1", name: "Example Clinic", contact: "Frankie Desk", phone: "555-0100" },
  receiver: { id: "CLEARING", name: "Example Clearinghouse" }, control: 1, test: true, on: { day: "2026-12-28", time: "10:30" },
})

export default function ClaimPage({ visit, onSend }: { visit: Visit; onSend: (file: string) => void }) {
  const claim = claimOf(visit), [form, setForm] = React.useState(() => toCms1500(claim))
  return <Cms1500Editor form={form} onFormChange={setForm} payer={visit.plan} payerId={visit.payer} onSend={() => onSend(fileOf(form, visit.payer))} />
}
