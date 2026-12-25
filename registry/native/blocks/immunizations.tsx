import * as React from "react"
import { View } from "react-native"

import { ARMS, NOT_GIVEN, useVaccineEntry, VACCINE_KINDS, vaccineCode, vaccineDate, vaccineDetail, type Immunization, type NewImmunization } from "../../shared/blocks/care"
import type { Coded, SaveOptions, SaveResult } from "../../shared/clinical"
import { today as todayHere, type PlainDate } from "../../shared/dates"
import { CloseIcon, PlusIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { Tag } from "../clinical/tag"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Sheet } from "../ui/dialog"
import { Field, FieldError, FieldLabel, Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { SegmentedField } from "../ui/segmented"
import { Select } from "../ui/select"
import { Text } from "../ui/text"
import { Failed, RowCard, Said } from "./record-list"

type ImmunizationsProps = Insets & { records: Immunization[]; vaccines?: Coded[]; onAdd?: (record: NewImmunization, options: SaveOptions) => SaveResult | Promise<SaveResult>; today?: PlainDate; title?: string; onBack?: () => void }

/** Given here, given elsewhere, or not given and why. An expired vial can't be recorded as given. */
function Immunizations({ records, vaccines = [], onAdd, today = todayHere(), title = "Immunizations", onBack, top, bottom = 0 }: ImmunizationsProps) {
  const e = useVaccineEntry({ records, vaccines, today, onAdd: onAdd ?? (() => ({ error: "" })) }), { draft: d, set, problem } = e
  return (
    <>
      <Screen title={title} onBack={onBack} top={top} bottom={bottom} footer={onAdd && <Button variant="secondary" size="lg" onPress={e.start}><Icon icon={PlusIcon} size={20} />Record a vaccine</Button>}>
        <RowCard empty="None recorded. Ask, because this does not mean none were given.">{records.map((r) => <View key={r.id} className="flex-row items-start gap-3 border-t border-border py-3"><View className="min-w-0 flex-1"><Text className="font-semibold">{r.vaccine.text}</Text><Text className="text-sm/5 text-muted-foreground">{[vaccineDate(r.date), vaccineCode(r.vaccine)].filter(Boolean).join(", ")}</Text><Text className="text-sm/5 text-muted-foreground">{r.lot && <>Lot <Text className="font-mono text-sm/5 text-muted-foreground">{r.lot}</Text></>}{vaccineDetail(r)}</Text></View>{r.status === "given" ? <Status kind="normal">Given</Status> : r.status === "pending" ? <Status kind="pending" /> : <Tag tone="outline" icon={CloseIcon}>Not given</Tag>}</View>)}</RowCard>
        <Said entry={e} />
      </Screen>
      {onAdd && (
        <Sheet open={e.open} onOpenChange={(open) => (open ? e.start() : e.cancel())} title="Record a vaccine" bottomInset={bottom} footer={<Button size="lg" onPress={e.submit}>{d.kind === "elsewhere" ? "Send for review" : "Save"}</Button>}>
          <SegmentedField label="What happened" options={VACCINE_KINDS} value={d.kind} onValueChange={(kind) => set({ kind })} />
          <Field><FieldLabel>Vaccine</FieldLabel><Select placeholder="Choose a vaccine" bottomInset={bottom} options={vaccines.map((v) => ({ value: v.text, label: v.text }))} value={d.vaccine} onValueChange={(vaccine) => set({ vaccine })} /></Field>
          {d.kind === "here" && <><View className="flex-row items-start gap-2.5"><Field className="flex-1" invalid={!!problem("lot")}><FieldLabel>Lot number</FieldLabel><Input className="font-mono" placeholder="On the vial" autoCapitalize="characters" autoCorrect={false} value={d.lot} onChangeText={(lot) => set({ lot })} /><FieldError>{problem("lot") ?? ""}</FieldError></Field><Field className="flex-1" invalid={!!problem("expiry")}><FieldLabel>Expiry</FieldLabel><Input placeholder="MM/YYYY" value={d.expiry} onChangeText={(expiry) => set({ expiry })} /><FieldError>{problem("expiry") ?? ""}</FieldError></Field></View><SegmentedField label="Arm" options={ARMS} value={d.arm} onValueChange={(arm) => set({ arm })} /></>}
          {d.kind === "elsewhere" && <><Field><FieldLabel>Where, if known</FieldLabel><Input placeholder="Pharmacy or clinic" value={d.place} onChangeText={(place) => set({ place })} /></Field><Field invalid={!!problem("when")}><FieldLabel>When</FieldLabel><Input placeholder="Month and year, or just the year" value={d.when} onChangeText={(when) => set({ when })} /><FieldError>{problem("when") ?? ""}</FieldError></Field></>}
          {d.kind === "not_given" && <Field><FieldLabel>Why not</FieldLabel><Select placeholder="Choose why" bottomInset={bottom} options={NOT_GIVEN} value={d.reason} onValueChange={(reason) => set({ reason })} /></Field>}
          {e.warning && <Alert variant="destructive">{e.warning}</Alert>}<Failed>{e.error}</Failed>
        </Sheet>
      )}
    </>
  )
}

export { Immunizations, type ImmunizationsProps }
