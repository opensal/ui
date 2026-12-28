"use client"

import * as React from "react"

import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import type { Chart } from "@/data/chart"
import { clockOf, shortDay, type FreeDay } from "@/data/work"
import { firstOf, useClinic } from "../parts/clinic"
import { AlertCircleIcon, CalendarIcon, CheckIcon, PhoneIcon, SignatureIcon } from "../parts/icons"
import { Note, Picker, Pills, TextArea, TextBox, Toggle, Two, useAnswers, Warning } from "../parts/form"
import { Facts, Line } from "../parts/page"
import { freeTimes } from "./actions"
import { LabRows, useChange } from "./bits"
import { useChart } from "./context"
import { TaskPanel } from "./task-panel"

const SMALL = "text-[13px]/4.5 text-muted-foreground"
export function Share() {
  const { chart: c, me } = useChart(), [words, setWords] = React.useState(""), [text, setText] = React.useState(true)
  return <TaskPanel title="Share results with the patient" label="Share" agent="" person off={!me.clinician || !words.trim()} said="Results shared with the patient portal" change={{ do: "send", what: "results", to: c.name, words }}><LabRows count={4} />{c.alert && <Note hue="amber" icon={AlertCircleIcon}><b className="font-semibold">Call about a critical result.</b> A message is not enough.</Note>}<TextArea label="Your note, in plain words" value={words} onChange={setWords} tall="min-h-27" placeholder="What the results mean, and what happens next" /><Toggle label="Tell them by text that a result is ready" detail="The text does not say what it is" checked={text} onChange={setText} /></TaskPanel>
}
export function AskRecords() {
  const { open } = useChart(), a = useAnswers({ from: "", fax: "", what: "Last 2 years" })
  return <TaskPanel title="Ask for outside records" label="Send the request" agent="Ask another clinic for records" off={!a.v.from.trim() || !a.v.fax.trim()} said="Request sent" change={{ do: "send", what: "records", to: `${a.v.from}, ${a.v.fax}`, words: a.v.what }}><TextBox label="From" {...a.text("from")} placeholder="Clinic or hospital" /><TextBox label="Fax or direct address" {...a.text("fax")} /><Pills label="What" {...a.text("what")} options={["Everything", "Last 2 years", "Results only", "Vaccines only"]} /><Line icon={SignatureIcon} hue="violet" title="Release of records" detail="They must sign before we ask"><Button variant="secondary" onClick={() => open({ name: "form" })}>Send it</Button></Line></TaskPanel>
}
const LETTERS: Record<string, (n: string, clinic: string) => string> = { "Work or school": (n, clinic) => `To whom it may concern,\n\n${n} was seen at ${clinic} today.\n\nDr. Test`, Referral: (n) => `Dear colleague,\n\nPlease see ${n}.\n\nWhat I am asking:\n\nDr. Test`, "To the patient": (n) => `Dear ${n},\n\n\n\nDr. Test`, "Emergency transfer": (n) => `To the emergency team,\n\nI am sending ${n} to you now.\n\nWhy:\nWhat was done here:\nWhat they take:\nAllergies:\n\nDr. Test` }
export function Letter() {
  const clinic = useClinic(), { chart: c, me } = useChart(), urgent = !!c.alert, first = urgent ? "Emergency transfer" : "Work or school", [kind, setKind] = React.useState(first), [words, setWords] = React.useState(LETTERS[first](c.name, clinic.name)), [to, setTo] = React.useState("")
  return <TaskPanel title="Letter" label="Sign and send" agent="" person off={!me.clinician || !words.trim() || !to.trim()} said="Letter signed and sent" change={{ do: "send", what: "letter", to, words }}><Pills label="Kind" value={kind} onChange={(k) => { setKind(k); setWords(LETTERS[k](c.name, clinic.name)) }} options={Object.keys(LETTERS)} />{kind === "Emergency transfer" && <Warning>If they are getting worse, call 911 first. A letter can wait.</Warning>}<TextBox label="To" value={to} onChange={setTo} placeholder="Name and fax, or email" /><TextArea label="Letter" value={words} onChange={setWords} tall="min-h-55" /></TaskPanel>
}
export function Handout() {
  const { chart: c } = useChart(), a = useAnswers({ name: "High potassium foods", language: "English", portal: true, print: false })
  return <TaskPanel title="Patient handout" label="Give it" agent={`Give a handout to ${c.name}`} off={!a.v.portal && !a.v.print} said="Handout given and recorded" change={{ do: "send", what: "handout", to: a.v.portal ? "Portal" : "Paper", words: `${a.v.name}, ${a.v.language}` }}><Pills label="Handout" {...a.text("name")} options={["High potassium foods", "Knee exercises", "Home blood pressure", "Diabetes and feet"]} /><Picker label="Language" {...a.text("language")} options={["English", "Spanish", "French"]} /><Toggle label="Send to the portal" {...a.on("portal")} /><Toggle label="Print a copy" {...a.on("print")} /></TaskPanel>
}
export function Copy({ about }: { about: string }) {
  const a = useAnswers({ to: "", words: "", note: true, results: true, list: false })
  return <TaskPanel title="Send a copy" detail={about} label="Send" agent="Send a copy of this record" off={!a.v.to.trim() || !(a.v.note || a.v.results || a.v.list)} said="Copy sent" change={{ do: "send", what: "copy", to: a.v.to, words: [about, a.v.note && "note", a.v.results && "results", a.v.list && "medication list", a.v.words].filter(Boolean).join(", ") }}><TextBox label="To" {...a.text("to")} placeholder="Clinician, clinic or patient" /><div><Toggle label="The note" {...a.on("note")} /><Toggle label="Latest results" {...a.on("results")} /><Toggle label="Medication list" {...a.on("list")} /></div><TextArea label="Message" {...a.text("words")} placeholder="Optional" /><p className={SMALL}>Every copy is recorded, with your name.</p></TaskPanel>
}
export function Task() {
  const a = useAnswers({ to: "Nurse Demo", words: "", by: "Today", soon: "Routine" })
  return <TaskPanel title="Give to someone" label="Send" agent={`Give a task to ${a.v.to}`} off={!a.v.words.trim()} said="Task sent" change={{ do: "send", what: "task", to: a.v.to, words: `${a.v.words} By ${a.v.by.toLowerCase()}, ${a.v.soon.toLowerCase()}.` }}><Pills label="Who" {...a.text("to")} options={["Nurse Demo", "Dr. Sample", "Frankie Desk", "Bo Trial"]} /><TextArea label="What to do" {...a.text("words")} placeholder="Say what and why" /><Two><Picker label="By" {...a.text("by")} options={["Today", "Tomorrow", "This week"]} /><Picker label="How soon" {...a.text("soon")} options={["Routine", "High"]} /></Two></TaskPanel>
}
export function Message() {
  const { chart: c } = useChart(), a = useAnswers({ about: "", words: "", mayReply: true })
  return <TaskPanel title="Message to the patient" label="Send" agent={`Send this message to ${c.name}`} off={!a.v.words.trim()} said="Message sent to the portal" change={{ do: "message", ...a.v }}><TextBox label="About" {...a.text("about")} /><TextArea label="Message" {...a.text("words")} placeholder="Write as you would say it" tall="min-h-38" /><Toggle label="Let them reply" detail="For 7 days" {...a.on("mayReply")} /></TaskPanel>
}
export function Call() {
  const { chart: c } = useChart(), a = useAnswers({ how: "", words: "", again: false })
  return <TaskPanel title="Phone call" label="Save the call" agent="Save this call in the chart" off={!a.v.how} said="Call saved in the chart" change={{ do: "call", ...a.v }}><Facts items={[{ label: "Phone", value: c.phone }, { label: "Emergency contact", value: c.contact }]} /><a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className={buttonVariants({ className: "self-start rounded-full pr-4.5 pl-3.5 no-underline" })}><Icon icon={PhoneIcon} size={18} />Call now</a><Pills label="What happened" {...a.text("how")} options={["Talked", "Left a message", "No answer"]} /><TextArea label="What was said" {...a.text("words")} placeholder="Advice given, and what they will do" tall="min-h-27" /><Toggle label="Call back tomorrow" detail="Adds a task for you" {...a.on("again")} /></TaskPanel>
}
/** The next free times of somebody, a day at a time. */
export function FreeTimes({ staff, day, from, onPick }: { staff: string; day: string; from: number | null; onPick: (day: string, from: number | null) => void }) {
  const [got, setGot] = React.useState<FreeDay[] | null>(null), [failed, setFailed] = React.useState(false)
  React.useEffect(() => { let on = true; setGot(null); freeTimes(staff).then((x) => { if (on) { setGot(x); setFailed(false) } }, () => { if (on) setFailed(true) }); return () => { on = false } }, [staff])
  if (failed) return <p className="text-destructive">The free times didn’t open. Try again.</p>
  if (!got) return <p className="text-muted-foreground">Looking for free times</p>
  if (!got.length) return <p className="text-muted-foreground">Nothing is free in the next weeks.</p>
  const now = got.find((d) => d.day === day) ?? got[0]
  return <><Pills label="Day" value={now.day} onChange={(d) => onPick(d, null)} options={got.map((d) => ({ value: d.day, label: shortDay(d.day).replace(",", "") }))} /><Pills label="Free times" value={from === null || now.day !== day ? "" : String(from)} onChange={(t) => onPick(now.day, Number(t))} options={now.times.map((t) => ({ value: String(t), label: clockOf(t) }))} /></>
}
export function Book({ what = "Office visit" }: { what?: string }) {
  const all = useClinic().clinicians, { chart: c } = useChart(), a = useAnswers({ what, with: firstOf(all), why: c.reason, forms: true, remind: true }), [day, setDay] = React.useState(""), [from, setFrom] = React.useState<number | null>(null)
  return <TaskPanel title="Book a visit" label="Book it" agent={`Book a visit for ${c.name}`} off={from === null} said="Visit booked. The patient was told." change={{ do: "book", what: a.v.what, with: a.v.with, why: a.v.why, day, from: from ?? 0 }}><Pills label="Kind of visit" {...a.text("what")} options={["Office visit", "Video visit", "Yearly physical", "Procedure", "Nurse visit"]} /><Two><Picker label="With" value={a.v.with} onChange={(w) => { a.set({ with: w }); setFrom(null) }} options={all} /><TextBox label="Why" {...a.text("why")} /></Two><FreeTimes staff={a.v.with} day={day} from={from} onPick={(d, t) => { setDay(d); setFrom(t) }} /><Facts items={[{ label: "Coverage", value: c.coverage.plan }, { label: "Copay", value: c.coverage.copay }]} /><Toggle label="Send forms before the visit" detail="Health check, 3 days before" {...a.on("forms")} /><Toggle label="Remind by text" detail="2 days before and 2 hours before" {...a.on("remind")} /></TaskPanel>
}
export function Appointment({ appointment: x }: { appointment: Chart["appointments"][number] }) {
  const { chart: c, open, close, go } = useChart(), { busy } = useChange(), [cancel, setCancel] = React.useState(false), a = useAnswers({ why: "Patient asked", offer: true }), past = /done|complete|seen/i.test(x.state)
  if (cancel) return <TaskPanel title="Cancel this visit?" detail={x.when} label="Cancel visit" no="Keep it" onNo={() => setCancel(false)} risky agent={`Cancel the visit of ${c.name}`} said="Visit cancelled" change={{ do: "cancel-visit", when: x.when, ...a.v }}><Picker label="Why" {...a.text("why")} options={["Patient asked", "Clinic asked", "Weather", "Did not come"]} /><Toggle label="Offer a new time" detail="They can pick one online" {...a.on("offer")} /></TaskPanel>
  return <TaskPanel title="Appointment" label="Remind" agent={`Send ${c.name} a reminder`} no="Close" onNo={close} off={past} said="Reminder sent by text" change={{ do: "send", what: "reminder", to: c.name, words: x.when }}><Facts items={[{ label: "When", value: x.when }, { label: "Visit", value: x.what }, { label: "With", value: x.with }, { label: "Status", value: x.state }, { label: "Copay", value: c.coverage.copay }]} />{!past && <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => open({ name: "book" })}><Icon icon={CalendarIcon} size={18} />Book another</Button><Button variant="destructive" disabled={busy} onClick={() => setCancel(true)}>Cancel visit</Button>{x.when.startsWith("Today") && <Button variant="secondary" onClick={() => { close(); go("visit") }}>Open visit</Button>}</div>}</TaskPanel>
}
export function SendForm() {
  const { chart: c } = useChart(), a = useAnswers({ form: "Yearly health check", how: "Text", who: "The patient", remind: true })
  return <TaskPanel title="Send a form" label="Send" agent={`Send a form to ${c.name}`} said="Form sent" change={{ do: "send", what: "form", to: `${a.v.who}, by ${a.v.how.toLowerCase()}`, words: a.v.form }}><Pills label="Form" {...a.text("form")} options={["Yearly health check", "New patient intake", "Mood questionnaire", "Telehealth consent", "General consent", "Release of records"]} /><Pills label="How" {...a.text("how")} options={["Text", "Email", "Clinic tablet"]} /><Picker label="Who fills it in" {...a.text("who")} options={["The patient", "Parent or guardian", "Someone who helps them"]} /><Toggle label="Remind them if it is not done" detail="After 2 days" {...a.on("remind")} /></TaskPanel>
}
/** What the patient wrote before the visit. New things go into the chart only when somebody puts them there. */
export function Answers() {
  const { chart: c } = useChart(), { change, busy } = useChange(), here = c.allergies.find((x) => /to confirm|new/i.test(`${x.checked} ${x.severity}`)), form = c.documents.find((d) => /check form/i.test(d.name))
  if (!form) return <TaskPanel title="Check-in form" label="Send it now" agent={`Send the check-in form to ${c.name}`} said="Form sent" change={{ do: "send", what: "form", to: "The patient, by text", words: "Yearly health check" }}><p>They have not filled in a form for this visit.</p></TaskPanel>
  return <TaskPanel title="Check the answers" detail={`${form.name}, ${form.when}`} label="I have checked them" agent="" person said="Answers checked and filed" change={{ do: "answers-checked", document: form.name }}>{here && <Warning action={<Button variant="secondary" disabled={busy} agentConfirm={`Confirm the ${here.name} allergy`} onClick={() => change({ do: "allergy", name: here.name, reaction: here.reaction, severity: "Moderate", from: "Patient" }, `${here.name} allergy confirmed`)}>Confirm it</Button>}><b className="font-semibold">{here.name}</b>, {here.reaction.toLowerCase()}. A new allergy.</Warning>}{c.medicines.filter((m) => m.by === "Patient reported").map((m) => <Note key={m.name} hue="amber" icon={AlertCircleIcon}><b className="font-semibold">{m.name}</b>, {m.how.charAt(0).toLowerCase() + m.how.slice(1)}. It is on the medication list as reported by the patient.</Note>)}<Facts items={[{ label: "How is your health", value: "Good" }, { label: "Falls this year", value: "None" }, { label: "Smoking", value: "Never" }, { label: "Alcohol", value: "1 drink a week" }, { label: "Little interest or feeling down", value: "Not at all" }, { label: "What do you want to talk about", value: "My knee" }]} />{!here && <Note hue="green" icon={CheckIcon}>Nothing new in the answers.</Note>}</TaskPanel>
}
export function Reminder() {
  const clinic = useClinic(), { chart: c } = useChart(), a = useAnswers({ how: "Text", words: `You have a balance of ${c.owes} with ${clinic.name}. You can pay online or call us at ${clinic.phone}.` })
  return <TaskPanel title="Send a statement" label="Send" agent={`Send ${c.name} a payment reminder`} off={c.owes === "$0.00" || !a.v.words.trim()} said="Statement sent" change={{ do: "send", what: "reminder", to: `${c.name}, by ${a.v.how.toLowerCase()}`, words: a.v.words }}><Pills label="How" {...a.text("how")} options={["Text", "Email", "Letter"]} /><TextArea label="Message" {...a.text("words")} />{c.owes === "$0.00" && <p className="text-muted-foreground">They owe nothing.</p>}</TaskPanel>
}
