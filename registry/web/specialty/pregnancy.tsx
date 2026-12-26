"use client"

import * as React from "react"

import { formatDate, type PlainDate } from "../../shared/dates"
import { bellyFigure, bellyOff, daysAlong, pregnancyFigure, weeksText, type BellyPoint, type PregnancyEvent } from "../../shared/specialty/pregnancy"
import { Figure } from "../charts/figure"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { VisitCard, type VisitCardProps } from "./visit"

type PregnancyTimelineProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; /** Set by a clinician. The weeks are counted back from it. */ due: PlainDate; today: PlainDate; events: PregnancyEvent[]; /** Only a person can press it. */ onChangeDue?: () => unknown }
/** All 40 weeks on one line: what is done, where she is now and what comes next. */
function PregnancyTimeline({ title = "Pregnancy", due, today, events, onChangeDue, ...props }: PregnancyTimelineProps) {
  return (
    <VisitCard title={title} action={onChangeDue && <Button variant="secondary" personOnly onClick={onChangeDue}>Change due date</Button>} {...props}>
      <Figure width={1232} figure={(w) => pregnancyFigure(due, today, events, w)} label={`${weeksText(daysAlong(due, today))} today. Due ${formatDate(due)}.`} />
    </VisitCard>
  )
}

type BellyHeightProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; points: BellyPoint[]; /** How many centimeters from the week your clinic still calls fine. */ within: number }
/** The height of the belly against the weeks of pregnancy. */
function BellyHeight({ title = "Belly height", points, within, ...props }: BellyHeightProps) {
  const now = points[points.length - 1], off = now && bellyOff(now, within)
  return (
    <VisitCard title={title} action={now && (off ? <Status kind={off}>{off === "high" ? "Above the band" : "Below the band"}</Status> : <Status kind="normal">On track</Status>)} {...props}>
      {!now ? <p className="border-t border-border pt-3 text-muted-foreground">Not measured yet</p> : <Figure width={392} figure={(w) => bellyFigure(points, within, w)} label={`Belly height is ${now.cm} cm in week ${Math.floor(now.week)}, ${off ? "outside" : "inside"} the band of ${within} cm around the week.`} />}
      <p className="text-[13px]/4.5 text-muted-foreground">Fundal height in cm, by week of pregnancy</p>
    </VisitCard>
  )
}

type VisitTableProps = Omit<VisitCardProps, "children"> & { columns: string[]; rows: { id: string; cells: React.ReactNode[] }[] }
/** Earlier visits side by side, so a change stands out. An empty cell means it wasn't measured. */
function VisitTable({ columns, rows, className, ...props }: VisitTableProps) {
  return (
    <VisitCard {...props} className={cn("gap-3 pt-3.5 pb-1.5", className)}>
      <div tabIndex={0} role="region" aria-label={props.title} className="relative overflow-x-auto rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
        <table className="w-full min-w-200 border-separate border-spacing-0 tabular-nums [&_td]:h-12.75 [&_td]:px-5 [&_th]:px-5 [&_th]:text-left [&_th]:whitespace-nowrap [&_tr>*]:border-t [&_tr>*]:border-border [&_tr>*:first-child]:pl-0">
          <thead className="text-[13px] text-muted-foreground [&_th]:h-9.25 [&_th]:font-normal"><tr>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}>{r.cells.map((c, i) => (i ? <td key={i}>{c ?? <>—<span className="sr-only">Not measured</span></>}</td> : <th key={i} scope="row" className="h-12.75 font-semibold">{c}</th>))}</tr>)}</tbody>
        </table>
      </div>
    </VisitCard>
  )
}

export { BellyHeight, PregnancyTimeline, VisitTable, type BellyHeightProps, type PregnancyTimelineProps, type VisitTableProps }
export type { BellyPoint, PregnancyEvent } from "../../shared/specialty/pregnancy"
