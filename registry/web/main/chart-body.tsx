"use client"

import * as React from "react"

import { BODY } from "../../shared/art/scenes"
import { AlertCircleIcon, CapsuleIcon, EditIcon, MoreIcon } from "../../shared/icons"
import { areaFigure, type BodyArea, type ChartNow } from "../../shared/main/chart"
import { linePath } from "../../shared/main/trend"
import { Status } from "../clinical/status"
import { change, columns } from "../../shared/chart"
import { ReadingMark, useReadout } from "../charts/chart-readout"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { ChartPage, PersonLine, type ChartFrameProps } from "./chart-frame"
import { BigNumber, HueIcon, IconButton, PhoneFoot, PhoneTop, Picture, Press, RING, useWide } from "./parts"

type ChartBodyScreenProps = ChartFrameProps & {
  areas: BodyArea[]
  /** The one that is open at the start. */
  defaultArea?: string
  /** What is true for the whole body, such as an allergy. */
  everywhere: ChartNow[]
  /** Words about the patient, such as { side: "Her", takes: "What she takes for it" }. */
  words?: { side?: string; takes?: string }
  onAddToNote: (area: BodyArea) => unknown
  onAllResults: (area: BodyArea) => unknown
  /** On a phone. */
  onBack?: () => void
  onMore?: () => void
}
type Inner = Omit<ChartBodyScreenProps, "defaultArea"> & { area: BodyArea; setOpen: (id: string) => void }

/** A chart you find your way around by the body: press a place and read what is known about it. */
function ChartBodyScreen({ defaultArea, ...props }: ChartBodyScreenProps) {
  const [ref, wide] = useWide(), [open, setOpen] = React.useState(defaultArea ?? props.areas[0].id), rest = { ...props, area: props.areas.find((a) => a.id === open) ?? props.areas[0], setOpen }
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...rest} /> : <Phone {...rest} />}</div>
}

/** The figure with a button on each area. `scale` is how many pixels one unit of the drawing takes. */
function Figure({ areas, area, setOpen, scale }: Pick<Inner, "areas" | "area" | "setOpen"> & { scale: number }) {
  return (
    <div className="relative shrink-0" style={{ width: BODY.width * scale, height: BODY.height * scale }}>
      <Picture picture={BODY} width={Math.round(BODY.width * scale)} height={Math.round(BODY.height * scale)} />
      {areas.map((a) => { const on = a.id === area.id; return <Press key={a.id} aria-label={a.name} aria-pressed={on} onClick={() => setOpen(a.id)} style={{ left: Math.round(a.at[0] * scale - 24), top: Math.round(a.at[1] * scale - 24) }} className={cn("absolute flex size-12 cursor-pointer items-center justify-center rounded-full", RING)}><span className={cn("flex items-center justify-center rounded-full outline-4 transition-all duration-500 ease-out motion-reduce:transition-none", on ? "size-11.5 bg-primary text-primary-foreground outline-blue-soft" : "size-9 bg-accent text-accent-foreground outline-transparent")}><Icon icon={a.icon} /></span></Press> })}
    </div>
  )
}
/** Says which side is which, because a drawing from the front turns them round. */
const Sides = ({ side, back, className }: { side: string; back?: boolean; className: string }) => <div className={cn("pointer-events-none absolute flex justify-between text-[13px]/4.5 font-semibold text-status-draft", className)}><span>{side} {back ? "left" : "right"}</span><span>{side} {back ? "right" : "left"}</span></div>

function Large({ areas, area, setOpen, everywhere, words = {}, onAddToNote, onAllResults, onBack: _back, onMore: _more, ...frame }: Inner) {
  const [side, setSide] = React.useState<"front" | "back">(area.back ? "back" : "front"), seen = areas.filter((a) => !!a.back === (side === "back"))
  const { measure: m } = area, f = areaFigure(m), [x, y] = f.points[f.points.length - 1], spots = columns(f.points.map((p) => p[0]), 76, 230), { active: at, area: reads, readout } = useReadout(m.values.length)
  return (
    <ChartPage roomy {...frame}>
      <div className="grid flex-1 gap-5 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] @6xl:grid-cols-[316px_minmax(0,1fr)_456px]">
        <section aria-label="Places" className="flex min-w-0 flex-col gap-4">
          <Card className="gap-0 px-2.5 pt-3.5 pb-2.5" aria-label="Where to look"><h2 className="px-2.5 pt-0.5 pb-2 text-lg/6 font-semibold">Where to look</h2>{areas.map((a) => <Press key={a.id} aria-pressed={a.id === area.id} onClick={() => { setOpen(a.id); setSide(a.back ? "back" : "front") }} className={cn("flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-[32px] pr-4 pl-3 text-left transition-colors duration-500 motion-reduce:transition-none", RING, a.id === area.id ? "bg-accent" : "hover:bg-muted")}><HueIcon icon={a.icon} hue={a.hue} size={42} iconSize={20} /><span className="min-w-0 flex-1"><b className="font-semibold">{a.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{a.summary}</span></span>{a.status && <Status kind={a.status.kind}>{a.status.label}</Status>}</Press>)}</Card>
          <Card className="gap-0 px-5 py-4" aria-label="Everywhere"><h2 className="mb-2 text-lg/6 font-semibold">Everywhere</h2>{everywhere.map((n) => <div key={n.id} className="flex min-h-13.25 items-center gap-3 border-t border-border"><HueIcon icon={n.icon} hue={n.hue} size={34} iconSize={17} /><span className="min-w-0 flex-1"><b className="font-semibold">{n.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{n.detail}</span></span></div>)}</Card>
        </section>
        <section aria-label={`The body, from the ${side}`} className="relative flex min-h-[812px] justify-center overflow-hidden rounded-[24px] bg-body-ground pt-10"><Sides side={words.side ?? "Their"} back={side === "back"} className="inset-x-5.5 top-5" /><Figure areas={seen} area={area} setOpen={setOpen} scale={1.36} />{seen.length === 0 && <p className="absolute top-14 rounded-full bg-card px-4 py-2 font-semibold">Nothing noted on this side</p>}<Segmented aria-label="Side" value={side} onValueChange={setSide} options={[{ value: "front", label: "Front" }, { value: "back", label: "Back" }]} className="absolute bottom-5 left-1/2 -ml-21 w-43.5 bg-card **:aria-pressed:bg-accent **:aria-pressed:text-accent-foreground" /></section>
        <Card aria-live="polite" aria-label={area.title ?? area.name} className="gap-4 px-6 py-5.5 @2xl:col-span-2 @6xl:col-span-1">
          <div className="flex items-center justify-between gap-3"><h2 className="text-[26px]/8 font-semibold tracking-[-0.6px]">{area.title ?? area.name}</h2><span className="flex h-6.5 items-center rounded-full bg-status-draft-surface px-2.75 text-[13px]/4.5 font-semibold whitespace-nowrap text-status-draft">{area.since}</span></div><p className="text-base/6">{area.text}</p>
          <div className="rounded-[24px] bg-background px-4.5 py-4"><div className="flex items-center justify-between text-muted-foreground"><span>{m.label}</span><span className="text-[13px]/4.5">{m.note}</span></div><div className="mt-1 flex items-end justify-between"><BigNumber className="text-[44px]/12.5">{m.value}</BigNumber><div {...reads} role="group" aria-label="Use the arrow keys to read each value." className="rounded-sm focus-visible:outline-2 focus-visible:outline-ring"><svg width={230} height={76} viewBox="0 0 230 76" role="img" aria-label={`${m.label}, from ${m.values[0]} to ${m.values[m.values.length - 1]}`} className="stroke-accent-foreground">{f.line !== undefined && <path d={`M0 ${f.line}H230`} strokeDasharray="4 5" className="stroke-input" />}<path d={linePath(f.points)} fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /><circle cx={x} cy={y} r={6} stroke="none" className="fill-accent-foreground" />{at !== null && <ReadingMark reading={{ x: f.points[at][0], label: "", area: "", rows: [], dots: [{ x: f.points[at][0], y: f.points[at][1], ink: "accent-foreground" }] }} />}{spots.map((s, i) => <rect key={i} data-reading={i} {...s} fill="transparent" stroke="none" />)}</svg>{at !== null && readout({ label: m.labels?.[at] ?? (at === m.values.length - 1 ? "Latest" : `Reading ${at + 1} of ${m.values.length}`), rows: [{ value: String(m.values[at]), name: "", ink: "accent-foreground" }], note: at ? change(m.values[at], m.values[at - 1], m.labels?.[at - 1] ?? "the one before") : undefined })}</div></div></div>
          <div><h3 className="mb-1.5 font-semibold">{words.takes ?? "What they take for it"}</h3>{area.medicines.length ? area.medicines.map((d) => <div key={d.name} className="flex min-h-12.75 items-center gap-3 border-t border-border"><Icon icon={CapsuleIcon} className="text-muted-foreground" /><b className="min-w-0 flex-1 font-semibold">{d.name}</b><span className="text-muted-foreground">{d.dose}</span></div>) : <p className="border-t border-border py-3.5 text-muted-foreground">Nothing for this</p>}</div>
          <div><h3 className="mb-1.5 font-semibold">Lately</h3>{area.lately.map((l) => <div key={l.when + l.what} className="flex min-h-12.75 items-center gap-3 border-t border-border"><span className="w-15.5 text-muted-foreground tabular-nums">{l.when}</span><span className="min-w-0 flex-1">{l.what}</span></div>)}</div>
          <Watch className="mt-auto px-4 py-3.5">{area.watch}</Watch>
          <div className="flex gap-2"><Button onClick={() => onAddToNote(area)} agentConfirm={`Adds ${area.name} to the note`} className="flex-1"><Icon icon={EditIcon} size={20} />Add to note</Button><Button variant="secondary" onClick={() => onAllResults(area)}>All results</Button></div>
        </Card>
      </div>
    </ChartPage>
  )
}
const Watch = ({ children, className }: { children: string; className: string }) => <div className={cn("flex items-center gap-3 rounded-[24px] bg-amber-surface text-amber-foreground", className)}><Icon icon={AlertCircleIcon} size={20} /><span className="min-w-0 flex-1 font-semibold">{children}</span></div>

function Phone({ person, areas, area, setOpen, words = {}, onAddToNote, onBack, onMore }: Inner) {
  return (
    <div className="flex min-h-svh flex-col bg-card text-base/5.5 text-foreground">
      <div className="relative h-128 shrink-0 overflow-hidden bg-body-ground"><PhoneTop title={person.name} detail={<PersonLine person={person} />} onBack={onBack} actions={onMore && <IconButton icon={MoreIcon} label="More" onClick={onMore} className="size-11" />} className="relative z-10" /><Sides side={words.side ?? "Their"} className="inset-x-4.5 top-30.5" /><div className="absolute inset-x-0 top-26 flex justify-center"><Figure areas={areas} area={area} setOpen={setOpen} scale={0.94} /></div></div>
      <section aria-live="polite" aria-label={area.title ?? area.name} className="relative -mt-8 flex flex-1 flex-col gap-2.5 rounded-t-[32px] bg-card px-5 pt-5 pb-4">
        <div className="flex items-center justify-between"><h2 className="text-2xl/7.5 font-semibold tracking-[-0.5px]">{area.title ?? area.name}</h2><BigNumber>{area.measure.value}</BigNumber></div><p>{area.text}</p>
        <Watch className="gap-2.5 rounded-[20px] px-3.5 py-3 text-[15px]/5">{area.watch}</Watch>
        <div>{area.medicines.map((d) => <div key={d.name} className="flex min-h-12.25 items-center gap-3 border-t border-border"><Icon icon={CapsuleIcon} size={20} className="text-muted-foreground" /><b className="min-w-0 flex-1 font-semibold">{d.name}</b><span className="text-muted-foreground">{d.dose}</span></div>)}</div>
      </section>
      <PhoneFoot><Button size="lg" onClick={() => onAddToNote(area)} agentConfirm={`Adds ${area.name} to the note`} className="flex-1">Add to note</Button></PhoneFoot>
    </div>
  )
}

export { ChartBodyScreen, type ChartBodyScreenProps }
export type { BodyArea, ChartNow } from "../../shared/main/chart"
