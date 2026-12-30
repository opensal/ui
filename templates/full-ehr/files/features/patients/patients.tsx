"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { Segmented } from "@/components/opensal/ui/segmented"
import type { Mark as MarkOf, PatientRow, SavedList } from "@/data/chart"
import type { Found } from "@/data/types"
import { AlertCircleIcon, CalendarIcon, GlucoseIcon, InfoIcon, MessageIcon, PlusIcon, UserAddIcon } from "../parts/icons"
import { BirthBox, Note, Picker, SearchBox, TextBox, Toggle, Two, useAnswers } from "../parts/form"
import { Clip, RecordList } from "../parts/list"
import { Page, PageHead, Tile, Tiles } from "../parts/page"
import { PersonFace } from "../parts/people"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { addPatient, samePerson } from "../chart/actions"
import { Mark } from "../chart/bits"
import { Slide } from "../chart/pages"
import { Import, MakeList, MessageList } from "./list-panels"

const LISTS = { all: "Everyone", today: "Coming today", diabetes: "Diabetes", gaps: "Care gaps" }
type List = keyof typeof LISTS
const IN: Record<List, (p: PatientRow) => boolean> = { all: () => true, today: (p) => p.today, diabetes: (p) => p.diabetes, gaps: (p) => p.gap }

/** Everybody the clinic looks after. Press a name to open their chart. */
export function Patients({ people, lists, add: adding = false }: { people: PatientRow[]; lists: SavedList[]; add?: boolean }) {
  const router = useRouter(), [list, setList] = React.useState<string>("all"), [words, setWords] = React.useState(""), [panel, setPanel] = React.useState<"add" | "import" | "message" | "list" | null>(adding ? "add" : null), close = () => setPanel(null), on = (l: string, p: PatientRow) => (l in IN ? IN[l as List](p) : p.lists.includes(l)), named = [...Object.entries(LISTS).map(([value, label]) => ({ value, label })), ...lists.map((l) => ({ value: l.id, label: l.name }))]
  const want = words.trim().toLowerCase().split(/\s+/), rows = people.filter((p) => on(list, p) && want.every((w) => `${p.name} ${p.born} ${p.record}`.toLowerCase().includes(w))), n = (l: List) => String(people.filter(IN[l]).length), pick = (l: List) => { setList(l); setWords("") }
  return (
    <Page>
      <PageHead title="Patients" detail={`${people.length} people. Press a name to open their chart.`} actions={<><Button variant="secondary" className="max-sm:hidden" onClick={() => setPanel("import")}>Import</Button><Button aria-label="Add a patient" onClick={() => setPanel("add")} className="max-sm:size-12 max-sm:p-0"><Icon icon={UserAddIcon} size={18} /><span className="max-sm:hidden">Add a patient</span></Button></>} />
      <Tiles><Pick label="Coming today" onClick={() => pick("today")}><Tile icon={CalendarIcon} hue="blue" label="Coming today" value={n("today")} unit="people" /></Pick><Pick label="Diabetes list" onClick={() => pick("diabetes")}><Tile icon={GlucoseIcon} hue="rose" label="Diabetes list" value={n("diabetes")} unit="people" /></Pick><Pick label="Care gaps due" onClick={() => pick("gaps")}><Tile icon={AlertCircleIcon} hue="amber" label="Care gaps due" value={n("gaps")} unit="people" /></Pick><Tile icon={UserAddIcon} hue="violet" label="New patients" value={String(people.filter((p) => p.last === "New patient").length)} unit="this month" /></Tiles>
      <div className="flex flex-wrap items-center gap-2.5"><SearchBox label="Name, birthday or record number" value={words} onChange={setWords} /><Slide><Segmented aria-label="List" size="lg" value={list} onValueChange={setList} options={named} className="max-sm:w-full max-sm:*:px-1.5 sm:*:px-3.75" /></Slide><div className="ml-auto flex gap-2 max-[68.74rem]:hidden"><Button variant="secondary" onClick={() => setPanel("message")}><Icon icon={MessageIcon} size={18} />Message this list</Button><Button variant="secondary" onClick={() => setPanel("list")}><Icon icon={PlusIcon} size={18} />Make a list</Button></div></div>
      <RecordList label="Patients" rows={rows} id={(p) => p.id} name={(p) => `Open the chart of ${p.name}, born ${p.born}. ${p.needs.text}`} onSelect={(p) => router.push(`/patients/${p.id}`)} tall="min-h-16.5" empty="Nobody matches. Check the spelling, or add a new patient."
        grid="grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.5fr)_minmax(0,.9fr)_minmax(0,1.1fr)_150px] min-[68.75rem]:grid-cols-[minmax(0,1.7fr)_minmax(0,.7fr)_minmax(0,.9fr)_minmax(0,.75fr)_minmax(0,.7fr)_minmax(0,1.1fr)_150px]"
        columns={[
          { head: "Patient", cell: (p) => <Clip start={<PersonFace person={p} />} title={p.name} detail={`${p.born}, ${p.record}`} /> },
          { head: "Age", from: "computer", cell: (p) => <span className="block truncate text-muted-foreground">{p.age}, {p.sex.toLowerCase()}</span> },
          { head: "Next visit", from: "tablet", cell: (p) => <span className="block truncate tabular-nums">{p.next}</span> },
          { head: "Last seen", from: "computer", cell: (p) => <span className="block truncate text-muted-foreground tabular-nums">{p.last}</span> },
          { head: "Clinician", from: "computer", cell: (p) => <span className="block truncate">{p.doctor}</span> },
          { head: "Insurance", from: "tablet", cell: (p) => <span className="block truncate">{p.plan}</span> },
          { head: "Needs", end: true, cell: (p) => <Mark mark={p.needs as MarkOf} /> },
        ]} />
      {panel === "add" && <AddPatient onClose={close} />}{panel === "import" && <Import people={people} onClose={close} />}{panel === "list" && <MakeList onClose={close} />}{panel === "message" && <MessageList first={list} lists={named.map((l) => ({ ...l, count: people.filter((p) => on(l.value, p)).length }))} onClose={close} />}
    </Page>
  )
}
const Pick = ({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) => <button type="button" aria-label={`Show ${label.toLowerCase()}`} onClick={onClick} className="min-w-0 cursor-pointer rounded-[22px] text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">{children}</button>

/** A new chart, with only what is needed to start. People with the same name are shown first, so nobody has two charts. */
export function AddPatient({ onClose }: { onClose: () => void }) {
  const router = useRouter(), task = useTask(), a = useAnswers({ first: "", last: "", born: "", sex: "", phone: "", email: "", plan: "", forms: true }), [same, setSame] = React.useState<Found[]>([]), [asked, setAsked] = React.useState(false)
  const { forms: _forms, ...person } = a.v, name = `${a.v.first} ${a.v.last}`.trim(), wrong = { first: !a.v.first.trim(), last: !a.v.last.trim(), born: !a.v.born || a.v.born < "1900" || new Date(`${a.v.born}T00:00:00`) > new Date(), sex: !a.v.sex }, need = (bad: boolean, words: string) => (asked && bad ? words : undefined)
  const look = () => { if (a.v.first.trim() && a.v.last.trim()) void samePerson(name).then(setSame, () => setSame([])) }
  const save = async () => { setAsked(true); if (Object.values(wrong).some(Boolean)) return; let id = ""; if (await task.run(async () => { id = await addPatient(person) }, `${name} added`)) { onClose(); router.push(`/patients/${id}?tab=details`) } }
  return (
    <SidePanel open onClose={onClose} title="Add a patient" detail="The rest can wait until they arrive" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button agentConfirm={`Make a chart for ${name || "this person"}`} disabled={task.busy} onClick={save}>Add patient</Button></>}>
      <Two><TextBox label="First name" {...a.text("first")} onBlur={look} error={need(wrong.first, "Enter a first name")} autoComplete="off" /><TextBox label="Last name" {...a.text("last")} onBlur={look} error={need(wrong.last, "Enter a last name")} autoComplete="off" /><BirthBox label="Date of birth" {...a.text("born")} error={need(wrong.born, "Enter their date of birth")} /><div><Picker label="Sex on insurance card" {...a.text("sex")} options={["Female", "Male", "X"]} placeholder="Choose" />{need(wrong.sex, "Choose one") && <p role="alert" className="pt-1.5 text-destructive">Choose one</p>}</div><TextBox label="Phone" type="tel" {...a.text("phone")} autoComplete="off" /><TextBox label="Email" type="email" {...a.text("email")} autoComplete="off" /></Two>
      {same.length ? <Note hue="amber" icon={InfoIcon}><b className="font-semibold">Is it one of these people?</b>{same.map((p) => <a key={p.id} href={`/patients/${p.id}`} className="mt-1.5 flex items-center gap-2.5 text-foreground"><PersonFace person={p} size={32} />{p.name}, born {p.born}, {p.record}</a>)}</Note> : <Note hue="amber" icon={InfoIcon}>We look for people with the same name first, so nobody has two charts.</Note>}
      <Picker label="Insurance" value={a.v.plan || "Add later"} onChange={(p) => a.set({ plan: p === "Add later" ? "" : p })} options={["Add later", "Sample Health PPO", "Demo Mutual", "Medicare Part B", "None"]} />
      <Toggle label="Send the new patient forms" detail="By text" {...a.on("forms")} />
    </SidePanel>
  )
}
