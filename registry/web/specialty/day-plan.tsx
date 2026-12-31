"use client"

import { clockText, dayFigure, dayFits, type DayStage } from "../../shared/specialty/surgery"
import { Figure } from "../charts/figure"
import { cn } from "../lib/utils"
import { VisitCard, type VisitCardProps } from "./visit"

type DayPlanProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; stages: DayStage[]; /** "08:18", in the clinic's own time. */ now?: string; /** "Room 2 is on time" */ note?: string }

const DOT = { done: "border-status-normal bg-status-normal", now: "border-accent-foreground bg-card", operation: "border-foreground bg-foreground", later: "border-input bg-card" }
/** The same day from top to bottom, for a phone. */
function StageList({ stages, now, className }: { stages: DayStage[]; now?: string; className: string }) {
  return (
    <ol className={className}>
      {stages.map((s, i) => (
        <li key={s.name} aria-current={s.state === "now" ? "step" : undefined} className={cn("relative flex min-h-12 items-center gap-3 rounded-inset px-3 py-2", s.state === "now" && "bg-accent")}>
          {i < stages.length - 1 && <span aria-hidden="true" className="absolute top-1/2 left-[19px] h-full w-0.5 -translate-x-1/2 bg-border" />}
          <span aria-hidden="true" className={cn("z-1 size-3.5 shrink-0 rounded-full border-2", DOT[s.state ?? "later"])} />
          <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-0.5"><span><b className={cn("font-semibold", s.state === "now" && "text-accent-foreground")}>{s.name}</b>{s.state === "done" && <span className="block text-[13px]/4.5 text-status-normal">Done</span>}{s.state === "now" && now && <span className="block text-[13px]/4.5 font-semibold text-destructive">Now, {clockText(now)}</span>}</span><span className="text-[13px]/4.5 whitespace-nowrap text-muted-foreground tabular-nums">{clockText(s.from)} to {clockText(s.to)}</span></span>
        </li>
      ))}
    </ol>
  )
}

/** The day of an operation on one line, with where it is now. */
function DayPlan({ title = "Today", stages, now, note, ...props }: DayPlanProps) {
  // On a tablet it is one line when every name fits in its part. If not, it stays a list until there is room.
  const early = dayFits(stages, 580)
  return (
    <VisitCard title={title} action={note && <span className="text-muted-foreground">{note}</span>} {...props}>
      <div className="@container"><StageList stages={stages} now={now} className={early ? "@[580px]:hidden" : "@[940px]:hidden"} /><Figure className={early ? "hidden @[580px]:block" : "hidden @[940px]:block"} width={1232} figure={(w) => dayFigure(stages, now, w)} label={`Plan for the day. ${stages.map((s) => `${s.name} ${s.from} to ${s.to}`).join(", ")}.`} /></div>
    </VisitCard>
  )
}

export { DayPlan, type DayPlanProps }
export type { DayStage } from "../../shared/specialty/surgery"
