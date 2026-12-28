"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Status } from "@/components/opensal/clinical/status"
import { cn } from "@/components/opensal/lib/utils"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { addDays, clockOf, dateOf, longDay, shortDay, weekdayOf, type Slot, type Waiting, type Week } from "@/data/work"
import { Mark } from "../chart/bits"
import { FreeTimes } from "../chart/panels-talk"
import { usePatientPanel } from "../chart/patient-panel"
import { DetailHead, WhoClip } from "../parts/detail"
import { Note, Picker, TextBox, Toggle, Two, useAnswers } from "../parts/form"
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon, FileIcon, MessageIcon, PlusIcon } from "../parts/icons"
import { Actions, ListAndDetail, RecordList } from "../parts/list"
import { Facts, Page, PageHead, Section } from "../parts/page"
import { PatientPicker } from "../parts/patient-picker"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { addToWaitlist, arrive, cancelVisit, moveVisit, remindVisit } from "../work-actions"

const VIEWS = [{ value: "week", label: "Week" }, { value: "day", label: "Day" }, { value: "waitlist", label: "Waitlist" }, { value: "free", label: "Free times" }] as const
type View = (typeof VIEWS)[number]["value"]
/** The first three people have a color of their own. The name is always there too. */
const LOOK = ["bg-blue-surface", "bg-violet-surface", "bg-teal-surface"], BAR = ["bg-primary", "bg-violet-solid", "bg-teal-solid"], VIDEO = "bg-blue-soft"
const HOUR = 78, OPEN = 540, CLOSE = 1020, hour = (m: number) => `${m / 60 > 12 ? m / 60 - 12 : m / 60} ${m < 720 ? "AM" : "PM"}`

/** Who comes when. A week for one person, a day for everybody, who waits, and what is free. */
export function Calendar({ week }: { week: Week }) {
  const router = useRouter(), task = useTask(), side = usePatientPanel(), [view, setView] = React.useState<View>("week"), [staff, setStaff] = React.useState(week.staff[0].id), [day, setDay] = React.useState(week.days.includes(week.today) ? week.today : week.days[0]), [picked, setPicked] = React.useState<string | null>(null), [open, setOpen] = React.useState(false), [panel, setPanel] = React.useState<"pick" | "move" | "cancel" | "wait" | null>(null)
  const seen = week.visits.filter((v) => (view === "day" ? v.day === day : v.with === staff)), visit = seen.find((v) => v.id === picked) ?? seen[0], close = () => setPanel(null), pick = (v: Slot) => { setPicked(v.id); setOpen(true) }, person = (id: string) => week.staff.find((s) => s.id === id), order = (id: string) => week.staff.findIndex((s) => s.id === id)
  const block = (v: Slot) => <Block key={v.id} visit={v} on={v.id === visit?.id} look={v.video ? VIDEO : (LOOK[order(v.with)] ?? "bg-muted")} onPick={() => pick(v)} />, line = (d: string) => (week.now !== null && d === week.today ? week.now : null)
  const grid = view === "week" ? <Grid heads={week.days.map((d) => ({ key: d, name: `${weekdayOf(d)} ${dateOf(d)}`, now: d === week.today }))} lines={week.days.map(line)}>{week.days.map((d) => seen.filter((v) => v.day === d).map(block))}</Grid> : <Grid heads={week.staff.map((s) => ({ key: s.id, name: s.name, detail: s.room }))} lines={week.staff.map(() => line(day))}>{week.staff.map((s) => seen.filter((v) => v.with === s.id).map(block))}</Grid>
  return (
    <Page>
      <PageHead title="Calendar" detail={view === "day" ? `${longDay(day)}` : `${longDay(week.days[0])} to ${longDay(week.days[4])}`} actions={<><span className="flex"><a href={`/calendar?week=${addDays(week.days[0], -7)}`} aria-label="Week before" className={ARROW}><Icon icon={ChevronLeftIcon} size={20} /></a><a href={`/calendar?week=${addDays(week.days[0], 7)}`} aria-label="Week after" className={ARROW}><Icon icon={ChevronRightIcon} size={20} /></a></span><a href="/calendar" className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline max-sm:hidden" })}>Today</a><Button aria-label="Book a visit" onClick={() => setPanel("pick")} className="max-sm:size-12 max-sm:p-0"><Icon icon={PlusIcon} size={18} /><span className="max-sm:hidden">Book a visit</span></Button></>} />
      <div className="flex flex-wrap items-center justify-between gap-2.5"><div className="flex flex-wrap items-center gap-2.5 max-sm:w-full"><Segmented<View> aria-label="View" size="lg" value={view} onValueChange={setView} options={[...VIEWS]} className="max-sm:w-full max-sm:*:px-1.5 sm:*:px-3.75" />{(view === "week" || view === "day") && <Segmented aria-label="Whose week" size="lg" value={staff} onValueChange={(s) => { setStaff(s); setPicked(null) }} options={week.staff.map((s) => ({ value: s.id, label: s.name }))} className={cn("max-sm:w-full max-sm:*:px-1.5 sm:*:px-3.75", view === "day" && "sm:hidden")} />}</div>
        <p className="flex flex-wrap gap-3.5 text-[13px]/4.5 text-muted-foreground max-sm:hidden">{[...week.staff.map((s, i) => [s.name, LOOK[i]]), ["By video", VIDEO]].map(([name, look]) => <span key={name} className="flex items-center gap-1.5"><span aria-hidden="true" className={cn("size-3 rounded-[4px] border border-border", look)} />{name}</span>)}</p></div>
      {(view === "week" || view === "day") && <ListAndDetail back="Calendar" label="The visit" open={open} onClose={() => setOpen(false)} width="min-[68.75rem]:grid-cols-[minmax(0,1fr)_372px]"
        list={<div className="min-w-0">{view === "day" && <Days week={week} day={day} onDay={(d) => { setDay(d); setPicked(null) }} className="mb-3 max-w-105 max-sm:hidden" />}<div className="max-sm:hidden">{grid}</div>
          <div className="sm:hidden"><Days week={week} day={day} onDay={(d) => { setDay(d); setPicked(null) }} className="mb-3" /><ul aria-label={`Visits on ${longDay(day)}`}>{week.visits.filter((v) => v.day === day && v.with === staff).map((v) => <li key={v.id} className="border-t border-border"><button type="button" onClick={() => pick(v)} className="flex min-h-18 w-full cursor-pointer items-center gap-3 rounded-[16px] text-left outline-ring focus-visible:outline-2"><span className="min-w-12 shrink-0 font-semibold tabular-nums">{clockOf(v.from)}</span><span aria-hidden="true" className={cn("h-11 w-1 rounded-full", BAR[order(v.with)] ?? "bg-primary")} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{v.patient.name}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{v.what}</span></span>{v.reply.level === "pending" && <Mark mark={v.reply} />}</button></li>)}</ul>{!week.visits.some((v) => v.day === day && v.with === staff) && <p className="border-t border-border py-6 text-muted-foreground">Nobody is booked with this person.</p>}</div></div>}
        detail={visit && <><DetailHead who={visit.patient} detail={visit.what} /><Facts items={[{ label: "When", value: `${shortDay(visit.day)}, ${clockOf(visit.from)} to ${clockOf(visit.from + visit.minutes)}` }, { label: "With", value: person(visit.with)?.name }, { label: "Where", value: visit.where }, { label: "Length", value: `${visit.minutes} minutes` }, { label: "Reply", value: <Mark mark={visit.reply} /> }, { label: "Insurance", value: visit.coverage }, { label: "Copay", value: visit.copay }]} />{visit.form ? <Note hue="teal" icon={FileIcon}><b className="font-semibold">Check-in form is in.</b> {visit.form}</Note> : <Note hue="amber" icon={FileIcon}><b className="font-semibold">The check-in form is not in.</b></Note>}<div className="flex flex-wrap gap-2"><a href={`/patients/${visit.patient.id}`} className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })}>Open chart</a><Button variant="secondary" onClick={() => setPanel("move")}><Icon icon={ClockIcon} size={18} />Move</Button><Button variant="secondary" agentConfirm={`Send ${visit.patient.name} a reminder`} disabled={task.busy} onClick={() => task.run(() => remindVisit(visit.id), "Reminder sent by text")}><Icon icon={MessageIcon} size={18} />Remind</Button><Button variant="destructive" onClick={() => setPanel("cancel")}>Cancel</Button></div>{visit.day === week.today && (visit.arrived ? <Status kind="normal">Checked in</Status> : <Actions><Button agentConfirm={`Say that ${visit.patient.name} has arrived`} disabled={task.busy} onClick={() => task.run(() => arrive(visit.id), `${visit.patient.name} is checked in`)}>Check in</Button></Actions>)}</>} />}
      {view === "waitlist" && <Section title={`Waitlist, ${week.waitlist.length} people`} detail="When a time opens, we show who fits it first" action={<Button variant="secondary" onClick={() => setPanel("wait")}><Icon icon={PlusIcon} size={18} />Add someone</Button>}><RecordList<Waiting> plain label="Waitlist" rows={week.waitlist} id={(w) => w.id} name={(w) => `Offer ${w.patient.name} a time for ${w.wants}`} onSelect={(w) => side.ask(w.patient.id, { name: "book" })} empty="Nobody is waiting." tall="min-h-15" grid="grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_100px] min-[68.75rem]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_100px_100px]" columns={[{ head: "Patient", cell: (w) => <WhoClip who={w.patient} detail={w.with} /> }, { head: "Wants", from: "tablet", cell: (w) => <span className="block truncate">{w.wants}</span> }, { head: "Can come", from: "tablet", cell: (w) => <span className="block truncate">{w.when}</span> }, { head: "Waiting", from: "computer", cell: (w) => <span className="text-muted-foreground">{w.since}</span> }, { head: "", end: true, cell: () => <span className="font-semibold whitespace-nowrap text-accent-foreground">Offer a time</span> }]} /></Section>}
      {view === "free" && <Section title="Free times" detail="Dr. Test, 30 minutes" action={<a href="/team" className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })}>Change hours</a>}>{week.free.map((d) => <div key={d.day} className="border-t border-border py-3.5"><div className="flex justify-between"><b className="font-semibold">{d.day === week.today ? "Today" : shortDay(d.day)}</b><span className="text-[13px]/4.5 text-muted-foreground">{d.times.length} free</span></div><div className="flex flex-wrap gap-2 pt-2">{d.times.map((t) => <Button key={t} variant="secondary" aria-label={`Book ${shortDay(d.day)} at ${clockOf(t)}`} onClick={() => setPanel("pick")}>{clockOf(t)}</Button>)}</div></div>)}</Section>}
      {panel === "pick" && <PatientPicker title="Book a visit" onClose={close} onPick={(id) => { close(); side.ask(id, { name: "book" }) }} />}
      {panel === "move" && visit && <Move visit={visit} onClose={close} />}{panel === "cancel" && visit && <Cancel visit={visit} onClose={close} />}{panel === "wait" && <AddWaiting staff={week.staff.map((s) => s.name)} onClose={() => { close(); router.refresh() }} />}
      {side.panel}
    </Page>
  )
}
const ARROW = "relative flex size-10 items-center justify-center rounded-full text-foreground outline-ring hover:bg-muted focus-visible:outline-2 pointer-coarse:size-11"

function Days({ week, day, onDay, className }: { week: Week; day: string; onDay: (d: string) => void; className?: string }) {
  return <div role="group" aria-label="Day" className={cn("flex gap-1.5", className)}>{week.days.map((d) => <button key={d} type="button" aria-pressed={d === day} aria-label={shortDay(d)} onClick={() => onDay(d)} className="flex h-15.5 flex-1 cursor-pointer flex-col items-center justify-center rounded-[22px] outline-offset-1 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"><span className="text-[13px]/4.5">{weekdayOf(d)}</span><b className="text-lg/6 font-semibold tabular-nums">{dateOf(d)}</b></button>)}</div>
}
function Grid({ heads, lines, children }: { heads: { key: string; name: string; detail?: string; now?: boolean }[]; lines: (number | null)[]; children: React.ReactNode[] }) {
  const hours = Array.from({ length: (CLOSE - OPEN) / 60 + 1 }, (_, i) => OPEN + i * 60), tall = ((CLOSE - OPEN) / 60) * HOUR, columns = { gridTemplateColumns: `64px repeat(${heads.length}, minmax(0, 1fr))` }
  return (
    <section aria-label="Calendar" className="rounded-[24px] border border-border bg-card py-4 pr-4">
      <div className="grid text-center" style={columns}><span />{heads.map((h) => <div key={h.key} className={cn(h.now && "text-accent-foreground")}><b className="font-semibold">{h.name}</b>{h.now && <span className="sr-only">, today</span>}{h.detail && <span className="block text-[13px]/4.5 text-muted-foreground">{h.detail}</span>}</div>)}</div>
      <div className="mt-3.5 grid" style={columns}>
        <div aria-hidden="true" className="relative" style={{ height: tall }}>{hours.map((h, i) => <span key={h} className="absolute right-2 text-[13px]/4.5 whitespace-nowrap text-muted-foreground tabular-nums" style={{ top: i * HOUR - 9 }}>{hour(h)}</span>)}</div>
        {children.map((x, i) => <div key={heads[i].key} role="group" aria-label={heads[i].name} className="relative border-l border-border" style={{ height: tall }}>{hours.slice(0, -1).map((h, n) => <span key={h} aria-hidden="true" className="absolute inset-x-0 border-t border-border" style={{ top: n * HOUR }} />)}{lines[i] !== null && <span aria-hidden="true" className="absolute inset-x-0 z-1 h-0.5 bg-status-critical-surface" style={{ top: (((lines[i] ?? 0) - OPEN) / 60) * HOUR }} />}{x}</div>)}
      </div>
    </section>
  )
}
function Block({ visit: v, on, look, onPick }: { visit: Slot; on: boolean; look: string; onPick: () => void }) {
  return <button type="button" aria-pressed={on} aria-label={`${v.patient.name}, ${shortDay(v.day)}, ${clockOf(v.from)}, ${v.what}${v.video ? ", by video" : ""}`} onClick={onPick} style={{ top: ((v.from - OPEN) / 60) * HOUR + 4, height: (v.minutes / 60) * HOUR - 6 }} className={cn("absolute inset-x-1 z-2 flex cursor-pointer flex-col justify-center overflow-hidden rounded-[14px] px-2.5 text-left outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring", on ? "bg-primary text-primary-foreground" : look)}><b className="block w-full truncate font-semibold">{v.patient.name}</b>{v.minutes > 30 && <span className="block w-full truncate text-[13px]/4.5 tabular-nums">{clockOf(v.from)}, {v.what}</span>}</button>
}

const Who = ({ visit: v }: { visit: Slot }) => <div className="rounded-[20px] bg-background px-3.5 py-3"><WhoClip who={v.patient} detail={`${shortDay(v.day)}, ${clockOf(v.from)}. ${v.what}`} /></div>
function Move({ visit: v, onClose }: { visit: Slot; onClose: () => void }) {
  const task = useTask(), [day, setDay] = React.useState(""), [from, setFrom] = React.useState<number | null>(null)
  return <SidePanel open onClose={onClose} title="Move this visit" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={from === null || task.busy} agentConfirm={`Move the visit of ${v.patient.name}`} onClick={async () => { if (await task.run(() => moveVisit(v.id, day, from ?? 0), "Visit moved. The patient was told.")) onClose() }}>Move it</Button></>}><Who visit={v} /><FreeTimes staff={v.with} day={day} from={from} onPick={(d, t) => { setDay(d); setFrom(t) }} /></SidePanel>
}
function Cancel({ visit: v, onClose }: { visit: Slot; onClose: () => void }) {
  const task = useTask(), a = useAnswers({ why: "Patient asked", offer: true, wait: true })
  return <SidePanel open onClose={onClose} title="Cancel this visit?" footer={<><Button variant="secondary" onClick={onClose}>Keep it</Button><Button variant="destructive" disabled={task.busy} agentConfirm={`Cancel the visit of ${v.patient.name}`} onClick={async () => { if (await task.run(() => cancelVisit(v.id, a.v.why, a.v.offer), "Visit cancelled")) onClose() }}>Cancel visit</Button></>}><Who visit={v} /><Picker label="Why" {...a.text("why")} options={["Patient asked", "Clinic asked", "Weather", "Did not come"]} /><Toggle label="Offer a new time" detail="They can pick one online" {...a.on("offer")} /></SidePanel>
}
function AddWaiting({ staff, onClose }: { staff: string[]; onClose: () => void }) {
  const task = useTask(), [patient, setPatient] = React.useState(""), a = useAnswers({ with: staff[0], wants: "", when: "Any time" })
  if (!patient) return <PatientPicker title="Waitlist" detail="Who is waiting?" onPick={setPatient} onClose={onClose} />
  return <SidePanel open onClose={onClose} title="Waitlist" detail="We offer in order. The first to say yes gets it." footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!a.v.wants.trim() || task.busy} agentConfirm="Add this person to the waitlist" onClick={async () => { if (await task.run(() => addToWaitlist({ patient, ...a.v }), "Added to the waitlist")) onClose() }}>Add</Button></>}><TextBox label="What they want" {...a.text("wants")} placeholder="For example, an earlier visit" /><Two><Picker label="With" {...a.text("with")} options={staff} /><Picker label="When they can come" {...a.text("when")} options={["Any time", "Mornings", "Afternoons"]} /></Two></SidePanel>
}
