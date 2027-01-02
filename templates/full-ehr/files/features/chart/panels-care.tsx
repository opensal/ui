"use client"

import * as React from "react"

import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { isoToday, longDay } from "@/lib/day"
import { isUnread } from "@/lib/unread"
import { MOST_UPLOAD, MOST_UPLOAD_MB } from "@/lib/upload"
import type { Allergy, Chart, ChartRecord, Problem } from "@/data/chart"
import { useClinic } from "../parts/clinic"
import { CheckIcon, IdeaIcon, InfoIcon, PhoneIcon, PlusIcon, ReferralIcon, UploadIcon, UserIcon, UsersIcon } from "../parts/icons"
import { DayBox, Note, Picker, Pills, SearchBox, TextArea, TextBox, Toggle, Two, useAnswers } from "../parts/form"
import { Facts, Line } from "../parts/page"
import { acknowledge, addToRecord, draftOf, signNote, whoOpened } from "./actions"
import { newest, Unread, useChange } from "./bits"
import { useChart } from "./context"
import { NoteWords } from "./pages-care"
import { ReadPanel, TaskPanel } from "./task-panel"

const SMALL = "text-[13px]/4.5 text-muted-foreground"
/** Loads something from the server when the panel opens. */
function useLoaded<T>(load: () => Promise<T>) { const [got, setGot] = React.useState<{ value: T } | "failed" | null>(null), from = React.useRef(load); React.useEffect(() => { let on = true; from.current().then((value) => { if (on) setGot({ value }) }, () => { if (on) setGot("failed") }); return () => { on = false } }, []); return got }

/** A critical result. Only a clinician can acknowledge it, and only with what they did about it. */
export function Act() {
  const { chart: c, me, open } = useChart(), { change, busy } = useChange(), [did, setDid] = React.useState(""), r = newest(c).find((x) => x.mark.level === "critical"), risky = c.medicines.filter((m) => m.state.level === "critical" || m.state.level === "high")
  const quick = [["ekg-12-lead", "EKG now", "EKG, 12-lead"], ["potassium-repeat-stat", "Repeat potassium", "Potassium, repeat, stat"], ["hold-lisinopril-20-mg", "Hold lisinopril", "Hold lisinopril 20 mg"]].filter(() => c.id === "rowan")
  if (!c.alert) return <ReadPanel title="Critical result" detail="Somebody has acted on this">{c.visit.critical ? <><Note hue="green" icon={CheckIcon}><b className="font-semibold">Acknowledged</b> at {c.visit.critical.when} by {c.visit.critical.by}.</Note><p className="whitespace-pre-line">{c.visit.critical.did}</p></> : <p>No critical result is waiting.</p>}</ReadPanel>
  return (
    <TaskPanel title="Act on a critical result" label="Acknowledge result" agent="" person off={!did.trim() || !me.clinician} run={() => acknowledge(c.id, did)} said={`Critical result acknowledged by ${me.name}`}>
      {r && <div className="rounded-[22px] bg-status-critical-surface px-4.5 py-3.5 text-status-critical"><b className="font-semibold">{r.test.name}</b><br /><b className="text-[34px]/9.5 font-bold tracking-[-1px] tabular-nums">{r.value}</b> {r.test.unit}, usual is {r.test.low} to {r.test.high}<p>Was {r.before} the time before.</p></div>}
      <Facts items={[...(c.alertFacts ?? (risky.length ? [{ label: "Takes", value: risky.map((m) => m.name.replace(" tablet", "")).join(", ") }] : []))]} />
      <div><b className="font-semibold">What will you do now?</b><div className="flex flex-wrap gap-2 pt-2">{quick.map(([id, label, name]) => { const on = c.visit.orders.some((o) => o.name === name); return <Button key={id} variant="secondary" disabled={on || busy} agentConfirm={`Put ${name} on the list to sign`} onClick={() => change({ do: "order", item: id, because: "" }, `${name} is on the list to sign`)}>{on && <Icon icon={CheckIcon} size={18} />}{label}</Button> })}<Button variant="secondary" onClick={() => open({ name: "letter" })}>Send to emergency</Button></div>{quick.some(([, , name]) => c.visit.orders.some((o) => o.name === name)) && <p className={`pt-2 ${SMALL}`}>With a tick: on the list of orders, and not signed yet.</p>}</div>
      <TextArea label="What you did, and who you told" value={did} onChange={setDid} tall="min-h-23" placeholder="For example: repeat ordered, patient told to stop ibuprofen" />
      <p className={SMALL}>{me.clinician ? "Your name and the time are saved with this. " : ""}Only a clinician can acknowledge a critical result.</p>
    </TaskPanel>
  )
}

export function EditProblem({ problem: p }: { problem?: Problem }) {
  const { note, setNote, chart } = useChart(), a = useAnswers({ name: p?.name ?? "", since: p?.since ?? "", state: p && ["Stable", "Watch", "Needs a plan"].includes(p.state.text) ? p.state.text : "Watch", note: p?.note ?? "", today: false }), { close } = useChart()
  return <TaskPanel title="Problem" label="Save" agent={`Change the problem list of ${chart.name}`} off={!a.v.name.trim()} said="Problem list updated" change={{ do: "problem", old: p?.name ?? "", ...a.v }} then={() => { if (a.v.today && !note.plan.some((x) => x.name === a.v.name)) setNote({ ...note, plan: [...note.plan, { name: a.v.name, code: p?.code ?? "To code", text: a.v.note }] }); close() }}><TextBox label="Problem" {...a.text("name")} placeholder="Name or code" /><Two><TextBox label="Since" {...a.text("since")} placeholder="Year or date" /><Picker label="How it is" {...a.text("state")} options={["Stable", "Watch", "Needs a plan"]} /></Two><TextArea label="Overview" {...a.text("note")} placeholder="What someone covering for you should know" /><Toggle label="Add to today’s diagnoses" {...a.on("today")} disabled={!!chart.visit.signed} /></TaskPanel>
}
export function Resolve({ problem: p }: { problem: Problem }) {
  const today = isoToday(), a = useAnswers({ ended: today, toHistory: true })
  return <TaskPanel title="Mark as resolved" label="Mark as resolved" agent={`Take ${p.name} off the problem list`} said="Moved to history" off={!a.v.ended || a.v.ended > today} change={{ do: "resolve", name: p.name, ...a.v, ended: a.v.ended && longDay(a.v.ended) }}><b className="text-lg/6 font-semibold">{p.name}</b><DayBox label="Date it ended" max={today} {...a.text("ended")} /><Toggle label="Move it to medical history" detail="You can bring it back" {...a.on("toHistory")} /></TaskPanel>
}
export function EditAllergy({ allergy: x }: { allergy?: Allergy }) {
  const { chart } = useChart(), a = useAnswers({ name: x?.name ?? "", reaction: x?.reaction ?? "", severity: x?.severity ?? "Not known", from: "Patient" }), kinds = ["Rash", "Hives", "Swelling", "Trouble breathing", "Upset stomach"], levels = ["Mild", "Moderate", "Severe", "Not known"]
  return <TaskPanel title="Allergy" label="Save" agent={`Change the allergies of ${chart.name}`} allergies off={!a.v.name.trim() || !a.v.reaction} said="Allergy saved. Orders are checked against it." change={{ do: "allergy", ...a.v }}><TextBox label="What to" {...a.text("name")} disabled={!!x} placeholder="Medicine, food or other" /><Pills label="What happens" {...a.text("reaction")} options={x && !kinds.includes(x.reaction) ? [x.reaction, ...kinds] : kinds} /><Picker label="How bad" {...a.text("severity")} options={x && !levels.includes(x.severity) ? [x.severity, ...levels] : levels} /><Picker label="Who said so" {...a.text("from")} options={["Patient", "Family", "Outside record"]} /></TaskPanel>
}
export function EditHistory() {
  const { chart: c } = useChart(), of = (n: string) => c.history.find((h) => h.name === n)?.text ?? "", a = useAnswers({ medical: of("Medical"), surgical: of("Surgical"), family: of("Family"), social: of("Social") })
  return <TaskPanel title="History" label="Save" agent={`Change the history of ${c.name}`} said="History saved" change={{ do: "history", ...a.v }}><TextArea label="Medical" {...a.text("medical")} placeholder="Past illnesses" /><TextArea label="Surgical" {...a.text("surgical")} placeholder="Operations and dates" /><TextArea label="Family" {...a.text("family")} placeholder="Who, what and at what age" /><TextArea label="Social" {...a.text("social")} placeholder="Work, home, smoking, alcohol" /></TaskPanel>
}
export function TeamNote() {
  const { chart: c } = useChart(), [words, setWords] = React.useState(c.teamNote)
  return <TaskPanel title="Team note" label="Save" agent={`Change the team note of ${c.name}`} said="Team note saved" change={{ do: "team-note", words }}><TextArea label="Everyone on the team sees this" value={words} onChange={setWords} tall="min-h-30" /><p className={SMALL}>Keep it kind. Patients can ask to read it.</p></TaskPanel>
}
export function Team() {
  const { chart: c, open } = useChart(), ask = (label: string) => <Button variant="secondary" aria-label={`Message ${label}`} onClick={() => open({ name: "task" })}>Message</Button>
  return <ReadPanel title="Care team"><div><Line icon={UserIcon} title={c.doctor} detail="Primary care">{ask(c.doctor)}</Line><Line icon={UsersIcon} hue="teal" title="Nurse Demo" detail="Nurse">{ask("Nurse Demo")}</Line><Line icon={ReferralIcon} hue="violet" title="Specialists" detail="From open referrals"><Button variant="secondary" onClick={() => open({ name: "refer" })}>Refer</Button></Line><Line icon={PhoneIcon} hue="amber" title={c.contact} detail="Emergency contact"><Button variant="secondary" aria-label={`Call ${c.contact}`} onClick={() => open({ name: "call" })}>Call</Button></Line></div></ReadPanel>
}
export function EditDetails() {
  const { chart: c } = useChart(), a = useAnswers({ name: c.name, phone: c.phone, email: c.email, address: c.address, contact: c.contact, language: c.language }), languages = ["English", "Spanish", "French", "Other"]
  return <TaskPanel title="Personal details" label="Save" agent={`Change the details of ${c.name}`} off={!a.v.name.trim()} said="Details saved" change={{ do: "details", ...a.v }}><Two><TextBox label="Legal name" {...a.text("name")} autoComplete="off" /><Picker label="Language" {...a.text("language")} options={languages.includes(c.language) ? languages : [c.language, ...languages]} /><TextBox label="Phone" {...a.text("phone")} type="tel" autoComplete="off" /><TextBox label="Email" {...a.text("email")} type="email" autoComplete="off" /></Two><TextBox label="Address" {...a.text("address")} autoComplete="off" /><TextBox label="Emergency contact" {...a.text("contact")} autoComplete="off" /><p className={SMALL}>Born {c.born}, {c.sex.toLowerCase()} on the insurance card. Changing either needs an ID, at the front desk.</p></TaskPanel>
}
export function Opened() {
  const { chart: c } = useChart(), got = useLoaded(() => whoOpened(c.id))
  return <ReadPanel title="Who opened this chart" detail="This list cannot be changed">{got === "failed" ? <p className="text-destructive">The list didn’t open. Try again.</p> : !got ? <p className="text-muted-foreground">Looking</p> : <ul>{got.value.map((x, i) => <li key={i}><Line icon={UserIcon} title={x.who} detail={x.when} /></li>)}</ul>}</ReadPanel>
}
export function MayKnow() {
  const { chart: c } = useChart(), { change, busy } = useChange(), [who, setWho] = React.useState("")
  return <ReadPanel title="Who may be told">{c.mayKnow.length ? <div>{c.mayKnow.map((p) => <Toggle key={p} label={p} detail="Results and visits" checked disabled={busy} confirm={`Stop telling ${p}`} onChange={() => change({ do: "may-know", person: p, on: false }, "Permission taken away")} />)}</div> : <p className="text-muted-foreground">Nobody yet.</p>}<div className="flex items-end gap-2"><TextBox label="Add a person" value={who} onChange={setWho} placeholder="Name and how they are related" className="flex-1" autoComplete="off" /><Button disabled={busy || !who.trim()} agentConfirm={`Let the clinic talk with ${who}`} onClick={async () => { if (await change({ do: "may-know", person: who, on: true }, "Permission saved")) setWho("") }}>Add</Button></div><p className={SMALL}>The patient has to say so first. They can take it back at any time.</p></ReadPanel>
}
export function Upload() {
  const a = useAnswers({ kind: "Insurance card", name: "" }), [file, setFile] = React.useState<File | null>(null), big = !!file && file.size > MOST_UPLOAD
  return <TaskPanel title="Scan or upload" label="Save to chart" agent="Put a file in this chart" off={!file || big} said="Saved to the chart" change={{ do: "document", name: a.v.name || a.v.kind, kind: a.v.kind }}><label className="flex cursor-pointer flex-col items-center gap-2.5 rounded-[24px] border-2 border-dashed border-input px-5 py-8.5 text-center outline-offset-2 hover:bg-background has-focus-visible:outline-2 has-focus-visible:outline-ring" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); setFile(e.dataTransfer.files[0] ?? null) }}><Icon icon={UploadIcon} size={30} className="text-accent-foreground" /><b className="font-semibold">{file ? file.name : "Drop a file here, or choose one"}</b><span className={SMALL}>PDF or a photo, up to {MOST_UPLOAD_MB} MB</span><input type="file" accept="application/pdf,image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>{big && <p role="alert" className="font-semibold text-destructive">This file is too big. Keep it under {MOST_UPLOAD_MB} MB.</p>}<Picker label="What is it" {...a.text("kind")} options={["Insurance card", "Photo ID", "Letter", "Outside results", "Other"]} /><TextBox label="Name" {...a.text("name")} placeholder="So others can find it" /><p className={SMALL}>In this sample only the name is kept. Send the file to your own storage in features/chart/actions.ts.</p></TaskPanel>
}
export function Document({ document: d }: { document: Chart["documents"][number] }) {
  const clinic = useClinic(), { chart: c, open } = useChart()
  return <TaskPanel title={d.name} detail={d.when} label="Print" agent="Print this document" run={() => window.print()} no="Send a copy" onNo={() => open({ name: "copy", about: d.name })}><div className="flex flex-col gap-2.5 rounded-[18px] border border-border bg-background p-7"><b className="text-lg/6 font-semibold">{clinic.name}</b><p>{d.name}</p><p className="text-muted-foreground">Your own storage shows the page itself here.</p><div className="mt-6 border-t-2 border-foreground pt-2"><b className="font-semibold">{c.name}</b><p className={SMALL}>{d.state.text}, {d.when}</p></div></div></TaskPanel>
}
export function Coverage() {
  const { chart: c } = useChart(), v = c.coverage
  return <ReadPanel title="Coverage"><Note hue="green" icon={CheckIcon}><b className="font-semibold">{v.checked}</b></Note><Facts items={[{ label: "Plan", value: v.plan }, { label: "Member number", value: v.member }, { label: "Group", value: v.group || "None" }, { label: "Copay, office visit", value: v.copay }]} /><a href={`/insurance/patient/${c.id}`} className="self-start rounded-full font-semibold text-accent-foreground outline-ring focus-visible:outline-2">Open the insurance profile</a></ReadPanel>
}

// ------------------------------------------------------------ the note
export function SignNote() {
  const { chart: c, me, note, saveNote } = useChart()
  return <TaskPanel wide title="Sign this note" label="Sign the note" agent="" person no="Keep editing" said="Note signed" off={!me.clinician || !note.history.trim() || !note.plan.length || isUnread(note.history)} run={async () => { await saveNote(); await signNote(c.id) }}><NoteWords chart={c} note={note} /><Unread />{(!note.history.trim() || !note.plan.length) && <Note hue="amber" icon={InfoIcon}>The note needs a history and at least one problem.</Note>}<Note hue="amber" icon={InfoIcon}>Once signed, the note cannot be edited. You can add to it later.</Note></TaskPanel>
}
export function Addendum({ record }: { record: ChartRecord }) {
  const { chart: c, me } = useChart(), [words, setWords] = React.useState("")
  return <TaskPanel title="Add an addendum" detail={`${record.what}, ${record.when}`} label="Sign the addendum" agent="" person off={!words.trim() || !me.clinician} said="Addendum signed" run={() => addToRecord(c.id, record.id, words)}><TextArea label="What to add" value={words} onChange={setWords} hint="The first note stays as it was" tall="min-h-35" /></TaskPanel>
}
const TEMPLATES: Record<string, string> = { "Office visit": "Reason for visit:\nHistory:\nWhat they take:", "Diabetes visit": "Reason for visit:\nHome sugar readings:\nLow sugars:\nFeet and eyes:\nWhat they take:", "Medicare wellness": "Health in the last year:\nFalls and safety at home:\nMemory:\nPlans for care:", "Video visit": "Where they are now:\nWho is with them:\nReason for visit:\nHistory:", Procedure: "Why it is done:\nAgreed to in writing:\nWhat was done:\nHow they did after:" }
/** Words go into the note on the screen. They are saved with it. */
function useAdd() { const { note, setNote, close } = useChart(); return (words: string) => { setNote({ ...note, history: `${note.history}${note.history.trim() ? "\n\n" : ""}${words}` }); close() } }
export function Template() {
  const add = useAdd(), [name, setName] = React.useState("Diabetes visit"), [words, setWords] = React.useState(TEMPLATES[name])
  return <TaskPanel title="Note template" label="Use it" agent="Add a template to the note" run={() => {}} then={() => add(words)} said="Template added to the note"><Pills label="Template" value={name} onChange={(n) => { setName(n); setWords(TEMPLATES[n]) }} options={Object.keys(TEMPLATES)} /><TextArea label="What it adds" value={words} onChange={setWords} tall="min-h-38" /></TaskPanel>
}
const PHRASES = [[".normalheart", "Regular rate and rhythm. No murmur."], [".kneeexam", "Range of motion, swelling, stability, line tenderness."], [".stopnsaid", "Avoid ibuprofen, naproxen and similar medicines."], [".callback", "Call us if you get worse, or if anything worries you."]]
export function Phrase() {
  const add = useAdd(), [words, setWords] = React.useState(""), found = PHRASES.filter((p) => p.join(" ").toLowerCase().includes(words.toLowerCase()))
  return <ReadPanel title="Short phrases" detail="Press one to put it in the note"><SearchBox label="Search phrases" value={words} onChange={setWords} className="max-w-none" />{found.map(([name, text]) => <button key={name} type="button" onClick={() => add(text)} className="flex w-full cursor-pointer items-center gap-3 rounded-[18px] border border-border bg-card px-3.5 py-3 text-left outline-offset-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"><span className="flex-1"><b className="font-semibold">{name}</b><span className={`block ${SMALL}`}>{text}</span></span><Icon icon={PlusIcon} size={18} /></button>)}{!found.length && <p className="text-muted-foreground">No phrase matches.</p>}</ReadPanel>
}
export function Draft() {
  const { chart: c, note, setNote, close } = useChart(), got = useLoaded(() => draftOf(c.id)), draft = got && got !== "failed" ? got.value : null
  if (!draft) return <ReadPanel title="Draft from the visit">{got === "failed" ? <p className="text-destructive">The draft didn’t open. Try again.</p> : got ? <p>There is no draft for this visit. The patient has to agree before anything is written down for them.</p> : <p className="text-muted-foreground">Looking</p>}</ReadPanel>
  return <TaskPanel title="Draft from the visit" label="Put in the note" no="Throw away" agent="Replace the history in the note with this draft" run={() => {}} said="Draft added. It still needs your signature." then={() => { setNote({ ...note, history: draft.words }); close() }}><Note icon={IdeaIcon}><b className="font-semibold">Written by software from today’s talk.</b> The patient agreed to this at {draft.agreed}. Read every line before you use it.</Note><p className="text-[15px]/6">{draft.words}</p>{!!draft.unsure.length && <div><b className="font-semibold">Check these</b>{draft.unsure.map((u) => <Line key={u.what} icon={InfoIcon} hue="amber" title={u.what} detail={u.why} />)}</div>}<p className={SMALL}>It takes the place of the history that is in the note now.</p></TaskPanel>
}
export function VisitSummary() {
  const clinic = useClinic(), { chart: c, me, note } = useChart(), v = c.visit
  return <TaskPanel title="Summary for the patient" label="Give to patient" no="Print" onNo={() => window.print()} agent={`Send the summary to ${c.name}`} said="Summary sent to the portal" change={{ do: "send", what: "summary", to: c.name, words: v.takeHome }}><div className="flex flex-col gap-3 rounded-[22px] border border-border p-5.5 text-[15px]/5.75"><div><b className="text-lg/6 font-semibold">Your visit today</b><p className="text-muted-foreground">You saw {me.name} at {clinic.name}.</p></div><div><b className="font-semibold">What we talked about</b>{note.plan.map((p) => <p key={p.name}>{p.name}</p>)}</div><div><b className="font-semibold">What to do</b><p className="whitespace-pre-line">{v.takeHome || "Nothing written yet. Write it in the wrap-up."}</p></div><div><b className="font-semibold">Next visit</b><p>{v.comeBack}</p></div></div></TaskPanel>
}
export function CloseVisit() {
  const { chart: c, me } = useChart(), v = c.visit
  return <TaskPanel title="Close this visit?" label="Close visit" agent="" person off={!me.clinician} said="Visit closed. The claim is ready to check." change={{ do: "close" }}><Facts items={[{ label: "Note", value: `Signed ${v.signed?.when ?? ""}` }, { label: "Orders", value: v.sent ? `${v.sent.count} signed` : "None" }, { label: "Visit level", value: v.level }, { label: "Come back", value: v.comeBack }]} /><Note icon={InfoIcon}>Closing locks the visit and sends the charge to billing.</Note></TaskPanel>
}
