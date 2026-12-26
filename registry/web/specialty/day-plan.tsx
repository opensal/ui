"use client"

import * as React from "react"

import { clockText, dayFigure, type DayStage } from "../../shared/specialty/surgery"
import { Figure } from "../charts/figure"
import { cn } from "../lib/utils"
import { VisitCard, type VisitCardProps } from "./visit"

type DayPlanProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; stages: DayStage[]; /** "08:18", in the clinic's own time. */ now?: string; /** "Room 2 is on time" */ note?: string }

const DOT = { done: "border-status-normal bg-status-normal", now: "border-accent-foreground bg-card", operation: "border-foreground bg-foreground", later: "border-input bg-card" }
/** The same day from top to bottom, for a phone. */
function StageList({ stages, now }: { stages: DayStage[]; now?: string }) {
  return (
    <ol className="@[940px]:hidden">
      {stages.map((s, i) => (
        <li key={s.name} aria-current={s.state === "now" ? "step" : undefined} className={cn("relative flex min-h-12 items-center gap-3 rounded-inset px-3 py-2", s.state === "now" && "bg-accent")}>
          {i < stages.length - 1 && <span aria-hidden="true" className="absolute top-1/2 left-[19px] h-full w-0.5 -translate-x-1/2 bg-border" />}
          <span aria-hidden="true" className={cn("z-1 size-3.5 shrink-0 rounded-full border-2", DOT[s.state ?? "later"])} />
          <span className="flex-1"><b className={cn("font-semibold", s.state === "now" && "text-accent-foreground")}>{s.name}</b>{s.state === "done" && <span className="block text-[13px]/4.5 text-status-normal">Done</span>}{s.state === "now" && now && <span className="block text-[13px]/4.5 font-semibold text-destructive">Now, {clockText(now)}</span>}</span>
          <span className="text-right text-[13px]/4.5 text-muted-foreground tabular-nums">{clockText(s.from)} to {clockText(s.to)}</span>
        </li>
      ))}
    </ol>
  )
}

/** The day of an operation on one line, with where it is now. */
function DayPlan({ title = "Today", stages, now, note, ...props }: DayPlanProps) {
  return (
    <VisitCard title={title} action={note && <span className="text-muted-foreground">{note}</span>} {...props}>
      <div className="@container"><StageList stages={stages} now={now} /><Figure className="hidden @[940px]:block" width={1232} figure={(w) => dayFigure(stages, now, w)} label={`Plan for the day. ${stages.map((s) => `${s.name} ${s.from} to ${s.to}`).join(", ")}.`} /></div>
    </VisitCard>
  )
}

export { DayPlan, type DayPlanProps }
export type { DayStage } from "../../shared/specialty/surgery"
