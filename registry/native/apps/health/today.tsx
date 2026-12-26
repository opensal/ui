import * as React from "react"
import { Pressable, View } from "react-native"
import { Path, Pattern, Rect, Svg } from "react-native-svg"

import { DropletIcon, HeartPulseIcon, NightIcon, RunningShoesIcon } from "../../../shared/app-icons"
import { BellIcon, PlusIcon, TabletIcon, type IconShape } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Line } from "../../motion/line"
import { Enter, Glide, Loop, useEntrance } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, BigNumber, Choices, HUES, RoundButton, TickMark, type Hue } from "../parts"

export type DayKind = "sleep" | "walk" | "meal" | "medicine"
/** Something that took time today. Hours run from 0 at midnight to 24. */
export type DayEvent = { kind: DayKind; start: number; hours: number }
export type SleepStage = "light" | "dream" | "deep"
type HealthTodayScreenProps = Insets & {
  greeting: string
  date: string
  /** The hour now, from 0 to 24. */
  now: number
  events: DayEvent[]
  /** One plain sentence about the whole day, and one for each kind you can look at alone. */
  summary: { all: string } & Partial<Record<DayKind, string>>
  /** This week as parts of the goal, from 0 to 1. Today is the last. */
  steps: { count: number; week: number[] }
  sleep: { minutes: number; stages: { stage: SleepStage; share: number }[] }
  restingHeart: number
  water: { glasses: number; goal: number }
  onWater: (glasses: number) => void
  medicine?: { name: string; detail: string; taken: boolean; onTake: (taken: boolean) => void }
  onAlerts?: () => void
  onOpen?: (what: "steps" | "sleep" | "heart") => void
  bar?: React.ReactNode
}
const KIND: Record<DayKind, Hue> = { sleep: "violet", walk: "green", meal: "amber", medicine: "teal" }
const NAME = { all: "All", sleep: "Sleep", walk: "Walks", meal: "Meals", medicine: "Medicine" } as const
const STAGE = { light: ["bg-violet-mid", 16], dream: ["bg-violet", 25], deep: ["bg-violet-deep", 34] } as const
const HEARTBEAT = "M0 22H26L31 15L36 22H46L50 6L57 34L62 18L66 22H96L101 15L106 22H116L120 6L127 34L132 18L136 22H162"

/** The whole day at a glance: what filled it so far, then steps, sleep, heart and water. */
function HealthTodayScreen({ greeting, date, now, events, summary, steps, sleep, restingHeart, water, onWater, medicine, onAlerts, onOpen, bar, ...edges }: HealthTodayScreenProps) {
  const { on, count, part } = useEntrance(), [look, setLook] = React.useState<DayKind | "all">("all"), slept = Math.round(sleep.minutes * part)
  const shown = (["all", "sleep", "walk", "meal", "medicine"] as const).filter((k) => summary[k])
  const pct = (hours: number): `${number}%` => `${(hours / 24) * 100}%`
  return (
    <AppScreen {...edges} hue="blue" title={greeting} subtitle={date} aside={onAlerts && <RoundButton icon={BellIcon} label="Alerts" onPress={onAlerts} />} bar={bar} hero={<>
      <View role="img" aria-label="Your day so far, from midnight to now" className="mt-4 h-12 overflow-hidden rounded-full bg-card">
        {events.map((e, i) => <Glide key={i} delay={i * 90} className={cn("absolute top-0 h-12 justify-center overflow-hidden", HUES[KIND[e.kind]].bg, e.start === 0 ? "rounded-r-full pl-4" : "rounded-[8px]")} style={{ left: pct(e.start), width: on ? pct(e.hours) : 0, opacity: look === "all" || look === e.kind ? 1 : 0.18 }}>{e.kind === "sleep" && <Icon icon={NightIcon} size={22} color="primaryForeground" />}</Glide>)}
        <StillToCome from={pct(now)} />
        <Glide className="absolute top-1 h-10 w-1 rounded-full bg-foreground" style={{ left: on ? pct(now) : 0 }} />
      </View>
      <View aria-hidden className="mt-1.5 h-4.5">{(["12 am", "6", "Noon", "6", "12"] as const).map((h, i) => <View key={i} className={cn("absolute w-15", i === 0 ? "left-0" : i === 4 ? "right-0 items-end" : "-ml-7.5 items-center")} style={i > 0 && i < 4 ? { left: `${i * 25}%` } : undefined}><Text className="text-[13px]/4.5 text-blue-foreground">{h}</Text></View>)}</View>
      <Text role="status" className="mt-3 min-h-12 text-lg/6 font-semibold">{summary[look]}</Text>
      <Choices aria-label="Show on your day" className="mt-2.5" options={shown.map((k) => ({ value: k, label: NAME[k] }))} value={look} onValueChange={setLook} />
    </>}>
      <View className="gap-2.5">
        <View className="flex-row gap-2.5">
        <Tile hue="green" icon={RunningShoesIcon} label="Steps" onPress={onOpen && (() => onOpen("steps"))} value={<BigNumber>{count(steps.count)}</BigNumber>}><View aria-hidden className="flex-row gap-1">{steps.week.map((w, i) => <View key={i} className="h-8.5 flex-1 justify-end overflow-hidden rounded-[8px] bg-green-soft"><Glide delay={i * 50} className="w-full rounded-[8px] bg-green" style={{ height: on ? `${Math.min(100, w * 100)}%` : "0%" }} /></View>)}</View></Tile>
        <Tile hue="violet" icon={NightIcon} label="Sleep" onPress={onOpen && (() => onOpen("sleep"))} value={<BigNumber>{Math.floor(slept / 60)}<Text className="text-sm/5 font-medium tracking-[0px]"> h </Text>{slept % 60}<Text className="text-sm/5 font-medium tracking-[0px]"> min</Text></BigNumber>}><View aria-hidden className="h-8.5 flex-row items-end gap-0.5">{sleep.stages.map((s, i) => <Glide key={i} delay={i * 60} className={cn("rounded-[6px]", STAGE[s.stage][0])} style={{ flexGrow: s.share, flexBasis: 0, height: on ? STAGE[s.stage][1] : 4 }} />)}</View></Tile>
        </View>
        <View className="flex-row gap-2.5">
        <Tile hue="rose" icon={HeartPulseIcon} beat label="Resting heart" onPress={onOpen && (() => onOpen("heart"))} value={<BigNumber unit="bpm">{count(restingHeart)}</BigNumber>}><Svg viewBox="0 0 142 40" preserveAspectRatio="xMinYMid meet" width="100%" height={34} aria-hidden style={{ overflow: "visible" }}><Line d={HEARTBEAT} color="rose" width={2.5} part={on ? 1 : 0} /></Svg></Tile>
        <Tile hue="blue" icon={DropletIcon} label="Water" name={`Water, ${water.glasses} of ${water.goal} glasses. Add one`} onPress={() => onWater(water.glasses < water.goal ? water.glasses + 1 : 0)} mark={<View className="ml-auto size-6.5 items-center justify-center rounded-full bg-blue"><Icon icon={PlusIcon} size={16} strokeWidth={2.2} color="primaryForeground" /></View>} value={<BigNumber unit={`of ${water.goal} glasses`}>{water.glasses}</BigNumber>}><View aria-hidden className="flex-row gap-0.75">{Array.from({ length: water.goal }, (_, i) => <View key={i} className="h-8.5 flex-1 justify-end overflow-hidden rounded-t-[5px] rounded-b-[9px] border-2 border-blue bg-blue-surface"><Glide className="w-full bg-blue" style={{ height: on && i < water.glasses ? "100%" : "0%" }} /></View>)}</View></Tile>
        </View>
      </View>
      {medicine && <Pressable role="checkbox" aria-checked={medicine.taken} aria-label={`${medicine.name}. ${medicine.detail}`} onPress={() => medicine.onTake(!medicine.taken)} className="flex-row items-center gap-3 rounded-[24px] border border-border bg-card px-3.5 py-3 active:opacity-80">
        <View className="size-11 items-center justify-center rounded-full bg-teal-surface"><Icon icon={TabletIcon} size={22} color="tealForeground" /></View>
        <View className="min-w-0 flex-1"><Text className="font-semibold">{medicine.name}</Text><Text className="text-sm/5 text-muted-foreground">{medicine.detail}</Text></View>
        <TickMark on={medicine.taken} size={32} className="border-teal bg-teal" />
      </Pressable>}
    </AppScreen>
  )
}

function Tile({ hue, icon, label, name, beat, value, mark, children, onPress }: { hue: Hue; icon: IconShape; label: string; name?: string; beat?: boolean; value: React.ReactNode; mark?: React.ReactNode; children: React.ReactNode; onPress?: () => void }) {
  const drawn = <Icon icon={icon} color={HUES[hue].ink} />
  return (
    <Enter className="flex-1"><Pressable role="button" aria-label={name ?? label} disabled={!onPress} onPress={onPress} className={cn("h-38 justify-between gap-1.5 overflow-hidden rounded-[24px] px-4 py-3.5 active:opacity-80", HUES[hue].surface)}>
      <View className="flex-row items-center gap-1.5">{beat ? <Loop name="beat">{drawn}</Loop> : drawn}<Text className={cn("text-sm/5 font-semibold", HUES[hue].text)}>{label}</Text>{mark}</View>
      {children}{value}
    </Pressable></Enter>
  )
}

/** Slanted lines over the hours that haven't happened. */
function StillToCome({ from }: { from: `${number}%` }) {
  const theme = useTheme(), id = React.useId()
  return <View className="absolute inset-y-0 right-0" style={{ left: from }}><Svg width="100%" height="100%" aria-hidden><Pattern id={id} width={13.24} height={28.39} patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><Path d="M3.3 0V28.39" stroke={theme.blueSurface} strokeWidth={6} /></Pattern><Rect width="100%" height="100%" fill={`url(#${id})`} /></Svg></View>
}

export { HealthTodayScreen, type HealthTodayScreenProps }
