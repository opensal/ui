"use client"

import * as React from "react"

import { AlertCircleIcon } from "../../shared/icons"
import { MEDICINE_ANSWERS, type MedicineAnswer } from "../../shared/specialty/problems"
import { Icon } from "../ui/icon"
import { Segmented } from "../ui/segmented"
import { VisitCard, type VisitCardProps } from "./visit"

type ReviewedMedicine = { id: string; name: string; /** "500 mg, twice a day" */ dose: string; /** How they really take it, in their words. */ taking: string; /** A rule of your clinic that this medicine breaks. */ rule?: string; /** Null until a clinician answers. */ answer: MedicineAnswer | null }
type MedicineReviewProps = Omit<VisitCardProps, "children"> & { medicines: ReviewedMedicine[]; /** Keeps the clinician's answer. It changes no prescription. */ onAnswer: (medicine: ReviewedMedicine, answer: MedicineAnswer) => unknown }

/** Every medicine, one by one. Nothing is chosen for the clinician, and an agent can't choose either. */
function MedicineReview({ medicines, onAnswer, ...props }: MedicineReviewProps) {
  const left = medicines.filter((m) => m.answer === null).length
  return (
    <VisitCard action={<span className="whitespace-nowrap text-muted-foreground">{left ? `${left} of ${medicines.length} left` : `All ${medicines.length} answered`}</span>} {...props}>
      <ul className="-mt-1">
        {medicines.map((m) => (
          <li key={m.id} className="box-content flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-t border-border py-1.5">
            <div className="min-w-52 flex-1"><b className="font-semibold">{m.name}</b> <span className="text-muted-foreground">{m.dose}</span><br /><span className="text-muted-foreground">{m.taking}</span>{m.rule && <span className="flex items-center gap-1.5 pt-0.5 font-semibold text-status-high"><Icon icon={AlertCircleIcon} />{m.rule}</span>}</div>
            <Segmented size="default" className="@max-md:w-full" personOnly aria-label={m.name} options={MEDICINE_ANSWERS} value={m.answer} onValueChange={(v) => onAnswer(m, v)} />
          </li>
        ))}
      </ul>
    </VisitCard>
  )
}

export { MedicineReview, type MedicineReviewProps, type ReviewedMedicine }
export type { MedicineAnswer } from "../../shared/specialty/problems"
