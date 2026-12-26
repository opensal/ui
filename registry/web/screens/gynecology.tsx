"use client"

import * as React from "react"

import { CycleChart, type CycleChartProps } from "../specialty/cycle-chart"
import { FactList, type FactListProps } from "../specialty/fact-list"
import { ResultTrend, type ResultTrendProps } from "../specialty/result-trend"
import { ScreeningHistory, type ScreeningHistoryProps } from "../specialty/screening-history"
import { TreatmentChoices, type TreatmentChoicesProps } from "../specialty/treatment-choices"
import { Ultrasound, type UltrasoundProps } from "../specialty/ultrasound"
import { VisitRow, VisitScreen, type VisitScreenProps } from "../specialty/visit"

type GynecologyScreenProps = Omit<VisitScreenProps, "children"> & { cycles: CycleChartProps; scan: UltrasoundProps; result: ResultTrendProps; choices: TreatmentChoicesProps; about: FactListProps; screening: ScreeningHistoryProps }

/** A gynecology visit: her cycles, the scan, one result, the choices and what matters to her. */
function GynecologyScreen({ cycles, scan, result, choices, about, screening, ...visit }: GynecologyScreenProps) {
  return (
    <VisitScreen {...visit}>
      <CycleChart {...cycles} />
      <VisitRow><Ultrasound {...scan} className="flex-1" /><ResultTrend {...result} className="@5xl:w-107 @5xl:shrink-0" /></VisitRow>
      <VisitRow><TreatmentChoices {...choices} className="flex-1" /><FactList {...about} className="@5xl:w-107 @5xl:shrink-0" /></VisitRow>
      <ScreeningHistory {...screening} />
    </VisitScreen>
  )
}

export { GynecologyScreen, type GynecologyScreenProps }
