import * as React from "react"
import { View } from "react-native"

import { formatLong, type PlainDate } from "../../shared/dates"
import { dayOfCycle, FLOW_HEIGHT, FLOWS, weekOf, type Cycle, type CycleSymptom, type Flow, type SaveCycleDay } from "../../shared/specialty/cycles"
import { useSend } from "../../shared/specialty/use-send"
import { CallBox } from "../specialty/call-box"
import { ChoiceList } from "../specialty/choice-list"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"
import { Toggle } from "../ui/toggle"

type CycleEntryScreenProps = Insets & {
  title?: string
  today: PlainDate
  /** The cycle she is in, with what she wrote down before today. */
  cycle: Cycle
  symptoms: CycleSymptom[]
  defaultFlow?: Flow | null
  defaultSymptoms?: string[]
  /** When to call, in your clinic's words. It ends the sentence "Call us right away if". */
  warning: string
  onBack?: () => void
  onCall: () => void
  onSave: SaveCycleDay
}

/** One day of a cycle. It asks, it saves, and it predicts nothing. */
function CycleEntryScreen({ title = "Your cycle", today, cycle, symptoms, defaultFlow = null, defaultSymptoms = [], warning, onBack, onCall, onSave, ...edges }: CycleEntryScreenProps) {
  const [flow, setFlow] = React.useState<Flow | null>(defaultFlow), [on, setOn] = React.useState(defaultSymptoms), [tried, setTried] = React.useState(false), s = useSend()
  const flowOn = (d: PlainDate) => (d === today ? flow : cycle.days.find((x) => x.day === dayOfCycle(cycle, d))?.flow) ?? null
  const save = () => { if (!flow) return setTried(true); return s.send((o) => onSave({ flow, symptoms: on }, o)) }
  return (
    <Screen {...edges} title={title} onBack={onBack} footer={<>{s.error && <Alert variant="destructive" title="Not saved.">{s.error}</Alert>}{s.sent && <Alert variant="success">Saved for today.</Alert>}<Button size="lg" onPress={save}>Save today</Button></>}>
      <Card className="gap-2 px-2.5 pt-3.5 pb-2.5">
        <View className="flex-row justify-between gap-3 px-1.5"><Text className="shrink font-semibold">{formatLong(today).split(" ").slice(0, 3).join(" ")}</Text><Text className="text-muted-foreground">Day {dayOfCycle(cycle, today)}</Text></View>
        <View className="flex-row">{weekOf(today).map((d) => {
          const now = d === today, f = flowOn(d), day = formatLong(d).split(" ")
          return (
            <View key={d} accessible aria-label={`${day.slice(0, 3).join(" ")}${d > today ? "" : `, ${f ?? "nothing written down"}`}`} className={cn("flex-1 items-center gap-1.5 rounded-inset py-2", now && "bg-accent")}>
              <View className="h-8 justify-end"><View className={cn("w-5 rounded-check", f ? "bg-accent-foreground" : "bg-muted")} style={{ height: f ? FLOW_HEIGHT[f] : 5 }} /></View>
              <Text className={cn("font-semibold tabular-nums", now && "text-accent-foreground")}>{Number(d.slice(8))}</Text><Text className={cn("text-[13px]/4.5 text-muted-foreground", now && "text-accent-foreground")}>{day[0][0]}</Text>
            </View>
          )
        })}</View>
      </Card>
      <View className="gap-2"><Text className="px-1 font-semibold">How heavy is it today?</Text><ChoiceList aria-label="How heavy is it today?" columns={2} options={FLOWS} value={flow} onValueChange={(v) => { s.changed(); setFlow(v) }} />{tried && !flow && <Text role="alert" className="px-1 text-destructive">Choose how heavy it is first.</Text>}</View>
      {symptoms.length > 0 && <View className="gap-2"><Text className="px-1 font-semibold">Anything else?</Text><View role="group" aria-label="Anything else?" className="flex-row flex-wrap gap-2">{symptoms.map((x) => <Toggle key={x.id} tick pressed={on.includes(x.id)} onPressedChange={(p) => { s.changed(); setOn((l) => (p ? [...l, x.id] : l.filter((y) => y !== x.id))) }}>{x.label}</Toggle>)}</View></View>}
      <CallBox onCall={onCall}>{warning}</CallBox>
    </Screen>
  )
}

export { CycleEntryScreen, type CycleEntryScreenProps }
