import * as React from "react"
import { View } from "react-native"

import type { SaveOptions, SaveResult } from "../../shared/clinical"
import { PhoneIcon } from "../../shared/icons"
import { PAIN_SCORES, painWord } from "../../shared/specialty/at-home"
import { useSend } from "../../shared/specialty/use-send"
import { CallBox } from "../specialty/call-box"
import { cn } from "../lib/utils"
import { Alert } from "../ui/alert"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Checkbox } from "../ui/checkbox"
import { Icon } from "../ui/icon"
import { Screen, type Insets } from "../ui/screen"
import { Text } from "../ui/text"

type RecoveryTask = { id: string; text: string; detail?: string; done?: boolean }
type RecoveryScreenProps = Insets & {
  /** "Day 2 at home" */
  title: string
  tasks: RecoveryTask[]
  defaultPain?: number | null
  /** When to call, in your clinic's words. It ends the sentence "Call us right away if". */
  warning: string
  onBack?: () => void
  onTask: (task: RecoveryTask, done: boolean) => void
  onCall: () => void
  onSend: (day: { pain: number }, options: SaveOptions) => SaveResult | Promise<SaveResult>
}

/** A day at home after an operation: pain, what to do, and when to call. */
function RecoveryScreen({ title, tasks, defaultPain = null, warning, onBack, onTask, onCall, onSend, ...edges }: RecoveryScreenProps) {
  const [pain, setPain] = React.useState<number | null>(defaultPain), [tried, setTried] = React.useState(false), s = useSend()
  const send = () => { if (pain === null) return setTried(true); return s.send((o) => onSend({ pain }, o)) }
  return (
    <Screen {...edges} title={title} onBack={onBack} footer={<>
      {s.error && <Alert variant="destructive" title="Not sent.">{s.error}</Alert>}{s.sent && <Alert variant="success">Sent to your nurse.</Alert>}{tried && pain === null && <Text role="alert" className="text-destructive">Choose how much it hurts first.</Text>}
      <Button size="lg" onPress={send}>Send to my nurse</Button><Button size="lg" variant="secondary" onPress={onCall}><Icon icon={PhoneIcon} size={20} />Call the ward</Button>
    </>}>
      <Card className="gap-3 p-4">
        <View className="flex-row items-end justify-between gap-3"><Text className="font-semibold">Pain right now</Text>{pain !== null && <Text className="text-muted-foreground"><Text className="text-[26px]/5.5 font-semibold tabular-nums">{pain}</Text> {painWord(pain)}</Text>}</View>
        <View role="radiogroup" aria-label="Pain from 0 to 10" className="gap-1.5">{[PAIN_SCORES.slice(0, 6), PAIN_SCORES.slice(6)].map((row, r) => <View key={r} className="flex-row gap-1.5">{row.map((n) => <Button key={n} role="radio" aria-checked={pain === n} aria-label={`${n}, ${painWord(n)}`} variant={pain === n ? "default" : "secondary"} className="h-11 flex-1 px-0" onPress={() => { s.changed(); setPain(n) }}><Text className={cn("text-base/5.5 font-semibold tabular-nums", pain === n && "text-primary-foreground")}>{n}</Text></Button>)}{r === 1 && <View className="flex-1 border border-transparent" />}</View>)}</View>
      </Card>
      <Card className="px-4 pt-3.5 pb-1"><Text role="heading" className="pb-2.5 font-semibold">Today</Text>
        {tasks.map((t) => <View key={t.id} className="min-h-13.25 flex-row items-center gap-3 border-t border-border"><Checkbox aria-label={t.text} checked={!!t.done} onCheckedChange={(done) => onTask(t, done)} /><View className="flex-1"><Text>{t.text}</Text>{t.detail && <Text className="text-sm/5 text-muted-foreground">{t.detail}</Text>}</View></View>)}
      </Card>
      <CallBox>{warning}</CallBox>
    </Screen>
  )
}

export { RecoveryScreen, type RecoveryScreenProps, type RecoveryTask }
