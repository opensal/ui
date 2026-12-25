import * as React from "react"

import { plotScene, sparkScene, type PlotData } from "../../shared/charts/plot"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Marks } from "./chart"

/** Decoration beside a number. Put the number and what it was in words next to it. */
function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const s = sparkScene(values)
  return <svg width={s.width} height={s.height} viewBox={`0 0 ${s.width} ${s.height}`} aria-hidden="true" className={cn("shrink-0", className)}><Marks marks={s.marks} /></svg>
}

type Metric = { label: string; values: number[]; unit?: string; /** What the first number was: "in January". */ since: string }

/** Numbers with where they came from, for a summary. */
function MetricList({ items, className }: { items: Metric[]; className?: string }) {
  return (
    <div className={className}>
      {items.map(({ label, values, unit = "", since }) => (
        <div key={label} className="flex min-h-18 items-center gap-3 border-t border-border">
          <span className="flex-1">{label}<br /><span className="text-muted-foreground">{`Was ${values[0]}${unit && unit !== "%" ? " " : ""}${unit} ${since}`}</span></span>
          <Sparkline values={values} />
          <b className="min-w-15.5 text-right text-lg/5 font-semibold tabular-nums">{values[values.length - 1]}<span className="text-[13px] font-normal text-muted-foreground">{` ${unit}`}</span></b>
        </div>
      ))}
    </div>
  )
}

/** A small plot that says plainly when data is missing, late or old. `label` is what a screen reader says. */
function MiniPlot({ label, stale, empty = "No readings recorded", className, ...data }: Omit<PlotData, "stale"> & { label: string; /** "Stale, 3 h old" */ stale?: string; empty?: string; className?: string }) {
  const s = plotScene({ ...data, stale: !!stale }, 369), none = !data.points.some((p) => p.value !== null)
  return (
    <div role="img" aria-label={`${label}${none ? `. ${empty}` : ""}${stale ? `. ${stale}` : ""}`} className={cn("relative h-31 overflow-hidden rounded-[10px] border border-border", className)}>
      <svg viewBox="0 0 369 120" aria-hidden="true" className="size-full"><Marks marks={s.marks} /></svg>
      {none && <div className="absolute inset-0 flex items-center justify-center"><span className="bg-card px-3 py-1">{empty}</span></div>}
      {stale && <Status kind="stale" className="absolute top-2.5 right-2.5">{stale}</Status>}
    </div>
  )
}

export { MetricList, MiniPlot, Sparkline, type Metric }
