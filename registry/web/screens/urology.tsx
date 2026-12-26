"use client"

import * as React from "react"

import { BladderDiary, type BladderDiaryProps } from "../specialty/bladder-diary"
import { FlowTest, type FlowTestProps } from "../specialty/flow-test"
import { ResultTrend, type ResultTrendProps } from "../specialty/result-trend"
import { SymptomScore, type SymptomScoreProps } from "../specialty/scores"
import { VisitRow, VisitScreen, type VisitScreenProps } from "../specialty/visit"

type UrologyScreenProps = Omit<VisitScreenProps, "children"> & { diary: BladderDiaryProps; symptoms: SymptomScoreProps; flow: FlowTestProps; result: ResultTrendProps }

/** A follow-up: the diary from home, the symptom score, the flow test and one result over time. */
function UrologyScreen({ diary, symptoms, flow, result, ...visit }: UrologyScreenProps) {
  return (
    <VisitScreen {...visit}>
      <BladderDiary {...diary} />
      <VisitRow><SymptomScore {...symptoms} className="flex-1" /><FlowTest {...flow} className="flex-1" /><ResultTrend {...result} className="flex-1" /></VisitRow>
    </VisitScreen>
  )
}

export { UrologyScreen, type UrologyScreenProps }
