"use client"

import * as React from "react"

import { dayFigure, type DayStage } from "../../shared/specialty/surgery"
import { Figure } from "../charts/figure"
import { VisitCard, type VisitCardProps } from "./visit"

type DayPlanProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; stages: DayStage[]; /** "08:18", in the clinic's own time. */ now?: string; /** "Room 2 is on time" */ note?: string }

/** The day of an operation on one line, with where it is now. */
function DayPlan({ title = "Today", stages, now, note, ...props }: DayPlanProps) {
  return (
    <VisitCard title={title} action={note && <span className="text-muted-foreground">{note}</span>} {...props}>
      <Figure width={1232} minWidth={1000} figure={(w) => dayFigure(stages, now, w)} label={`Plan for the day. ${stages.map((s) => `${s.name} ${s.from} to ${s.to}`).join(", ")}.`} />
    </VisitCard>
  )
}

export { DayPlan, type DayPlanProps }
export type { DayStage } from "../../shared/specialty/surgery"
