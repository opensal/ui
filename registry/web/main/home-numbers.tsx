"use client"

import * as React from "react"

import { UserCircleIcon } from "../../shared/app-icons"
import { ClockIcon, FileIcon, LabResultIcon, UserIcon, type IconShape } from "../../shared/icons"
import { IdeaIcon } from "../../shared/main-icons"
import { daySays, dayTotal, hourName, periodTotal, type NumbersDay, type NumbersPeriod } from "../../shared/main/home"
import type { Hue } from "../../shared/main/hue"
import { Readable } from "../charts/chart-readout"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { HomePage, HomePhone, Key, type HomeFrameProps } from "./home-frame"
import { BigNumber, HUES, RING, useWide } from "./parts"

type HomeNumbersScreenProps = Omit<HomeFrameProps, "actions"> & {
  /** On a phone, such as "How we are doing". */
  phoneTitle?: string
  periods: NumbersPeriod[]
  /** Beside the period, such as a download button. */
  actions?: React.ReactNode
  unpaidHref: string
  /** One thing worth doing about these numbers, worked out by your own rules. */
  advice?: { title: string; text: string; action: string; onAction: () => void }
}
type Inner = HomeNumbersScreenProps & { period: NumbersPeriod; choose: React.ReactNode }

/** A dashboard for whoever runs the clinic: visits, waits, forms and money, as counts with no names. */
function HomeNumbersScreen(props: HomeNumbersScreenProps) {
  const [ref, wide] = useWide(), [id, setId] = React.useState(props.periods[0].id), period = props.periods.find((p) => p.id === id) ?? props.periods[0]
  const rest = { ...props, period, choose: props.periods.length > 1 && <Segmented aria-label="Period" value={period.id} onValueChange={setId} options={props.periods.map((p) => ({ value: p.id, label: p.label }))} className={wide ? "w-64" : "*:h-11"} /> }
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...rest} /> : <Phone {...rest} />}</div>
}

const KEYS = <><Key className="bg-primary">In person</Key><Key className="bg-violet">By video</Key><Key className="bg-amber">Did not come</Key></>, GROW = "transition-all duration-500 ease-out motion-reduce:transition-none"
/** What the others do while one is read. */
const DIM = "opacity-45"
/** Each day as one bar in three parts, on one scale. */
function Bars({ days, tall, room, narrow, className }: { days: NumbersDay[]; /** The height of the tallest bar. */ tall: number; room: number; narrow?: boolean; className: string }) {
  // A little more than the busiest day, so there is room for the gaps between the three parts.
  const top = Math.max(1, ...days.map(dayTotal)), most = top + Math.ceil(top / 40)
  const readings = days.map((d) => ({ label: d.label, rows: [{ value: String(d.inPerson), name: "in person", ink: "primary" as const }, { value: String(d.video), name: "by video", ink: "violet" as const }, { value: String(d.missed), name: "did not come", ink: "amber" as const }], note: `${dayTotal(d)} in all, ${Math.round((d.missed / (dayTotal(d) || 1)) * 100)}% did not come` }))
  return <Readable label="Visits by day." readings={readings} className={className}>{(at) => days.map((d, i) => <div key={d.label} data-reading={i} className={cn("flex min-w-0 flex-1 flex-col items-center gap-2 transition-opacity duration-150 motion-reduce:transition-none", at !== null && at !== i && DIM)}><b className="font-semibold tabular-nums">{dayTotal(d)}</b><div role="img" aria-label={daySays(d)} className={cn("flex w-full flex-col justify-end gap-0.5", narrow ? "max-w-8.5" : "max-w-14.5")} style={{ height: room }}>{([[d.missed, "bg-amber"], [d.video, "bg-violet"], [d.inPerson, "bg-primary"]] as const).map(([n, bg]) => <span key={bg} className={cn("shrink-0 rounded-[8px]", bg, GROW)} style={{ height: Math.round((n / most) * tall) }} />)}</div><span className="text-muted-foreground">{d.label}</span></div>)}</Readable>
}
function Tile({ hue, icon, label, value, unit, note, children }: { hue: Hue; icon: IconShape; label: string; value: React.ReactNode; unit?: string; note: string; children: React.ReactNode }) {
  return <section aria-label={label} className={cn("flex min-w-0 flex-col rounded-[24px] px-5 py-4.5", HUES[hue].surface)}><div className={cn("flex items-center gap-2 font-semibold", HUES[hue].text)}><Icon icon={icon} size={20} />{label}</div><div className="mt-2"><BigNumber className="text-[38px]/11">{value}</BigNumber>{unit && <> <span>{unit}</span></>}</div><p className={HUES[hue].text}>{note}</p>{children}</section>
}
const share = (n: number) => `${Math.round(n * 1000) / 10}%`

function Large({ period: p, choose, periods: _periods, phoneTitle: _title, actions, unpaidHref, advice, tabs: _tabs, ...frame }: Inner) {
  const longest = Math.max(...p.wait.hours), most = Math.max(...p.people.map((x) => x.visits)) / 0.875
  return (
    <HomePage {...frame} actions={<>{choose}{actions}</>}>
      <div className="grid auto-rows-[minmax(198px,auto)] grid-cols-2 gap-4 @5xl:grid-cols-4">
        <Card aria-label="Visits" className="col-span-2 row-span-2 gap-0 px-6 py-5"><div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"><h2 className="text-lg/6 font-semibold">Visits</h2><div className="flex items-center gap-4 text-muted-foreground">{KEYS}</div></div><div><BigNumber className="text-[46px]/13.5">{periodTotal(p)}</BigNumber> <span className="text-muted-foreground">{p.note}</span></div><Bars days={p.days} tall={196} room={210} className="mt-auto flex items-end gap-2 pt-2.5" /></Card>
        <Tile hue="amber" icon={UserCircleIcon} label="Did not come" value={p.missed.count} unit="visits" note={p.missed.note}><div aria-hidden="true" className="mt-auto flex items-center gap-1 pt-2">{Array.from({ length: Math.min(7, p.missed.count) }, (_, i) => <span key={i} className="flex h-8.5 flex-1 items-center justify-center rounded-[12px] bg-amber-soft text-amber-foreground"><Icon icon={UserIcon} size={17} /></span>)}</div></Tile>
        <Tile hue="teal" icon={ClockIcon} label="Average wait" value={p.wait.minutes} unit="min" note={p.wait.note}><Readable label="Waits by hour." readings={p.wait.hours.map((h, i) => ({ label: p.wait.from === undefined ? `Hour ${i + 1}` : hourName(p.wait.from + i), rows: [{ value: `${h} min`, name: "wait", ink: "teal" as const }], note: h === longest ? "The longest" : undefined }))} className="mt-auto">{(at) => <svg viewBox="0 0 220 64" role="img" aria-label={`Waits by hour. ${p.wait.note}`} className="block w-full">{p.wait.hours.map((h, i) => { const tall = (h / (longest || 1)) * 60, step = 224 / p.wait.hours.length; return <rect key={i} data-reading={i} x={i * step} y={64 - tall} width={step - 8} height={tall} rx={7} className={cn("transition-opacity duration-150 motion-reduce:transition-none", h === longest ? "fill-teal" : "fill-teal-soft", at !== null && at !== i && DIM)} /> })}</svg>}</Readable></Tile>
        <Tile hue="green" icon={FileIcon} label="Forms before the visit" value={`${p.forms.outOfTen} in 10`} note={p.forms.note}><div aria-hidden="true" className="mt-auto grid grid-cols-10 gap-1.25 pt-3">{Array.from({ length: 20 }, (_, i) => <span key={i} className={cn("aspect-square rounded-full", i < p.forms.outOfTen * 2 ? "bg-green" : "bg-green-soft")} />)}</div></Tile>
        <Tile hue="violet" icon={LabResultIcon} label="Results to share" value={p.results.count} note={p.results.note}><Readable label="Days each result has waited." readings={p.results.days.map((d, i) => ({ label: `Result ${i + 1} of ${p.results.days.length}`, rows: [{ value: `${d} ${d === 1 ? "day" : "days"}`, name: "waiting", ink: "violet" as const }], note: d > p.results.late ? `Late, over ${p.results.late} days` : undefined }))} className="mt-auto flex items-end gap-1.5 pt-2">{(at) => p.results.days.map((d, i) => <span key={i} data-reading={i} className={cn("flex-1 rounded-[9px] transition-opacity duration-150 motion-reduce:transition-none", d > p.results.late ? "bg-violet" : "bg-violet-soft", at !== null && at !== i && DIM)} style={{ height: Math.round((d / (Math.max(...p.results.days) || 1)) * 52) }} />)}</Readable></Tile>
        <Card aria-label="Money in" className="col-span-2 gap-0 px-6 py-5"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg/6 font-semibold">Money in</h2><BigNumber className="text-[38px]/11.5">{p.money.paid}</BigNumber> <span className="text-muted-foreground">of {p.money.billed} billed</span></div><a href={unpaidHref} className={cn("inline-flex h-10 items-center rounded-full bg-muted px-4.75 font-semibold whitespace-nowrap no-underline hover:bg-border", RING)}>Unpaid bills</a></div>
          <Readable label="How bills were paid." readings={([["Card", p.money.card, "primary"], ["Cash", p.money.cash, "teal"], ["Insurance", p.money.insurance, "violet"], ["Still to come", Math.max(0, 1 - p.money.card - p.money.cash - p.money.insurance), "input"]] as const).map(([label, n, ink]) => ({ label, rows: [{ value: share(n), name: `of ${p.money.billed}`, ink }] }))} className="mt-4">{(at) => <div role="img" aria-label={`Paid by card ${share(p.money.card)}, by cash ${share(p.money.cash)}, by insurance ${share(p.money.insurance)}. The rest is still to come.`} className="flex items-center gap-0.5">{([[p.money.card, "bg-primary"], [p.money.cash, "bg-teal"], [p.money.insurance, "bg-violet"]] as const).map(([n, bg], i) => <span key={bg} data-reading={i} className={cn("h-7 rounded-[10px]", bg, GROW, at !== null && at !== i && DIM)} style={{ width: share(n) }} />)}<span data-reading={3} className="h-7 min-w-0 flex-1 rounded-[10px] bg-muted" /></div>}</Readable>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-muted-foreground"><Key className="bg-primary">Card</Key><Key className="bg-teal">Cash</Key><Key className="bg-violet">Insurance</Key><Key className="bg-muted">Still to come</Key></div></Card>
        <Card aria-label="Who saw whom" className="col-span-2 gap-0 px-6 pt-5 pb-2"><h2 className="mb-2 text-lg/6 font-semibold">Who saw whom</h2><Readable label="Visits by person." readings={p.people.map((x) => ({ label: x.name, rows: [{ value: String(x.visits), name: x.visits === 1 ? "visit" : "visits", ink: "primary" as const }], note: `${Math.round((x.visits / (p.people.reduce((n, y) => n + y.visits, 0) || 1)) * 100)}% of all visits` }))}>{(at) => p.people.map((x, i) => <div key={x.name} data-reading={i} className={cn("flex min-h-11.25 items-center gap-3 border-t border-border", at === i && "bg-background")}><b className="w-24 font-semibold">{x.name}</b><span aria-hidden="true" className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-muted"><span className={cn("block h-3 rounded-full bg-primary", GROW)} style={{ width: share(x.visits / (most || 1)) }} /></span><b className="w-8.5 text-right font-semibold tabular-nums">{x.visits}</b></div>)}</Readable></Card>
      </div>
      {advice && <section aria-label="Worth doing" className="flex flex-wrap items-center gap-3.5 rounded-[24px] bg-accent py-3.5 pr-4 pl-5"><Icon icon={IdeaIcon} size={24} className="text-accent-foreground" /><p className="min-w-0 flex-1 basis-80 text-base/6"><b className="font-semibold">{advice.title}</b>{` ${advice.text}`}</p><Button variant="secondary" onClick={advice.onAction}>{advice.action}</Button></section>}
    </HomePage>
  )
}

function Phone({ period: p, choose, title, phoneTitle, tabs, advice }: Inner) {
  const tiles: [Hue, React.ReactNode, string, string][] = [["amber", p.missed.count, "visits", "Did not come"], ["teal", p.wait.minutes, "min", "Average wait"], ["blue", p.money.paid, "", "Money in"], ["green", `${p.forms.outOfTen} in 10`, "", "Forms on time"]]
  return (
    <HomePhone tabs={tabs}>
      <h1 className="text-[26px]/8 font-semibold tracking-[-0.6px]">{phoneTitle ?? title}</h1>{choose}
      <section aria-label="Visits" className="rounded-[24px] border border-border bg-card px-4.5 pt-4 pb-3.5"><h2 className="font-semibold">Visits</h2><BigNumber>{periodTotal(p)}</BigNumber> <span className="text-muted-foreground">{p.shortNote ?? p.note}</span><Bars days={p.days} tall={108} room={118} narrow className="mt-1.5 flex items-end gap-1.5" /><div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]/5.5 text-muted-foreground">{KEYS}</div></section>
      <div className="grid grid-cols-2 gap-2.5">{tiles.map(([hue, value, unit, label]) => <section key={label} aria-label={label} className={cn("min-w-0 rounded-[24px] px-4 py-3", HUES[hue].surface)}><BigNumber unit={unit || undefined} className="text-[28px]/8.5">{value}</BigNumber><p className={cn("text-[15px]/5.5 font-semibold", HUES[hue].text)}>{label}</p></section>)}</div>
      {advice && <section aria-label="Worth doing" className="rounded-[24px] bg-accent px-4.5 py-4"><p><b className="font-semibold">{advice.title}</b>{` ${advice.text}`}</p><Button variant="secondary" onClick={advice.onAction} className="mt-3 h-11 bg-card">{advice.action}</Button></section>}
    </HomePhone>
  )
}

export { HomeNumbersScreen, type HomeNumbersScreenProps }
export type { NumbersDay, NumbersPeriod } from "../../shared/main/home"
