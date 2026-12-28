"use client"

import * as React from "react"

import { Button } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { toast } from "@/components/opensal/ui/toast"
import { LIST_PROBLEMS, LIST_RULES, type PatientRow } from "@/data/chart"
import { useClinic } from "../parts/clinic"
import { CheckIcon, InfoIcon, UploadIcon, UsersIcon } from "../parts/icons"
import { Note, Picker, Pills, TextArea, TextBox, Toggle, useAnswers } from "../parts/form"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { addList, importPeople, messageList } from "../chart/actions"

export function MakeList({ onClose }: { onClose: () => void }) {
  const task = useTask(), a = useAnswers({ name: "", problem: LIST_PROBLEMS[0] as string, and: LIST_RULES[0] as string, shared: true })
  return <SidePanel open onClose={onClose} title="Make a list" detail="It updates itself" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button agentConfirm={`Save the list ${a.v.name}`} disabled={!a.v.name.trim() || task.busy} onClick={async () => { if (await task.run(() => addList(a.v), "List saved")) onClose() }}>Make list</Button></>}><TextBox label="Name" {...a.text("name")} maxLength={60} /><Picker label="People with" {...a.text("problem")} options={[...LIST_PROBLEMS]} /><Picker label="And" {...a.text("and")} options={[...LIST_RULES]} /><Toggle label="Share with the team" {...a.on("shared")} /></SidePanel>
}

/** Writes to everybody on a list, after a last look at who and what. */
export function MessageList({ first, lists, onClose }: { first: string; lists: { value: string; label: string; count: number }[]; onClose: () => void }) {
  const clinic = useClinic(), task = useTask(), a = useAnswers({ list: first, words: `You are due for care at ${clinic.name}. Tap to book a visit.`, book: true }), [look, setLook] = React.useState(false), to = lists.find((l) => l.value === a.v.list) ?? lists[0], people = `${to.count} ${to.count === 1 ? "person" : "people"}`
  const send = async () => { let n = 0; if (await task.run(async () => { n = await messageList(a.v.list, a.v.words) })) { toast.success(`Messages queued for ${n} ${n === 1 ? "person" : "people"}`); onClose() } }
  return <SidePanel open onClose={onClose} title="Message a list" detail="You see a preview before it goes" footer={look ? <><Button variant="secondary" onClick={() => setLook(false)}>Back</Button><Button agentConfirm={`Send this message to ${people}`} disabled={task.busy} onClick={send}>Send to {people}</Button></> : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!to.count || !a.v.words.trim()} onClick={() => setLook(true)}>Review and send</Button></>}>
    {look ? <><p>This is what each of them gets, by text or email.</p><div className="max-w-[86%] rounded-[22px] bg-muted px-4 py-3"><p className="whitespace-pre-line">{a.v.words}</p>{a.v.book && <p className="pt-1.5 font-semibold text-accent-foreground">Book a visit</p>}</div></> : <><Pills quiet label="Who" {...a.text("list")} options={lists} /><Note icon={UsersIcon}><b className="font-semibold">{people}.</b> Anybody who asked not to be messaged is left out.</Note><TextArea label="Message" {...a.text("words")} maxLength={2000} hint="Don’t write anything about their health. Other people may see the message." /><Toggle label="Let them book from the message" {...a.on("book")} /></>}
  </SidePanel>
}

type Line = { name: string; born: string; sex: string; phone: string; email: string }
/** Reads one line of a spreadsheet that was saved as CSV, with commas inside quotes. */
const cells = (line: string) => { const out: string[] = []; let now = "", quoted = false; for (let i = 0; i < line.length; i++) { const c = line[i]; if (quoted) { if (c === '"' && line[i + 1] === '"') { now += c; i++ } else if (c === '"') quoted = false; else now += c } else if (c === '"') quoted = true; else if (c === ",") { out.push(now.trim()); now = "" } else now += c } return [...out, now.trim()] }
const isoDate = (d: string) => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(d); return m ? `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` : d }
const shown = (d: string) => { const at = new Date(`${d}T12:00:00Z`); return Number.isNaN(at.getTime()) ? "" : new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(at) }
export function Import({ people, onClose }: { people: PatientRow[]; onClose: () => void }) {
  const task = useTask(), [file, setFile] = React.useState<File | null>(null), [read, setRead] = React.useState<{ good: Line[]; here: Line[]; bad: number[] } | null>(null), [wrong, setWrong] = React.useState("")
  const take = (f?: File | null) => { setRead(null); setWrong(""); setFile(f ?? null) }
  const check = async () => {
    if (!file) return
    if (file.size > 2_000_000) return setWrong("This file is too big. Keep it under 2 MB.")
    const lines = (await file.text()).split(/\r?\n/).filter((l) => l.trim()), heads = cells(lines[0] ?? "").map((h) => h.toLowerCase()), at = (...names: string[]) => heads.findIndex((h) => names.includes(h)), name = at("name", "full name"), born = at("born", "date of birth", "dob", "birthday")
    if (name < 0 || born < 0) return setWrong("The first line has to name the columns, with at least “name” and “born”.")
    if (lines.length > 501) return setWrong("Up to 500 people at a time.")
    const sex = at("sex"), phone = at("phone"), email = at("email"), good: Line[] = [], here: Line[] = [], bad: number[] = [], seen = new Set(people.map((p) => `${p.name}|${p.born}`.toLowerCase()))
    lines.slice(1).forEach((l, i) => { const c = cells(l), p = { name: c[name] ?? "", born: isoDate(c[born] ?? ""), sex: c[sex] ?? "", phone: c[phone] ?? "", email: c[email] ?? "" }, day = shown(p.born), key = `${p.name}|${day}`.toLowerCase(); if (!p.name || !day) bad.push(i + 2); else if (seen.has(key)) here.push(p); else { seen.add(key); good.push(p) } })
    setRead({ good, here, bad })
  }
  return (
    <SidePanel open onClose={onClose} title="Import patients" detail="From another system" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button>{read ? <Button agentConfirm={`Make ${read.good.length} new charts`} disabled={!read.good.length || task.busy} onClick={async () => { if (await task.run(() => importPeople(read.good), `${read.good.length} people added`)) onClose() }}>Add {read.good.length} people</Button> : <Button disabled={!file} onClick={check}>Check the file</Button>}</>}>
      <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); take(e.dataTransfer.files[0]) }} className="flex cursor-pointer flex-col items-center gap-2.5 rounded-[24px] border-2 border-dashed border-input px-5 py-8.5 text-center outline-offset-2 hover:bg-background has-focus-visible:outline-2 has-focus-visible:outline-ring"><Icon icon={UploadIcon} size={30} className="text-accent-foreground" /><b className="font-semibold">{file ? file.name : "Drop a spreadsheet here, or choose one"}</b><span className="text-[13px]/4.5 text-muted-foreground">Saved as CSV, with a name and a date of birth</span><input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => take(e.target.files?.[0])} /></label>
      {wrong && <p role="alert" className="font-semibold text-destructive">{wrong}</p>}
      {read ? <div aria-live="polite" className="flex flex-col gap-3"><Note hue="green" icon={CheckIcon}><b className="font-semibold">{read.good.length} new people</b> are ready.</Note>{!!read.here.length && <Note hue="amber" icon={InfoIcon}><b className="font-semibold">{read.here.length} are here already,</b> and are left out: {read.here.slice(0, 5).map((p) => p.name).join(", ")}{read.here.length > 5 && " and more"}.</Note>}{!!read.bad.length && <Note hue="rose" icon={InfoIcon}><b className="font-semibold">{read.bad.length} lines have a mistake,</b> and are left out: line {read.bad.slice(0, 10).join(", ")}. Each needs a name and a real date of birth.</Note>}</div> : <Note icon={InfoIcon}>We show you matches and mistakes before anything is saved.</Note>}
    </SidePanel>
  )
}
