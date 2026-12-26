"use client"

import * as React from "react"

import { DayPlan, type DayPlanProps } from "../specialty/day-plan"
import { DecisionCard, OperationCard, type DecisionCardProps, type OperationCardProps } from "../specialty/operation"
import { allDone, SurgeryChecklist, type SurgeryChecklistProps } from "../specialty/surgery-checklist"
import { VisitRow, VisitScreen, type VisitScreenProps } from "../specialty/visit"
import { Button } from "../ui/button"

type SurgeryScreenProps = Omit<VisitScreenProps, "children"> & {
  day: DayPlanProps
  checklist: SurgeryChecklistProps
  /** Something a person has to decide first. Leave it out once they have. */
  decision?: DecisionCardProps
  operation: OperationCardProps
  /** Off until every item in the first list is done and nothing is left to decide. Only a person can press it. */
  onSend?: () => unknown
}

/** The day of an operation: the plan, the checks, what still needs a decision and the operation itself. */
function SurgeryScreen({ day, checklist, decision, operation, onSend, actions, ...visit }: SurgeryScreenProps) {
  const ready = !decision && allDone(checklist.phases[0]?.items ?? [])
  return (
    <VisitScreen {...visit} actions={<>{actions}{onSend && <Button personOnly disabled={!ready} onClick={onSend}>Send to operating room</Button>}</>}>
      <DayPlan {...day} />
      <VisitRow><SurgeryChecklist {...checklist} className="flex-1" /><div className="flex min-w-0 flex-col gap-5 @5xl:w-107 @5xl:shrink-0">{decision && <DecisionCard {...decision} />}<OperationCard {...operation} /></div></VisitRow>
    </VisitScreen>
  )
}

export { SurgeryScreen, type SurgeryScreenProps }
