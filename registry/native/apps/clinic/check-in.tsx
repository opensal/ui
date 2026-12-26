import * as React from "react"
import { View } from "react-native"
import { Svg } from "react-native-svg"

import { ChatIcon, LocationIcon, MedicinesIcon, UserCircleIcon } from "../../../shared/app-icons"
import type { IconShape } from "../../../shared/icons"
import { Line } from "../../motion/line"
import { Enter, Glide, Loop } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Picks } from "../parts"

export type CheckInFact = { name: string; value: string }
type ClinicCheckInScreenProps = Insets & {
  when: string
  clinician: string
  details: CheckInFact[]
  health: CheckInFact[]
  topics: string[]
  /** Send the answers. Nothing is sent before the last step. */
  onSend: (topics: string[]) => void
  onChangeDetails: () => void
  onUpdateHealth: () => void
  onWriteTopic: () => void
  onDone: () => void
  onBack?: () => void
  arrive: string
  place: { name: string; detail: string }
}

/** Check in from home, one question to a card. Every card has a way to say it is wrong. */
function ClinicCheckInScreen({ when, clinician, details, health, topics, onSend, onChangeDetails, onUpdateHealth, onWriteTopic, onDone, onBack, arrive, place, ...edges }: ClinicCheckInScreenProps) {
  const [at, setAt] = React.useState(0), [picked, setPicked] = React.useState<string[]>([]), done = at > 2
  const cards: { title: string; icon: IconShape; body: React.ReactNode; yes: string; other: string; onOther: () => void }[] = [
    { title: "Is this still you?", icon: UserCircleIcon, body: <Facts facts={details} />, yes: "Yes, all correct", other: "Change something", onOther: onChangeDetails },
    { title: "Anything changed?", icon: MedicinesIcon, body: <Facts facts={health} />, yes: "Nothing changed", other: "Update my list", onOther: onUpdateHealth },
    { title: "What would you like to talk about?", icon: ChatIcon, body: <Picks aria-label="What would you like to talk about?" className="pt-1.5" options={topics} value={picked} onValueChange={setPicked} on={["bg-blue-solid", "text-primary-foreground"]} off={["bg-blue-surface", "text-blue-foreground"]} itemClassName="h-11.5" textClassName="text-base/5.5" />, yes: picked.length ? `Send to ${clinician}` : "Skip this", other: "Write it myself", onOther: onWriteTopic },
  ]
  return (
    <AppScreen {...edges} hue="blue" title={done ? "All done" : "Check in"} subtitle={when} onBack={onBack} hero={
      <View role="img" aria-label={`Step ${Math.min(3, at + 1)} of 3`} className="mt-3.5 flex-row gap-1.5">{cards.map((_, i) => <View key={i} className="h-2.5 flex-1 overflow-hidden rounded-full bg-blue-soft"><Glide className="h-2.5 rounded-full bg-blue" style={{ width: i < at ? "100%" : "0%" }} /></View>)}</View>
    } footer={done ? <><Button size="lg" onPress={onDone}>Done</Button><Button size="lg" variant="secondary" onPress={() => setAt(0)}>Change my answers</Button></> : <><Button size="lg" onPress={() => { if (at === 2) onSend(picked); setAt(at + 1) }}>{cards[at].yes}</Button><Button size="lg" variant="secondary" onPress={cards[at].onOther}>{cards[at].other}</Button></>}>
      <View className="mt-3.5 min-h-95 grow">
        {!done && cards.map((c, i) => ({ ...c, i, far: i - at })).reverse().map(({ title, icon, body, i, far }) => (
          <Glide key={i} ms={550} aria-hidden={far !== 0} pointerEvents={far === 0 ? "auto" : "none"} importantForAccessibility={far === 0 ? "auto" : "no-hide-descendants"} className="absolute inset-x-0 top-0 h-88 rounded-[32px] border border-border bg-card p-5" style={{ transformOrigin: "bottom", opacity: far < 0 ? 0 : 1, transform: far < 0 ? [{ translateX: -420 }, { rotate: "-10deg" }] : [{ translateY: far * 14 }, { scale: 1 - far * 0.05 }] }}>
            <View className="size-14 items-center justify-center rounded-full bg-blue-surface"><Icon icon={icon} size={28} color="blueForeground" /></View><Text role="heading" aria-level={2} className="mt-3 mb-2.5 text-[25px]/7.5 font-bold tracking-[-0.6px]">{title}</Text><Glide ms={300} style={{ opacity: far === 0 ? 1 : 0 }}>{body}</Glide>
          </Glide>))}
        {done && <Enter how="pop" role="status" className="pt-1.5">
          <View className="size-37.5 items-center justify-center self-center"><Loop name="halo" className="absolute size-30 rounded-full bg-green" /><View className="size-30 items-center justify-center rounded-full bg-green-solid"><Svg width={64} height={64} viewBox="0 0 24 24" aria-hidden><Line d="M5 13L10 18L19 7" color="primaryForeground" width={2.6} ms={600} delay={250} /></Svg></View></View>
          <Text role="heading" aria-level={2} className="text-center text-[32px]/9.25 font-bold tracking-[-1px]">You are checked in</Text><Text className="mt-1.5 text-center text-lg/6.25 text-muted-foreground">{arrive}</Text>
          <View className="mt-5 flex-row items-center gap-3 rounded-[24px] border border-border bg-card px-4 py-3.5"><Icon icon={LocationIcon} size={26} color="blueForeground" /><View className="min-w-0 flex-1"><Text className="font-semibold">{place.name}</Text><Text className="text-sm/5.5 text-muted-foreground">{place.detail}</Text></View></View>
        </Enter>}
      </View>
    </AppScreen>
  )
}

function Facts({ facts }: { facts: CheckInFact[] }) {
  return facts.map((f) => <View key={f.name} className="min-h-11.25 flex-row items-center justify-between gap-3 border-t border-border"><Text className="text-muted-foreground">{f.name}</Text><Text className="shrink text-right font-semibold">{f.value}</Text></View>)
}

export { ClinicCheckInScreen, type ClinicCheckInScreenProps }
