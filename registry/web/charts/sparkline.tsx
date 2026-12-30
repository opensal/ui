"use client"

import { plotScene, sparkScene, type PlotData } from "../../shared/charts/plot"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Marks } from "./chart"
import { ReadingAreas, ReadingMark, useReadout } from "./chart-readout"

/** A small line beside a number. Put the number and what it was in words next to it. With `labels` each value can be read by pointing at it. */
function Sparkline({ values, labels, unit, className }: { values: number[]; /** When each value was taken: "Mar". */ labels?: string[]; unit?: string; className?: string }) {
  const s = sparkScene(values, undefined, undefined, labels, unit), { active, area, readout } = useReadout(s.readings.length, { keys: false }), now = active === null ? null : s.readings[active]
  if (labels) return <div {...area} aria-hidden="true" className={cn("shrink-0", className)}><svg width={s.width} height={s.height} viewBox={`0 0 ${s.width} ${s.height}`} className="block overflow-visible"><Marks marks={s.marks} />{now && <ReadingMark reading={now} />}<ReadingAreas readings={s.readings} width={s.width} /></svg>{readout(now)}</div>
  return <svg width={s.width} height={s.height} viewBox={`0 0 ${s.width} ${s.height}`} aria-hidden="true" className={cn("shrink-0", className)}><Marks marks={s.marks} /></svg>
}

type Metric = { label: string; values: number[]; /** When each value was taken: "Mar". */ labels?: string[]; unit?: string; /** What the first number was: "in January". */ since: string }

/** Numbers with where they came from, for a summary. */
function MetricList({ items, className }: { items: Metric[]; className?: string }) {
  return (
    <div className={className}>
      {items.map(({ label, values, labels, unit = "", since }) => (
        <div key={label} className="flex min-h-18 items-center gap-3 border-t border-border">
          <span className="flex-1">{label}<br /><span className="text-muted-foreground">{`Was ${values[0]}${unit && unit !== "%" ? " " : ""}${unit} ${since}`}</span></span>
          <Sparkline values={values} labels={labels} unit={unit} />
          <b className="min-w-15.5 text-right text-lg/5 font-semibold tabular-nums">{values[values.length - 1]}<span className="text-[13px] font-normal text-muted-foreground">{` ${unit}`}</span></b>
        </div>
      ))}
    </div>
  )
}

/** A small plot that says plainly when data is missing, late or old. `label` is what a screen reader says. */
function MiniPlot({ label, stale, empty = "No readings recorded", className, ...data }: Omit<PlotData, "stale"> & { label: string; /** "Stale, 3 h old" */ stale?: string; empty?: string; className?: string }) {
  const s = plotScene({ ...data, stale: !!stale }, 369), { active, area, readout } = useReadout(s.readings.length), now = active === null ? null : s.readings[active], none = !data.points.some((p) => p.value !== null)
  return (
    <div {...(s.readings.length ? { ...area, role: "group" } : { role: "img" })} aria-label={`${label}${none ? `. ${empty}` : ""}${stale ? `. ${stale}` : ""}`} className={cn("relative h-31 overflow-hidden rounded-inset border border-border focus-visible:outline-2 focus-visible:outline-ring", className)}>
      <svg viewBox="0 0 369 120" aria-hidden="true" className="size-full"><Marks marks={s.marks} />{now && <ReadingMark reading={now} cross={s.cross} />}<ReadingAreas readings={s.readings} width={369} /></svg>{readout(now)}
      {none && <div className="absolute inset-0 flex items-center justify-center"><span className="bg-card px-3 py-1">{empty}</span></div>}
      {stale && <Status kind="stale" className="absolute top-2.5 right-2.5">{stale}</Status>}
    </div>
  )
}

export { MetricList, MiniPlot, Sparkline, type Metric }
