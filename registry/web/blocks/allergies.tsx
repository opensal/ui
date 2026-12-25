"use client"

import * as React from "react"

import { useAllergyEntry, type NewAllergy } from "../../shared/blocks/record"
import { allergyDetail, SEVERITIES, type Allergy, type SaveOptions, type SaveResult } from "../../shared/clinical"
import { AllergyIcon } from "../../shared/icons"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { SegmentedField } from "../ui/segmented"
import { AddForm, Block, RecordRow, RecordRows, type BlockProps } from "./record-list"

type AllergiesProps = Omit<BlockProps, "children"> & {
  allergies: Allergy[]
  /** Save it and say what happened. Leave it out for a list nobody can add to. */
  onAdd?: (allergy: NewAllergy, options: SaveOptions) => SaveResult | Promise<SaveResult>
  onWithdraw?: (allergy: Allergy) => unknown
  defaultOpen?: boolean
}

function Allergies({ allergies, onAdd, onWithdraw, defaultOpen, title = "Allergies", ...props }: AllergiesProps) {
  const entry = useAllergyEntry(allergies, onAdd ?? (() => ({ error: "" })), defaultOpen), { draft, set, problem } = entry
  return (
    <Block title={title} {...props}>
      <RecordRows empty="None recorded. Ask, because this does not mean there are none.">{allergies.map((a) => <RecordRow key={a.id} icon={AllergyIcon} name={a.substance.text} detail={allergyDetail(a)} pending={a.review === "pending"} onWithdraw={onWithdraw && (() => { entry.forget(); return onWithdraw(a) })} />)}</RecordRows>
      {onAdd && (
        <AddForm entry={entry} label="Add allergy" agentConfirm={`Sends an allergy to ${draft.substance.trim() || "nothing yet"} to the clinic for review`}>
          <Field invalid={!!problem("substance")}><FieldLabel>Allergic to</FieldLabel><Input placeholder="Medicine, food or other" autoComplete="off" value={draft.substance} onValueChange={(substance) => set({ substance })} /><FieldError>{problem("substance")}</FieldError></Field>
          <Field><FieldLabel>Reaction</FieldLabel><Input placeholder="For example, hives" autoComplete="off" value={draft.reaction} onValueChange={(reaction) => set({ reaction })} /></Field>
          <SegmentedField label="Severity" options={SEVERITIES} value={draft.severity} onValueChange={(severity) => set({ severity })} />
        </AddForm>
      )}
    </Block>
  )
}

export { Allergies, type AllergiesProps }
