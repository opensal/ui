"use client"

import * as React from "react"

import { CriticalBanner, type CriticalBannerProps } from "../specialty/critical-banner"
import { DueList, type DueListProps } from "../specialty/due-list"
import { MedicineReview, type MedicineReviewProps } from "../specialty/medicine-review"
import { ProblemTable, type ProblemTableProps } from "../specialty/problem-table"
import { VisitRow, VisitScreen, type VisitScreenProps } from "../specialty/visit"

type InternalMedicineScreenProps = Omit<VisitScreenProps, "children"> & { /** Leave it out once a person has acknowledged the result. */ critical?: CriticalBannerProps; problems: ProblemTableProps; medicines: MedicineReviewProps; due: DueListProps }

/** A follow-up by problem, with every medicine gone through and what is due. */
function InternalMedicineScreen({ critical, problems, medicines, due, ...visit }: InternalMedicineScreenProps) {
  return (
    <VisitScreen {...visit}>
      {critical && <CriticalBanner {...critical} />}
      <ProblemTable {...problems} />
      <VisitRow><MedicineReview {...medicines} className="flex-1" /><DueList {...due} className="flex-1" /></VisitRow>
    </VisitScreen>
  )
}

export { InternalMedicineScreen, type InternalMedicineScreenProps }
