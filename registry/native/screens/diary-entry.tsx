import * as React from "react"
import { View } from "react-native"

import type { SaveOptions, SaveResult } from "../../shared/clinical"
import { stepAmount, URGES, type Urge } from "../../shared/specialty/at-home"
import { useSend } from "../../shared/specialty/use-send"
import { ChoiceList } from "../specialty/choice-list"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"

type DiaryEntryScreenProps = Insets & { title?: string; /** "Now, 2:40 AM" */ when: string; /** "Day 2 of 3" */ day?: string; entries?: number; defaultAmount?: number; defaultUrge?: Urge | null; onBack?: () => void; onDrink?: () => void; onSave: (entry: { ml: number; urge: Urge }, options: SaveOptions) => SaveResult | Promise<SaveResult> }

/** One entry in a bladder diary, made for a tired thumb at night. */
function DiaryEntryScreen({ title = "Add to your diary", when, day, entries, defaultAmount = 200, defaultUrge = null, onBack, onDrink, onSave, ...edges }: DiaryEntryScreenProps) {
  const [ml, setMl] = React.useState(defaultAmount), [urge, setUrge] = React.useState<Urge | null>(defaultUrge), [tried, setTried] = React.useState(false), s = useSend()
  const step = (by: number) => { s.changed(); setMl(stepAmount(ml, by)) }
  const save = () => { if (urge === null) return setTried(true); return s.send((o) => onSave({ ml, urge }, o)) }
  return (
    <Screen {...edges} title={title} onBack={onBack} className="grow" footer={<>
      {s.error && <Alert variant="destructive" title="Not saved.">{s.error}</Alert>}{s.sent && <Alert variant="success">Saved in your diary.</Alert>}
      <Button size="lg" onPress={save}>Save</Button>{onDrink && <Button size="lg" variant="secondary" onPress={onDrink}>I had a drink</Button>}
    </>}>
      <Card className="gap-3.5 px-4 py-4.5">
        <View className="flex-row justify-between gap-3"><Text className="shrink font-semibold">How much did you pass?</Text><Text className="text-muted-foreground">{when}</Text></View>
        <View className="flex-row items-center justify-between gap-3">
          <Button variant="secondary" size="icon" aria-label="25 mL less" className="size-13" onPress={() => step(-25)}><Text className="text-[26px]/5 font-semibold">−</Text></Button>
          <View className="min-w-0 shrink flex-row items-end gap-3.5">
            <View aria-hidden className="h-39 w-21 min-w-10 shrink justify-end overflow-hidden rounded-t-[6px] rounded-b-[22px] border-2 border-t-0 border-input"><View className="w-full border-t-2 border-status-pending-border bg-status-pending-surface" style={{ height: Math.min(150, ml * 0.3) }} /></View>
            <View className="shrink-0" accessible role="status" accessibilityLiveRegion="polite" aria-label={`${ml} milliliters`}><Text className="text-[40px]/11.5 font-semibold tracking-[-1px] tabular-nums">{ml}</Text><Text className="text-muted-foreground">mL</Text></View>
          </View>
          <Button variant="secondary" size="icon" aria-label="25 mL more" className="size-13" onPress={() => step(25)}><Text className="text-[26px]/5 font-semibold">+</Text></Button>
        </View>
      </Card>
      <View className="gap-2"><Text className="px-1 pt-1.5 font-semibold">Was there a sudden urge?</Text><ChoiceList aria-label="Was there a sudden urge?" columns={2} options={URGES} value={urge} onValueChange={(v) => { s.changed(); setUrge(v) }} />{tried && urge === null && <Text role="alert" className="px-1 text-destructive">Choose one, even if it is No.</Text>}</View>
      <View className="mt-auto flex-row justify-between gap-3 px-1">{day && <Text className="text-muted-foreground">{day}</Text>}{entries !== undefined && <Text className="text-muted-foreground">{entries} {entries === 1 ? "entry" : "entries"} so far today</Text>}</View>
    </Screen>
  )
}

export { DiaryEntryScreen, type DiaryEntryScreenProps }
