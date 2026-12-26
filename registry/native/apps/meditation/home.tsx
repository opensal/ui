import * as React from "react"
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native"

import { DayIcon, HeadphonesIcon, LeafIcon, NightIcon, PlayIcon, TargetIcon } from "../../../shared/app-icons"
import { cn } from "../../lib/utils"
import { Enter } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { Heading, Panel, Range, RoundButton } from "../parts"
import { Pond } from "./pond"

const NEEDS = {
  calm: { name: "Calm", icon: LeafIcon, on: "bg-teal-solid", off: "bg-teal-surface", text: "text-teal-foreground", ink: "tealForeground" }, focus: { name: "Focus", icon: TargetIcon, on: "bg-blue-solid", off: "bg-blue-surface", text: "text-blue-foreground", ink: "blueForeground" },
  sleep: { name: "Sleep", icon: NightIcon, on: "bg-violet-solid", off: "bg-violet-surface", text: "text-violet-foreground", ink: "violetForeground" }, lift: { name: "Lift", icon: DayIcon, on: "bg-amber-solid", off: "bg-amber-surface", text: "text-amber-foreground", ink: "amberForeground" },
} as const
export type Need = keyof typeof NEEDS
type MeditationHomeScreenProps = Insets & {
  greeting: string
  subtitle?: string
  /** The session for each need. */
  sessions: Record<Need, { title: string; detail: string }>
  defaultNeed?: Need
  defaultMinutes?: number
  onStart: (need: Need, minutes: number) => void
  onSounds?: () => void
  bar?: React.ReactNode
}

/** One question, one session. Say what you need and how long you have, and it is ready to start. */
function MeditationHomeScreen({ greeting, subtitle = "Take a seat by the water", sessions, defaultNeed = "calm", defaultMinutes = 10, onStart, onSounds, bar, top = 0 }: MeditationHomeScreenProps) {
  const { width } = useWindowDimensions(), [need, setNeed] = React.useState(defaultNeed), [minutes, setMinutes] = React.useState(defaultMinutes), session = sessions[need]
  return (
    <View className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow">
        <View className="h-100 overflow-hidden rounded-b-[32px] bg-pond">
          <Pond width={width} height={400} />
          <View className="absolute inset-x-5 flex-row items-center" style={{ top: top + 5 }}><View className="min-w-0 flex-1"><Text role="heading" className="text-2xl/7 font-bold tracking-[-0.5px] text-primary-foreground">{greeting}</Text><Text className="text-sm/5 text-pond-mist">{subtitle}</Text></View>{onSounds && <RoundButton icon={HeadphonesIcon} label="Sounds" onPress={onSounds} className="bg-primary-foreground" color="pondInk" />}</View>
          <View className="absolute inset-x-5 bottom-5.5"><Text role="heading" aria-level={2} className="text-center text-3xl/8.75 font-bold tracking-[-0.8px] text-primary-foreground">{session.title}</Text><Text className="mt-1 mb-4 text-center text-pond-mist">{session.detail}</Text><Pressable role="button" onPress={() => onStart(need, minutes)} className="h-12.5 flex-row items-center justify-center gap-2 rounded-full bg-primary-foreground pr-6 pl-5 active:opacity-80"><Icon icon={PlayIcon} size={20} strokeWidth={2} color="pondInk" /><Text className="text-base/5 font-semibold text-pond-ink">Start, {minutes} minutes</Text></Pressable></View>
        </View>
        <View className="gap-3.5 px-4 pt-4 pb-2.5">
          <View><Heading className="px-1 pb-2.5">What do you need right now?</Heading><View role="radiogroup" aria-label="What do you need right now?" className="flex-row gap-2">{(Object.keys(NEEDS) as Need[]).map((k, i) => { const n = NEEDS[k], on = k === need; return <Enter key={k} delay={i * 60} className="min-w-0 flex-1"><Pressable role="radio" aria-checked={on} aria-label={n.name} onPress={() => setNeed(k)} className={cn("items-center gap-1.5 rounded-[24px] px-1 py-3 active:opacity-80", on ? n.on : n.off)}><Icon icon={n.icon} size={26} color={on ? "primaryForeground" : n.ink} /><Text className={cn("text-[15px]/5.5 font-semibold", on ? "text-primary-foreground" : n.text)}>{n.name}</Text></Pressable></Enter> })}</View></View>
          <Panel className="px-4 pt-3.5 pb-4"><View className="flex-row items-baseline justify-between"><Heading>How long do you have?</Heading><Text className="font-semibold tabular-nums">{minutes} min</Text></View><Range aria-label="Minutes" value={minutes} min={3} max={30} onValueChange={setMinutes} format={(m) => `${m} minutes`} className="mt-1.5 h-11" track="bg-teal-surface" fill="bg-teal" thumb="border-teal" /></Panel>
          <Text className="text-center text-sm/5 text-muted-foreground">Even three minutes is worth it.</Text>
        </View>
      </ScrollView>
      {bar}
    </View>
  )
}

export { MeditationHomeScreen, type MeditationHomeScreenProps }
