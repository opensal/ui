"use client"

import * as React from "react"

import { DueList, type DueListProps } from "../specialty/due-list"
import { FactList, type FactListProps } from "../specialty/fact-list"
import { BellyHeight, PregnancyTimeline, VisitTable, type BellyHeightProps, type PregnancyTimelineProps, type VisitTableProps } from "../specialty/pregnancy"
import { VisitRow, VisitScreen, type VisitScreenProps } from "../specialty/visit"

type PregnancyScreenProps = Omit<VisitScreenProps, "children"> & { pregnancy: PregnancyTimelineProps; belly: BellyHeightProps; today: FactListProps; due: DueListProps; visits: VisitTableProps }

/** A pregnancy visit: how far along, mother and baby today, what is due and the visits so far. */
function PregnancyScreen({ pregnancy, belly, today, due, visits, ...visit }: PregnancyScreenProps) {
  return (
    <VisitScreen {...visit}>
      <PregnancyTimeline {...pregnancy} />
      <VisitRow><BellyHeight {...belly} className="flex-1" /><FactList readings {...today} className="flex-1" /><DueList {...due} className="@5xl:w-93 @5xl:shrink-0" /></VisitRow>
      <VisitTable {...visits} />
    </VisitScreen>
  )
}

export { PregnancyScreen, type PregnancyScreenProps }
