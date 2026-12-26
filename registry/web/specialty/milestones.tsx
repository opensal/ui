"use client"

import * as React from "react"

import { Status } from "../clinical/status"
import { Button } from "../ui/button"
import { VisitCard, type VisitCardProps } from "./visit"

/** The list comes from your clinic. The kit has none of its own. */
type Milestone = { id: string; text: string; /** "Language" */ area?: string; /** Null means nobody has asked yet. That is never "not yet". */ answer: "yes" | "not_yet" | null }
type MilestonesProps = Omit<VisitCardProps, "children"> & { milestones: Milestone[]; onGoThrough?: () => unknown }

/** What the child does at this age, as the parent sees it. */
function Milestones({ milestones, onGoThrough, ...props }: MilestonesProps) {
  return (
    <VisitCard action={<span className="whitespace-nowrap text-muted-foreground"><b className="font-semibold text-foreground">{milestones.filter((m) => m.answer === "yes").length}</b> of {milestones.length} yes</span>} {...props}>
      <ul className="-mt-1">{milestones.map((m) => <li key={m.id} className="box-content flex min-h-14 items-center gap-3 border-t border-border"><span className="flex-1 py-1.5">{m.text}{m.area && <><br /><span className="text-[13px]/4.5 text-muted-foreground">{m.area}</span></>}</span>{m.answer === "yes" ? <Status kind="normal">Yes</Status> : m.answer === "not_yet" ? <Status kind="high">Not yet</Status> : <Status kind="pending">Ask</Status>}</li>)}</ul>
      {onGoThrough && <Button variant="secondary" onClick={onGoThrough}>Go through with a parent</Button>}
    </VisitCard>
  )
}

export { Milestones, type Milestone, type MilestonesProps }
