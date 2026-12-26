import * as React from "react"
import { Pressable, useWindowDimensions, View } from "react-native"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { Circle, Path, Rect, Svg } from "react-native-svg"

import { CheckIcon, ShareIcon, VisitIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Line } from "../../motion/line"
import { Enter, useEntrance } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Heading, Panel, RoundButton, Stage } from "../parts"

export type HowMuch = "none" | "little" | "lot"
type WeeklyMedicineProgressScreenProps = Insets & {
  /** One weight for each week, oldest first. */
  weights: number[]
  unit?: string
  /** The dose in each stretch of weeks, as it was prescribed. */
  doses: { label: string; weeks: number }[]
  effects: { name: string; weeks: HowMuch[] }[]
  visit: { who: string; when: string }
  shared?: boolean
  onShareForVisit: (share: boolean) => void
  onShare?: () => void
  bar?: React.ReactNode
}
const FELT = { none: "bg-muted", little: "border-2 border-violet bg-violet-mid", lot: "bg-violet" }, MARK = { none: "bg-muted", little: "border-2 border-violet", lot: "bg-violet" }

/** Weight, dose and how it felt, week by week, for the person and their clinician to look at together. */
function WeeklyMedicineProgressScreen({ weights, unit = "kg", doses, effects, visit, shared = false, onShareForVisit, onShare, bar, ...edges }: WeeklyMedicineProgressScreenProps) {
  const theme = useTheme(), { on, part } = useEntrance(), calm = useReducedMotion(), dot = Math.min(16, (useWindowDimensions().width - 162) / effects[0].weeks.length - 2), last = weights.length - 1, [week, setWeek] = React.useState(last)
  const high = Math.max(...weights) + 0.8, low = Math.min(...weights) - 0.8, x = (i: number) => 14 + (i * 321.2) / last, y = (v: number) => 14 + ((high - v) / (high - low)) * 150, line = `M${weights.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("L")}`
  const ends = doses.map((_, i) => doses.slice(0, i + 1).reduce((n, d) => n + d.weeks, 0)), edge = (n: number) => (n <= 0 ? 0 : n > last ? 350 : x(n) - 12.8), at = ends.findIndex((n) => week < n)
  return (
    <AppScreen {...edges} hue="teal" title="Your progress" subtitle={`${weights.length} weeks`} aside={onShare && <RoundButton icon={ShareIcon} label="Share" onPress={onShare} />} bar={bar} hero={<>
      <View className="mt-2.5 flex-row items-baseline justify-between"><Text className="text-[50px]/[54px] font-bold tracking-[-1.8px] tabular-nums">{(weights[0] + (weights[week] - weights[0]) * part).toFixed(1)}<Text className="text-xl/6 font-bold tracking-[0px]">{` ${unit}`}</Text></Text><Text className="text-sm/5 font-semibold text-teal-foreground">{week === last ? "This week" : `Week ${week + 1}, on ${doses[at]?.label}`}</Text></View>
      <Stage height={200} className="mt-3.5">
        <Svg width={350} height={200} role="img" aria-label={`Weight went from ${weights[0]} to ${weights[last]} ${unit} over ${weights.length} weeks`} style={{ overflow: "visible" }}>
          {doses.map((d, i) => { const from = i ? edge(ends[i - 1]) + 2 : 0, to = edge(ends[i]) - (i < doses.length - 1 ? 2 : 0); return <Rect key={i} x={from} y={180} width={to - from} height={20} rx={10} fill={i === doses.length - 1 ? theme.tealSolid : theme.tealSoft} /> })}
          {ends.slice(0, -1).map((n) => <Path key={n} d={`M${edge(n)} 12V176`} stroke={theme.teal} strokeWidth={1.5} strokeDasharray="3 5" />)}
        </Svg>
        <Animated.View style={{ position: "absolute", opacity: on ? 0.55 : 0, transitionProperty: "opacity", transitionDuration: calm ? 0 : 700, transitionDelay: calm ? 0 : 600 }}><Svg width={350} height={200} aria-hidden><Path d={`${line}L${x(last).toFixed(1)} 176L${x(0)} 176Z`} fill={theme.tealSoft} /></Svg></Animated.View>
        <Svg width={350} height={200} aria-hidden style={{ position: "absolute", overflow: "visible" }}><Line d={line} color="teal" width={4} part={on ? 1 : 0} />{on && weights.map((v, i) => <Circle key={i} cx={x(i).toFixed(1)} cy={y(v).toFixed(1)} r={i === week ? 8 : 4} fill={theme.card} stroke={theme.teal} strokeWidth={3} />)}</Svg>
        {doses.map((d, i) => { const from = i ? edge(ends[i - 1]) + 2 : 0, to = edge(ends[i]) - (i < doses.length - 1 ? 2 : 0); return <View key={i} aria-hidden className="absolute top-45 h-5 items-center justify-center" style={{ left: from, width: to - from }}><Text numberOfLines={1} className={cn("text-[13px]/5 font-semibold", i === doses.length - 1 ? "text-primary-foreground" : "text-teal-foreground")}>{d.label}</Text></View> })}
        {weights.map((v, i) => <Pressable key={i} role="button" aria-pressed={i === week} aria-label={`Week ${i + 1}, ${v} ${unit}`} onPress={() => setWeek(i)} className="absolute top-0 h-50 w-7.25" style={{ left: x(i) - 14.5 }} />)}
      </Stage>
    </>}>
      <Panel aria-label="How you felt" className="gap-1 px-4 pt-3.5 pb-3">
        <Heading className="mb-0.5">How you felt each week</Heading>
        {effects.map((e) => <View key={e.name} className="min-h-8 flex-row items-center"><Text className="w-24 text-sm/5 font-semibold">{e.name}</Text><View role="img" aria-label={`${e.name}: ${e.weeks.filter((w) => w !== "none").length} of ${e.weeks.length} weeks`} className="flex-1 flex-row justify-between">{e.weeks.map((w, i) => <Enter key={i} how="pop" delay={400 + i * 50} className={cn("rounded-full", FELT[w])} style={{ width: dot, height: dot }}>{w === "little" && <View className="absolute inset-0 rounded-full border-2 border-violet-surface" />}</Enter>)}</View></View>)}
        <View className="mt-1 flex-row gap-3.5 pl-24">{([["none", "None"], ["little", "A little"], ["lot", "A lot"]] as const).map(([k, name]) => <View key={k} className="flex-row items-center gap-1.5"><View className={cn("size-3 rounded-full", MARK[k])} /><Text className="text-[13px]/4.5 text-muted-foreground">{name}</Text></View>)}</View>
      </Panel>
      <Panel className="gap-3 px-4 py-3.5">
        <View className="flex-row items-center gap-3"><View className="size-11 items-center justify-center rounded-full bg-teal-surface"><Icon icon={VisitIcon} size={24} color="tealForeground" /></View><View className="min-w-0 flex-1"><Text className="font-semibold">{visit.who}, {visit.when}</Text><Text className="text-sm/5.5 text-muted-foreground">Share your doses, weight and how you felt</Text></View></View>
        <Button size="lg" className={shared ? "bg-green-solid" : undefined} onPress={() => onShareForVisit(!shared)}>{shared && <Enter how="pop"><Icon icon={CheckIcon} size={22} strokeWidth={2.4} color="primaryForeground" /></Enter>}{shared ? `Shared with ${visit.who}` : "Share before my visit"}</Button>
      </Panel>
    </AppScreen>
  )
}

export { WeeklyMedicineProgressScreen, type WeeklyMedicineProgressScreenProps }
