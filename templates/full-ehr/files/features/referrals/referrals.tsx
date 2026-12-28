"use client"

import * as React from "react"

import { Status } from "@/components/opensal/clinical/status"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import type { Referral } from "@/data/work"
import { Mark } from "../chart/bits"
import { usePatientPanel } from "../chart/patient-panel"
import { DetailHead, WhoClip } from "../parts/detail"
import { SearchBox, Timeline } from "../parts/form"
import { AllergyIcon, FileIcon, InjectionIcon, LabResultIcon, PhoneIcon, PlusIcon } from "../parts/icons"
import { Actions, ListAndDetail, RecordList } from "../parts/list"
import { Facts, Line, Page, PageHead } from "../parts/page"
import { PatientPicker } from "../parts/patient-picker"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { sendReferralAgain, sortPage } from "../work-actions"

const WAYS = [{ value: "all", label: "All" }, { value: "sent", label: "We sent" }, { value: "came", label: "They sent" }] as const
type Way = (typeof WAYS)[number]["value"]
/** Who we sent where, whether they were seen, and whether the letter came back. */
export function Referrals({ referrals }: { referrals: Referral[] }) {
  const [way, setWay] = React.useState<Way>("all"), [words, setWords] = React.useState(""), [picked, setPicked] = React.useState<string | null>(null), [open, setOpen] = React.useState(false), [panel, setPanel] = React.useState<"refer" | "records" | "sort" | null>(null), side = usePatientPanel(), task = useTask()
  const has = words.trim().toLowerCase(), rows = referrals.filter((r) => (way === "all" || r.way === way) && `${r.patient.name} ${r.where} ${r.why}`.toLowerCase().includes(has)), r = rows.find((x) => x.id === picked) ?? rows[0], late = referrals.filter((x) => x.mark.text === "Letter missing").length, sort = referrals.filter((x) => x.pages?.some((p) => !p.done)).length, link = "rounded-full px-4.5 no-underline"
  return (
    <Page>
      <PageHead title="Referrals and records" detail={[late && `${late} ${late === 1 ? "letter is" : "letters are"} late`, sort && `${sort} ${sort === 1 ? "record needs" : "records need"} sorting`].filter(Boolean).join(", ") || "Everything is on its way"} actions={<><Button variant="secondary" className="max-sm:hidden" onClick={() => setPanel("records")}>Ask for records</Button><Button aria-label="Refer a patient" onClick={() => setPanel("refer")} className="max-sm:size-12 max-sm:p-0"><Icon icon={PlusIcon} size={18} /><span className="max-sm:hidden">Refer a patient</span></Button></>} />
      <div className="flex flex-wrap items-center gap-2.5"><Segmented<Way> aria-label="Direction" size="lg" value={way} onValueChange={(w) => { setWay(w); setPicked(null) }} options={[...WAYS]} className="max-sm:w-full sm:*:px-3.75" /><SearchBox label="Search referrals" value={words} onChange={setWords} /></div>
      <ListAndDetail back="Referrals" label="The referral" open={open} onClose={() => setOpen(false)}
        list={<RecordList<Referral> label="Referrals" rows={rows} id={(x) => x.id} name={(x) => `${x.patient.name}, ${x.where}, ${x.mark.text}`} selected={r?.id} onSelect={(x) => { setPicked(x.id); setOpen(true) }} tall="min-h-16.5" empty="No referral matches." grid="grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.6fr)_minmax(0,.5fr)_140px] min-[68.75rem]:grid-cols-[minmax(0,1.5fr)_minmax(0,.8fr)_minmax(0,.5fr)_136px]" columns={[{ head: "Patient", cell: (x) => <WhoClip who={x.patient} detail={x.where} /> }, { head: "How soon", from: "computer", cell: (x) => <span className="block truncate">{x.soon}</span> }, { head: "Date", from: "tablet", cell: (x) => <span className="block truncate text-muted-foreground tabular-nums">{x.at}</span> }, { head: "Where it is", end: true, cell: (x) => <Mark mark={x.mark} /> }]} />}
        detail={r && <><DetailHead who={r.patient} detail={r.where} mark={r.mark} /><Facts items={[{ label: "Why", value: r.why }, { label: "How soon", value: r.soon }, { label: "Approval", value: r.approval }, { label: "Visits", value: r.visits }]} /><div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => side.ask(r.patient.id, { name: "letter" })}><Icon icon={FileIcon} size={18} />Letter</Button><a href={`/patients/${r.patient.id}?tab=results`} className={buttonVariants({ variant: "secondary", className: `${link} pl-3.5` })}><Icon icon={LabResultIcon} size={18} />Attached results</a><a href={`/patients/${r.patient.id}?tab=medications`} className={buttonVariants({ variant: "secondary", className: link })}>Medication list</a></div><Timeline moments={r.steps} className="pt-1" />{r.way === "sent" ? <Actions><Button variant="secondary" onClick={() => side.ask(r.patient.id, { name: "call" })}><Icon icon={PhoneIcon} size={18} />Call them</Button><Button disabled={task.busy} agentConfirm={`Send the referral of ${r.patient.name} again`} onClick={() => task.run(() => sendReferralAgain(r.id), "Referral sent again")}>Send again</Button></Actions> : <Actions>{r.pages ? <><Button variant="secondary" onClick={() => side.ask(r.patient.id, { name: "book" })}>Book them</Button><Button onClick={() => setPanel("sort")}>Sort the pages</Button></> : <><Button variant="secondary" onClick={() => side.ask(r.patient.id, { name: "task" })}>Send back</Button><Button onClick={() => side.ask(r.patient.id, { name: "book" })}>Book them</Button></>}</Actions>}</>} />
      {(panel === "refer" || panel === "records") && <PatientPicker title={panel === "refer" ? "Refer a patient" : "Ask for records"} onClose={() => setPanel(null)} onPick={(id) => { side.ask(id, { name: panel === "refer" ? "refer" : "records" }); setPanel(null) }} />}{panel === "sort" && r?.pages && <Sort referral={r} onClose={() => setPanel(null)} />}{side.panel}
    </Page>
  )
}
const PAGE = { allergy: [AllergyIcon, "rose", "Add"], vaccine: [InjectionIcon, "teal", "Add all"], labs: [LabResultIcon, "violet", "File"], notes: [FileIcon, "blue", "File"] } as const
/** What came with a fax. Nothing goes into the chart until a person has looked at it. */
function Sort({ referral: r, onClose }: { referral: Referral; onClose: () => void }) {
  const task = useTask(), left = r.pages?.filter((p) => !p.done).length ?? 0
  return <SidePanel open onClose={onClose} title={`Sort ${r.at}`} detail={r.patient.name} footer={<Button variant={left ? "secondary" : "default"} onClick={onClose}>{left ? "Finish later" : "Finish"}</Button>}><p className="text-muted-foreground">Read from the fax. Check each one before it goes in the chart.</p><div>{r.pages?.map((p) => { const [icon, hue, label] = PAGE[p.kind]; return <Line key={p.id} icon={icon} hue={hue} title={p.what} detail={p.page}>{p.done ? <Status kind="normal">{p.kind === "allergy" ? "Added, to confirm" : "In the chart"}</Status> : <Button variant="secondary" personOnly disabled={task.busy} aria-label={`${label}: ${p.what}`} onClick={() => task.run(() => sortPage(r.id, p.id))}>{label}</Button>}</Line> })}</div></SidePanel>
}
