import * as React from "react"
import { View } from "react-native"

import { useAllergyEntry, type NewAllergy } from "../../shared/blocks/record"
import { allergyDetail, SEVERITIES, type Allergy, type SaveOptions, type SaveResult } from "../../shared/clinical"
import { AllergyIcon, PlusIcon } from "../../shared/icons"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Sheet } from "../ui/dialog"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { SegmentedField } from "../ui/segmented"
import { Failed, RecordRow, RowCard, Said } from "./record-list"

type AllergiesProps = Insets & { allergies: Allergy[]; onAdd?: (allergy: NewAllergy, options: SaveOptions) => SaveResult | Promise<SaveResult>; onWithdraw?: (allergy: Allergy) => unknown; onBack?: () => void; title?: string; defaultOpen?: boolean }

/** The allergy list, with a form in a sheet. */
function Allergies({ allergies, onAdd, onWithdraw, onBack, title = "Allergies", defaultOpen, top, bottom = 0 }: AllergiesProps) {
  const e = useAllergyEntry(allergies, onAdd ?? (() => ({ error: "" })), defaultOpen), { draft, set, problem } = e
  return (
    <>
      <Screen title={title} onBack={onBack} top={top} bottom={bottom} footer={onAdd && <Button variant="secondary" size="lg" onPress={e.start}><Icon icon={PlusIcon} size={20} />Add an allergy</Button>}>
        <RowCard empty="None recorded. Ask, because this does not mean there are none.">{allergies.map((a) => <RecordRow key={a.id} icon={AllergyIcon} name={a.substance.text} detail={allergyDetail(a)} pending={a.review === "pending"} onWithdraw={onWithdraw && (() => { e.forget(); return onWithdraw(a) })} />)}</RowCard>
        <Said entry={e} />
      </Screen>
      {onAdd && (
        <Sheet open={e.open} onOpenChange={(open) => (open ? e.start() : e.cancel())} title="Record allergy" bottomInset={bottom} footer={<Button size="lg" onPress={e.submit}>Send for review</Button>}>
          <Field invalid={!!problem("substance")}><FieldLabel>Allergic to</FieldLabel><Input placeholder="Medicine, food or other" autoComplete="off" value={draft.substance} onChangeText={(substance) => set({ substance })} /><FieldError>{problem("substance") ?? ""}</FieldError></Field>
          <Field><FieldLabel>Reaction</FieldLabel><Input placeholder="For example, hives" autoComplete="off" value={draft.reaction} onChangeText={(reaction) => set({ reaction })} /></Field>
          <SegmentedField size="lg" label="Severity" options={SEVERITIES.slice(0, 3)} value={draft.severity} onValueChange={(severity) => set({ severity })} />
          <Failed>{e.error}</Failed>
          <Alert>A clinician reviews this before it joins the record.</Alert>
        </Sheet>
      )}
    </>
  )
}

export { Allergies, type AllergiesProps }
