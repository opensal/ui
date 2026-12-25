import * as React from "react"
import { View } from "react-native"

import { ROWS, useVitals, type VitalId, type VitalsOptions } from "../../shared/blocks/vitals"
import { BloodPressureIcon, BreathingIcon, OxygenIcon, PulseIcon, TemperatureIcon, WeightIcon } from "../../shared/icons"
import { Status } from "../clinical/status"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Input } from "../ui/field"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Segmented } from "../ui/segmented"
import { Text } from "../ui/text"

const ICON = { pressure: BloodPressureIcon, pulse: PulseIcon, oxygen: OxygenIcon, temperature: TemperatureIcon, breathing: BreathingIcon, weight: WeightIcon }
type VitalsEntryProps = Insets & VitalsOptions & { title?: string; onBack?: () => void; /** Leave out what the clinic doesn't measure. Everything shows by default. */ show?: VitalId[] }

/** An empty box means not measured, never zero. A critical number has to be measured again before it is saved. */
function VitalsEntry({ title = "Vitals", onBack, show, top, bottom, ...options }: VitalsEntryProps) {
  const v = useVitals({ ...options, only: show }), units = { temperature: ["°F", "°C"], weight: ["lb", "kg"] } as const
  return (
    <Screen title={title} onBack={onBack} top={top} bottom={bottom} footer={<>
      {v.critical && <View role="alert" accessibilityLiveRegion="assertive" className="gap-2.5"><Text className="text-destructive"><Text className="font-semibold text-destructive">{v.critical}</Text> Measure it again before you save.</Text><Button variant="secondary" size="lg" personOnly onPress={v.confirm}>Measured twice, it is right</Button></View>}
      {v.problem && <Alert variant="destructive">{v.problem}</Alert>}{v.failed && <Alert variant="destructive" title="Not saved.">{v.failed}</Alert>}{v.done && <Alert variant="success">{v.done}</Alert>}
      <Button size="lg" onPress={v.save}>Save vitals</Button>
    </>}>
      <Card className="px-4 py-0"><View className="-mt-px">
        {ROWS.filter((r) => !show || r.fields.some((f) => show.includes(f.id))).map((r) => {
          const s = v.states[r.id], swap = r.id === "temperature" || r.id === "weight" ? r.id : null, second = swap === "temperature" ? v.celsius : v.kilos
          return (
            <View key={r.id} role="group" aria-label={r.name} className="gap-2 border-t border-border py-3">
              <View className="min-h-7 flex-row items-center gap-2.5"><Icon icon={ICON[r.id]} size={22} color="mutedForeground" /><Text className="flex-1 font-semibold">{r.name}</Text>{s.level ? <Status kind={s.level} className="self-center" /> : s.empty && <Text className="text-sm/5.5 text-muted-foreground">Not measured</Text>}</View>
              <View className="flex-row items-center gap-2.5">{r.fields.map((f, i) => <React.Fragment key={f.id}>{i > 0 && <Text className="text-muted-foreground">/</Text>}<Input aria-label={f.label} inputMode="decimal" className={cn("w-28", s.error && "border-destructive")} value={v.text[f.id]} onChangeText={(t) => v.set(f.id, t)} /></React.Fragment>)}<View className="ml-auto">{swap ? <Segmented answer size="sm" aria-label={`Unit for ${r.name.toLowerCase()}`} options={units[swap].map((u, i) => ({ value: String(i), label: u }))} value={second ? "1" : "0"} onValueChange={(u) => v.swap(swap, u === "1")} /> : <Text className="text-muted-foreground">{r.unit}</Text>}</View></View>
              {s.error && <Text role="alert" className="text-[15px]/5.5 text-destructive">{s.error}</Text>}{s.note && <Text accessibilityLiveRegion="polite" className="text-[15px]/5.5 text-status-pending">{s.note}</Text>}
            </View>
          )
        })}
      </View></Card>
    </Screen>
  )
}

export { VitalsEntry, type VitalsEntryProps }
