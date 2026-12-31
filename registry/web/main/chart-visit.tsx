"use client"

import * as React from "react"

import { LabResultIcon, LinkIcon, MessageIcon, MoreIcon, NoteIcon, VisitIcon } from "../../shared/icons"
import { BillIcon, MicrophoneIcon } from "../../shared/app-icons"
import { DoorIcon } from "../../shared/main-icons"
import { EVENT_VIEWS, eventsIn, leftToCheck, type ChartContact, type ChartDifference, type ChartEvent, type ChartEventKind, type ChartFact, type ChartMeasure, type EventView } from "../../shared/main/chart"
import type { Hue } from "../../shared/main/hue"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { ChartPage, PersonLine, type ChartFrameProps } from "./chart-frame"
import { BigNumber, HueIcon, HUES, IconButton, PhoneFoot, PhoneTop, PillButton, PillLink, RISE, TrendLine, useWide } from "./parts"

const EVENT: Record<ChartEventKind, { icon: typeof VisitIcon; hue: Hue }> = { visit: { icon: VisitIcon, hue: "blue" }, result: { icon: LabResultIcon, hue: "violet" }, money: { icon: BillIcon, hue: "amber" }, message: { icon: MessageIcon, hue: "green" } }

type ChartVisitScreenProps = ChartFrameProps & {
  /** The parts of the record. */
  sections?: { label: string; href: string; count?: number; current?: boolean }[]
  /** Where they are now. Leave it out when they aren't in the clinic. */
  place?: { title: string; detail: string; short?: string; action: string; onAction: () => unknown }
  facts: ChartFact[]
  measures: ChartMeasure[]
  /** What the patient's own form says that the chart doesn't. */
  differences: ChartDifference[]
  /** Called only when a person has chosen. Null puts the choice back. */
  onChoose: (difference: ChartDifference, choice: "theirs" | "chart" | null) => unknown
  note: string
  onNoteChange: (note: string) => void
  onSaveNote: () => unknown
  onUseTemplate?: () => void
  onDictate?: () => void
  onAttach?: () => void
  events: ChartEvent[]
  contacts: ChartContact[]
  /** Words about the patient. Change them to "her form", "use hers" and so on when you know. */
  words?: { form?: string; formShort?: string; use?: string; contact?: string }
  /** On a phone. */
  onBack?: () => void
  onMessage?: () => void
  onMore?: () => void
  onStartNote: () => unknown
}

/** A chart that starts with today: where they are, what their form changes, and room to write. */
function ChartVisitScreen(props: ChartVisitScreenProps) {
  const [ref, wide] = useWide()
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...props} /> : <Phone {...props} />}</div>
}

function Large({ sections = [], place, facts, measures, differences, onChoose, note, onNoteChange, onSaveNote, onUseTemplate, onDictate, onAttach, events, contacts, onStartNote: _start, onBack: _back, onMessage: _message, onMore: _more, words = {}, ...frame }: ChartVisitScreenProps) {
  const [view, setView] = React.useState<EventView>("all"), id = React.useId()
  return (
    <ChartPage {...frame}>
      {sections.length > 0 && <nav aria-label="Record" className="-mt-1 -ml-1.5 flex flex-wrap items-center gap-1">{sections.map((s) => <PillLink key={s.label} href={s.href} current={s.current}>{s.label}{s.count !== undefined && <span className="min-w-5 rounded-full bg-muted px-1.5 py-px text-center text-[13px]/4.5 font-semibold text-status-draft tabular-nums">{s.count}</span>}</PillLink>)}</nav>}
      <div className="flex flex-1 flex-col gap-5 @5xl:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {place && <section aria-label="Where they are" className="flex flex-wrap items-center gap-4 rounded-[24px] bg-primary py-4 pr-4 pl-5 text-primary-foreground"><span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-foreground text-primary-deep"><Icon icon={DoorIcon} size={22} /></span><div className="min-w-0 flex-1 basis-60"><b className="text-lg/6 font-semibold">{place.title}</b><p>{place.detail}</p></div><PillButton onClick={place.onAction} className="bg-primary-foreground text-primary-deep hover:bg-primary-foreground hover:text-primary-deep">{place.action}</PillButton></section>}
          <Card aria-label="Safety facts" className="min-h-13.5 flex-row flex-wrap items-center gap-x-4 gap-y-2.5 px-5 py-3 @3xl:py-0">{facts.map((f, i) => <React.Fragment key={f.name}>{i > 0 && <span aria-hidden="true" className="hidden h-4.5 w-px bg-border-strong @3xl:block" />}<span className="flex items-center gap-2 @3xl:whitespace-nowrap"><span className={cn("flex", f.alert ? "text-destructive" : "text-muted-foreground")}><Icon icon={f.icon} /></span><span><b className="font-semibold">{f.name}</b>{f.detail && <> <span className="text-muted-foreground">{f.detail}</span></>}</span></span></React.Fragment>)}</Card>
          <div className="grid gap-3.5 @2xl:grid-cols-3">{measures.map((m) => <Measure key={m.id} measure={m} />)}</div>
          {differences.length > 0 && <Card aria-label="Their form says something different" className="gap-2 px-5 pt-4.5 pb-2">
            <div className="flex min-h-6.5 items-center justify-between gap-3"><div className="flex flex-col gap-0.5"><h2 className="text-lg/6 font-semibold">{words.form ?? "The intake form says something different"}</h2><span className="text-muted-foreground">Nothing changes until you choose</span></div><span aria-live="polite" className="whitespace-nowrap text-muted-foreground">{leftToCheck(differences)}</span></div>
            <ul className="flex flex-col gap-2">{differences.map((d) => <li key={d.id} className="flex min-h-16.75 flex-wrap items-center gap-x-4 gap-y-1 border-t border-border py-2 @3xl:flex-nowrap @3xl:py-0"><span className="w-18.5 text-muted-foreground">{d.kind}</span><div className="min-w-0 flex-1 basis-50"><b className="font-semibold">{d.theirs}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{d.chart}</span></div>
              {d.choice ? <div className={cn("flex items-center gap-2", RISE)}><Status kind="normal">{d.choice === "theirs" ? "Added to the chart" : "Kept as it was"}</Status><Button variant="ghost" personOnly onClick={() => onChoose(d, null)}>Undo</Button></div>
                : <div className="flex items-center gap-2"><Button variant="ghost" personOnly aria-label={`Keep the chart: ${d.kind}`} onClick={() => onChoose(d, "chart")}>Keep the chart</Button><Button variant="secondary" personOnly aria-label={`${words.use ?? "Use theirs"}: ${d.theirs}`} onClick={() => onChoose(d, "theirs")}>{words.use ?? "Use theirs"}</Button></div>}</li>)}</ul>
          </Card>}
          <section aria-label="Quick note" className="flex min-h-40 flex-1 flex-col rounded-[24px] border border-border bg-card px-2 pt-1.5 pb-2"><label htmlFor={id} className="sr-only">Quick note</label><textarea id={id} rows={3} value={note} onChange={(e) => onNoteChange(e.target.value)} placeholder="Write a quick note about today" className="flex-1 resize-none rounded-[18px] bg-transparent px-3.5 pt-3 pb-1 text-base/6 outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" />
            <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-1">{onUseTemplate && <PillButton onClick={onUseTemplate}><Icon icon={NoteIcon} />Template</PillButton>}{onDictate && <PillButton onClick={onDictate}><Icon icon={MicrophoneIcon} />Dictate</PillButton>}{onAttach && <PillButton onClick={onAttach}><Icon icon={LinkIcon} />Attach</PillButton>}</div><Button variant="secondary" agentConfirm="Saves this note as a draft" onClick={onSaveNote}>Save note</Button></div></section>
        </div>
        <aside className="grid gap-4 @2xl:grid-cols-2 @5xl:flex @5xl:w-89 @5xl:shrink-0 @5xl:flex-col">
          <Card className="flex-1 gap-0 px-5 pt-4.5 pb-2" aria-label="What happened"><h2 className="text-lg/6 font-semibold">What happened</h2><div role="group" aria-label="Show" className="mt-2.5 mb-1.5 -ml-2 flex items-center gap-1">{EVENT_VIEWS.map((v) => <PillButton key={v.value} on={view === v.value} onClick={() => setView(v.value)} className="h-9 px-3">{v.label}</PillButton>)}</div>
            <ol>{eventsIn(events, view).map((e) => <li key={e.id} className={cn("flex items-start gap-3 py-2.25", RISE)}><HueIcon icon={EVENT[e.kind].icon} hue={EVENT[e.kind].hue} size={36} iconSize={18} /><div className="min-w-0 flex-1"><b className="font-semibold">{e.title}</b><p className="text-muted-foreground">{e.detail}</p></div><span className="pt-px text-[13px]/4.5 whitespace-nowrap text-muted-foreground">{e.when}</span></li>)}</ol></Card>
          <Card className="gap-0 px-5 pt-4 pb-1.5" aria-label="Reach them"><h2 className="mb-2 text-lg/6 font-semibold">{words.contact ?? "Contact"}</h2>{contacts.map((c) => <div key={c.id} className="flex min-h-12.75 items-center gap-3 border-t border-border"><Icon icon={c.icon} className="text-muted-foreground" /><span className="min-w-0 flex-1"><b className="font-semibold">{c.name}</b> <span className="text-muted-foreground">{c.detail}</span></span></div>)}</Card>
        </aside>
      </div>
    </ChartPage>
  )
}

function Measure({ measure: m }: { measure: ChartMeasure }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2 rounded-[24px] px-4 py-3.5", HUES[m.hue].surface)}>
      <span className={cn("flex items-center gap-1.5 font-semibold", HUES[m.hue].text)}><Icon icon={m.icon} />{m.label}</span>
      <div className="mt-auto flex items-end justify-between gap-2"><BigNumber unit={m.unit} className="text-[28px]/8">{m.value}</BigNumber>{m.status ? <Status kind={m.status.kind}>{m.status.label}</Status> : m.trend && <TrendLine values={m.trend} labels={m.trendLabels} unit={m.unit} width={84} height={34} className="text-teal" />}</div>
    </div>
  )
}

function Phone({ person, place, measures, differences, onChoose, onBack, onMessage, onMore, onDictate, onStartNote, words = {} }: ChartVisitScreenProps) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-base/5.5 text-foreground">
      <PhoneTop title={person.name} detail={<PersonLine person={person} />} onBack={onBack} actions={<>{onMessage && <IconButton icon={MessageIcon} label="Message" onClick={onMessage} className="size-11" />}{onMore && <IconButton icon={MoreIcon} label="More" onClick={onMore} className="size-11" />}</>} />
      <main className="flex flex-1 flex-col gap-3 px-4 pt-1 pb-6">
        {place && <section aria-label="Where they are" className="flex items-center gap-3 rounded-[24px] bg-primary px-4 py-3.5 text-primary-foreground"><Icon icon={DoorIcon} size={24} /><div className="min-w-0 flex-1"><b className="text-lg/5.5 font-semibold">{place.title}</b><p className="text-[13px]/4.5">{place.short ?? place.detail}</p></div></section>}
        <div className="flex gap-2.5">{measures.filter((m) => m.status).slice(0, 2).map((m) => <div key={m.id} className={cn("min-w-0 flex-1 rounded-[24px] px-3.5 py-3", HUES[m.hue].surface)}><span className={cn("text-[13px]/4.5 font-semibold", HUES[m.hue].text)}>{m.label}</span><p><BigNumber className="text-[28px]/8.5">{m.value}</BigNumber></p>{m.status && <Status kind={m.status.kind}>{m.status.label}</Status>}</div>)}</div>
        {differences.length > 0 && <section aria-label="Their form differs" className="rounded-[24px] border border-border bg-card px-4 pt-3.5 pb-1.5"><div className="flex items-center justify-between"><h2 className="text-base/5.5 font-semibold">{words.formShort ?? "Their form differs"}</h2><span aria-live="polite" className="text-[13px]/4.5 text-muted-foreground">{leftToCheck(differences)}</span></div>
          {differences.map((d) => <div key={d.id} className="mt-2 border-t border-border py-2.75"><b className="font-semibold">{d.theirs}</b><p className="text-[13px]/4.5 text-muted-foreground">{d.chart}</p>
            {d.choice ? <div className={cn("flex min-h-11 items-center justify-between", RISE)}><Status kind="normal">{d.choice === "theirs" ? "Added to the chart" : "Kept as it was"}</Status><Button variant="ghost" personOnly onClick={() => onChoose(d, null)} className="h-11">Undo</Button></div>
              : <div className="mt-2 flex gap-2"><Button variant="secondary" personOnly aria-label={`Keep the chart: ${d.kind}`} onClick={() => onChoose(d, "chart")} className="h-11 flex-1">Keep</Button><Button variant="secondary" personOnly aria-label={`${words.use ?? "Use theirs"}: ${d.theirs}`} onClick={() => onChoose(d, "theirs")} className="h-11 flex-1">{words.use ?? "Use theirs"}</Button></div>}</div>)}</section>}
      </main>
      <PhoneFoot>{onDictate && <Button variant="secondary" size="icon" aria-label="Dictate" onClick={onDictate} className="size-12.5"><Icon icon={MicrophoneIcon} size={22} /></Button>}<Button size="lg" onClick={onStartNote} className="flex-1">Start note</Button></PhoneFoot>
    </div>
  )
}

export { ChartVisitScreen, type ChartVisitScreenProps }
export type { ChartContact, ChartDifference, ChartEvent, ChartFact, ChartMeasure, ChartPerson } from "../../shared/main/chart"
