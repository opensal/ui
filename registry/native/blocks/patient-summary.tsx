import * as React from "react"
import { Pressable, View } from "react-native"
import { Svg } from "react-native-svg"

import { glanceScene, type Level } from "../../shared/charts/range-plot"
import type { Allergy, Patient } from "../../shared/clinical"
import { ageOn, today as todayHere, type PlainDate } from "../../shared/dates"
import { AllergyIcon, ChevronRightIcon, type IconShape } from "../../shared/icons"
import { Marks } from "../charts/chart"
import { Status } from "../clinical/status"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"

type UrgentResult = { name: string; value: string; unit: string; /** "Today, 9:10 AM" */ when: string; level: Level; range: { low: number; high: number }; /** Oldest first, this one last. */ history: number[]; onReview: () => void }
type VitalTile = { name: string; value: string; icon: IconShape; level?: Level; /** Says how old it is: "Stale, 3 h old". */ stale?: string }
type PatientSummaryProps = Insets & { patient: Patient; urgent?: UrgentResult | null; allergies: Allergy[]; onAllergies?: () => void; vitals?: VitalTile[]; bar?: React.ReactNode; today?: PlainDate; children?: React.ReactNode }

/** What matters first: a result to act on, then allergies, then the latest vitals. */
function PatientSummary({ patient, urgent, allergies, onAllergies, vitals = [], bar, today = todayHere(), top, bottom, children }: PatientSummaryProps) {
  const theme = useTheme(), age = patient.birthDate ? ageOn(patient.birthDate, today) : null, accepted = allergies.filter((a) => a.review !== "pending"), waiting = allergies.length - accepted.length, scene = urgent && glanceScene({ values: urgent.history, range: urgent.range, level: urgent.level })
  const names = [...accepted, ...allergies.filter((a) => a.review === "pending")].map((a, i) => (i ? a.substance.text.toLowerCase() : a.substance.text))
  return (
    <Screen title={patient.name} top={top} bottom={bottom} bar={bar} className="gap-3 pb-3" subtitle={<Text className="text-sm/5 text-muted-foreground">{[patient.sex, age !== null && `${age} ${age === 1 ? "year" : "years"}`].filter(Boolean).join(", ")}{patient.recordNumber && <>. <Text className="font-mono text-sm/5 text-muted-foreground">{patient.recordNumber}</Text></>}</Text>}>
      {urgent && scene && (
        <Card role="group" aria-label={`${urgent.level === "critical" ? "Critical result" : "New result"}`} className="gap-2.5 p-3.5">
          <View className="flex-row items-center justify-between"><Status kind={urgent.level} /><Text className="text-sm/5.5 text-muted-foreground">{urgent.when}</Text></View>
          <View className="flex-row items-baseline gap-2"><Text className="font-semibold">{urgent.name}</Text><Text className={cn("text-[26px]/7.5 font-semibold tabular-nums", urgent.level === "critical" && "text-destructive")}>{urgent.value}</Text><Text className="text-muted-foreground">{urgent.unit}</Text></View>
          <View accessible role="img" aria-label={`${urgent.name}, now ${urgent.value}. The range is ${urgent.range.low} to ${urgent.range.high}`} style={{ width: "100%", aspectRatio: 3.28 }}><Svg width="100%" height="100%" viewBox="0 0 328 100"><Marks marks={scene.marks} theme={theme} /></Svg></View>
          <Button size="lg" onPress={urgent.onReview}>Review result</Button>
        </Card>
      )}
      <Card className="px-3.5 py-0.5">
        <Pressable role="button" aria-label={`Allergies: ${names.join(", ") || "none recorded"}${waiting ? `, ${waiting} pending review` : ""}`} disabled={!onAllergies} onPress={onAllergies} className="min-h-12.5 flex-row items-center gap-2.5">
          <Icon icon={AllergyIcon} size={22} />
          <Text className="flex-1 text-[15px]/5.5">{names.length ? <><Text className="text-[15px]/5.5 font-semibold">{names[0]}</Text>{names.length > 1 && `, ${names.slice(1).join(", ")}`}</> : "No allergies recorded"}</Text>
          {waiting > 0 && <Status kind="pending" className="self-center">{`${waiting} pending`}</Status>}
          {onAllergies && <Icon icon={ChevronRightIcon} />}
        </Pressable>
      </Card>
      {vitals.length > 0 && (
        <Card role="group" aria-label="Vitals" className="flex-row flex-wrap p-0">
          {vitals.map((v, i) => (
            <View key={v.name} accessible aria-label={`${v.name} ${v.value}. ${v.stale ?? v.level ?? ""}`} className={cn("w-1/2 items-start gap-1 border-border px-3.5 py-3", i % 2 === 0 && "border-r", i < vitals.length - (vitals.length % 2 || 2) && "border-b")}>
              <View className="flex-row items-center gap-1.5"><Icon icon={v.icon} color="mutedForeground" /><Text className="text-sm/5 text-muted-foreground">{v.name}</Text></View>
              <Text className={cn("text-xl/6.5 font-semibold tabular-nums", v.stale && "text-muted-foreground")}>{v.value}</Text>
              {v.stale ? <Status kind="stale">{v.stale}</Status> : v.level && <Status kind={v.level} />}
            </View>
          ))}
        </Card>
      )}
      {children}
    </Screen>
  )
}

export { PatientSummary, type PatientSummaryProps, type UrgentResult, type VitalTile }
