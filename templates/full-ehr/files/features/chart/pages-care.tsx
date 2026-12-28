"use client"

import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { toast } from "@/components/opensal/ui/toast"
import type { Chart, Review } from "@/data/chart"
import { BloodPressureIcon, CheckIcon, EditIcon, GlucoseIcon, InfoIcon, InjectionIcon, PlusIcon, PrinterIcon } from "../parts/icons"
import { Note, Warning } from "../parts/form"
import { RecordList, useNarrow } from "../parts/list"
import { Line, Section } from "../parts/page"
import { SidePanel } from "../parts/side-panel"
import { checkRegistry } from "./actions"
import { Heads, LinkButton, Mark, Row, Rows, signLabel, useChange, Waiting } from "./bits"
import { useChart } from "./context"

const SMALL = "text-[13px]/4.5 text-muted-foreground"
const Bar = ({ children, actions }: { children: React.ReactNode; actions: React.ReactNode }) => <div className="flex flex-wrap items-center justify-between gap-2.5"><p className="text-muted-foreground">{children}</p><div className="flex flex-wrap gap-2">{actions}</div></div>
/** Says whether somebody looked at this today, and lets them say so. */
function Reviewed({ what, ask, button }: { what: Review; ask: string; button: string }) {
  const { chart } = useChart(), { change, busy } = useChange(), at = chart.visit.reviewed[what]
  if (chart.visit.closed) return null
  return at ? <Note hue="green" icon={CheckIcon} action={<Button variant="secondary" disabled={busy} onClick={() => change({ do: "review", what, undo: true })}>Undo</Button>}><b className="font-semibold">Reviewed today</b> at {at}.</Note> : <Note hue="amber" icon={InfoIcon} action={<Button disabled={busy} agentConfirm={`Say that the ${what} were reviewed with the patient`} onClick={() => change({ do: "review", what, undo: false })}>{button}</Button>}><b className="font-semibold">Not reviewed today.</b> {ask}</Note>
}

export function Problems() {
  const { chart: c, open, note, setNote, toStep } = useChart(), { change, busy } = useChange(), seen = c.visit.reviewed.problems
  return (
    <>
      <Bar actions={<><Button variant="secondary" disabled={busy || !!c.visit.closed} onClick={() => change({ do: "review", what: "problems", undo: !!seen })}>{seen ? <><Icon icon={CheckIcon} size={18} />Reviewed {seen}</> : "Mark reviewed"}</Button><Button onClick={() => open({ name: "problem" })}><Icon icon={PlusIcon} size={18} />Add a problem</Button></>}>What this person is being treated for</Bar>
      {c.problems.map((p) => { const inNote = note.plan.some((x) => x.code === p.code); return <section key={p.name} aria-label={p.name} className="flex flex-col gap-2.5 rounded-[24px] border border-border bg-card px-5 py-4"><div className="flex flex-wrap items-start justify-between gap-2.5"><div className="min-w-37.5 flex-1"><h2 className="text-lg/6 font-semibold">{p.name}</h2><p className={SMALL}>{p.code}, since {p.since}</p></div><Mark mark={p.state} /></div><p>{p.note}</p><div className="flex flex-wrap gap-2"><Button variant="secondary" disabled={inNote || !!c.visit.signed} onClick={() => { setNote({ ...note, plan: [...note.plan, { name: p.name, code: p.code, text: "" }] }); toStep(1) }}>{inNote ? "In today’s visit" : "Add to today’s visit"}</Button><Button variant="secondary" aria-label={`Edit ${p.name}`} onClick={() => open({ name: "problem", problem: p })}>Edit</Button><Button variant="secondary" aria-label={`Mark ${p.name} as resolved`} onClick={() => open({ name: "resolve", problem: p })}>Mark as resolved</Button></div></section> })}
      {!c.problems.length && <Section title="Problems"><p className="pb-3 text-muted-foreground">Nothing recorded yet. Ask at the first visit.</p></Section>}
    </>
  )
}

export function Medications() {
  const { chart: c, open } = useChart()
  return (
    <>
      <Reviewed what="medicines" ask="Go through the list with the patient." button="All reviewed" />
      <Bar actions={<><Button variant="secondary" onClick={() => open({ name: "outside" })}>Outside medications</Button><Button onClick={() => open({ name: "order" })}><Icon icon={PlusIcon} size={18} />Prescribe</Button></>}>Pharmacy: <b className="font-semibold text-foreground">{c.pharmacy}</b> <LinkButton onClick={() => open({ name: "pharmacy" })}>Change<span className="sr-only"> the pharmacy</span></LinkButton></Bar>
      {c.medicines.map((m) => <section key={m.name} aria-label={m.name} className="rounded-[24px] border border-border bg-card px-5 py-4"><div className="flex flex-wrap items-center gap-3.5"><div className="min-w-60 flex-1"><h2 className="text-lg/6 font-semibold">{m.name}</h2><p>{m.how}</p><p className={SMALL}>For {m.for}. {m.by}.{m.filled && ` Filled ${m.filled}, ${m.left}.`}</p></div><Mark mark={m.state} /></div>{m.state.level === "critical" && <div className="pt-3"><Warning>{m.state.text}. Do not go on with both until a clinician has looked at it.</Warning></div>}<div className="flex flex-wrap gap-2 pt-3"><Button variant="secondary" aria-label={`Refill ${m.name}`} onClick={() => open({ name: "refill", medicine: m })}>Refill</Button><Button variant="secondary" aria-label={`Change the dose of ${m.name}`} onClick={() => open({ name: "dose", medicine: m })}>Change dose</Button><Button variant="destructive" aria-label={`Stop ${m.name}`} onClick={() => open({ name: "stop", medicine: m })}>Stop</Button></div></section>)}
      {!c.medicines.length && <Section title="Medications"><p className="pb-3 text-muted-foreground">No medications recorded.</p></Section>}
    </>
  )
}

export function Orders() {
  const { chart: c, open } = useChart(), v = c.visit, past = c.records.filter((r) => r.kind === "Labs" || r.kind === "Imaging" || r.kind === "Procedures"), add = <Button variant={v.orders.length ? "secondary" : "default"} onClick={() => open({ name: "order" })}><Icon icon={PlusIcon} size={18} />Add an order</Button>
  return (
    <>
      <div className="grid grid-cols-1 gap-4 @2xl/page:grid-cols-2">
        <Section title="Ready to sign" detail="Nothing goes out until you sign.">{v.sent && <div className="pb-2.5"><Note hue="green" icon={CheckIcon}><b className="font-semibold">{v.sent.count} orders signed</b> today at {v.sent.when}.</Note></div>}<Waiting /><div className="flex flex-wrap gap-2 pt-3 pb-1.5">{add}{!!v.orders.length && <Button onClick={() => open({ name: "sign-orders" })}>{signLabel(v.orders)}</Button>}</div></Section>
        <Section title="Order sets" detail="Groups you use often">{[[GlucoseIcon, "blue", "Diabetes visit", "A1c, kidney panel, urine albumin, eye exam"], [BloodPressureIcon, "rose", "High blood pressure", "Metabolic panel, EKG, home cuff"], [InjectionIcon, "teal", "Vaccines due", "From this person’s care gaps"]].map(([icon, hue, title, detail]) => <Line key={title as string} icon={icon as typeof GlucoseIcon} hue={hue as "blue"} title={title as string} detail={detail as string}><Button variant="secondary" aria-label={`Open ${title as string}`} onClick={() => open({ name: "sets" })}>Open</Button></Line>)}</Section>
      </div>
      <Section title="Results and past orders"><Rows label="Results and past orders" empty="No orders yet." heads={<Heads first="Order"><span className="w-2/5 shrink-0">Ordered</span><span>Where it is</span></Heads>}>{past.map((r) => <Row key={r.id} title={r.what} detail={r.about} middle={<span className="w-2/5 shrink-0 truncate text-muted-foreground tabular-nums max-sm:hidden">{r.when}, {r.by}</span>} end={r.when === "Today" && r.text.startsWith("Ordered") ? <Status kind="pending">Sent</Status> : <Status kind="normal">Complete</Status>} />)}</Rows></Section>
    </>
  )
}

/** The words of a visit note, as it was signed. */
export function NoteWords({ chart: c, note }: { chart: Chart; note: Chart["visit"]["note"] }) {
  const v = c.vitals[c.vitals.length - 1], exam = Object.entries(note.exam), words = examOf(note)
  return <div className="flex flex-col gap-3.5 text-[15px]/6"><div><b className="font-semibold">Reason for visit</b><p>{c.reason}</p></div><div><b className="font-semibold">History</b><p className="whitespace-pre-line">{note.history || "Nothing written."}</p></div><div><b className="font-semibold">{note.byVideo ? "Exam, by video" : "Exam"}</b><p>{v?.when === "Today" && `Blood pressure ${v.pressure}, pulse ${v.pulse}, weight ${v.weight} lb. `}{exam.map(([k, e]) => `${words[k as keyof typeof EXAM].name}: ${e.state === "normal" ? words[k as keyof typeof EXAM].normal : e.state === "not-examined" ? (note.byVideo ? "Not seen." : "Not examined.") : e.found || "Not normal, nothing written."}`).join(" ")}</p></div><div><b className="font-semibold">Assessment and plan</b>{note.plan.length ? note.plan.map((p, i) => <p key={p.name}>{i + 1}. <b className="font-semibold">{p.name}</b> <span className="text-[13px] text-muted-foreground">{p.code}</span><br />{p.text}</p>) : <p>Nothing written.</p>}</div></div>
}
/** What can be seen on a screen, and nothing more. */
const BY_VIDEO = { general: { name: "General", normal: "Alert, comfortable, speaking in full sentences." }, lungs: { name: "Breathing", normal: "Calm. No effort seen." }, heart: { name: "Face and speech", normal: "Face moves evenly. Speech is clear." }, joints: { name: "Movement", normal: "Moves both arms and walks normally on screen." } }
export const examOf = (note: { byVideo?: boolean }): typeof EXAM => (note.byVideo ? BY_VIDEO : EXAM)
const EXAM = { general: { name: "General", normal: "Alert and comfortable." }, heart: { name: "Heart", normal: "Regular rate and rhythm. No murmur." }, lungs: { name: "Lungs", normal: "Clear on both sides." }, joints: { name: "Knees or joints", normal: "Full movement. No swelling." } }

export function Notes() {
  const { chart: c, me, open, toStep } = useChart(), [which, setWhich] = React.useState<"all" | "mine" | "letters">("all"), [picked, setPicked] = React.useState<string | null>(null), [reading, setReading] = React.useState(false), narrow = useNarrow(), [full, setFull] = React.useState(false)
  const rows = c.records.filter((r) => (which === "mine" ? r.by === me.name && r.kind === "Visits" : which === "letters" ? r.kind === "Letters" : r.kind === "Visits" || r.kind === "Letters" || r.kind === "Outside")), note = rows.find((r) => r.id === picked) ?? rows[0], today = !!c.visit.signed && note?.when === "Today" && note.what === "Visit note"
  const pane = note && <><div className="flex items-start justify-between gap-2.5"><div className="min-w-0 flex-1"><h2 className="text-[22px]/7 font-semibold tracking-[-0.4px]">{note.what}</h2><p className="text-muted-foreground">{note.when}, {note.by}</p></div><Button variant="ghost" size="icon" aria-label="Print" onClick={() => window.print()}><Icon icon={PrinterIcon} size={20} /></Button></div>{today && <div className="flex"><Segmented aria-label="How much to show" value={full ? "full" : "short"} onValueChange={(x) => setFull(x === "full")} options={[{ value: "short", label: "Short version" }, { value: "full", label: "Full note" }]} /></div>}{today && full ? <NoteWords chart={c} note={c.visit.note} /> : <p className="text-base/6.25 whitespace-pre-line">{note.text}</p>}{note.added?.map((a, i) => <div key={i} className="rounded-[18px] bg-background px-4 py-3"><b className="font-semibold">Addendum, {a.by}, {a.when}</b><p className="whitespace-pre-line">{a.text}</p></div>)}<div className="flex flex-wrap gap-2"><Button variant="secondary" disabled={note.open} onClick={() => open({ name: "addendum", record: note })}>Addendum</Button><Button variant="secondary" onClick={() => open({ name: "copy", about: note.what })}>Send a copy</Button></div></>
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2.5"><Segmented aria-label="Which notes" size="lg" value={which} onValueChange={(w) => { setWhich(w); setPicked(null) }} options={[{ value: "all", label: "All notes" }, { value: "mine", label: "Mine" }, { value: "letters", label: "Letters" }]} className="sm:*:px-3.75" />{c.visit.signed ? <Status kind="normal">Today’s note signed</Status> : <Button onClick={() => toStep(1)}><Icon icon={EditIcon} size={18} />{c.visit.note.history ? "Today’s note" : "New note"}</Button>}</div>
      <div className="grid items-start gap-4 min-[68.75rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <RecordList label="Notes" rows={rows} id={(r) => r.id} name={(r) => `${r.what}, ${r.when}`} selected={narrow ? null : note?.id} onSelect={(r) => { setPicked(r.id); setReading(true) }} grid="grid-cols-[minmax(0,1fr)_auto]" tall="min-h-15" empty="No notes yet." columns={[{ head: "Note", cell: (r) => <><b className="block truncate font-semibold">{r.what}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{r.when}, {r.by}</span></> }, { head: "", end: true, cell: (r) => (r.open ? <Status kind="pending">Open</Status> : <Status kind="normal">Signed</Status>) }]} />
        {pane && (narrow ? <SidePanel open={reading} onClose={() => setReading(false)} title="Note" detail={c.name}>{pane}</SidePanel> : <article aria-live="polite" className="flex min-w-0 flex-col gap-4 rounded-[24px] border border-border bg-card p-5.5">{pane}</article>)}
      </div>
    </>
  )
}

export function Allergies() {
  const { chart: c, open } = useChart()
  return (
    <>
      <Reviewed what="allergies" ask="Ask before you prescribe." button="Reviewed" />
      <Section title="Allergies" action={<Button onClick={() => open({ name: "allergy" })}><Icon icon={PlusIcon} size={18} />Add an allergy</Button>}><Rows label="Allergies" empty="No allergies recorded. Confirm with the patient." heads={<Heads first="Allergy"><span className="w-1/5 shrink-0">How bad</span><span className="w-1/3 shrink-0">Checked</span><span className="w-7" /></Heads>}>{c.allergies.map((a) => <Row key={a.name} label={`Edit ${a.name}`} onClick={() => open({ name: "allergy", allergy: a })} title={a.name} detail={a.reaction} middle={<><span className="w-1/5 shrink-0 max-sm:hidden">{a.severity}</span><span className="w-1/3 shrink-0 truncate text-muted-foreground max-sm:hidden">{a.checked}</span></>} end={<span className="w-7 shrink-0 font-semibold text-accent-foreground">Edit</span>} />)}</Rows></Section>
    </>
  )
}
export function History() {
  const { chart: c, open } = useChart()
  return <>{c.history.map((h) => <Section key={h.name} title={`${h.name} history`} action={<Button variant="secondary" aria-label={`Edit ${h.name.toLowerCase()} history`} onClick={() => open({ name: "history" })}>Edit</Button>}><p className="pb-2 text-[15px]/5.75">{h.text || "Nothing recorded."}</p></Section>)}{!c.history.length && <Section title="History" action={<Button onClick={() => open({ name: "history" })}>Add</Button>}><p className="pb-3 text-muted-foreground">Nothing recorded yet.</p></Section>}</>
}
export function Vaccines() {
  const { chart: c, open } = useChart(), act = (name: string) => (/visit|kidney/i.test(name) ? open({ name: "refer" }) : /vaccine/i.test(name) ? open({ name: "vaccine" }) : open({ name: "sets" })), { run, busy } = useChange()
  const look = async () => { let found: { name: string; when: string }[] = []; if (await run(async () => { found = await checkRegistry(c.id) })) toast.success("State registry checked", { description: found.length ? `New: ${found.map((f) => `${f.name}, ${f.when}`).join("; ")}` : "Nothing new." }) }
  return (
    <>
      <Section title="Care gaps" action={<Button onClick={() => open({ name: "sets" })}>Order what is due</Button>}><Rows label="Care gaps" empty="Nothing is due.">{c.gaps.map((g) => { const done = g.state.level === "ok"; return <Row key={g.name} title={g.name} detail={g.detail} label={done ? undefined : `Act on ${g.name}`} onClick={done ? undefined : () => act(g.name)} middle={<Mark mark={g.state} />} end={<span className="w-7 shrink-0 text-right font-semibold text-accent-foreground">{!done && "Act"}</span>} /> })}</Rows></Section>
      <Section title="Vaccines given" action={<div className="flex flex-wrap gap-2"><Button variant="secondary" disabled={busy} onClick={look}>Check the state registry</Button><Button variant="secondary" onClick={() => open({ name: "vaccine" })}><Icon icon={InjectionIcon} size={18} />Give a vaccine</Button></div>}><Rows label="Vaccines given" empty="None recorded." heads={<Heads first="Vaccine"><span className="w-1/4 shrink-0">Date</span><span className="w-1/4 shrink-0">Given by</span></Heads>}>{c.vaccines.map((x) => <Row key={x.name + x.when} title={x.name} middle={<><span className="shrink-0 tabular-nums sm:w-1/4">{x.when}</span><span className="w-1/4 shrink-0 max-sm:hidden">{x.by}</span></>} />)}</Rows></Section>
    </>
  )
}
