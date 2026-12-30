"use client"

import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { Tag } from "@/components/opensal/clinical/tag"
import { CheckIcon, FileIcon, LabResultIcon, NoteIcon, CalendarIcon } from "@/components/opensal/shared/icons"
import { SignatureIcon } from "@/components/opensal/shared/main-icons"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { longDay } from "@/lib/day"
import { JOBS, JOB_IDS, REACH, RIGHTS, RIGHT_IDS, rightsOf, type Colleague, type DayHours, type ExtraJob, type Job, type Reach, type Right } from "@/data/team"
import { firstOf, useClinic } from "../parts/clinic"
import { DayBox, Note, Pills, Picker, TextArea, TextBox, Toggle, Two, useAnswers } from "../parts/form"
import { Hours, WEEK } from "../parts/hours"
import { Facts, Line } from "../parts/page"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { addJob, approveLicense, cancelInvite, changeAccess, handOver, noteTo, resetSignIn, sendInviteAgain, sendInvites, setHours, turnOff } from "./actions"
import { Badge, jobLine } from "./bits"

export type PanelName = "access" | "off" | "approve" | "again" | "fix-email" | "cancel" | "note" | "hours" | "hand-over" | "reset" | "many" | "job" | "insurer"
type Props = { person: Colleague; team: Colleague[]; onClose: () => void }
const Who = ({ person }: { person: Colleague }) => <div className="flex items-center gap-3 rounded-[20px] bg-background px-3.5 py-3"><Badge person={person} size={44} /><span className="min-w-0 flex-1"><b className="font-semibold">{person.name}</b><span className="block text-[13px]/4.5 text-muted-foreground">{jobLine(person)}</span></span></div>
/** The two buttons of a panel. It closes only when the server said yes. */
function Send({ label, agent, run, said, onClose, no = "Cancel", risky, off }: { label: string; agent: string; run: () => Promise<unknown>; said: string; onClose: () => void; no?: string; risky?: boolean; off?: boolean }) {
  const task = useTask()
  return <><Button variant="secondary" onClick={onClose}>{no}</Button><Button variant={risky ? "destructive" : "default"} agentConfirm={agent} disabled={off || task.busy} onClick={async () => { if (await task.run(run, said)) onClose() }}>{label}</Button></>
}

/** The switches for what somebody may do. */
export function Rights({ value, onChange }: { value: Right[]; onChange: (rights: Right[]) => void }) {
  return <div>{RIGHT_IDS.map((r) => <Toggle key={r} label={RIGHTS[r].name} detail={RIGHTS[r].detail} checked={value.includes(r)} onChange={(on) => onChange(on ? [...value, r] : value.filter((x) => x !== r))} />)}</div>
}
export function Access({ person, jobs, onClose }: Props & { jobs: ExtraJob[] }) {
  const [job, setJob] = React.useState<string>(person.job), [rights, setRights] = React.useState<Right[]>(person.rights), a = useAnswers({ reach: person.reach as string, reason: "" })
  const real = job in JOBS ? (job as Job) : person.job
  return <SidePanel open onClose={onClose} title="Change access" detail="They are told by email" footer={<Send label="Save" off={!a.v.reason.trim()} agent={`Change what ${person.name} may see and do`} run={() => changeAccess(person.id, { job: real, rights, reach: a.v.reach, reason: a.v.reason })} said="Access saved. It counts from now." onClose={onClose} />}><Who person={person} /><Picker label="Job" value={job} onChange={(j) => { setJob(j); setRights(j in JOBS ? rightsOf(j as Job) : (jobs.find((x) => x.id === j)?.rights ?? rights)) }} options={[...JOB_IDS.map((j) => ({ value: j, label: JOBS[j].name })), ...jobs.map((j) => ({ value: j.id, label: j.name }))]} /><Rights value={rights} onChange={setRights} /><Picker label="Which patients" {...a.text("reach")} options={(Object.keys(REACH) as Reach[]).map((r) => ({ value: r, label: REACH[r] }))} /><TextBox label="Why are you changing it?" placeholder="Kept in the log" {...a.text("reason")} /></SidePanel>
}
export function TurnOff({ person, team, onClose }: Props) {
  const others = team.filter((c) => c.state === "working" && c.id !== person.id), a = useAnswers({ patients: others.find((c) => c.job === "clinician")?.id ?? "nobody", inbox: others[0]?.id ?? "nobody", why: "Left the clinic" }), rx = person.rights.includes("prescribe"), clinical = person.job === "clinician"
  return <SidePanel open onClose={onClose} title="Turn off access" detail={person.name} footer={<Send label="Turn off now" no="Keep it on" risky agent={`Turn off ${person.name}’s access everywhere`} run={() => turnOff(person.id, { patientsTo: a.v.patients, inboxTo: a.v.inbox, reason: a.v.why })} said="Access is off. They were signed out everywhere." onClose={onClose} />}><p>They are signed out everywhere at once. Their notes and signatures stay in the charts.</p><Two><Picker label="Give their patients to" {...a.text("patients")} options={[...others.filter((c) => c.job === "clinician").map((c) => ({ value: c.id, label: c.name })), { value: "nobody", label: "Nobody yet" }]} /><Picker label="Give their inbox to" {...a.text("inbox")} options={[...others.map((c) => ({ value: c.id, label: c.name })), { value: "nobody", label: "Nobody yet" }]} /></Two>{clinical && <section><h3 className="pb-1.5 font-semibold">Still open</h3><Line icon={CalendarIcon} title="6 visits this week" detail="Move them, or give them to someone"><a href="/calendar" className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })}>See</a></Line><Line icon={NoteIcon} hue="violet" title="1 note not signed" detail="Only they can sign it" /><Line icon={LabResultIcon} hue="rose" title="2 results to review" detail="Go to whoever gets the inbox" /></section>}<Picker label="Why" {...a.text("why")} options={["Left the clinic", "On leave", "Lost a device", "Something else"]} />{rx && <Note icon={FileIcon}>Electronic prescriptions stop at the same moment. The prescribing service is told.</Note>}</SidePanel>
}
export const Reset = ({ person, onClose }: Props) => <SidePanel open onClose={onClose} title="Reset their sign-in" detail={person.name} footer={<Send label="Reset it" no="Leave it" risky agent={`Reset how ${person.name} signs in`} run={() => resetSignIn(person.id)} said={`${person.name.split(" ")[0]} got an email to set it up again`} onClose={onClose} />}><p>For a lost phone, when they have no backup codes either. Talk to them first, face to face or on a number you know.</p><p>They are signed out everywhere. Their password, passkeys and sign-in app stop working. They get an email to choose a new password, and then add a second step.</p></SidePanel>
export function Approve({ person, onClose }: Props) {
  const a = useAnswers({ sign: true, prescribe: person.rights.includes("prescribe") })
  return <SidePanel open onClose={onClose} title={`Approve ${person.name}?`} detail="You are answerable for this check" footer={<Send label="Approve" no="Not yet" agent={`Say that you checked ${person.name}’s license`} run={() => approveLicense(person.id, { sign: a.v.sign, prescribe: a.v.prescribe })} said={`Approved. ${person.name} can start.`} onClose={onClose} />}><Facts items={[{ label: "NPI", value: person.npi ? `${person.npi}, active` : "Not given" }, { label: "License", value: person.license ? `${person.license.state} ${person.license.number}, active until ${person.license.ends}` : "Not given" }, { label: "Name on both", value: person.name.replace(/^Dr\. /, "") }, { label: "Checked", value: "Today, in the state and national lists" }]} /><Note hue="green" icon={CheckIcon}>No limits or warnings were found on this license.</Note><div><Toggle label="They can sign notes and orders" detail="From their first day" {...a.on("sign")} /><Toggle label="They can prescribe" detail="After their own ID check" {...a.on("prescribe")} /></div></SidePanel>
}
export function Again({ person, onClose, fix }: Props & { fix?: boolean }) {
  const a = useAnswers({ email: person.email, how: "Email" })
  return <SidePanel open onClose={onClose} title={fix ? "Fix the email" : "Send it again"} detail={person.name} footer={<Send label={fix ? "Save and send" : "Send again"} agent={`Send a new invite to ${a.v.email}`} run={() => sendInviteAgain(person.id, a.v.email)} said="A new invite is on its way" onClose={onClose} />}><TextBox label="Email" type="email" {...a.text("email")} />{fix ? <p className="text-muted-foreground">The old link stops working, and a new one goes to this address.</p> : <><Facts items={[{ label: "Old link", value: "Stops working at once" }, { label: "New link", value: "Works for 7 days" }]} /><Pills label="How" quiet {...a.text("how")} options={["Email", "Text", "Both"]} /></>}</SidePanel>
}
export const Cancel = ({ person, onClose }: Props) => <SidePanel open onClose={onClose} title="Cancel this invite?" detail={person.name} footer={<Send label="Cancel the invite" no="Keep it" risky agent={`Cancel the invite of ${person.name}`} run={() => cancelInvite(person.id)} said="Invite cancelled" onClose={onClose} />}><p>The link stops working at once. Nothing else changes, and you can invite them again.</p></SidePanel>
export function NoteTo({ person, onClose }: Props) {
  const [words, setWords] = React.useState("")
  return <SidePanel open onClose={onClose} title="Send a message" detail={person.name} footer={<Send label="Send" off={!words.trim()} agent={`Send this message to ${person.name}`} run={() => noteTo(person.id, words)} said="Message sent" onClose={onClose} />}><TextArea label="Message" value={words} onChange={setWords} placeholder="Write to them" hint="Only people of this clinic see it. Link a chart instead of writing a patient’s name." tall="h-40" /></SidePanel>
}
export function TheirHours({ person, onClose }: Props) {
  const [hours, set] = React.useState<DayHours[]>(WEEK), a = useAnswers({ takes: true })
  return <SidePanel open onClose={onClose} title="Their hours" detail={person.name} footer={<Send label="Save" agent={`Change when ${person.name} can be booked`} run={() => setHours(person.id, hours, a.v.takes)} said="Hours saved" onClose={onClose} />}><Hours value={hours} onChange={set} /><Toggle label="Takes new patients" {...a.on("takes")} /></SidePanel>
}
export function HandOver({ team, onClose }: Props) {
  const others = team.filter((c) => c.state === "working" && !c.owner), a = useAnswers({ to: others[0]?.id ?? "", password: "" }), to = others.find((c) => c.id === a.v.to)?.name ?? "them"
  return <SidePanel open onClose={onClose} title="Hand over the clinic" detail={useClinic().name} footer={<Send label="Ask them" risky off={!a.v.password} agent={`Ask ${to} to become the owner of the clinic`} run={() => handOver(a.v.to, a.v.password)} said={`${to} was asked to become the owner`} onClose={onClose} />}><Picker label="New owner" {...a.text("to")} options={others.map((c) => ({ value: c.id, label: c.name }))} /><p>They get an email and have to say yes. Until then you stay the owner. After that you keep your own work, but not the settings, the staff or the agreements.</p><TextBox label="Your password" type="password" autoComplete="current-password" secret hint="Type it to go on" {...a.text("password")} /></SidePanel>
}
const asJob = (words: string): Job => { const w = words.toLowerCase(); return /desk|recept/.test(w) ? "desk" : /bill/.test(w) ? "billing" : /nurse|assist/.test(w) ? "nurse" : /student|audit|while/.test(w) ? "guest" : "clinician" }
export function Many({ onClose }: { onClose: () => void }) {
  const places = useClinic().places.map((p) => p.name), a = useAnswers({ list: "", place: firstOf(places), start: "2027-01-05" })
  const lines = a.v.list.split("\n").map((l) => l.trim()).filter(Boolean), found = lines.flatMap((l) => { const [name, email, job = ""] = l.split(",").map((x) => x.trim()); return name && /^\S+@\S+\.\S+$/.test(email ?? "") ? [{ name, email, job: asJob(job) }] : [] }), n = found.length
  return <SidePanel open onClose={onClose} title="Invite many people" detail="Everybody gets the access of their job" footer={<Send label={n === 1 ? "Send 1 invite" : `Send ${n} invites`} off={!n || !a.v.start} agent={`Send ${n} invites`} run={() => sendInvites(found, a.v.place === "All of them" ? places : [a.v.place], longDay(a.v.start))} said={`${n} ${n === 1 ? "invite" : "invites"} sent`} onClose={onClose} />}><TextArea label="Paste names and emails, one on each line" {...a.text("list")} placeholder={"Alex Pretend, alex.pretend@example.com, front desk\nJo Madeup, jo.madeup@example.com, nurse"} tall="h-32" /><div aria-live="polite">{n > 0 && <><h3 className="pb-1.5 font-semibold">We found {n} {n === 1 ? "person" : "people"}</h3>{found.map((p) => <Line key={p.email} icon={CheckIcon} hue="green" title={p.name} detail={`${JOBS[p.job].name}, ${p.email}`} />)}</>}{lines.length > n && <p className="pt-2 text-destructive">{lines.length - n} {lines.length - n === 1 ? "line has" : "lines have"} no name or no email. Use: name, email, job.</p>}</div><Two><Picker label="Works at" {...a.text("place")} options={places.length > 1 ? [...places, "All of them"] : places} /><DayBox label="First day" {...a.text("start")} /></Two></SidePanel>
}
export function NewJob({ onClose }: { onClose: () => void }) {
  const [name, setName] = React.useState(""), [from, setFrom] = React.useState<Job>("nurse"), [rights, setRights] = React.useState<Right[]>(rightsOf("nurse"))
  return <SidePanel open onClose={onClose} title="A new job" detail="Then choose it when you change somebody’s access" footer={<Send label="Save" off={!name.trim()} agent="Save a new job" run={() => addJob(name, rights)} said="Job saved" onClose={onClose} />}><TextBox label="Name" value={name} onChange={setName} placeholder="Such as Scribe or Office manager" /><Picker label="Start from" value={from} onChange={(j) => { setFrom(j as Job); setRights(rightsOf(j as Job)) }} options={JOB_IDS.map((j) => ({ value: j, label: JOBS[j].name }))} /><Rights value={rights} onChange={setRights} /></SidePanel>
}
/** What an insurer wants before claims can go out in somebody's name. */
export const Insurer = ({ name, person, npi, onClose }: { name: string; person: string; npi: string; onClose: () => void }) => <SidePanel open onClose={onClose} title="Bill this insurer" detail={person} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}><Facts items={[{ label: "Insurer", value: name }, { label: "Clinician", value: person }, { label: "Their NPI", value: npi || "Not given yet" }]} /><section><h3 className="pb-1.5 font-semibold">You will need</h3><Line icon={FileIcon} title="A copy of the license" detail="From their own setup"><Status kind="pending">After they join</Status></Line><Line icon={FileIcon} hue="violet" title="Proof of malpractice cover" detail="From the clinician"><Tag tone="neutral">Later</Tag></Line><Line icon={SignatureIcon} hue="teal" title="A signature from the clinician" detail="When the rest is ready"><Tag tone="neutral">Later</Tag></Line></section><p className="text-[13px]/4.5 text-muted-foreground">Insurers often take 60 to 90 days. Start it as soon as they have joined.</p></SidePanel>
