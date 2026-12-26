"use client"

import * as React from "react"

import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { VisitCard, type VisitCardProps } from "./visit"

/** What is due is worked out by your clinic's rules. The kit has none of its own. */
type DueItem = { id: string; name: string; detail?: string; /** What the button says: "Record", "Refer" */ action?: string; /** Set once it is done: "Up to date" */ done?: string }
type DueListProps = Omit<VisitCardProps, "children"> & {
  items: DueItem[]
  onAct?: (item: DueItem) => unknown
  /** The one that matters most now, with the reason. */
  first?: { name: string; reason: React.ReactNode; onRecord?: () => unknown; onDeclined?: () => unknown }
}

/** What is due, with the one thing that can't wait on top. */
function DueList({ items, onAct, first, ...props }: DueListProps) {
  return (
    <VisitCard {...props}>
      {first && (
        <div className="flex flex-col gap-2.5 rounded-inset bg-status-high-surface p-3.5">
          <p><b className="font-semibold">{first.name}</b><br />{first.reason}</p>
          <div className="flex flex-wrap gap-2">{first.onRecord && <Button agentConfirm={`Records ${first.name.toLowerCase()} as given`} onClick={first.onRecord}>Record it</Button>}{first.onDeclined && <Button variant="secondary" agentConfirm={`Records that the patient said no to ${first.name.toLowerCase()}`} onClick={first.onDeclined} className="bg-card hover:bg-background">Declined</Button>}</div>
        </div>
      )}
      <ul className={first ? "-mt-1.5" : "-mt-1"}>
        {items.map((i, n) => <li key={i.id} className={cn("box-content flex items-center gap-3 border-border", first ? "min-h-13" : "min-h-14", (n > 0 || !first) && "border-t")}><span className="flex-1 py-1.5"><b className="font-semibold">{i.name}</b>{i.detail && <><br /><span className="text-muted-foreground">{i.detail}</span></>}</span>{i.done ? <Status kind="normal">{i.done}</Status> : i.action && onAct && <Button variant="secondary" aria-label={`${i.action}: ${i.name}`} onClick={() => onAct(i)}>{i.action}</Button>}</li>)}
      </ul>
    </VisitCard>
  )
}

export { DueList, type DueItem, type DueListProps }
