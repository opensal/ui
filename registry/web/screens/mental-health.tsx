"use client"

import * as React from "react"

import { SafetyPlan, type SafetyPlanProps } from "../specialty/safety-plan"
import { AnswerList, ScoreTrend, type AnswerListProps, type ScoreTrendProps } from "../specialty/scores"
import { SessionNote, type SessionNoteProps } from "../specialty/session-note"
import { VisitRow, VisitScreen, type VisitScreenProps } from "../specialty/visit"

type MentalHealthScreenProps = Omit<VisitScreenProps, "children"> & { scores: ScoreTrendProps; answers: AnswerListProps; note: SessionNoteProps; plan: SafetyPlanProps }

/** A therapy session: how the scores move, what they answered today, the note and the safety plan. */
function MentalHealthScreen({ scores, answers, note, plan, ...visit }: MentalHealthScreenProps) {
  return (
    <VisitScreen {...visit}>
      <VisitRow><ScoreTrend {...scores} className="flex-1" /><AnswerList {...answers} className="@5xl:w-110 @5xl:shrink-0" /></VisitRow>
      <VisitRow><SessionNote {...note} className="flex-1" /><SafetyPlan {...plan} className="@5xl:w-110 @5xl:shrink-0" /></VisitRow>
    </VisitScreen>
  )
}

export { MentalHealthScreen, type MentalHealthScreenProps }
