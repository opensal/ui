"use client"

import * as React from "react"

import { HOW_OFTEN, useMedicineEntry, type NewMedicine } from "../../shared/blocks/record"
import { medicineDetail, medicineName, type ReportedMedicine, type SaveOptions, type SaveResult } from "../../shared/clinical"
import { CapsuleIcon } from "../../shared/icons"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { SegmentedField } from "../ui/segmented"
import { AddForm, Block, RecordRow, RecordRows, type BlockProps } from "./record-list"

type ReportedMedicinesProps = Omit<BlockProps, "children"> & {
  medicines: ReportedMedicine[]
  onAdd?: (medicine: NewMedicine, options: SaveOptions) => SaveResult | Promise<SaveResult>
  onWithdraw?: (medicine: ReportedMedicine) => unknown
  unit?: string
  defaultOpen?: boolean
}

/** What the patient says they take. It never writes a prescription. */
function ReportedMedicines({ medicines, onAdd, onWithdraw, unit = "mg", defaultOpen, title = "Reported medicine", description = "Records what the patient takes. It never writes a prescription.", ...props }: ReportedMedicinesProps) {
  const entry = useMedicineEntry(onAdd ?? (() => ({ error: "" })), unit, defaultOpen), { draft, set, problem } = entry
  return (
    <Block title={title} description={description} {...props}>
      <RecordRows empty="None reported">{medicines.map((m) => <RecordRow key={m.id} icon={CapsuleIcon} name={medicineName(m)} detail={medicineDetail(m)} pending={m.review === "pending"} onWithdraw={onWithdraw && (() => { entry.forget(); return onWithdraw(m) })} />)}</RecordRows>
      {onAdd && (
        <AddForm entry={entry} label="Add medicine" agentConfirm={`Sends ${draft.medicine.trim() || "a medicine"} ${draft.dose} ${unit} to the clinic for review, as something the patient takes`}>
          <div className="grid grid-cols-[minmax(0,1fr)_112px] items-start gap-2.5">
            <Field invalid={!!problem("medicine")}><FieldLabel>Medicine</FieldLabel><Input placeholder="Name on the box" autoComplete="off" value={draft.medicine} onValueChange={(medicine) => set({ medicine })} /><FieldError>{problem("medicine")}</FieldError></Field>
            <Field invalid={!!problem("dose")}><FieldLabel>Dose, {unit}</FieldLabel><Input inputMode="decimal" autoComplete="off" className="tabular-nums" value={draft.dose} onValueChange={(dose) => set({ dose })} /><FieldError>{problem("dose")}</FieldError></Field>
          </div>
          <SegmentedField label="How often" options={HOW_OFTEN} value={draft.frequency} onValueChange={(frequency) => set({ frequency })} />
        </AddForm>
      )}
    </Block>
  )
}

export { ReportedMedicines, type ReportedMedicinesProps }
