import * as React from "react"
import { PatientInsurance } from "../../registry/web/clinical/patient-insurance"
import { ProviderEnrollment, type Enrollable, type EnrollingInsurer } from "../../registry/web/clinical/provider-enrollment"
import { ProviderInsurance } from "../../registry/web/clinical/provider-insurance"
import { SAMPLE_ENROLLMENTS, SAMPLE_INSURANCE, SAMPLE_PROVIDER } from "../../registry/shared/insurance/sample"

const TODAY = "2026-12-28", fails = () => new URLSearchParams(location.search).has("fail")
/** Somebody with a plan from work and Medicare. `fail` has a server that says no. */
export function Insurance() {
  const [profile, setProfile] = React.useState(SAMPLE_INSURANCE), [log, setLog] = React.useState("")
  return <main className="bg-background p-4 sm:p-6"><h1 className="pb-4 text-xl font-semibold">Insurance</h1><PatientInsurance profile={profile} today={TODAY} me="Frankie Desk" onSave={(n) => { if (fails()) throw new Error("no"); setProfile(n); setLog(JSON.stringify(n)) }} onAsk={(c) => { if (fails()) throw new Error("no"); setProfile((p) => ({ ...p, coverages: p.coverages.map((x) => (x.id === c.id ? { ...x, benefits: { ...x.benefits!, on: TODAY, at: "10:40 AM" } } : x)) })) }} onPicture={async () => "#new"} /><output data-testid="log" hidden>{log}</output></main>
}

const Page = ({ title, log, children }: { title: string; log: string; children: React.ReactNode }) => <main className="bg-background p-4 sm:p-6"><h1 className="pb-4 text-xl font-semibold">{title}</h1>{children}<output data-testid="log" hidden>{log}</output></main>
/** A clinician's profile for insurers. */
export function Provider() {
  const [profile, setProfile] = React.useState(SAMPLE_PROVIDER), [log, setLog] = React.useState("")
  return <Page title="Provider profile" log={log}><ProviderInsurance profile={profile} today={TODAY} me="Dana Test" onSave={(n) => { if (fails()) throw new Error("no"); setProfile(n); setLog(JSON.stringify(n)) }} onPaper={async (_, f) => ({ name: f.name })} onJoin={(i) => setLog(`join ${i}`)} /></Page>
}
const CONTACT = SAMPLE_ENROLLMENTS[0].contact
const PEOPLE: Enrollable[] = [{ id: "ec", name: "Example Clinic", npi: "1234567893", tax: "000006789", contact: CONTACT, ptan: "DEMO1234" }, { id: "dt", name: "Dana Test", npi: "1234567893", tax: "000006789", person: true, contact: CONTACT }]
const INSURERS: EnrollingInsurer[] = [{ name: "Sample Health", payer: "SAMPLE1", files: ["payments"], dates: true, takes: "1 to 2 days" }, { name: "Medicare", payer: "DEMOMC", files: ["eligibility", "professional", "status", "payments"], needsPtan: true, medicare: true, movesAll: true, takes: "up to 30 days" }, { name: "Demo Mutual", payer: "DEMO02", files: ["payments"], takes: "1 to 2 weeks" }, { name: "Example State Medicaid", payer: "DEMOMD", files: ["professional", "payments"], takes: "up to 30 days" }]
/** What a clinic asked insurers for. */
export function Enrollment() {
  const [all, setAll] = React.useState(SAMPLE_ENROLLMENTS), [log, setLog] = React.useState(""), put = (what: string) => (e: (typeof all)[number]) => { if (fails()) throw new Error("no"); setAll((o) => (o.some((x) => x.id === e.id) ? o.map((x) => (x.id === e.id ? e : x)) : [e, ...o])); setLog(`${what} ${JSON.stringify(e)}`) }
  return <Page title="Enrollments" log={log}><ProviderEnrollment enrollments={all} providers={PEOPLE} insurers={INSURERS} today={TODAY} email="bo.trial@example.com" me="Dana Test" onSave={put("saved")} onSend={put("sent")} onTask={(e, t, a) => { setAll((o) => o.map((x) => (x.id === e.id ? { ...x, state: "working", why: undefined, tasks: x.tasks.map((y) => (y.id === t.id ? { ...y, done: true, doneOn: TODAY } : y)) } : x))); setLog(`task ${Object.keys(a).join(",")}`) }} onDelete={(e) => { setAll((o) => o.filter((x) => x.id !== e.id)); setLog(`deleted ${e.id}`) }} /></Page>
}
