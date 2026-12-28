"use client"

import * as React from "react"


import { Initials } from "@/components/opensal/main/parts"
import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { FOLDERS, type Folder, type Inbox as InboxOf, type Letter } from "@/data/work"
import { Mark } from "../chart/bits"
import { medicineIn, usePatientPanel } from "../chart/patient-panel"
import { Big, Bubble, DetailHead, WhoClip } from "../parts/detail"
import { Note, Picker, Pills, SearchBox, TextArea, TextBox, useAnswers } from "../parts/form"
import { ArchiveIcon, CapsuleIcon, CheckIcon, CopyIcon, EditIcon, IdeaIcon, InboxIcon, InfoIcon, LabResultIcon, MailSendIcon, MessageIcon, PhoneIcon, ReferralIcon, SignatureIcon, UsersIcon, VideoIcon, type IconShape } from "../parts/icons"
import { Actions, ListAndDetail, RecordList } from "../parts/list"
import { Facts, Line, Page, PageHead } from "../parts/page"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { cosign, finish, reply, stopCovering, writeToStaff } from "../work-actions"

const ICON: Record<Folder, IconShape> = { result: LabResultIcon, message: MessageIcon, refill: CapsuleIcon, call: PhoneIcon, finish: EditIcon, cosign: SignatureIcon, copy: CopyIcon, staff: UsersIcon, letter: ReferralIcon, task: CheckIcon }
type Shown = "all" | Folder | "sent" | "done"
export const isShown = (v: unknown): v is Shown => typeof v === "string" && (v === "all" || v === "sent" || v === "done" || Object.hasOwn(FOLDERS, v))

/** Everything that waits for you, in one list. Critical results stay until somebody acts on them. */
export function Inbox({ inbox, me, first }: { inbox: InboxOf; me: { clinician: boolean }; first?: string }) {
  const [shown, setShown] = React.useState<Shown>(isShown(first) ? first : "all"), [words, setWords] = React.useState(""), [picked, setPicked] = React.useState<string | null>(null), [open, setOpen] = React.useState(false), [panel, setPanel] = React.useState<"write" | "cover" | null>(null), side = usePatientPanel()
  const has = words.trim().toLowerCase(), rows = (shown === "done" ? inbox.done : inbox.open).filter((l) => (shown === "all" || shown === "done" || l.folder === shown) && `${l.patient.name} ${l.title} ${l.words}`.toLowerCase().includes(has)), letter = rows.find((l) => l.id === picked) ?? rows[0], fresh = inbox.open.filter((l) => l.mark.text === "New").length, critical = inbox.open.filter((l) => l.mark.level === "critical").length
  const folder = (value: Shown, label: string, icon: IconShape, n?: number) => <button key={value} type="button" aria-pressed={shown === value} onClick={() => { setShown(value); setPicked(null) }} className={FOLDER}><Icon icon={icon} size={18} /><span className="flex-1">{label}</span>{n !== undefined && <span className="text-[13px]/4.5 tabular-nums">{n}</span>}</button>, small = "px-3 pt-3.5 pb-1.5 text-[13px]/4.5 text-muted-foreground max-[68.74rem]:hidden"
  return (
    <Page>
      <PageHead title="Inbox" detail={`${inbox.open.length} things${fresh ? `, ${fresh} new` : ""}${critical ? `, ${critical} critical` : ""}`} actions={<Button aria-label="New message" onClick={() => setPanel("write")} className="max-sm:size-12 max-sm:p-0"><Icon icon={EditIcon} size={18} /><span className="max-sm:hidden">New message</span></Button>} />
      <div className="grid grid-cols-1 items-start gap-4 min-[68.75rem]:grid-cols-[214px_minmax(0,1fr)]">
        <nav aria-label="Folders" className="flex min-[68.75rem]:flex-col min-[68.75rem]:rounded-[24px] min-[68.75rem]:border min-[68.75rem]:border-border min-[68.75rem]:bg-card min-[68.75rem]:p-2.5 max-[68.74rem]:gap-1 max-[68.74rem]:overflow-x-auto max-[68.74rem]:[scrollbar-width:none]">{folder("all", "All", InboxIcon, inbox.open.length)}{(Object.keys(FOLDERS) as Folder[]).map((f) => folder(f, FOLDERS[f], ICON[f], inbox.open.filter((l) => l.folder === f).length))}{inbox.covering && <><p className={small}>Covering</p><button type="button" onClick={() => setPanel("cover")} className={FOLDER}><Initials size={24} hue="violet">{inbox.covering.initials}</Initials><span className="flex-1">{inbox.covering.name}</span></button></>}<p className={small}>Kept</p>{folder("sent", "Sent", MailSendIcon)}{folder("done", "Done", ArchiveIcon)}</nav>
        {shown === "sent" ? <RecordList label="Sent" rows={inbox.sent.filter((s) => `${s.to} ${s.words}`.toLowerCase().includes(has))} id={(s) => s.id} name={(s) => s.to} grid="grid-cols-[minmax(0,1fr)_auto]" tall="min-h-17.5" empty="Nothing sent yet." columns={[{ head: "To", cell: (s) => <><b className="block truncate font-semibold">{s.to}</b><span className="block truncate text-[13px]/4.5 text-muted-foreground">{s.words}</span></> }, { head: "When", end: true, cell: (s) => <span className="text-[13px]/4.5 text-muted-foreground">{s.at}</span> }]} />
          : <ListAndDetail back="Inbox" label="The message" open={open} onClose={() => setOpen(false)} width="min-[68.75rem]:grid-cols-[minmax(0,1fr)_420px]"
            list={<div className="flex min-w-0 flex-col gap-2.5"><SearchBox label="Search the inbox" value={words} onChange={setWords} className="w-full max-w-none flex-none" /><RecordList<Letter> bare label="Messages" rows={rows} id={(l) => l.id} name={(l) => `${l.patient.name}, ${l.title}, ${l.done ?? l.mark.text}`} selected={letter?.id} onSelect={(l) => { setPicked(l.id); setOpen(true) }} grid="grid-cols-[minmax(0,1fr)_auto]" tall="min-h-17.5" empty={has ? "Nothing matches." : "Nothing here. You are up to date."} columns={[{ head: "Patient", cell: (l) => <WhoClip who={l.patient} detail={l.title} /> }, { head: "How it is", end: true, cell: (l) => <span className="flex flex-col items-end gap-1"><span className="text-[13px]/4.5 text-muted-foreground tabular-nums">{l.at}</span><Mark mark={l.done ? { level: "ok", text: l.done } : l.mark} /></span> }]} /></div>}
            detail={letter && <OneLetter key={letter.id} letter={letter} me={me} side={side} />} />}
      </div>
      {panel === "write" && <Write onClose={() => setPanel(null)} />}{panel === "cover" && inbox.covering && <Covering of={inbox.covering} onClose={() => setPanel(null)} />}{side.panel}
    </Page>
  )
}
const FOLDER = "flex min-h-10 shrink-0 cursor-pointer items-center gap-2.5 rounded-full px-3 text-left font-medium whitespace-nowrap text-status-draft outline-ring hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-accent-foreground pointer-coarse:min-h-11"

function OneLetter({ letter: l, me, side }: { letter: Letter; me: { clinician: boolean }; side: ReturnType<typeof usePatientPanel> }) {
  const task = useTask(), [words, setWords] = React.useState(l.draft ?? ""), id = l.patient.id, ask = (panel: Parameters<typeof side.ask>[1]) => () => side.ask(id, panel), critical = l.mark.level === "critical", chart = (tab = "") => `/patients/${id}${tab && `?tab=${tab}`}`, link = (href: string, label: React.ReactNode, main?: boolean) => <a href={href} className={buttonVariants({ variant: main ? "default" : "secondary", className: "rounded-full px-4.5 no-underline" })}>{label}</a>
  const done = (label = "Done", said = "Marked as done") => <Button variant="secondary" disabled={task.busy} agentConfirm={`Mark “${l.title}” as done`} onClick={() => task.run(() => finish(l.id), said)}>{label}</Button>, background = l.background && <Note icon={InfoIcon}>{l.background}</Note>, row = "flex flex-wrap gap-2"
  const answer = <div><p className="flex items-center gap-2 pb-2 text-[13px]/4.5 text-muted-foreground"><Icon icon={IdeaIcon} size={17} />{l.draft ? "Suggested reply. Read and change it before you send it." : "Your reply"}</p><TextArea label="Reply" value={words} onChange={setWords} tall="min-h-26" /></div>, send = <Button disabled={!words.trim() || task.busy} agentConfirm={`Send this reply to ${l.folder === "staff" ? l.by : l.patient.name}`} onClick={() => task.run(() => reply(l.id, words), "Reply sent")}><Icon icon={MailSendIcon} size={18} />Send reply</Button>
  const body: Record<Folder, () => React.ReactNode> = {
    result: () => <>{l.result && <div><Big value={l.result.value}>{l.result.unit}, usual is {l.result.range}</Big><p className="text-muted-foreground">Before: {l.result.before}. {l.by}</p></div>}<p>{l.words}</p>{background}{critical ? <Actions><Button variant="secondary" onClick={ask({ name: "call" })}><Icon icon={PhoneIcon} size={18} />Call</Button><Button onClick={ask({ name: "act" })}>{me.clinician ? "Act on it" : "See it"}</Button></Actions> : <><div className={row}><Button variant="secondary" onClick={ask({ name: "order" })}>Order again</Button><Button variant="secondary" onClick={ask({ name: "call" })}>Call</Button>{done()}</div><Actions><Button onClick={ask({ name: "share" })}><Icon icon={MailSendIcon} size={18} />Share with patient</Button></Actions></>}</>,
    message: () => <><Bubble>{l.words}</Bubble>{background}{answer}<div className={row}><Button variant="secondary" onClick={ask({ name: "book" })}>Book a visit</Button><Button variant="secondary" onClick={ask({ name: "task" })}>Give to someone</Button>{done("No reply needed")}</div><Actions>{send}</Actions></>,
    refill: () => <><p>{l.words}</p><Facts items={[{ label: "Supply", value: l.mark.text }, { label: "History", value: l.by }]} />{background}<div className={row}><Button variant="secondary" onClick={ask(medicineIn(l.medicine ?? "", "dose"))}>Change it</Button>{link(chart("medications"), "Open chart")}</div><Actions><Button variant="destructive" onClick={ask(medicineIn(l.medicine ?? "", "refuse"))}>Say no</Button><Button onClick={ask(medicineIn(l.medicine ?? "", "refill"))}>Approve</Button></Actions></>,
    call: () => <><p>{l.words}</p><p className="text-[13px]/4.5 text-muted-foreground">{l.by}, {l.at}</p>{background}<div className={row}>{done()}</div><Actions><Button variant="secondary" onClick={ask({ name: "task" })}>Give to someone</Button><Button onClick={ask({ name: "call" })}><Icon icon={PhoneIcon} size={18} />Call back</Button></Actions></>,
    finish: () => <><p>{l.words}</p>{background}<Actions>{link(chart(), "Open chart")}{link(`${chart("visit")}&step=4`, "Finish the visit", true)}</Actions></>,
    cosign: () => <><p>{l.words}</p><Facts items={[{ label: "Order", value: l.title }, { label: "Asked by", value: l.by }]} />{background}<Actions><Button variant="secondary" onClick={ask({ name: "task" })}>Send back</Button><Button personOnly disabled={!me.clinician || task.busy} onClick={() => task.run(() => cosign(l.id), "Order co-signed")}><Icon icon={SignatureIcon} size={18} />Co-sign</Button></Actions></>,
    copy: () => <><p>{l.words}</p>{background}<Actions>{link(chart("review"), "Read the visit")}{done()}</Actions></>,
    staff: () => <><Bubble>{l.words}</Bubble><p className="text-[13px]/4.5 text-muted-foreground">{l.by}, {l.at}</p>{background}{answer}<Actions>{link(`/telehealth/room/${id}`, <><Icon icon={VideoIcon} size={18} />Join the video</>)}{send}</Actions></>,
    letter: () => <><p className="text-base/6.25">{l.words}</p><p className="text-muted-foreground">{l.by}</p>{background}<Actions>{done("File in chart", "Letter filed in the chart")}{link("/referrals", "See the referral", true)}</Actions></>,
    task: () => <><p>{l.words}</p><p className="text-[13px]/4.5 text-muted-foreground">From {l.by}</p>{background}<Actions><Button variant="secondary" onClick={ask({ name: "task" })}>Give to someone</Button>{done("Mark done", "Task done")}</Actions></>,
  }
  return <><DetailHead who={l.patient} detail={l.title} mark={l.done ? { level: "ok", text: l.done } : ["critical", "high", "low"].includes(l.mark.level) ? l.mark : undefined} />{l.done ? <><p>{l.words}</p>{background}</> : body[l.folder]()}<div className="border-t border-border pt-3"><a href={chart()} className={buttonVariants({ variant: "ghost", className: "rounded-full px-4.5 no-underline" })}>Open chart</a></div></>
}
function Write({ onClose }: { onClose: () => void }) {
  const task = useTask(), a = useAnswers({ to: "Nurse Demo", about: "", words: "", soon: "Routine" })
  return <SidePanel open onClose={onClose} title="Message to staff" detail="Stays inside the clinic" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!a.v.words.trim() || task.busy} agentConfirm={`Send this message to ${a.v.to}`} onClick={async () => { if (await task.run(() => writeToStaff({ to: a.v.to, about: a.v.about, words: a.v.words, high: a.v.soon === "High" }), "Message sent")) onClose() }}>Send</Button></>}><Pills label="To" {...a.text("to")} options={["Nurse Demo", "Dr. Sample", "Frankie Desk", "Bo Trial"]} /><TextBox label="About a patient" {...a.text("about")} placeholder="Name or record number" /><TextArea label="Message" {...a.text("words")} tall="min-h-33" /><Picker label="How soon" {...a.text("soon")} options={["Routine", "High"]} /></SidePanel>
}
function Covering({ of: c, onClose }: { of: NonNullable<InboxOf["covering"]>; onClose: () => void }) {
  const task = useTask(), look: Record<string, [IconShape, "rose" | "blue" | "teal"]> = { Results: [LabResultIcon, "rose"], "Patient messages": [MessageIcon, "blue"], "Refill requests": [CapsuleIcon, "teal"] }
  return <SidePanel open onClose={onClose} title={`Covering for ${c.name}`} detail="You see critical results for both of you" footer={<><Button variant="secondary" onClick={onClose}>Close</Button><Button disabled={task.busy} agentConfirm={`Stop covering for ${c.name}`} onClick={async () => { if (await task.run(() => stopCovering(), `You no longer cover for ${c.name}`)) onClose() }}>Stop covering</Button></>}><div>{c.waiting.map((w) => <Line key={w.label} icon={look[w.label]?.[0] ?? InboxIcon} hue={look[w.label]?.[1] ?? "blue"} title={w.label} detail={w.count ? `${w.count} waiting` : "None"} />)}</div><p className="text-[13px]/4.5 text-muted-foreground">Until {c.until}. What you do is saved under your name.</p></SidePanel>
}
