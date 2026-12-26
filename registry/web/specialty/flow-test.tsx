"use client"

import * as React from "react"

import { flowFigure, flowPeak, type FlowPoint } from "../../shared/specialty/urology"
import { Figure } from "../charts/figure"
import { Status } from "../clinical/status"
import { VisitCard, type VisitCardProps } from "./visit"

type FlowTestProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; points: FlowPoint[]; /** Your clinic's line, in mL a second. */ limit: number; passed: number; /** What was left in the bladder. Null when nobody measured it. */ leftAfter: number | null }
const Number = ({ label, value, unit }: { label: string; value: string; unit?: string }) => <div className="flex flex-1 flex-col gap-0.5"><dt className="text-[13px]/4.5 text-muted-foreground">{label}</dt><dd className="whitespace-nowrap"><b className="text-base/5 font-semibold tabular-nums">{value}</b>{unit && <> <span className="text-muted-foreground">{unit}</span></>}</dd></div>

/** How fast it came out, second by second, against the clinic's own line. */
function FlowTest({ title = "Flow test", points, limit, passed, leftAfter, ...props }: FlowTestProps) {
  const [at, peak] = flowPeak(points), end = points[points.length - 1]?.[0] ?? 0
  return (
    <VisitCard title={title} action={peak < limit ? <Status kind="low">Slow</Status> : <Status kind="normal" />} {...props}>
      <Figure width={392} figure={(w) => flowFigure(points, limit, w)} label={`The flow peaks at ${peak} mL a second after ${at} seconds and takes ${end} seconds. The clinic’s line is ${limit}.`} />
      <dl className="flex gap-3 border-t border-border pt-3"><Number label="Passed" value={String(passed)} unit="mL" /><Number label="Left after" value={leftAfter === null ? "Not measured" : String(leftAfter)} unit={leftAfter === null ? undefined : "mL"} /><Number label="Time" value={String(end)} unit="s" /></dl>
    </VisitCard>
  )
}

export { FlowTest, type FlowTestProps }
