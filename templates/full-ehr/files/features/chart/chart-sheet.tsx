"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { cn } from "@/components/opensal/lib/utils"
import { Button } from "@/components/opensal/ui/button"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/opensal/ui/dialog"
import { Icon } from "@/components/opensal/ui/icon"
import type { Chart } from "@/data/chart"
import { AlertCircleIcon, AllergyIcon, CalendarIcon, ChevronDownIcon, CloseIcon, CreditCardIcon, FileIcon, InjectionIcon, MessageIcon, PlusIcon, ProblemListIcon, UserIcon, type IconShape } from "../parts/icons"
import { PersonFace } from "../parts/people"
import { useTask } from "../parts/use-task"
import { change } from "./actions"
import { count, Go } from "./bits"
import { ChartProvider, isTab, MAIN, MORE, TABS, useChart, type Panel, type Tab } from "./context"
import { ChartPanel } from "./panels"
import { Results, Review, Summary, Trends } from "./pages"
import { Allergies, History, Medications, Notes, Orders, Problems, Vaccines } from "./pages-care"
import { Appointments, Bills, Details, Documents, Messages } from "./pages-more"
import { Visit } from "./visit"
import { CallBubble } from "../telehealth/on-call"

type Other = { id: string; name: string; face: Chart["face"] }
const RECENT = "opensal-charts"
/** The chart before this one, so two people can be open beside each other. Only their id is kept, only in this tab, and only until it closes. */
function useBefore(id: string) {
  const [before, setBefore] = React.useState<string | null>(null)
  React.useEffect(() => { try { const old = sessionStorage.getItem(RECENT); if (old && old !== id) setBefore(old); sessionStorage.setItem(RECENT, id) } catch { /* This browser keeps nothing. */ } }, [id])
  return before
}

/** One person's whole chart, over the page you came from. */
export function ChartSheet({ chart, me, people, tab: first, step: firstStep, over }: { chart: Chart; me: { name: string; npi?: string; clinician: boolean }; people: Other[]; tab?: string; step?: number; /** True when there is a page behind it to go back to. */ over?: boolean }) {
  const router = useRouter(), task = useTask(), before = useBefore(chart.id), other = people.find((p) => p.id === before)
  const [tab, setTab] = React.useState<Tab>(isTab(first) ? first : "summary"), [step, setStep] = React.useState(firstStep ?? 0), [test, setTest] = React.useState<string | null>(null), [panel, setPanel] = React.useState<Panel | null>(null), [about, setAbout] = React.useState(false), page = React.useRef<HTMLDivElement>(null)
  const [note, setNote] = React.useState(chart.visit.note), saved = React.useRef(JSON.stringify(chart.visit.note))
  React.useEffect(() => { page.current?.focus({ preventScroll: true }) }, [])
  const top = () => page.current?.scrollTo({ top: 0 })
  const show = (t: Tab, s = step) => { setTab(t); setStep(s); setAbout(false); top(); window.history.replaceState(null, "", `/patients/${chart.id}?tab=${t}${t === "visit" ? `&step=${s + 1}` : ""}`) }
  const saveNote = async () => { const now = JSON.stringify(note); if (chart.visit.signed || chart.visit.closed || now === saved.current) return; if (await task.run(() => change(chart.id, { do: "note", ...note }))) saved.current = now }
  const go = (t: Tab) => { void saveNote(); show(t) }, close = () => { void saveNote(); if (over) router.back(); else router.push("/patients") }
  const state = { chart, me, tab, go, step, toStep: (n: number) => { void saveNote(); show("visit", n) }, test, showTest: (n: string) => { setTest(n); show("results") }, open: setPanel, close: () => setPanel(null), note, setNote, saveNote }
  return (
    <ChartProvider value={state}>
      <Dialog open onOpenChange={(o: boolean) => { if (!o && !panel) close() }}>
        <DialogContent className="inset-y-0 right-0 left-0 m-0 h-dvh max-h-none w-auto max-w-none gap-0 overflow-clip rounded-none border-0 bg-background p-0 text-[15px]/5.25 text-foreground shadow-none sm:left-7 sm:rounded-l-[32px] sm:text-sm min-[68.75rem]:left-24">
          <DialogTitle className="sr-only">Chart of {chart.name}</DialogTitle>
          <header className="flex shrink-0 items-center gap-1.5 border-b border-border bg-card pt-[max(10px,env(safe-area-inset-top))] pr-2.5 pb-2 pl-2 sm:gap-2 sm:pt-3 sm:pr-4 sm:pb-2.5 sm:pl-3.5">
            <DialogClose aria-label="Close the chart" render={<Button variant="ghost" size="icon" />}><Icon icon={CloseIcon} size={22} /></DialogClose>
            <div role="group" aria-label="Open charts" className="flex min-w-0 flex-1 items-center gap-1.5">{other && <button type="button" onClick={() => { void saveNote(); router.replace(`/patients/${other.id}`) }} className={cn(CHIP, "cursor-pointer bg-muted text-status-draft hover:bg-border max-sm:hidden")}><PersonFace person={other} size={28} /><span className="truncate">{other.name}</span></button>}<span aria-current="true" className={cn(CHIP, "bg-accent text-accent-foreground")}><PersonFace person={chart} size={28} /><span className="truncate">{chart.name}</span></span></div>
            <Button variant="secondary" aria-expanded={about} aria-label={`About ${chart.name}`} onClick={() => setAbout(!about)} className="max-sm:size-11 max-sm:p-0 min-[68.75rem]:hidden"><Icon icon={UserIcon} size={18} /><span className="max-sm:hidden">About</span></Button>
            <Button variant="secondary" onClick={() => setPanel({ name: "message" })} className="max-sm:hidden"><Icon icon={MessageIcon} size={18} />Message</Button><Button variant="secondary" onClick={() => setPanel({ name: "book" })} className="max-sm:hidden"><Icon icon={CalendarIcon} size={18} />Book</Button><Button variant="secondary" onClick={() => setPanel({ name: "order" })} className="max-sm:hidden"><Icon icon={PlusIcon} size={18} />Order</Button>
            <Button onClick={() => go("visit")} className="max-sm:h-11 max-sm:px-3.5">Open visit</Button>
          </header>
          <div className="relative flex min-h-0 flex-1">
            <About open={about} />
            <div className="flex min-w-0 flex-1 flex-col"><Tabs />
              <div ref={page} tabIndex={-1} aria-label={TABS[tab]} role="region" className="@container/page relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3.5 pt-3 pb-6 outline-none *:shrink-0 sm:px-4.5 sm:pt-3.5 min-[68.75rem]:px-6 min-[68.75rem]:pt-4 min-[68.75rem]:pb-7"><Current tab={tab} /></div></div>
          </div>
          <CallBubble onBack={close} />
          {panel && <ChartPanel key={JSON.stringify(panel)} panel={panel} />}
        </DialogContent>
      </Dialog>
    </ChartProvider>
  )
}
const CHIP = "inline-flex h-9 min-w-0 items-center gap-2 rounded-full border-0 pr-3.5 pl-1.25 text-[13px]/4.5 font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
const PAGES: Record<Tab, () => React.ReactNode> = { visit: Visit, summary: Summary, review: Review, results: Results, trends: Trends, problems: Problems, medications: Medications, orders: Orders, notes: Notes, allergies: Allergies, history: History, vaccines: Vaccines, documents: Documents, messages: Messages, appointments: Appointments, details: Details, bills: Bills }
const Current = ({ tab }: { tab: Tab }) => { const Page = PAGES[tab]; return <Page key={tab} /> }

const ICONS: Partial<Record<Tab, IconShape>> = { allergies: AllergyIcon, history: ProblemListIcon, vaccines: InjectionIcon, documents: FileIcon, messages: MessageIcon, appointments: CalendarIcon, details: UserIcon, bills: CreditCardIcon }
const TAB = "relative inline-flex h-10.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.25 font-semibold whitespace-nowrap text-muted-foreground outline-ring hover:bg-muted hover:text-foreground focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-0.25 min-[68.75rem]:h-9.5 aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
/** The pages of the chart. They slide sideways when they don't fit, and More stays in view. */
function Tabs() {
  const { tab, go } = useChart(), [more, setMore] = React.useState(false), box = React.useRef<HTMLDivElement>(null), under = MORE.includes(tab)
  React.useEffect(() => { box.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "nearest" }) }, [tab])
  React.useEffect(() => {
    if (!more) return
    const out = (e: Event) => { if (!(e.target as Element).closest?.("[data-more]")) setMore(false) }, key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); setMore(false); document.querySelector<HTMLElement>("[data-more] > button")?.focus() } }
    document.addEventListener("pointerdown", out); document.addEventListener("focusin", out); document.addEventListener("keydown", key, true)
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("focusin", out); document.removeEventListener("keydown", key, true) }
  }, [more])
  return (
    <nav aria-label="Chart pages" className="relative z-2 flex shrink-0 items-center gap-0.5 px-3 pt-2 sm:px-4.5 sm:pt-2.5 min-[68.75rem]:px-5">
      <div ref={box} className="flex min-w-0 scroll-px-6 gap-0.5 overflow-x-auto [scrollbar-width:none] max-[68.74rem]:flex-1">{MAIN.map((t) => <button key={t} type="button" aria-current={t === tab ? "page" : undefined} onClick={() => go(t)} className={TAB}>{TABS[t]}</button>)}</div>
      <div data-more="" className="relative shrink-0"><button type="button" aria-expanded={more} aria-current={under ? "page" : undefined} onClick={() => setMore(!more)} className={cn(TAB, "max-[68.74rem]:border max-[68.74rem]:border-border max-[68.74rem]:bg-card")}>{under ? TABS[tab] : "More"}<Icon icon={ChevronDownIcon} size={16} /></button>
        {more && <ul aria-label="More pages" className="absolute top-12 right-0 w-67 rounded-[22px] border border-border bg-card p-2 min-[68.75rem]:right-auto min-[68.75rem]:left-0">{MORE.map((t) => <li key={t}><button type="button" aria-current={t === tab ? "page" : undefined} onClick={() => { setMore(false); go(t) }} className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-full px-3 text-left font-medium text-status-draft outline-ring hover:bg-muted focus-visible:outline-2 aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent-foreground"><Icon icon={ICONS[t] ?? FileIcon} size={19} />{TABS[t]}</button></li>)}</ul>}</div>
    </nav>
  )
}

const ROW = "block w-full cursor-pointer border-t border-border px-1 py-2.75 text-left outline-ring hover:bg-background focus-visible:outline-2"
/** Who this is, and what everybody has to know before they do anything. */
function About({ open }: { open: boolean }) {
  const { chart: c, go, open: show } = useChart(), v = c.vitals[c.vitals.length - 1], due = c.gaps.filter((g) => g.state.level === "high"), small = "text-[13px]/4.5 text-muted-foreground"
  return (
    <aside aria-label={`About ${c.name}`} className={cn("relative w-72.5 shrink-0 overflow-y-auto border-r border-border bg-card px-4 pt-4.5 pb-6 [scrollbar-width:none] max-[68.74rem]:absolute max-[68.74rem]:inset-y-0 max-[68.74rem]:left-0 max-[68.74rem]:z-3 max-[68.74rem]:w-80 max-sm:w-full", !open && "max-[68.74rem]:hidden")}>
      <div className="flex flex-col items-center pb-3.5 text-center"><PersonFace person={c} size={84} /><h2 className="pt-2 text-[22px]/7 font-semibold tracking-[-0.4px]">{c.name}</h2><p className="text-muted-foreground">{c.sex}, {c.age} years</p><p className={cn(small, "tabular-nums")}>Born {c.born}</p><p className={small}>Record {c.record}</p></div>
      {c.alert && <button type="button" onClick={() => show({ name: "act" })} className="mb-3 flex w-full cursor-pointer items-start gap-3 rounded-[18px] bg-status-critical-surface px-4 py-3 text-left font-semibold text-status-critical outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"><Icon icon={AlertCircleIcon} size={20} /><span className="flex-1">{c.alert}</span></button>}
      <button type="button" onClick={() => go("allergies")} className="mb-3 flex w-full cursor-pointer items-start gap-3 rounded-[18px] bg-destructive-surface px-4 py-3 text-left text-destructive outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"><Icon icon={AllergyIcon} size={20} /><span className="flex-1"><b className="font-semibold">Allergies</b><br />{c.allergyLine}</span></button>
      <button type="button" className={ROW} onClick={() => go("trends")}><Go>Vitals</Go>{v ? <><b className="font-semibold tabular-nums">{v.pressure}</b> <span className={cn(small, "tabular-nums")}>pulse {v.pulse}, {v.weight} lb, {v.when}</span></> : "None yet"}</button>
      <button type="button" className={ROW} onClick={() => go("problems")}><Go>Problems</Go>{c.problems.length ? c.problems.map((p) => <span key={p.name} className="block truncate">{p.name}</span>) : "None recorded"}</button>
      <button type="button" className={ROW} onClick={() => go("vaccines")}><Go>Care gaps</Go><b className="font-semibold">{due.length ? `${due.length} due` : "Nothing due"}</b>{due.map((g) => <span key={g.name} className="block truncate text-[13px]/4.5">{g.name}</span>)}</button>
      <button type="button" className={ROW} onClick={() => go("details")}><Go>Coverage</Go><b className="block truncate font-semibold">{c.coverage.plan}</b><span className={small}>{c.coverage.checked}. Copay {c.coverage.copay}</span></button>
      <button type="button" className={ROW} onClick={() => show({ name: "team" })}><Go>Care team</Go><b className="font-semibold">{c.doctor}</b> <span className={small}>primary care</span></button>
      <button type="button" className={ROW} onClick={() => go("appointments")}><Go>Next visit</Go><b className="font-semibold">{c.next}</b></button>
      <button type="button" className={ROW} onClick={() => show({ name: "team-note" })}><Go>Team note</Go>{c.teamNote || "Nothing yet"}</button>
      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:hidden"><Button variant="secondary" className="h-11" onClick={() => show({ name: "message" })}><Icon icon={MessageIcon} size={18} />Message</Button><Button variant="secondary" className="h-11" onClick={() => show({ name: "book" })}><Icon icon={CalendarIcon} size={18} />Book</Button><Button variant="secondary" className="h-11" onClick={() => show({ name: "order" })}><Icon icon={PlusIcon} size={18} />Order</Button></div>
      <span className="sr-only">{count(c.visit.orders.length, "order")} waiting for a signature</span>
    </aside>
  )
}
