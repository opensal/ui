"use client"

import * as React from "react"

import { Button, buttonVariants } from "@/components/opensal/ui/button"
import { Icon } from "@/components/opensal/ui/icon"
import { toast } from "@/components/opensal/ui/toast"
import type { InIt } from "@/data/reports"
import { MoneyPanel } from "../billing/panels"
import { useClinic } from "../parts/clinic"
import { WhoClip } from "../parts/detail"
import { Note, Pills, SearchBox, TextArea, TextBox, Toggle, useAnswers } from "../parts/form"
import { DownloadIcon, InfoIcon, UsersIcon } from "../parts/icons"
import { SidePanel } from "../parts/side-panel"
import { useTask } from "../parts/use-task"
import { messageDue, peopleIn, sendReports } from "./actions"

type Close = { onClose: () => void }
/** The people behind a number. They are only fetched when somebody asks. */
export function WhoIsIn({ of, title, detail, onMessage, onClose }: Close & { of: string; title: string; detail: string; onMessage: () => void }) {
  const [list, setList] = React.useState<InIt[] | null>(null), [failed, setFailed] = React.useState(false), [words, setWords] = React.useState("")
  React.useEffect(() => { let on = true; peopleIn(of).then((l) => { if (on) setList(l) }, () => { if (on) setFailed(true) }); return () => { on = false } }, [of])
  const has = words.trim().toLowerCase(), rows = (list ?? []).filter((r) => `${r.who.name} ${r.why}`.toLowerCase().includes(has))
  return <SidePanel open onClose={onClose} title={title} detail={detail} footer={<><a href={`/api/download/people?of=${encodeURIComponent(of)}`} download className={buttonVariants({ variant: "secondary", className: "gap-2 rounded-full px-4.5 no-underline" })}><Icon icon={DownloadIcon} size={18} />Download</a><Button onClick={onMessage}>Message this list</Button></>}><SearchBox label="Search this list" value={words} onChange={setWords} className="max-w-none" /><div aria-live="polite">{failed ? <p className="text-destructive">The list didn’t open. Try again.</p> : !list ? <p className="text-muted-foreground">Looking</p> : rows.length ? rows.map((r) => <a key={r.who.id + r.why} href={`/patients/${r.who.id}`} className="flex min-h-15 items-center gap-3 border-t border-border px-1 text-foreground no-underline outline-ring hover:bg-background focus-visible:outline-2"><span className="min-w-0 flex-1"><WhoClip who={r.who} detail={`${r.who.born}, ${r.doctor}`} /></span><span className="max-w-40 text-right text-[13px]/4.5 text-muted-foreground">{r.why}</span></a>) : <p className="text-muted-foreground">Nobody matches.</p>}</div>{list && <p className="text-[13px]/4.5 text-muted-foreground">Showing {rows.length} made-up people. Opening a chart from a report is recorded.</p>}</SidePanel>
}
export function Schedule({ to, onClose }: Close & { to: string }) {
  const a = useAnswers({ to, often: "Every month", overview: true, quality: true, claims: false })
  return <MoneyPanel title="Send every month" detail="Counts only, never names" label="Save" agent="Send these reports by email on a schedule" off={!a.v.to.includes("@") || !(a.v.overview || a.v.quality || a.v.claims)} said={a.v.often === "Every month" ? "The report goes out on January 1" : "The report goes out on Monday"} run={() => sendReports(a.v)} onClose={onClose}><TextBox label="To" type="email" {...a.text("to")} /><Pills quiet label="How often" {...a.text("often")} options={["Every week", "Every month"]} /><div><Toggle label="Overview" {...a.on("overview")} /><Toggle label="Quality of care" {...a.on("quality")} /><Toggle label="Unpaid claims" {...a.on("claims")} /></div></MoneyPanel>
}
const listsOf = (clinic: string): Record<string, [number, number, string]> => ({ "Care gaps due": [312, 24, `You are due for care at ${clinic}. Tap to book a visit.`], "Flu vaccine": [668, 24, `It is time for your flu vaccine at ${clinic}. Tap to book.`], "Diabetes list": [214, 8, `${clinic} would like to see you for a check-up. Tap to book a visit.`] })
export function Outreach({ list = "Care gaps due", onClose }: Close & { list?: string }) {
  const LISTS = listsOf(useClinic().name), a = useAnswers({ list, words: LISTS[list][2], book: true }), [people, out] = LISTS[a.v.list]
  return <MoneyPanel title="Message a list" detail="Leave out names and health details" label={`Send to ${people - out}`} off={!a.v.words.trim()} onClose={onClose} run={async () => { const n = await messageDue(a.v.list, a.v.words, a.v.book); toast.success(`Messages queued for ${n} people`) }}><Pills quiet label="Who" value={a.v.list} onChange={(l) => a.set({ list: l, words: LISTS[l][2] })} options={Object.keys(LISTS)} /><Note icon={UsersIcon}><b className="font-semibold">{people} people.</b> {out} asked not to be messaged and are left out.</Note><TextArea label="Message" {...a.text("words")} maxLength={1000} tall="min-h-25" /><Toggle label="Let them book from the message" {...a.on("book")} /></MoneyPanel>
}
export function Export({ period, onClose }: Close & { period: string }) {
  const task = useTask()
  return <SidePanel open onClose={onClose} title="Download" detail={useClinic().name} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><a href={`/api/download/report?period=${period}`} download onClick={onClose} aria-disabled={task.busy} className={buttonVariants({ className: "rounded-full px-4.5 no-underline" })}>Download</a></>}><p>A spreadsheet of what this page shows for the {period.toLowerCase()}: visits, money, claims that came back, and quality of care.</p><Note hue="green" icon={InfoIcon}><b className="font-semibold">Counts and amounts only.</b> There are no names in it. Every download is recorded.</Note></SidePanel>
}
