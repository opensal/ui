import * as React from "react"
import { Pressable, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { WalkingIcon } from "../../../shared/app-icons"
import { ShareIcon } from "../../../shared/icons"
import { trace } from "../../../shared/trace"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Line } from "../../motion/line"
import { Glide, useEntrance } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, BigNumber, Heading, Panel, RoundButton, Tick } from "../parts"

export type StepsDay = {
  /** Under its bar, such as Mon. The last day is today. */
  short: string
  title: string
  date: string
  /** Steps in each of the 24 hours, from midnight. */
  hours: number[]
  km: number
  minutes: number
  floors: number
}
type StepsTodayScreenProps = Insets & { days: StepsDay[]; goal: number; onShare?: (day: StepsDay) => void; onWalk?: () => void; bar?: React.ReactNode }
const spoke = (i: number) => { const a = ((i * 15 - 82.5) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return `M${140 + 88 * c} ${140 + 88 * s}L${140 + 136 * c} ${140 + 136 * s}` }
const total = (d: StepsDay) => d.hours.reduce((a, b) => a + b, 0), say = (n: number) => n.toLocaleString("en-US")

/** Steps as a clock: every hour of the day is a line, and the longest one is the busiest. Tap a day to look back. */
function StepsTodayScreen({ days, goal, onShare, onWalk, bar, ...edges }: StepsTodayScreenProps) {
  const [at, setAt] = React.useState(days.length - 1), theme = useTheme(), { on, count, replay } = useEntrance(), day = days[at], now = at === days.length - 1, steps = total(day), left = goal - steps, busiest = Math.max(...days.flatMap((d) => d.hours))
  const word = left > 0 ? (now ? `${say(left)} to go` : "steps") : "Goal met"
  return (
    <AppScreen {...edges} hue="green" title={day.title} subtitle={day.date} aside={onShare && <RoundButton icon={ShareIcon} label="Share" onPress={() => onShare(day)} />} bar={bar} hero={
      <View className="-mt-1 -mb-1.5 size-70 self-center">
        <Svg width={280} height={280} viewBox="0 0 280 280" role="img" aria-label="Steps in each hour of the day" style={{ overflow: "visible" }}>{day.hours.map((n, i) => (n ? <Line key={i} d={spoke(i)} color="green" width={13} ms={800} delay={i * 28} part={on ? Math.max(0.01, n / busiest) : 0} /> : <Path key={i} d={trace(spoke(i)).upTo(0)} stroke={theme.greenSoft} strokeWidth={13} strokeLinecap="round" />))}</Svg>
        <Text aria-hidden className="absolute inset-x-0 top-16 text-center text-[13px]/5 font-semibold text-green-foreground">12 am</Text><Text aria-hidden className="absolute inset-x-0 top-49.5 text-center text-[13px]/5 font-semibold text-green-foreground">Noon</Text>
        <Pressable role="button" aria-label={`${say(steps)} steps. ${word}. Play again`} onPress={replay} className="absolute top-24 left-21 h-22 w-28 items-center justify-center rounded-full active:opacity-70"><Text className="text-4xl/10 font-bold tracking-[-1.2px] tabular-nums">{count(steps)}</Text><Text className="text-sm/5 font-semibold text-green-foreground">{word}</Text></Pressable>
      </View>
    }>
      <View className="flex-row gap-2">{([[count(day.km, 1), "km", "Distance"], [count(day.minutes), "min", "Moving"], [count(day.floors), "", "Floors"]] as const).map(([n, unit, name]) => <Panel key={name} className="min-w-0 flex-1 rounded-[20px] px-3.5 py-2.5"><BigNumber unit={unit} className="text-[22px]/7 tracking-[-0.4px]">{n}</BigNumber><Text className="text-sm/5 text-muted-foreground">{name}</Text></Panel>)}</View>
      <Panel aria-label="Your week" className="gap-2.5 px-3 pt-3 pb-2.5">
        <View className="flex-row items-baseline justify-between px-1"><Heading>Your week</Heading><Text className="text-sm/5 text-muted-foreground">Goal {say(goal)} a day</Text></View>
        <View className="flex-row">{days.map((d, i) => { const n = total(d), met = n >= goal, here = i === at; return (
          <Pressable key={d.short} role="button" aria-pressed={here} aria-label={`${d.short}, ${say(n)} steps${met ? ", goal met" : ""}`} onPress={() => { setAt(i); replay() }} className="min-w-0 flex-1 items-center gap-1.5 active:opacity-70">
            <View className="h-16.5 w-8 justify-end overflow-hidden rounded-full bg-green-soft"><Glide delay={i * 50} className="w-8 rounded-full bg-green" style={{ height: on ? `${Math.min(100, (n / goal) * 100)}%` : "0%" }} />{met && <Glide className="absolute bottom-2.25 left-2" style={{ opacity: on ? 1 : 0 }}><Tick size={16} /></Glide>}</View>
            <View className={cn("rounded-full px-1.25 py-0.5", here && "bg-foreground")}><Text className={cn("text-[13px]/4.5 font-semibold", here ? "text-background" : "text-muted-foreground")}>{d.short}</Text></View>
          </Pressable>) })}</View>
      </Panel>
      {onWalk && <Button size="lg" onPress={onWalk}><Icon icon={WalkingIcon} size={20} strokeWidth={2} color="primaryForeground" />Start a walk</Button>}
    </AppScreen>
  )
}

export { StepsTodayScreen, type StepsTodayScreenProps }
