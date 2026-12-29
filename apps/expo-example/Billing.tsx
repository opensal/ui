// Insurance and claims on a phone or a tablet, with made-up people. The docs take each example from here, from its name to the next one. Open one with opensal://screen/<name>, or /?screen/<name> on the web.
import * as React from "react"
import type { Edges } from "./Apps"
import { Cms1500Editor, toCms1500, type Cms1500Form } from "./src/native/clinical/cms-1500"
import { PatientInsurance } from "./src/native/clinical/patient-insurance"
import { ProviderEnrollment, type Enrollable, type EnrollingInsurer } from "./src/native/clinical/provider-enrollment"
import { ProviderInsurance } from "./src/native/clinical/provider-insurance"
import { SAMPLE_CLAIM } from "./src/shared/claims/sample"
import { SAMPLE_ENROLLMENTS, SAMPLE_INSURANCE, SAMPLE_PROVIDER } from "./src/shared/insurance/sample"

const NOTHING = () => {}
const TODAY = "2026-12-28"
const SPACE = globalThis as { serverDown?: boolean; lastSent?: string }
/** Stands in for your server. The checks can make it say no. */
async function server(what: string, data: unknown) { if (SPACE.serverDown) throw new Error("no"); SPACE.lastSent = `${what} ${JSON.stringify(data)}` }

// patient-insurance
function PatientPlans(e: Edges) {
  const [profile, setProfile] = React.useState(SAMPLE_INSURANCE)
  return <PatientInsurance {...e} profile={profile} today={TODAY} me="Frankie Desk" onBack={NOTHING}
    onSave={async (next) => { await server("saved", next); setProfile(next) }}
    onAsk={async (plan) => { await server("asked", plan.insurer); setProfile((p) => ({ ...p, coverages: p.coverages.map((x) => (x.id === plan.id && x.benefits ? { ...x, benefits: { ...x.benefits, on: TODAY, at: "10:40 AM" } } : x)) })) }}
    // Open your camera here, keep the picture, and give back its address.
    onPicture={async () => "#new"} />
}

// provider-insurance
function ProviderFile(e: Edges) {
  const [profile, setProfile] = React.useState(SAMPLE_PROVIDER)
  return <ProviderInsurance {...e} profile={profile} today={TODAY} me="Dana Test" onBack={NOTHING} onSave={async (next) => { await server("saved", next); setProfile(next) }}
    // Open your file picker here, keep the paper, and give back its name.
    onPaper={async () => ({ name: "New paper.pdf" })} onJoin={(insurer) => server("join", insurer)} />
}

// provider-enrollment
const CONTACT = SAMPLE_ENROLLMENTS[0].contact
const PROVIDERS: Enrollable[] = [{ id: "ec", name: "Example Clinic", npi: "1234567893", tax: "000006789", contact: CONTACT, ptan: "DEMO1234" }, { id: "dt", name: "Dana Test", npi: "1234567893", tax: "000006789", person: true, contact: CONTACT }]
const INSURERS: EnrollingInsurer[] = [
  { name: "Sample Health", payer: "SAMPLE1", files: ["payments"], dates: true, takes: "1 to 2 days" },
  { name: "Medicare", payer: "DEMOMC", files: ["eligibility", "professional", "status", "payments"], needsPtan: true, medicare: true, movesAll: true, takes: "up to 30 days" },
  { name: "Demo Mutual", payer: "DEMO02", files: ["payments"], takes: "1 to 2 weeks" },
  { name: "Example State Medicaid", payer: "DEMOMD", files: ["professional", "payments"], takes: "up to 30 days" },
]
function Enrollments(e: Edges) {
  const [all, setAll] = React.useState(SAMPLE_ENROLLMENTS), put = (what: string) => async (x: (typeof all)[number]) => { await server(what, x); setAll((o) => (o.some((y) => y.id === x.id) ? o.map((y) => (y.id === x.id ? x : y)) : [x, ...o])) }
  return <ProviderEnrollment {...e} enrollments={all} providers={PROVIDERS} insurers={INSURERS} today={TODAY} email="bo.trial@example.com" me="Dana Test" onBack={NOTHING} onSave={put("saved")} onSend={put("sent")}
    onPickFile={async () => ({ name: "Signed letter.pdf", uri: "file:///signed-letter.pdf", type: "application/pdf" })}
    onTask={async (x, task, answers) => { await server("task", Object.keys(answers)); setAll((o) => o.map((y) => (y.id === x.id ? { ...y, state: "working", why: undefined, tasks: y.tasks.map((t) => (t.id === task.id ? { ...t, done: true, doneOn: TODAY } : t)) } : y))) }}
    onDelete={async (x) => { await server("deleted", x.id); setAll((o) => o.filter((y) => y.id !== x.id)) }} />
}

// cms-1500
const KNOWN = { member: "SHP 009 118 0245", name: "Sample, Rowan, J", born: "1968-03-14", street: "14 Sample Street", approval: { needed: false } }
function ClaimForm(e: Edges) {
  const [form, setForm] = React.useState<Cms1500Form>(() => ({ ...toCms1500(SAMPLE_CLAIM), "1a": "SHP009118024" }))
  return <Cms1500Editor {...e} title="Claim for Rowan" form={form} onFormChange={setForm} payer="Sample Health PPO" payerAddress="PO Box 1000, Exampletown, NY 10001" payerId="SAMPLE1" doctor="Dana Test" known={KNOWN}
    back={{ why: "The member number has a digit missing.", have: "The card photo shows 10 digits. The claim has 9." }} onBack={NOTHING} onPrint={NOTHING} onSave={(next) => server("saved", next)} onSend={(claim) => server("sent", claim)} />
}

export const BILLING: Record<string, (e: Edges) => React.ReactNode> = { patientinsurance: PatientPlans, providerinsurance: ProviderFile, providerenrollment: Enrollments, cmsform: ClaimForm }
