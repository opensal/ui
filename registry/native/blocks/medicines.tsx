import { View } from "react-native"

import { HOW_OFTEN, useMedicineEntry, type NewMedicine } from "../../shared/blocks/record"
import { isOver, medicineDetail, medicineName, type Prescription, type ReportedMedicine, type SaveOptions, type SaveResult } from "../../shared/clinical"
import { CapsuleIcon, PlusIcon } from "../../shared/icons"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Sheet } from "../ui/dialog"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { SegmentedField } from "../ui/segmented"
import { Text } from "../ui/text"
import { Failed, RecordRow, RowCard, Said } from "./record-list"

type MedicinesProps = Insets & { prescriptions: Prescription[]; reported: ReportedMedicine[]; onAdd?: (medicine: NewMedicine, options: SaveOptions) => SaveResult | Promise<SaveResult>; onWithdraw?: (medicine: ReportedMedicine) => unknown; onBack?: () => void; unit?: string; title?: string }

/** What was prescribed, which can only be read, and what the patient says they take. */
function Medicines({ prescriptions, reported, onAdd, onWithdraw, onBack, unit = "mg", title = "Medicines", top, bottom = 0 }: MedicinesProps) {
  const e = useMedicineEntry(onAdd ?? (() => ({ error: "" })), unit), { draft, set, problem } = e, active = prescriptions.filter((p) => !isOver(p))
  return (
    <>
      <Screen title={title} onBack={onBack} top={top} bottom={bottom} footer={onAdd && <Button variant="secondary" size="lg" onPress={e.start}><Icon icon={PlusIcon} size={20} />Add a medicine</Button>}>
        <Text role="heading" className="-mb-2 font-semibold">Prescribed</Text>
        <View className="gap-2.5">{active.length ? active.map((p) => <Card key={p.id} className="px-4 py-3.5"><View className="flex-row justify-between gap-2.5"><Text className="shrink font-semibold">{`${p.medicine.text} `}<Text className="font-normal">{p.strength}</Text></Text>{p.refills !== undefined && <Text className="text-sm/5.5 text-muted-foreground">{`${p.refills} left`}</Text>}</View><Text className="text-sm/5.5 text-muted-foreground">{p.directions}</Text>{p.status && <Text className="text-sm/5.5 font-medium">{p.status}</Text>}</Card>) : <Text className="text-muted-foreground">Nothing prescribed</Text>}</View>
        <Text role="heading" className="-mb-2 font-semibold">Reported by you</Text>
        <RowCard empty="Nothing reported">{reported.map((m) => <RecordRow key={m.id} icon={CapsuleIcon} name={medicineName(m)} detail={medicineDetail(m)} pending={m.review === "pending"} onWithdraw={onWithdraw && (() => { e.forget(); return onWithdraw(m) })} />)}</RowCard>
        <Said entry={e} />
      </Screen>
      {onAdd && (
        <Sheet open={e.open} onOpenChange={(open) => (open ? e.start() : e.cancel())} title="Add a medicine" bottomInset={bottom} footer={<Button size="lg" onPress={e.submit}>Send for review</Button>}>
          <View className="flex-row items-start gap-2.5">
            <Field className="flex-1" invalid={!!problem("medicine")}><FieldLabel>Medicine</FieldLabel><Input placeholder="Name on the box" autoComplete="off" value={draft.medicine} onChangeText={(medicine) => set({ medicine })} /><FieldError>{problem("medicine") ?? ""}</FieldError></Field>
            <Field className="w-28" invalid={!!problem("dose")}><FieldLabel>{`Dose, ${unit}`}</FieldLabel><Input inputMode="decimal" value={draft.dose} onChangeText={(dose) => set({ dose })} /><FieldError>{problem("dose") ?? ""}</FieldError></Field>
          </View>
          <SegmentedField label="How often" options={HOW_OFTEN} value={draft.frequency} onValueChange={(frequency) => set({ frequency })} />
          <Failed>{e.error}</Failed>
          <Alert>This records what you take. It does not order or change a prescription.</Alert>
        </Sheet>
      )}
    </>
  )
}

export { Medicines, type MedicinesProps }
