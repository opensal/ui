"use client"

import * as React from "react"

import { resultFigure, type ResultPoint, type ResultRange } from "../../shared/specialty/results"
import { Figure } from "../charts/figure"
import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { VisitCard, type VisitCardProps } from "./visit"

type ResultTrendProps = Omit<VisitCardProps, "title" | "children"> & { /** The test: "PSA" */ title: string; unit: string; points: ResultPoint[]; /** From the lab. */ range?: ResultRange; digits?: number; /** Where the axis starts. Zero unless you say so, and never above a value. */ from?: number; /** The time between the last two: "a year" */ since?: string; /** Only a person can press it. */ onAcknowledge?: () => unknown }

/** One test over time. High, low and critical come from the lab or the clinic, never from the kit. */
function ResultTrend({ title, unit, points, range = {}, digits = 1, from, since, onAcknowledge, ...props }: ResultTrendProps) {
  const now = points[points.length - 1], before = points[points.length - 2], change = now && before ? now.value - before.value : null
  return (
    <VisitCard title={title} action={now?.status ? <Status kind={now.status} /> : now && <Status kind="normal" />} {...props}>
      {!now ? <p className="border-t border-border pt-3 text-muted-foreground">No results yet</p> : <Figure width={392} figure={(w) => resultFigure(points, range, w, digits, from)} label={`${title} is ${now.value.toFixed(digits)} ${unit}${now.status ? `, ${now.status}` : ""}. ${points.slice(0, -1).map((p) => `${p.when}: ${p.value.toFixed(digits)}`).join(", ")}.`} />}
      {now && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3"><span>{change === null ? "" : change === 0 ? "No change" : <>{change > 0 ? "Up " : "Down "}<b className="font-semibold">{Math.abs(change).toFixed(digits)}</b></>}{change !== null && since && ` in ${since}`}{change !== null && ". "}<span className="text-muted-foreground">{unit}</span></span>{onAcknowledge && <Button variant="secondary" personOnly onClick={onAcknowledge}>Acknowledge</Button>}</div>}
    </VisitCard>
  )
}

export { ResultTrend, type ResultTrendProps }
