import * as React from "react"
import type { CareProblem, ConsentItem, Goal, Immunization } from "../../registry/shared/blocks/care"
import type { Coded } from "../../registry/shared/clinical"
import { CarePlan } from "../../registry/web/blocks/care-plan"
import { Consent } from "../../registry/web/blocks/consent"
import { Goals } from "../../registry/web/blocks/goals"
import { Immunizations } from "../../registry/web/blocks/immunizations"
import { Segmented } from "../../registry/web/ui/segmented"

const cvx = (text: string, code: string): Coded => ({ text, codings: [{ system: "http://hl7.org/fhir/sid/cvx", code }] })
const VACCINES = [cvx("Flu, 2026 to 2027", "140"), cvx("Tetanus, diphtheria, whooping cough", "115"), cvx("Pneumonia", "216"), cvx("Shingles", "187"), cvx("Hepatitis B", "43")]
const PEOPLE = ["Dr. Test", "Nurse Demo", "Rowan"]
const WORDING = { version: "3", paragraphs: ["Sample wording for this design. It is not for real use.", "Your clinic would like to share parts of your record with a specialist who is helping with your care.", "What is shared: your problems, medicines, allergies and recent results. Nothing else is shared.", "Who sees it: only the specialist team named on your referral.", "How it is sent: by a secure link that only the specialist team can open.", "How long it lasts: one year, or until you change your mind.", "What happens to old copies: if you withdraw, nothing new is sent. The specialist may have to keep what they already used for your care.", "Saying no does not affect your care here. You can still see the specialist, and you can take papers with you.", "You can change your mind at any time, in the same place you agreed."] }

export function Care() {
  const [records, setRecords] = React.useState<Immunization[]>([{ id: "i1", vaccine: cvx("Flu, 2025 to 2026", "140"), status: "given", date: "2025-10-14", lot: "FX2201", arm: "left" }, { id: "i2", vaccine: cvx("Pneumonia", "216"), status: "given", date: "2026-02-03", lot: "PN0457", arm: "right" }, { id: "i3", vaccine: cvx("Shingles, first dose", "187"), status: "pending", date: "June 2026", place: "Example Pharmacy" }, { id: "i4", vaccine: cvx("Hepatitis B", "43"), status: "not_given", date: "2026-02-03", reason: "Patient said no" }])
  const [goals, setGoals] = React.useState<Goal[]>([{ id: "g1", text: "Get my sugar down", progress: { from: 8.9, now: 7.8, to: 7 }, detail: "HbA1c is 7.8, aiming for 7.0", due: "By June 2027" }, { id: "g2", text: "Walk with my sister most days", progress: { from: 0, now: 3, to: 5 }, detail: "3 of 5 days last week", due: "By March 2027" }, { id: "g3", text: "Take my medicines without help", detail: "Uses a weekly pill box", due: "Agreed 26 Nov", met: true }])
  const [problems, setProblems] = React.useState<CareProblem[]>([
    { id: "bp", name: "High blood pressure", aim: "Aim: below 130/80", tasks: [{ id: "t1", text: "Repeat potassium test", owner: "Dr. Test", due: "Today" }, { id: "t2", text: "Check blood pressure at home, twice a week", owner: "Rowan", due: "Until 5 Jan" }, { id: "t3", text: "Ask about ibuprofen use", due: "By 28 Dec" }] },
    { id: "dm", name: "Type 2 diabetes", aim: "Aim: HbA1c 7.0", tasks: [{ id: "t4", text: "Book eye check", owner: "Nurse Demo", due: "18 Dec", overdue: true }, { id: "t5", text: "Foot check", owner: "Nurse Demo", due: "Done 26 Nov", done: true }, { id: "t6", text: "Keep a food diary for a week", owner: "Rowan", due: "By 4 Jan" }] },
    { id: "ck", name: "Kidney disease, stage 3a", aim: "Aim: keep eGFR steady", tasks: [{ id: "t7", text: "Send referral to kidney clinic", due: "By 31 Dec" }, { id: "t8", text: "Repeat eGFR", owner: "Dr. Test", due: "March 2027" }] },
  ])
  const [consents, setConsents] = React.useState<ConsentItem[]>([{ id: "video", name: "Video visits", status: "agreed", detail: "Agreed 3 Feb 2026, version 2" }, { id: "share", name: "Sharing with a specialist", status: "undecided", detail: "Not decided yet" }, { id: "research", name: "Research", status: "withdrawn", detail: "Withdrawn 9 Jun 2026" }])
  const [place, setPlace] = React.useState("kit"), [log, setLog] = React.useState<string[]>([]), add = (s: string) => setLog((l) => [...l, s])
  const task = (id: string, change: object) => setProblems((all) => all.map((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === id ? { ...t, ...change } : t)) }))), consent = (id: string, change: Partial<ConsentItem>) => setConsents((all) => all.map((c) => (c.id === id ? { ...c, ...change } : c)))
  return (
    <main className="flex w-360 flex-col gap-6 bg-background px-16 py-14 text-sm text-foreground">
      <div className="grid grid-cols-3 items-start gap-6">
        <Immunizations data-spec="Immunizations" className="col-span-2" defaultOpen today="2026-12-24" vaccines={VACCINES} records={records} onAdd={(r, { idempotencyKey: id }) => { setRecords((all) => [{ ...r, id }, ...all]); return { outcome: r.status === "pending" ? "pending_review" : "applied" } }} />
        <Goals data-spec="Goals" patientName="Rowan" goals={goals} onAdd={(g, { idempotencyKey: id }) => { setGoals((all) => [...all, { ...g, id }]); return { outcome: "applied" } }} onMet={(g, met) => setGoals((all) => all.map((x) => (x.id === g.id ? { ...x, met } : x)))} />
      </div>
      <CarePlan data-spec="Care plan" description="Every task has one owner and a date. Next review 5 January 2027." people={PEOPLE} problems={problems} onDone={(t, done) => task(t.id, { done })} onOwner={(t, owner) => task(t.id, { owner })} />
      <Consent data-spec="Consent" items={consents} defaultItem="share" signer="Rowan Sample" wordingFor={() => WORDING} handoff={place === "other" ? { system: "Example EHR", onOpen: () => add("handoff") } : undefined} actions={<Segmented size="lg" className="[&>button]:px-3.5" aria-label="Where consent is captured" options={[{ value: "kit", label: "Kit form" }, { value: "other", label: "On Example EHR" }]} value={place} onValueChange={setPlace} />}
        onAnswer={(c, a) => { add(JSON.stringify({ id: c.id, agree: a.agree, name: a.signedName, version: a.wording.version, words: a.wording.paragraphs.length })); consent(c.id, a.agree ? { status: "agreed", detail: `Agreed today, version ${a.wording.version}` } : { status: "declined", detail: `Said no today, version ${a.wording.version}` }); return { ok: true } }} onWithdraw={(c) => { add(`withdrew ${c.id}`); consent(c.id, { status: "withdrawn", detail: "Withdrawn today" }); return { ok: true } }} />
      <output data-testid="log" className="hidden">{log.join("|")}</output>
    </main>
  )
}
