"use client"

import * as React from "react"

import type { TeethOptions, Tooth } from "../../shared/specialty/teeth"
import { Button } from "../ui/button"
import { GumDepths, type GumDepthsProps } from "../specialty/gum-depths"
import { ToothChart, ToothPanel, useTeeth, type TreatmentStep } from "../specialty/teeth"
import { TreatmentPlan } from "../specialty/treatment-plan"
import { VisitRow, VisitScreen, type VisitScreenProps } from "../specialty/visit"

type DentistryScreenProps = Omit<VisitScreenProps, "children"> & {
  /** What is on the record, and where a finding is saved. */
  teeth: TeethOptions
  gums: Pick<GumDepthsProps, "title" | "teeth" | "limit">
  plan: TreatmentStep[]
  onAddToPlan?: (tooth: Tooth) => unknown
  onEnterDepths?: () => unknown
  onShowPatient?: () => unknown
}

/** A dental exam: every tooth, the one you picked, the gums and the plan. */
function DentistryScreen({ teeth, gums, plan, onAddToPlan, onEnterDepths, onShowPatient, ...visit }: DentistryScreenProps) {
  const chart = useTeeth(teeth)
  return (
    <VisitScreen {...visit}>
      <VisitRow><ToothChart chart={chart} className="flex-1" /><ToothPanel chart={chart} onAddToPlan={onAddToPlan} className="@5xl:w-93 @5xl:shrink-0" /></VisitRow>
      <VisitRow>
        <GumDepths {...gums} numbering={chart.numbering} className="flex-1" action={onEnterDepths && <Button variant="secondary" onClick={onEnterDepths}>Enter depths</Button>} />
        <TreatmentPlan steps={plan} numbering={chart.numbering} className="flex-1" action={onShowPatient && <Button variant="secondary" onClick={onShowPatient}>Show the patient</Button>} />
      </VisitRow>
    </VisitScreen>
  )
}

export { DentistryScreen, type DentistryScreenProps }
