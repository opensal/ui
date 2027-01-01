"use client"

import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { Tag } from "@/components/opensal/clinical/tag"
import { cn } from "@/components/opensal/lib/utils"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Card } from "@/components/opensal/ui/card"
import { Field, FieldError, FieldLabel, Input } from "@/components/opensal/ui/field"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { SCREENING, type CatalogItem, type Exam, type OrderKind, type Screening } from "@/data/chart"
import { CalendarIcon, CheckIcon, ChevronRightIcon, EyeIcon, InfoIcon, NoteIcon, PlusIcon, PrinterIcon, ReferralIcon, SignatureIcon, UsersIcon, FileIcon, IdeaIcon } from "../parts/icons"
import { Note, Pills, SearchBox, TextArea, TextBox, Two, useAnswers } from "../parts/form"
import { Line, Section } from "../parts/page"
import { findOrders } from "./actions"
import { LabRows, Mark, Row, Rows, signLabel, Unread, useChange, useLeft, Waiting } from "./bits"
import { STEPS, useChart } from "./context"
import { NotYet, Slide } from "./pages"
import { examOf } from "./pages-care"

/** Today's visit, in four steps, with what is left to do beside it. */
export function Visit() {
  const { chart: c, step, toStep } = useChart(), Now = [Rooming, WriteNote, Plan, WrapUp][step] ?? Rooming
  return (
    <>
      {c.visit.closed && <Note hue="green" icon={CheckIcon} action={<a href="/insurance" className={buttonVariants({ variant: "secondary", className: "rounded-full px-4.5 no-underline" })}>See the claim</a>}><b className="font-semibold">Visit closed</b> at {c.visit.closed}. The claim is ready to check.</Note>}
      <div className="flex flex-wrap items-center justify-between gap-2.5"><Segmented aria-label="Steps of the visit" size="lg" value={String(step)} onValueChange={(s) => toStep(Number(s))} options={STEPS.map((s, i) => ({ value: String(i), label: `${i + 1}. ${s}` }))} className="max-sm:w-full max-[23rem]:*:px-1.5 max-[23rem]:*:text-[13px] sm:*:px-3.75" /><p className="text-muted-foreground max-sm:hidden">{c.reason}</p></div>
      <div className="grid grid-cols-1 items-start gap-4 @4xl/page:grid-cols-[minmax(0,1fr)_316px]"><div className="flex min-w-0 flex-col gap-4"><Now key={step} /></div><Left /></div>
    </>
  )
}
/** The orders that wait, and what has to be done before the visit can close. */
function Left() {
  const { chart: c, me, open } = useChart(), { items, left } = useLeft(), v = c.visit
  return (
    <aside aria-label="This visit" className="flex min-w-0 flex-col gap-4">
      <Card className="gap-0 rounded-[24px] px-4.5 pt-4.5 pb-3.5"><div className="flex justify-between"><h2 className="text-lg/6 font-semibold">Orders</h2><span className="flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-muted px-1.5 text-[13px]/4.5 font-semibold tabular-nums">{v.orders.length}</span></div>{v.sent && <div className="pt-2.5"><Note hue="green" icon={CheckIcon}><b className="font-semibold">{v.sent.count} signed</b> at {v.sent.when}</Note></div>}{(!!v.orders.length || !v.sent) && <Waiting narrow />}{!!v.orders.length && <Button className="mt-2 w-full" onClick={() => open({ name: "sign-orders" })}>{signLabel(v.orders)}</Button>}</Card>
      <Card className="gap-0 rounded-[24px] px-4.5 pt-4.5 pb-4"><div className="flex justify-between"><h2 className="text-lg/6 font-semibold">Before you close</h2><span className="text-muted-foreground tabular-nums">{left} left</span></div><ul className="pt-2">{items.map((i) => <li key={i.label}><button type="button" onClick={i.go} className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-full text-left outline-ring focus-visible:outline-2 pointer-coarse:min-h-11">{i.done ? <Icon icon={CheckIcon} size={18} strokeWidth={2.2} className="text-status-normal" /> : <span aria-hidden="true" className="mx-0.5 size-3.5 shrink-0 rounded-full border-2 border-input" />}<span className="flex-1">{i.label}<span className="sr-only">, {i.done ? "done" : "to do"}</span></span>{!i.done && <Icon icon={ChevronRightIcon} size={16} className="text-muted-foreground" />}</button></li>)}</ul>{!v.closed && <Button personOnly disabled={!!left || !me.clinician} className="mt-2.5 w-full" onClick={() => open({ name: "close" })}>Close visit</Button>}</Card>
    </aside>
  )
}
const Next = ({ to, label }: { to: number; label: string }) => { const { toStep } = useChart(); return <div className="flex justify-end"><Button onClick={() => toStep(to)}>{label}</Button></div> }

// ------------------------------------------------------------ 1. rooming
function Rooming() {
  const { chart: c, open, go } = useChart(), { change, busy } = useChange(), v = c.visit, shut = !!v.closed, latest = c.vitals[c.vitals.length - 1], today = latest?.when === "Today" ? latest : undefined, before = today ? c.vitals[c.vitals.length - 2] : latest
  const why = useAnswers({ reason: c.reason, words: v.words }), a = useAnswers({ pressure: today?.pressure ?? "", pulse: today?.pulse ?? "", temperature: today?.temperature ?? "", oxygen: today?.oxygen ?? "", weight: today?.weight ?? "", pain: "" }), [asked, setAsked] = React.useState(false)
  const odd = vitalErrors(a.v), wrong = asked ? odd : {}
  const keep = () => { if (why.v.reason.trim() && (why.v.reason !== c.reason || why.v.words !== v.words)) void change({ do: "why-here", ...why.v }) }
  const reviewed = (what: "allergies" | "medicines") => v.reviewed[what] ? <Status kind="normal">Reviewed</Status> : <Button disabled={busy || shut} agentConfirm={`Say that the ${what} were reviewed with the patient`} aria-label={`Mark ${what === "allergies" ? "allergies" : "medications"} reviewed`} onClick={() => change({ do: "review", what, undo: false })}>Mark reviewed</Button>
  return (
    <>
      <Section title="Why they are here"><div onBlur={keep}><Two><TextBox label="Reason for visit" {...why.text("reason")} disabled={shut} /><TextBox label="In their words" {...why.text("words")} disabled={shut} placeholder="Type what the patient says" /></Two></div><div className="flex flex-wrap gap-2 pt-3 pb-1.5"><Button variant="secondary" onClick={() => open({ name: "answers" })}><Icon icon={FileIcon} size={18} />Read the check-in form</Button><Button variant="secondary" onClick={() => open({ name: "records" })}>Bring in outside records</Button></div></Section>
      <Section title="Vital signs" action={v.reviewed.vitals ? <Status kind="normal">Saved {v.reviewed.vitals}</Status> : <Button disabled={busy || shut} onClick={() => { setAsked(true); if (!Object.keys(odd).length) void change({ do: "vitals", ...a.v }) }}>Save vitals</Button>}>
        <div className="grid grid-cols-2 gap-3.5 @2xl/page:grid-cols-3">{VITALS.map(([key, label, unit]) => <Vital key={key} label={label} unit={unit} last={key === "pain" ? undefined : before?.[key]} value={a.v[key]} error={wrong[key]} onChange={(x) => a.set({ [key]: x })} disabled={shut} words={key === "pressure"} />)}</div>
        <div className="flex flex-wrap gap-2 pt-3.5 pb-1.5">{v.reviewed.vitals && !shut && <Button variant="secondary" disabled={busy} onClick={() => { setAsked(true); if (!Object.keys(odd).length) void change({ do: "vitals", ...a.v }, "New reading saved") }}><Icon icon={PlusIcon} size={18} />Save a new reading</Button>}<Button variant="secondary" onClick={() => go("trends")}>See trends</Button></div>
      </Section>
      <div className="grid grid-cols-1 gap-4 @2xl/page:grid-cols-2">
        <Section title="Allergies" action={reviewed("allergies")}><Rows label="Allergies" empty="None recorded. Ask, then mark as reviewed.">{c.allergies.map((x) => <Row key={x.name} title={x.name} detail={`${x.reaction}. ${x.checked}`} label={`Edit ${x.name}`} onClick={() => open({ name: "allergy", allergy: x })} />)}</Rows></Section>
        <Section title="Medications" action={reviewed("medicines")}><Rows label="Medications" empty="None recorded. Ask, then mark as reviewed.">{c.medicines.map((m) => <Row key={m.name} title={m.name} detail={m.how} end={<Mark mark={m.state} />} />)}</Rows></Section>
      </div>
      <Section title="Screening questions">{(Object.keys(SCREENING) as Screening[]).map((k) => <React.Fragment key={k}><div className="flex min-h-14.5 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border py-2"><span className="text-muted-foreground">{SCREENING[k].ask}</span><Segmented aria-label={SCREENING[k].ask} value={v.screening[k] ?? null} onValueChange={(answer) => { if (!shut) void change({ do: "screening", what: k, answer }) }} options={SCREENING[k].answers.map((x) => ({ value: x as string, label: x }))} /></div>{k === "mood" && v.screening.mood === "Most days" && <Note hue="amber" icon={InfoIcon} action={<Button variant="secondary" onClick={() => open({ name: "form" })}>Open it</Button>}>Do the full mood questionnaire today.</Note>}</React.Fragment>)}{v.screening.safe === "No" && <Note hue="amber" icon={InfoIcon}><b className="font-semibold">Not safe at home.</b> Talk with them alone, and tell the clinician before the visit goes on.</Note>}</Section>
      <Next to={1} label="Next: note" />
    </>
  )
}
const VITALS = [["pressure", "Blood pressure", "mmHg"], ["pulse", "Pulse", "/ min"], ["temperature", "Temperature", "°F"], ["oxygen", "Oxygen", "%"], ["weight", "Weight", "lb"], ["pain", "Pain, 0 to 10", "of 10"]] as const
/** One reading, with its unit in the field and the last one above it. */
function Vital({ label, unit, last, value, error, onChange, disabled, words }: { label: string; unit: string; last?: string; value: string; error?: string; onChange: (v: string) => void; disabled: boolean; words: boolean }) {
  return <Field invalid={!!error} className="gap-1"><span className="flex justify-between gap-1 max-sm:flex-col max-sm:gap-0"><FieldLabel>{label}</FieldLabel><span className="text-[13px]/4.5 text-muted-foreground max-sm:min-h-4.5">{last && `Last ${last}`}</span></span><span className="relative"><Input value={value} disabled={disabled} maxLength={10} autoComplete="off" inputMode={words ? "text" : "decimal"} onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} className="pr-15.5 tabular-nums" /><span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[13px]/4.5 text-muted-foreground">{unit}</span></span>{error && <FieldError>{error}</FieldError>}</Field>
}
const LIMITS: Record<string, [number, number]> = { pulse: [20, 300], temperature: [80, 115], oxygen: [40, 100], weight: [1, 1000], pain: [0, 10] }
/** Catches slips of the keyboard. Every reading may be left empty, but not all of them. */
function vitalErrors(v: Record<(typeof VITALS)[number][0], string>) {
  const e: Partial<Record<keyof typeof v, string>> = {}, bp = /^(\d{2,3})\/(\d{2,3})$/.exec(v.pressure.trim())
  if (v.pressure.trim() && (!bp || Number(bp[1]) > 300 || Number(bp[2]) >= Number(bp[1]))) e.pressure = "Write it like 120/80"
  for (const [k, [low, high]] of Object.entries(LIMITS)) { const x = v[k as keyof typeof v].trim(); if (x && !(Number(x) >= low && Number(x) <= high)) e[k as keyof typeof v] = `Between ${low} and ${high}` }
  if (!Object.values(v).some((x) => x.trim())) e.pressure = "Enter at least one"
  return e
}

// ------------------------------------------------------------ 2. note
function WriteNote() {
  const { chart: c, me, open, go, toStep, note, setNote, saveNote } = useChart(), v = c.visit, off = !!v.signed || !!v.closed, set = (part: Partial<typeof note>) => setNote({ ...note, ...part }), EXAM = examOf(note), record = c.records.find((r) => r.what === "Visit note" && r.when === "Today")
  return (
    <>
      {v.signed && <Note hue="green" icon={CheckIcon} action={record && <Button variant="secondary" onClick={() => open({ name: "addendum", record })}>Addendum</Button>}><b className="font-semibold">Note signed</b> at {v.signed.when} by {v.signed.by}. To change it, add an addendum.</Note>}
      <Section title="Visit note" action={!off && <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => open({ name: "template" })}><Icon icon={NoteIcon} size={18} />Template</Button><Button variant="secondary" onClick={() => open({ name: "phrase" })}>Insert a phrase</Button><Button variant="secondary" onClick={() => open({ name: "draft" })}><Icon icon={IdeaIcon} size={18} />Draft from the visit</Button></div>}>
        <div className="flex flex-col gap-4 pb-2">
          {!off && <Unread />}
          <TextArea label="History" value={note.history} onChange={(history) => set({ history })} readOnly={off} maxLength={20000} tall="min-h-28 field-sizing-content" />
          <div><b className="font-semibold">Results pulled into this note</b><LabRows count={6} tight /></div>
          <div><b className="font-semibold">Exam</b>{(Object.keys(EXAM) as Exam[]).map((k) => { const e = note.exam[k], put = (x: Partial<typeof e>) => set({ exam: { ...note.exam, [k]: { ...e, ...x } } }); return <div key={k} className="grid grid-cols-1 items-start gap-x-3.5 gap-y-2 border-t border-border py-2.5 sm:grid-cols-[110px_minmax(0,1fr)]"><b className="pt-2 font-semibold">{EXAM[k].name}</b><div className="flex flex-col items-start gap-2"><Segmented aria-label={EXAM[k].name} value={e.state} onValueChange={(state) => { if (!off) put({ state }) }} options={[{ value: "normal", label: "Normal" }, { value: "not-normal", label: "Not normal" }, { value: "not-examined", label: "Not examined" }]} />{e.state === "normal" ? <p className="text-muted-foreground">{EXAM[k].normal}</p> : e.state === "not-normal" && <TextBox label={`${EXAM[k].name}, what you found`} value={e.found} onChange={(found) => put({ found })} disabled={off} className="w-full" />}</div></div> })}</div>
          <div><b className="font-semibold">Assessment and plan</b>{note.plan.map((p, i) => <div key={p.name} className="mt-2 border-t border-border py-3"><div className="flex items-center gap-2"><b className="flex-1 font-semibold">{i + 1}. {p.name}</b><Tag tone="neutral">{p.code}</Tag></div><textarea aria-label={`Plan for ${p.name}`} value={p.text} readOnly={off} maxLength={5000} onChange={(e) => set({ plan: note.plan.map((x) => (x === p ? { ...x, text: e.target.value } : x)) })} className="mt-2 field-sizing-content min-h-16.5 w-full rounded-[18px] border border-input bg-card px-4 py-2.5 outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring" /></div>)}{!off && <Button variant="secondary" className="mt-2" onClick={() => open({ name: "problem" })}><Icon icon={PlusIcon} size={18} />Add a problem</Button>}</div>
        </div>
      </Section>
      <div className="flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={() => go("notes")}>See last note</Button>{!off && <><Button variant="secondary" onClick={() => void saveNote()}>Save as draft</Button><Button personOnly disabled={!me.clinician} onClick={async () => { await saveNote(); open({ name: "sign-note" }) }}><Icon icon={SignatureIcon} size={18} />Sign the note</Button></>}<Button variant={off ? "default" : "secondary"} onClick={() => toStep(2)}>Next: plan</Button></div>
    </>
  )
}

// ------------------------------------------------------------ 3. plan
const KINDS: { value: OrderKind | "All"; label: string }[] = [{ value: "All", label: "All" }, { value: "Lab", label: "Labs" }, { value: "Imaging", label: "Imaging" }, { value: "Medication", label: "Medications" }, { value: "Procedure", label: "Procedures" }, { value: "Vaccine", label: "Vaccines" }, { value: "Referral", label: "Referrals" }]
/** Finds something to order. What isn't safe for this person says so before it can be chosen. */
export function FindOrder({ tall }: { tall?: string }) {
  const { chart: c, open } = useChart(), { change, busy } = useChange(), [words, setWords] = React.useState(""), [kind, setKind] = React.useState<OrderKind | "All">("All"), [found, setFound] = React.useState<CatalogItem[] | null>(null), [failed, setFailed] = React.useState(false), id = c.id
  React.useEffect(() => {
    let current = true
    const wait = setTimeout(() => findOrders(id, words, kind === "All" ? null : kind).then((x) => { if (current) { setFound(x); setFailed(false) } }, () => { if (current) setFailed(true) }), words ? 200 : 0)
    return () => { current = false; clearTimeout(wait) }
  }, [id, words, kind])
  const add = (o: CatalogItem) => { if (o.warning) open({ name: "warning", item: o }); else void change({ do: "order", item: o.id, because: "" }, `${o.name} added. Not signed yet.`) }
  return (
    <>
      <div className="flex flex-col items-start gap-2.5"><SearchBox label="Test, medication, imaging or referral" value={words} onChange={setWords} className="w-full max-w-none" /><Slide><Segmented aria-label="Kind of order" size="lg" value={kind} onValueChange={setKind} options={KINDS} className="sm:*:px-3.75" /></Slide></div>
      <div aria-live="polite" className={cn("mt-2.5 overflow-y-auto", tall)}>{failed ? <p className="px-2.5 py-5 text-destructive">The list didn’t open. Try again.</p> : !found ? <p className="px-2.5 py-5 text-muted-foreground">Looking</p> : found.length ? <ul aria-label="What you can order">{found.map((o) => { const on = c.visit.orders.some((x) => x.name === o.name); return <li key={o.id} className="border-t border-border first:border-t-0"><button type="button" disabled={busy || on || !!c.visit.closed} onClick={() => add(o)} data-agent-confirm={`Put ${o.name} on the list to sign`} className="flex min-h-14 w-full cursor-pointer items-center gap-2 rounded-[16px] px-2.5 text-left outline-ring hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:cursor-default"><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{o.name}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{o.kind}. {o.detail}</span></span>{on ? <Status kind="normal">On the list</Status> : <>{o.warning && <Status kind="high">Check first</Status>}<Icon icon={PlusIcon} size={20} className="text-accent-foreground" /></>}</button></li> })}</ul> : <p className="px-2.5 py-5 text-muted-foreground">No order has that name. Try a shorter word.</p>}</div>
    </>
  )
}
function Plan() {
  const { open } = useChart(), common = [["Diabetes visit set", "sets"], ["Refer to a specialist", "refer"], ["Book the next visit", "book"], ["Give a vaccine", "vaccine"], ["Work or school letter", "letter"], ["Patient handout", "handout"]] as const
  return (
    <>
      <NotYet />
      <Section title="Find an order" action={<Button variant="secondary" onClick={() => open({ name: "sets" })}>Order sets</Button>}><FindOrder tall="max-h-73" /></Section>
      <Section title="Common for this visit"><div className="flex flex-wrap gap-2 pb-2">{common.map(([label, name]) => <Button key={name} variant="secondary" onClick={() => open({ name })}>{label}</Button>)}</div></Section>
      <Next to={3} label="Next: wrap-up" />
    </>
  )
}

// ------------------------------------------------------------ 4. wrap-up
const LEVELS: Record<string, string> = { "99212": "Simple: one minor problem.", "99213": "Low: one stable long-term problem, or two minor ones.", "99214": "Moderate: two or more long-term problems, medication changes, tests ordered and reviewed.", "99215": "High: a serious threat to health, with high-risk decisions. Your note must say why." }
function WrapUp() {
  const { chart: c, me, open, note } = useChart(), { change, busy } = useChange(), v = c.visit, shut = !!v.closed, [level, setLevel] = React.useState(v.level ?? ""), a = useAnswers({ comeBack: v.comeBack, takeHome: v.takeHome }), back = v.reviewed.diagnoses
  const keep = () => { if (!shut && (a.v.comeBack !== v.comeBack || a.v.takeHome !== v.takeHome)) void change({ do: "plan-after", ...a.v }) }
  return (
    <>
      <Section title="Diagnoses for this visit" action={back ? <Status kind="normal">Confirmed</Status> : <Button personOnly disabled={busy || shut || !note.plan.length || !me.clinician} onClick={() => change({ do: "review", what: "diagnoses", undo: false })}>Confirm</Button>}>{note.plan.length ? <ol>{note.plan.map((p, i) => <li key={p.name} className="flex min-h-14 items-center gap-3 border-t border-border"><span className="w-4.5 text-muted-foreground tabular-nums">{i + 1}</span><b className="min-w-0 flex-1 truncate font-semibold">{p.name}</b><Tag tone="neutral">{p.code}</Tag></li>)}</ol> : <p className="pb-2 text-muted-foreground">None yet. Add a problem in the note.</p>}{!!note.plan.length && <p className="pt-2 text-[13px]/4.5 text-muted-foreground">The first one is the main reason for the visit.</p>}</Section>
      <Section title="Visit level" action={v.level && v.level === level ? <Status kind="normal">Saved</Status> : <Button personOnly disabled={busy || shut || !level || !me.clinician} onClick={() => change({ do: "level", level })}>Use this level</Button>}><Pills quiet label="Visit level" value={level} onChange={setLevel} options={Object.keys(LEVELS)} /><p className="pt-3">{LEVELS[level] ?? "Choose the level that your note supports."}</p><p className="pt-1 pb-1.5 text-[13px]/4.5 text-muted-foreground">You decide the level. Nothing is chosen for you.</p></Section>
      <div className="grid grid-cols-1 gap-4 @2xl/page:grid-cols-2">
        <Section title="Come back"><Pills quiet label="Come back in" value={a.v.comeBack} onChange={(comeBack) => { a.set({ comeBack }); if (!shut) void change({ do: "plan-after", comeBack, takeHome: a.v.takeHome }) }} options={["1 week", "2 weeks", "3 months", "6 months", "If needed"]} /><div className="flex flex-wrap gap-2 pt-3 pb-1.5"><Button variant="secondary" onClick={() => open({ name: "book" })}><Icon icon={CalendarIcon} size={18} />Book it now</Button></div></Section>
        <Section title="For the patient to take home"><div onBlur={keep}><TextArea label="Instructions" {...a.text("takeHome")} readOnly={shut} tall="min-h-26 field-sizing-content" placeholder="What to do, what to stop, and when to call" /></div><div className="flex flex-wrap gap-2 pt-3 pb-1.5"><Button variant="secondary" onClick={() => open({ name: "summary" })}><Icon icon={EyeIcon} size={18} />See the summary</Button><Button variant="secondary" onClick={() => window.print()}><Icon icon={PrinterIcon} size={18} />Print</Button></div></Section>
      </div>
      <Section title="Share this visit"><Line icon={ReferralIcon} hue="teal" title="Another clinician" detail="Today’s note, results and medications"><Button variant="secondary" onClick={() => open({ name: "copy", about: "Today’s visit" })}>Send a copy</Button></Line><Line icon={UsersIcon} title="Somebody on the team" detail="A call, a form, or something to check"><Button variant="secondary" onClick={() => open({ name: "task" })}>Assign task</Button></Line></Section>
    </>
  )
}
