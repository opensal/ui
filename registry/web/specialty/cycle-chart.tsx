"use client"

import * as React from "react"

import type { PlainDate } from "../../shared/dates"
import { cyclesFigure, cycleSummary, FLOW_HEIGHT, FLOWS, type Cycle } from "../../shared/specialty/cycles"
import { Figure } from "../charts/figure"
import { Status } from "../clinical/status"
import { VisitCard, type VisitCardProps } from "./visit"

type CycleChartProps = Omit<VisitCardProps, "children"> & { /** Oldest first. The last one is the cycle she is in. */ cycles: Cycle[]; today: PlainDate; /** Your clinic's line: more heavy days than this in one cycle is high. The kit has none of its own. */ heavyLimit?: number }
const Stat = ({ value, children }: { value: string; children: React.ReactNode }) => <span className="flex items-baseline gap-1.5"><b className="text-xl/6.5 font-semibold tabular-nums">{value}</b><span className="text-muted-foreground">{children}</span></span>
const KEY = FLOWS.map((f) => { const h = Math.ceil(FLOW_HEIGHT[f.value] * 0.52); return { label: f.label, h } })

/** Cycles under each other, day by day. The taller a day, the heavier it was. */
function CycleChart({ cycles, today, heavyLimit, ...props }: CycleChartProps) {
  const s = cycleSummary(cycles), heavy = `Up to ${s.heavy} heavy ${s.heavy === 1 ? "day" : "days"}`
  return (
    <VisitCard action={cycles.length > 0 && <div className="flex flex-wrap items-center gap-x-5.5 gap-y-1">{s.lengths && <Stat value={s.lengths}>days apart</Stat>}<Stat value={s.bleeding ?? "0"}>days of bleeding</Stat>{heavyLimit !== undefined && s.heavy > heavyLimit ? <Status kind="high">{heavy}</Status> : <span className="text-muted-foreground">{heavy}</span>}</div>} {...props}>
      {!cycles.length ? <p className="border-t border-border pt-3 text-muted-foreground">Nothing written down yet</p> : <>
        <Figure width={1232} figure={(w) => cyclesFigure(cycles, today, w)} label={`${cycles.length} ${cycles.length === 1 ? "cycle" : "cycles"}${s.lengths ? `, ${s.lengths} days apart` : ""}. ${s.bleeding} days of bleeding. ${heavy}.`} />
        <div className="flex flex-wrap gap-x-4.5 gap-y-1.5 border-t border-border pt-3 text-muted-foreground">
          {KEY.map((k) => <span key={k.label} className="flex items-center gap-1.75"><svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><rect y={16 - k.h} width="14" height={k.h} rx={Math.min(4, k.h / 2)} className="fill-accent-foreground" /></svg>{k.label}</span>)}
          <span className="flex items-center gap-1.75"><svg width="12" height="11" viewBox="0 0 12 11" aria-hidden="true"><path d="M6 0l6 11H0z" className="fill-status-high" /></svg>Bad cramps</span>
        </div>
      </>}
    </VisitCard>
  )
}

export { CycleChart, type CycleChartProps }
export type { Cycle, CycleDay, Flow } from "../../shared/specialty/cycles"
