"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { cn } from "@/components/opensal/lib/utils"
import { HueIcon } from "@/components/opensal/main/parts"
import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import { FORM_RULES, type FormRow, type FormRule, type Forms as FormsOf, type FormTemplate } from "@/data/work"
import { Mark } from "../chart/bits"
import { usePatientPanel } from "../chart/patient-panel"
import { SearchBox, Toggle } from "../parts/form"
import { AlertCircleIcon, CheckIcon, ClockIcon, EditIcon, FileIcon, MailSendIcon, PlusIcon, SignatureIcon } from "../parts/icons"
import { Clip, RecordList } from "../parts/list"
import { Line, Page, PageHead, Section, Tile, Tiles } from "../parts/page"
import { PatientPicker } from "../parts/patient-picker"
import { useTask } from "../parts/use-task"
import { setFormRule } from "../work-actions"
import { BuildForm } from "./builder"

const VIEWS = [{ value: "sent", label: "Sent" }, { value: "library", label: "Library" }, { value: "auto", label: "Sent for you" }] as const, KINDS = [{ value: "all", label: "All" }, { value: "form", label: "Forms" }, { value: "document", label: "Documents" }] as const
type View = (typeof VIEWS)[number]["value"]; type Kind = (typeof KINDS)[number]["value"]
const icon = (kind: "form" | "document") => <HueIcon icon={kind === "form" ? FileIcon : SignatureIcon} hue={kind === "form" ? "teal" : "violet"} size={40} iconSize={19} />

/** What was sent, what came back, and what needs a signature. */
export function Forms({ forms }: { forms: FormsOf }) {
  const router = useRouter(), task = useTask(), side = usePatientPanel(), [view, setView] = React.useState<View>("sent"), [kind, setKind] = React.useState<Kind>("all"), [words, setWords] = React.useState(""), [send, setSend] = React.useState(false), [build, setBuild] = React.useState<FormTemplate | "new" | null>(null)
  const has = words.trim().toLowerCase(), rows = forms.sent.filter((f) => (kind === "all" || f.kind === kind) && `${f.name} ${f.patient.name}`.toLowerCase().includes(has)), count = (x: (f: FormRow) => boolean) => forms.sent.filter(x), sign = count((f) => f.next === "sign"), check = count((f) => f.next === "check" && f.mark.level === "pending"), none = count((f) => f.done === 0)
  const open = (f: FormRow) => { if (f.paper) router.push(`/forms/sign/${f.paper}`); else if (f.next === "check") side.ask(f.patient.id, { name: "answers" }); else if (f.next === "send") side.ask(f.patient.id, { name: "form" }); else side.ask(f.patient.id, (c) => ({ name: "document", document: c.documents.find((d) => d.name === f.name) ?? { name: f.name, when: f.at, state: f.mark } })) }
  const tile = (label: string, first: FormRow | undefined, t: React.ReactNode) => first ? <button type="button" aria-label={`${label}: open the first`} onClick={() => open(first)} className="min-w-0 cursor-pointer rounded-[22px] text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">{t}</button> : <>{t}</>
  return (
    <Page>
      <PageHead title="Forms and eSignature" detail={[sign.length && `${sign.length} ${sign.length === 1 ? "needs" : "need"} a signature`, check.length && `${check.length} ${check.length === 1 ? "has" : "have"} answers to check`].filter(Boolean).join(", ") || "Nothing waits for you"} actions={<><Button variant="secondary" className="max-sm:hidden" onClick={() => setBuild("new")}><Icon icon={EditIcon} size={18} />Build a form</Button><Button aria-label="Send something" onClick={() => setSend(true)} className="max-sm:size-12 max-sm:p-0"><Icon icon={MailSendIcon} size={18} /><span className="max-sm:hidden">Send something</span></Button></>} />
      <Tiles>{tile("Need you to sign", sign[0], <Tile icon={SignatureIcon} hue="violet" label="Need you to sign" value={String(sign.length)} />)}{tile("Answers to check", check[0], <Tile icon={AlertCircleIcon} hue="amber" label="Answers to check" value={String(check.length)} />)}{tile("Not started", none[0], <Tile icon={ClockIcon} hue="rose" label="Not started" value={String(none.length)} />)}<Tile icon={CheckIcon} hue="green" label="Done before the visit" value={forms.onTime} /></Tiles>
      <div className="flex"><Segmented<View> aria-label="View" size="lg" value={view} onValueChange={setView} options={[...VIEWS]} className="max-sm:w-full sm:*:px-3.75" /></div>
      {view === "sent" && <><div className="flex flex-wrap items-center gap-2.5"><Segmented<Kind> aria-label="Kind" size="lg" value={kind} onValueChange={setKind} options={[...KINDS]} className="max-sm:w-full sm:*:px-3.75" /><SearchBox label="Search forms" value={words} onChange={setWords} /></div>
        <RecordList<FormRow> label="Forms and documents" rows={rows} id={(f) => f.id} name={(f) => `${f.name}, ${f.patient.name}, ${f.mark.text}`} onSelect={open} tall="min-h-16.5" empty="No form matches." grid="grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.6fr)_minmax(0,.5fr)_150px] min-[68.75rem]:grid-cols-[minmax(0,1.6fr)_minmax(0,.5fr)_minmax(0,.5fr)_150px]" columns={[{ head: "Form", cell: (f) => <Clip start={icon(f.kind)} title={f.name} detail={f.patient.name} /> }, { head: "Progress", from: "tablet", cell: (f) => <span role="img" aria-label={`${f.done}% done`} className="block h-2 overflow-hidden rounded-full bg-muted"><span className="block h-2 rounded-full bg-primary" style={{ width: `${f.done}%` }} /></span> }, { head: "Sent", from: "computer", cell: (f) => <span className="block truncate text-muted-foreground tabular-nums">{f.at}</span> }, { head: "Where it is", end: true, cell: (f) => <Mark mark={f.mark} /> }]} /></>}
      {view === "library" && <Section title="Your library" detail={`${forms.library.length} templates`} action={<Button onClick={() => setBuild("new")}><Icon icon={PlusIcon} size={18} />New template</Button>}><div className="grid grid-cols-1 gap-x-7 @2xl/page:grid-cols-2">{forms.library.map((t) => <Line key={t.id} className={cn("min-h-17")} start={icon(t.kind)} title={t.name} detail={`${t.detail}. Sent ${t.times} times`}><span className="flex gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${t.name}`} onClick={() => setBuild(t)}><Icon icon={EditIcon} size={19} /></Button><Button variant="secondary" aria-label={`Send ${t.name}`} onClick={() => setSend(true)}>Send</Button></span></Line>)}</div></Section>}
      {view === "auto" && <Section title="Forms we send for you" detail="You choose what goes out and when">{(Object.keys(FORM_RULES) as FormRule[]).map((r) => <Toggle key={r} label={FORM_RULES[r].name} detail={FORM_RULES[r].detail} checked={forms.rules[r]} disabled={task.busy} confirm={`Change what is sent on its own: ${FORM_RULES[r].name}`} onChange={(on) => { void task.run(() => setFormRule(r, on)) }} />)}</Section>}
      {send && <PatientPicker title="Send a form" onClose={() => setSend(false)} onPick={(id) => { setSend(false); side.ask(id, { name: "form" }) }} />}{build && <BuildForm template={build === "new" ? null : build} onClose={() => setBuild(null)} />}{side.panel}
    </Page>
  )
}
