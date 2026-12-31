"use client"

import * as React from "react"

import { ChevronLeftIcon, ChevronRightIcon, MoreIcon, SearchIcon } from "../../shared/icons"
import { storyFigure, type ChartNow, type StoryLine, type StoryMedicine, type StoryMoment, type StoryPeriod } from "../../shared/main/chart"
import { linePath } from "../../shared/main/trend"
import { Status } from "../clinical/status"
import { boxPath, change, columns, type Reading } from "../../shared/chart"
import { ReadingAreas, ReadingMark, useReadout } from "../charts/chart-readout"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { ChartPage, PersonLine, type ChartFrameProps } from "./chart-frame"
import { BigNumber, HueIcon, IconButton, PhoneFoot, PhoneTop, PillButton, Press, RING, TrendLine, useWide } from "./parts"

type ChartStoryScreenProps = ChartFrameProps & {
  title: string
  /** Oldest first. The newest one is open at the start. */
  moments: StoryMoment[]
  lines: StoryLine[]
  medicines: StoryMedicine[]
  /** What the picture shows, in words, for someone who can't see it. */
  summary: string
  periods: StoryPeriod[]
  now: ChartNow[]
  /** Such as "Where she is now". */
  nowTitle?: string
  onOpenRecord: (moment: StoryMoment) => unknown
  /** On a phone. */
  onBack?: () => void
  onSearch?: () => void
  onMore?: () => void
  onStartNote: () => unknown
}

/** A chart told as a story: every visit, result and medicine on one line of time. */
function ChartStoryScreen(props: ChartStoryScreenProps) {
  const [ref, wide] = useWide(), [open, setOpen] = React.useState(props.moments[props.moments.length - 1]?.id)
  const at = Math.max(0, props.moments.findIndex((m) => m.id === open)), rest = { ...props, moment: props.moments[at], at, setOpen }
  return <div ref={ref} className="@container/main min-w-0 flex-1">{wide ? <Large {...rest} /> : <Phone {...rest} />}</div>
}
type Inner = ChartStoryScreenProps & { moment: StoryMoment; at: number; setOpen: (id: string) => void }

/** 2024.12 is "Feb 2024". */
const whenOf = (at: number) => `${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[Math.min(11, Math.floor((at % 1) * 12 + 0.001))]} ${Math.floor(at)}`
/** How many pixels one unit of the picture takes. */
const SCALE = 1.05083
const INK = { teal: "fill-teal-foreground stroke-teal-foreground", violet: "fill-violet-foreground stroke-violet-foreground" }
const MARK = "flex items-center justify-center rounded-full transition-all duration-500 ease-out motion-reduce:transition-none"
const markLook = (on: boolean, critical?: boolean) => (on ? "size-10 bg-primary text-primary-foreground outline-3 outline-blue-soft" : cn("size-7 outline-3 outline-card", critical ? "bg-status-critical-surface text-status-critical" : "bg-accent text-accent-foreground"))

function Large({ title, moments, lines, medicines, summary, periods, now, nowTitle = "Where they are now", onOpenRecord, moment, at, setOpen, onStartNote: _start, onBack: _back, onSearch: _search, onMore: _more, ...frame }: Inner) {
  const [periodId, setPeriod] = React.useState(periods[0].id), period = periods.find((p) => p.id === periodId) ?? periods[0], strip = React.useRef<HTMLDivElement>(null), [width, setWidth] = React.useState(1200)
  // The picture is drawn as wide as its card, so the words in it stay one size. Where it has to scroll, today is in view first.
  React.useLayoutEffect(() => {
    const el = strip.current
    if (!el) return
    const look = () => setWidth(Math.max(880, Math.round(el.clientWidth - 8) / SCALE))
    look(); el.scrollLeft = el.scrollWidth
    const watch = new ResizeObserver(look); watch.observe(el)
    return () => watch.disconnect()
  }, [])
  React.useLayoutEffect(() => { if (strip.current) strip.current.scrollLeft = strip.current.scrollWidth }, [width])
  const f = storyFigure(period, moments, lines, medicines, width)
  // Every value on the lines, then every medicine, can be read by pointing at it.
  const told: Reading[] = [
    ...f.lines.flatMap((l) => { const areas = columns(l.points.map((p) => p.x), 78, f.width), ink = `${l.ink}-foreground` as const; return l.points.map((p, i): Reading => ({ x: p.x, label: whenOf(p.at), area: { ...areas[i], y: l.labelAt - 32 }, dots: [{ x: p.x, y: p.y, ink }], rows: [{ value: String(p.value), name: `${l.label}, ${l.unit}`, ink }], note: i ? change(p.value, l.points[i - 1].value, whenOf(l.points[i - 1].at)) : undefined })) }),
    ...f.medicines.map((m): Reading => { const own = medicines.find((x) => x.id === m.id); return { x: m.x + m.width / 2, label: m.name, area: { x: m.x, y: m.y - 1, width: m.width, height: 20 }, outline: boxPath(m.x, m.y, m.width, 18, 9), rows: [{ value: own?.to ? `${whenOf(own.from)} to ${whenOf(own.to)}` : `Since ${whenOf(own?.from ?? period.from)}`, name: "", ink: "accent-foreground" }] } }),
  ], { active, area, readout } = useReadout(told.length), spoken = active === null ? null : told[active]
  return (
    <ChartPage roomy {...frame}>
      <Card className="gap-0 px-6 pt-5 pb-4.5" aria-label={title}>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-[22px]/7 font-semibold tracking-[-0.4px]">{title}</h2><p className="text-muted-foreground">Tap a moment to read it</p></div>{periods.length > 1 && <div role="group" aria-label="Period" className="flex items-center gap-1">{periods.map((p) => <PillButton key={p.id} on={p.id === period.id} onClick={() => setPeriod(p.id)}>{p.label}</PillButton>)}</div>}</div>
        <div ref={strip} tabIndex={0} role="region" aria-label="The time line" className={cn("-m-1 overflow-x-auto rounded-[20px] p-1", RING)}><div className="relative" style={{ width: f.width * SCALE }}>
          <div {...area} style={{ touchAction: "auto" }} role="group" aria-label="Use the arrow keys to read each value and medicine." className="rounded-[20px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"><svg viewBox={`0 0 ${f.width} ${f.height}`} role="img" aria-label={summary} className="block [&_text]:pointer-events-none h-auto w-full text-[13px] tabular-nums">
            {f.bands.map((b) => <React.Fragment key={b.label}><rect x={b.x} y={30} width={b.width} height={f.height - 32} rx={18} className="fill-background" /><text x={b.x + b.width / 2} y={18} textAnchor="middle" className="fill-muted-foreground text-sm font-semibold">{b.label}</text></React.Fragment>)}
            <RowLabel y={58} name="Visits" detail="and stays" />
            {f.lines.map((l) => <React.Fragment key={l.id}><RowLabel y={l.labelAt} name={l.label} detail={l.unit} />{l.points.length > 0 && <g className={INK[l.ink]}><path d={linePath(l.points.map((p) => [p.x, p.y]))} fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />{l.points.map((p, i) => { const last = i === l.points.length - 1; return <React.Fragment key={i}><circle cx={p.x} cy={p.y} r={last ? 6 : 3.5} stroke="none" />{(i === 0 || last) && <text x={p.x} y={p.y - 12} textAnchor="middle" stroke="none" className={cn("font-semibold", last && "text-[15px]")}>{p.value}</text>}</React.Fragment> })}</g>}</React.Fragment>)}
            {f.medicines.length > 0 && <RowLabel y={f.medicineLabelAt} name="Medicines" />}
            {f.medicines.map((m) => <React.Fragment key={m.id}><rect x={m.x} y={m.y} width={m.width} height={18} rx={9} className="fill-blue-soft" /><text x={m.x + 10} y={m.y + 13.5} className="fill-accent-foreground font-semibold">{m.name}</text></React.Fragment>)}
            {spoken && <ReadingMark reading={spoken} />}
            <ReadingAreas readings={told} width={f.width} />
          </svg>{readout(spoken)}</div>
          <div className="pointer-events-none absolute inset-x-0 top-0 *:pointer-events-auto">{f.moments.map((p) => { const m = moments.find((x) => x.id === p.id)!, on = m.id === moment.id; return <Press key={m.id} aria-label={`${m.title}, ${m.when}`} aria-pressed={on} onClick={() => setOpen(m.id)} style={{ left: p.left }} className={cn("absolute top-8.5 -ml-5.5 flex h-12.5 w-11 cursor-pointer items-center justify-center rounded-full", RING)}><span className={cn(MARK, markLook(on, m.critical), "rounded-[15px]")}><Icon icon={m.icon} size={15} /></span></Press> })}</div>
        </div></div>
      </Card>
      <div className="flex flex-1 flex-col gap-5 @4xl:flex-row">
        <section aria-live="polite" aria-label="The moment you chose" className="flex min-w-0 flex-1 flex-col gap-3 rounded-[24px] bg-accent px-6 py-5.5">
          <div className="flex items-center justify-between"><span className="font-semibold text-accent-foreground">{moment.when}</span><div className="flex items-center gap-1"><IconButton icon={ChevronLeftIcon} label="Earlier" disabled={at === 0} onClick={() => setOpen(moments[at - 1].id)} className="text-accent-foreground hover:bg-card" /><IconButton icon={ChevronRightIcon} label="Later" disabled={at === moments.length - 1} onClick={() => setOpen(moments[at + 1].id)} className="text-accent-foreground hover:bg-card" /></div></div>
          <h2 className="text-[26px]/8 font-semibold tracking-[-0.6px]">{moment.title}</h2><p className="max-w-[620px] text-base/6">{moment.text}</p>
          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3">{moment.numbers.map((n) => <div key={n.label}><BigNumber>{n.value}</BigNumber><p className="text-muted-foreground">{n.label}</p></div>)}<Button variant="secondary" onClick={() => onOpenRecord(moment)} className="ml-auto bg-card">Open the record</Button></div>
        </section>
        <Card className="gap-0 px-5 pt-4.5 pb-1.5 @4xl:w-105 @4xl:shrink-0" aria-label={nowTitle}><h2 className="mb-2.5 text-lg/6 font-semibold">{nowTitle}</h2>{now.map((n) => <div key={n.id} className="flex min-h-13.75 items-center gap-3 border-t border-border py-1"><HueIcon icon={n.icon} hue={n.hue} size={34} iconSize={17} /><span className="min-w-0 flex-1"><b className="font-semibold">{n.name}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{n.detail}</span></span>{n.status && <Status kind={n.status.kind}>{n.status.label}</Status>}</div>)}</Card>
      </div>
    </ChartPage>
  )
}
function RowLabel({ y, name, detail }: { y: number; name: string; detail?: string }) {
  return <><text x={0} y={y} className="fill-foreground text-sm font-semibold">{name}</text>{detail && <text x={0} y={y + 18} className="fill-muted-foreground">{detail}</text>}</>
}

const PANEL = { teal: { box: "bg-teal-surface", text: "text-teal-foreground", line: "text-teal" }, violet: { box: "bg-violet-surface", text: "text-violet-foreground", line: "text-violet" } }
function Phone({ person, moments, lines, moment, setOpen, onBack, onSearch, onMore, onStartNote }: Inner) {
  const [all, setAll] = React.useState(false), list = [...moments].reverse(), shown = all ? list : list.slice(0, 4), left = [...new Set(list.slice(4).map((m) => Math.floor(m.at)))].sort()
  return (
    <div className="flex min-h-svh flex-col bg-background text-base/5.5 text-foreground">
      <PhoneTop title={person.name} detail={<PersonLine person={person} />} onBack={onBack} actions={<>{onSearch && <IconButton icon={SearchIcon} label="Search the record" onClick={onSearch} className="size-11" />}{onMore && <IconButton icon={MoreIcon} label="More" onClick={onMore} className="size-11" />}</>} />
      <main className="flex flex-1 flex-col gap-3 px-4 pt-1 pb-6">
        <div className="flex gap-2.5">{lines.slice(0, 2).map((l) => <div key={l.id} className={cn("min-w-0 flex-1 rounded-[24px] px-3.5 py-3", PANEL[l.ink].box)}><span className={cn("text-[13px]/4.5 font-semibold", PANEL[l.ink].text)}>{l.short ?? `${l.label}, ${l.unit}`}</span><div className="flex items-end justify-between"><BigNumber className="text-[28px]/9.5">{l.points[l.points.length - 1]?.value}</BigNumber><TrendLine values={l.points.map((p) => p.value)} labels={l.points.map((p) => whenOf(p.at))} unit={l.unit} width={84} height={36} className={cn("min-w-0 shrink", PANEL[l.ink].line)} /></div></div>)}</div>
        <section aria-live="polite" aria-label="The moment you chose" className="rounded-[24px] bg-accent px-4.5 py-4"><span className="text-[13px]/4.5 font-semibold text-accent-foreground">{moment.when}</span><h2 className="mt-0.5 mb-1 text-[22px]/6.75 font-semibold tracking-[-0.4px]">{moment.title}</h2><p>{moment.text}</p></section>
        <div className="relative"><span aria-hidden="true" className="absolute top-7.5 bottom-7.5 left-5.25 w-0.5 bg-border-strong" />{shown.map((m) => <Press key={m.id} aria-pressed={m.id === moment.id} onClick={() => setOpen(m.id)} className={cn("relative flex min-h-15.5 w-full cursor-pointer items-center gap-3 rounded-[20px] text-left", RING)}><span className="flex w-11 shrink-0 items-center justify-center"><span className={cn(MARK, markLook(m.id === moment.id, m.critical), "outline-0")}><Icon icon={m.icon} size={15} /></span></span><span className="min-w-0 flex-1"><b className="font-semibold">{m.title}</b><br /><span className="text-[13px]/4.5 text-muted-foreground">{m.when.replace(/,.*/, "")}</span></span>{m.value && (m.critical ? <Status kind="critical">{m.value}</Status> : <b className="font-semibold">{m.value}</b>)}</Press>)}</div>
        {!all && list.length > 4 && <Button variant="secondary" onClick={() => setAll(true)} className="h-11">Show {left.length > 1 ? `${left.slice(0, -1).join(", ")} and ${left[left.length - 1]}` : left[0]}</Button>}
      </main>
      <PhoneFoot><Button size="lg" onClick={onStartNote} className="flex-1">Start note</Button></PhoneFoot>
    </div>
  )
}

export { ChartStoryScreen, type ChartStoryScreenProps }
export type { ChartNow, StoryLine, StoryMedicine, StoryMoment, StoryPeriod } from "../../shared/main/chart"
