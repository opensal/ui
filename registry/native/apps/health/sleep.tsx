import * as React from "react"
import { Pressable, View } from "react-native"
import { Circle, Svg } from "react-native-svg"

import { NightIcon } from "../../../shared/app-icons"
import { ShareIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Along, Line } from "../../motion/line"
import { Glide, Loop, useEntrance } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Heading, Panel, RoundButton, Stage } from "../parts"

export type NightStage = "awake" | "dream" | "light" | "deep"
/** When someone went to bed and got up, in hours from noon to noon: 11.4 is 11:24 at night, 18.9 is 6:54 in the morning. */
export type Night = { day: string; bed: number; up: number }
type HealthSleepScreenProps = Insets & {
  title?: string
  night: string
  minutesAsleep: number
  bed: string
  up: string
  /** The night in order, in even steps such as 15 minutes. */
  stages: NightStage[]
  /** Minutes in each stage. */
  totals: Record<NightStage, number>
  week: Night[]
  usual?: string
  onShare?: () => void
  bar?: React.ReactNode
}
const STAGE = { awake: ["Awake", "bg-border-strong", 16], dream: ["Dreams", "bg-violet", 42], light: ["Light", "bg-violet-mid", 68], deep: ["Deep", "bg-violet-deep", 94] } as const
const ARC = "M54.7 102.2A128 128 0 0 1 295.3 102.2", STARS = [[24, 36, 2.5], [62, 12, 2], [306, 18, 2.5], [332, 60, 2], [118, 2, 1.6], [262, 0, 1.6]]
const spell = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`)

/** Last night: how long, how deep, and how it compares with the week. */
function HealthSleepScreen({ title = "Last night", night, minutesAsleep, bed, up, stages, totals, week, usual, onShare, bar, ...edges }: HealthSleepScreenProps) {
  const { on, part } = useEntrance(), [only, setOnly] = React.useState<NightStage | null>(null), theme = useTheme(), slept = Math.round(minutesAsleep * part)
  const first = Math.min(...week.map((n) => n.bed)) - 1, span = Math.max(...week.map((n) => n.up)) - first + 0.9
  return (
    <AppScreen {...edges} hue="violet" title={title} subtitle={night} aside={onShare && <RoundButton icon={ShareIcon} label="Share this night" onPress={onShare} />} bar={bar} hero={
      <Stage height={158} className="mt-2.5">
        {STARS.map(([x, y, r], i) => <Loop key={i} name="twinkle" ms={3000} delay={i * 350} style={{ position: "absolute", left: x - r, top: y - r }}><Svg width={2 * r} height={2 * r} aria-hidden><Circle cx={r} cy={r} r={r} fill={theme.violet} /></Svg></Loop>)}
        <Svg width={350} height={158} viewBox="0 0 350 158" aria-hidden style={{ position: "absolute", overflow: "visible" }}><Line d={ARC} color="violetSoft" width={14} ms={0} /><Line d={ARC} color="violet" width={14} part={on ? 1 : 0} /></Svg>
        <Along d={ARC} part={on ? 1 : 0} ms={1400} size={[36, 36]}><View className="size-9 items-center justify-center rounded-full bg-violet-deep"><Icon icon={NightIcon} size={20} strokeWidth={2} color="violetSurface" /></View></Along>
        <View className="absolute inset-x-0 top-15.5 items-center"><Text className="text-[44px]/12 font-bold tracking-[-1.4px] tabular-nums">{Math.floor(slept / 60)}<Text className="text-xl/5.5 font-semibold tracking-[0px]"> h </Text>{slept % 60}<Text className="text-xl/5.5 font-semibold tracking-[0px]"> min</Text></Text><Text className="mt-1.75 text-sm/5 font-semibold text-violet-foreground">asleep</Text></View>
        <Text className="absolute bottom-0 left-3.5 text-sm/5 font-semibold">{bed}</Text><Text className="absolute right-3.5 bottom-0 text-sm/5 font-semibold">{up}</Text>
      </Stage>
    }>
      <Panel aria-label="How the night went" className="gap-2.5 px-3.5 pt-3.5 pb-2.5">
        <View className="flex-row items-baseline justify-between"><Heading>Through the night</Heading><Text className="text-sm/5 text-muted-foreground">Longer is deeper</Text></View>
        <View role="img" aria-label={(Object.keys(STAGE) as NightStage[]).map((s) => `${STAGE[s][0]} ${spell(totals[s])}`).join(", ")} className="h-24 flex-row items-start gap-0.5">{stages.map((s, i) => <Glide key={i} delay={only ? 0 : i * 22} className={cn("flex-1 rounded-[5px]", STAGE[s][1])} style={{ height: on ? STAGE[s][2] : 8, opacity: !only || only === s ? 1 : 0.2 }} />)}</View>
        <View role="group" aria-label="Show one stage" className="flex-row gap-1">{(Object.keys(STAGE) as NightStage[]).map((s) => <Pressable key={s} role="button" aria-pressed={only === s} aria-label={`${STAGE[s][0]}, ${spell(totals[s])}`} onPress={() => setOnly(only === s ? null : s)} className={cn("min-w-0 flex-1 items-center gap-px rounded-inset px-1 py-2 active:opacity-70", only === s && "bg-violet-surface")}><View className="flex-row items-center gap-1.25"><View className={cn("size-2.5 rounded-[4px]", STAGE[s][1])} /><Text className="text-[13px]/4.5 font-semibold">{STAGE[s][0]}</Text></View><Text className="text-sm/5 font-semibold tabular-nums">{spell(totals[s])}</Text></Pressable>)}</View>
      </Panel>
      <Panel aria-label="This week" className="gap-1 px-4 py-3.5">
        <View className="mb-0.5 flex-row items-baseline justify-between"><Heading>Your week</Heading>{usual && <Text className="text-sm/5 text-muted-foreground">{usual}</Text>}</View>
        {week.map((n, i) => { const last = i === week.length - 1; return <View key={n.day} accessible aria-label={`${n.day}, ${spell(Math.round((n.up - n.bed) * 60))} in bed`} className="h-4.25 flex-row items-center gap-2.5"><Text className={cn("w-10 text-[13px]/4.5", last ? "font-bold" : "text-muted-foreground")}>{n.day}</Text><View className="h-2.5 flex-1 rounded-full bg-muted"><Glide delay={200 + i * 70} className={cn("absolute h-2.5 rounded-full", last ? "bg-violet" : "bg-violet-mid")} style={{ left: `${((n.bed - first) / span) * 100}%`, width: on ? `${((n.up - n.bed) / span) * 100}%` : "0%" }} /></View></View> })}
      </Panel>
    </AppScreen>
  )
}

export { HealthSleepScreen, type HealthSleepScreenProps }
