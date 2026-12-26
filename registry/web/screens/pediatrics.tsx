"use client"

import * as React from "react"

import { FactList, type FactListProps } from "../specialty/fact-list"
import { GrowthTrack, type GrowthTrackProps } from "../specialty/growth-track"
import { Milestones, type MilestonesProps } from "../specialty/milestones"
import { VaccineGrid, type VaccineGridProps } from "../specialty/vaccine-grid"
import { VisitRow, VisitScreen, type VisitScreenProps } from "../specialty/visit"

type PediatricsScreenProps = Omit<VisitScreenProps, "children"> & { growth: GrowthTrackProps; milestones: MilestonesProps; vaccines: VaccineGridProps; home: FactListProps }

/** A well-child visit: growth, what the child can do, vaccines and life at home. */
function PediatricsScreen({ growth, milestones, vaccines, home, ...visit }: PediatricsScreenProps) {
  return (
    <VisitScreen {...visit}>
      <VisitRow><GrowthTrack {...growth} className="flex-1" /><Milestones {...milestones} className="@5xl:w-107 @5xl:shrink-0" /></VisitRow>
      <VisitRow><VaccineGrid {...vaccines} className="flex-1" /><FactList {...home} className="@5xl:w-107 @5xl:shrink-0" /></VisitRow>
    </VisitScreen>
  )
}

export { PediatricsScreen, type PediatricsScreenProps }
