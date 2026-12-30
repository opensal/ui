"use client"

import * as React from "react"

import { PlusIcon } from "../../shared/icons"
import { sparkFigure, type ProblemTrend } from "../../shared/specialty/problems"
import { Marks } from "../charts/chart"
import { ReadingAreas, ReadingMark, useReadout } from "../charts/chart-readout"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Tick } from "./visit"

type ProblemRow = {
  id: string
  name: string
  since?: string
  /** The latest number, as the lab or the device reported it: "136/82" */
  value: string
  unit: string
  /** The goal agreed for this patient: "HbA1c, goal under 7" */
  goal?: string
  trend: ProblemTrend
  medicines: { name: string; how: string }[]
  plan: string[]
}
type ProblemTableProps = Omit<React.ComponentProps<typeof Card>, "title" | "children"> & { title?: string; description?: string; problems: ProblemRow[]; onAddProblem?: () => unknown; onAddStep?: (problem: ProblemRow) => unknown }
/** The last few numbers over the goal. With `labels` each one can be read. */
function ProblemTrendLine({ name, trend }: { name: string; trend: ProblemTrend }) {
  const f = sparkFigure(trend), readings = f.readings ?? [], { active, area, readout } = useReadout(readings.length), now = active === null ? null : readings[active]
  return <div {...(readings.length > 0 && { ...area, role: "group", "aria-label": "Use the arrow keys to read each value." })} className="min-w-24 shrink rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring @4xl:shrink-0"><svg width={f.width} height={f.height} viewBox={`0 0 ${f.width} ${f.height}`} role="img" aria-label={`${name}: ${trend.values.join(", ")}`} className="block h-auto max-w-full"><Marks marks={f.marks} />{now && <ReadingMark reading={now} cross={f.cross} />}<ReadingAreas readings={readings} width={f.width} /></svg>{readout(now)}</div>
}
const COLUMNS = "grid gap-x-5 gap-y-3 px-5 @4xl:grid-cols-[200px_344px_1fr_1fr]"

/** The visit, one problem at a time: where it stands, what they take for it and what you do next. */
function ProblemTable({ title = "Visit by problem", description = "Each problem with its numbers, its medicines and what you do next", problems, onAddProblem, onAddStep, className, ...props }: ProblemTableProps) {
  return (
    <Card aria-label="Problems" {...props} className={cn("w-full gap-0 px-0 pt-4.5 pb-0", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3.5"><div><h2 className="text-lg/6 font-semibold">{title}</h2><span className="text-muted-foreground">{description}</span></div>{onAddProblem && <Button variant="secondary" onClick={onAddProblem}><Icon icon={PlusIcon} />Add a problem</Button>}</div>
      <div role="table" aria-label="Problems, numbers, medicines and plan">
        <div role="row" className={cn(COLUMNS, "hidden pb-2.5 text-[13px]/4.5 text-muted-foreground @4xl:grid")}>{["Problem", "Where it stands", "Medicines", "Plan for today"].map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
        {!problems.length && <p className="border-t border-border px-5 py-4 text-muted-foreground">No problems on the list. Ask, and add what they tell you.</p>}
        {problems.map((p) => {
          return (
            <div key={p.id} role="row" className={cn(COLUMNS, "items-center border-t border-border py-4")}>
              <div role="cell" className="flex flex-col gap-0.5"><b className="text-base/5.5 font-semibold">{p.name}</b>{p.since && <span className="text-muted-foreground">{p.since}</span>}</div>
              <div role="cell" className="flex min-w-0 items-center gap-3.5">
                <ProblemTrendLine name={p.name} trend={p.trend} />
                <div className="flex flex-col items-start gap-1.25"><span className="whitespace-nowrap"><b className="text-xl/6 font-semibold tabular-nums">{p.value}</b> <span className="text-muted-foreground">{p.unit}</span></span>{p.trend.status ? <Status kind={p.trend.status} /> : <Status kind="normal" />}{p.goal && <span className="text-[13px]/4.5 whitespace-nowrap text-muted-foreground">{p.goal}</span>}</div>
              </div>
              <div role="cell" className="flex flex-col gap-1">{p.medicines.length ? p.medicines.map((m) => <span key={m.name}><b className="font-semibold">{m.name}</b> <span className="text-muted-foreground">{m.how}</span></span>) : <span className="text-muted-foreground">Nothing recorded for this</span>}</div>
              <div role="cell" className="flex flex-col gap-1.5">{p.plan.map((s) => <span key={s} className="flex gap-2"><span className="pt-0.75 text-status-normal"><Tick /></span><span>{s}</span></span>)}{onAddStep && <Button variant="ghost" aria-label={`Add a step: ${p.name}`} onClick={() => onAddStep(p)} className="-ml-2.5 self-start"><Icon icon={PlusIcon} />Add a step</Button>}</div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export { ProblemTable, type ProblemRow, type ProblemTableProps }
