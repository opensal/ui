"use client"

import * as React from "react"

import { CloseIcon } from "../../shared/icons"
import { doneCount, type CheckItem, type CheckPhase } from "../../shared/specialty/surgery"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { Tick, VisitCard, type VisitCardProps } from "./visit"

const DOT = "flex size-7 shrink-0 items-center justify-center rounded-full"
const MARK: Record<CheckItem["state"], React.ReactNode> = {
  done: <span className={cn(DOT, "bg-status-normal text-card")}><Tick className="size-4" /><span className="sr-only">Done</span></span>,
  todo: <span className={cn(DOT, "border-[1.5px] border-input")}><span className="sr-only">Not done</span></span>,
  waiting: <span className={cn(DOT, "border-[1.5px] border-dashed border-status-pending-border bg-status-pending-surface")}><span className="sr-only">Waiting</span></span>,
  stopped: <span className={cn(DOT, "bg-status-critical-surface text-status-critical")}><Icon icon={CloseIcon} size={16} strokeWidth={2} /><span className="sr-only">Stopped here</span></span>,
}
type SurgeryChecklistProps = Omit<VisitCardProps, "title" | "children"> & { title?: string; /** Your hospital's own list. The kit has none. */ phases: CheckPhase[]; defaultPhase?: string; /** Only a person can press Check. */ onCheck?: (item: CheckItem, phase: CheckPhase) => unknown }

/** What has to be true before the operation starts. Nothing is ticked for you. */
function SurgeryChecklist({ title = "Ready for surgery", phases, defaultPhase, onCheck, className, ...props }: SurgeryChecklistProps) {
  const [id, setId] = React.useState(defaultPhase ?? phases[0]?.id), phase = phases.find((p) => p.id === id) ?? phases[0]
  return (
    <VisitCard title={title} {...props} className={cn("pb-3", className)} action={<div className="flex flex-wrap items-center gap-3.5"><span className="text-muted-foreground"><b className="font-semibold text-foreground">{doneCount(phase.items)}</b> of {phase.items.length} done</span>{phases.length > 1 && <Segmented size="default" aria-label="Checklist" className="max-[380px]:*:px-2.5" options={phases.map((p) => ({ value: p.id, label: p.label }))} value={phase.id} onValueChange={setId} />}</div>}>
      <ul className="-mx-3">
        {phase.items.map((i) => (
          <li key={i.id} className={cn("box-content flex min-h-14 flex-wrap items-center gap-x-3.5 px-3 @md:flex-nowrap", i.state === "stopped" ? "rounded-inset bg-destructive-surface" : "border-t border-border")}>
            {MARK[i.state]}
            <span className={cn("py-1.5", i.state === "stopped" || i.state === "waiting" ? "w-[calc(100%-2.75rem)] @md:w-auto @md:flex-1" : "flex-1")}><b className="font-semibold">{i.text}</b>{i.detail && <><br /><span className="text-muted-foreground">{i.detail}</span></>}</span>
            {i.state === "stopped" ? <Status kind="critical" className="mb-2.5 ml-10.5 @md:mb-0 @md:ml-0">{i.status ?? "Needs a decision"}</Status> : i.state === "waiting" ? <Status kind="pending" className="mb-2.5 ml-10.5 @md:mb-0 @md:ml-0">{i.status ?? "Waiting"}</Status> : i.state === "todo" && onCheck && <Button variant="secondary" size="sm" personOnly aria-label={`Check: ${i.text}`} onClick={() => onCheck(i, phase)} className="h-9 px-4.5">Check</Button>}
          </li>
        ))}
      </ul>
    </VisitCard>
  )
}

export { SurgeryChecklist, type SurgeryChecklistProps }
export { allDone, type CheckItem, type CheckPhase } from "../../shared/specialty/surgery"
