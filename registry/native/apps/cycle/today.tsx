import * as React from "react"
import { Pressable, View } from "react-native"

import type { IconShape } from "../../../shared/icons"
import { CalendarIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Enter, Glide, Loop, useEntrance } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Heading, HUES, Panel, RoundButton, Stage, type Hue } from "../parts"

export type CycleGuess = {
  /** The length you expect this cycle to have, in days. */
  length: number
  /** Days of bleeding the person logged, counted from the first. */
  period: number
  /** First and last day of the days you estimate to be fertile. Leave it out if the person doesn't want to see it. */
  fertile?: readonly [number, number]
  /** The first day the next period may start. */
  next: number
}
type CycleTodayScreenProps = Insets & {
  greeting: string
  date: string
  /** Which day of the cycle today is, from 1. */
  today: number
  cycle: CycleGuess
  /** What to say about today, such as "Next period in about 3 weeks". */
  message: string
  /** The date of a day in this cycle, in words. */
  dateOf: (day: number) => string
  shortcuts: { id: string; label: string; icon: IconShape; hue: Hue }[]
  onLog: (id: string) => void
  onCalendar?: () => void
  /** How many days each of the last cycles took, oldest first. */
  past: number[]
  bar?: React.ReactNode
}
const place = (day: number, length: number) => { const a = (((day - 1) * 360) / length - 90) * (Math.PI / 180); return [150 + 128 * Math.cos(a), 150 + 128 * Math.sin(a)] as const }

/** The cycle as a ring of days. What you logged is filled in, and what is only an estimate is dashed. Tap a day to see it. */
function CycleTodayScreen({ greeting, date, today, cycle, message, dateOf, shortcuts, onLog, onCalendar, past, bar, ...edges }: CycleTodayScreenProps) {
  const { on } = useEntrance(), [day, setDay] = React.useState(today), { length, period, fertile, next } = cycle, [x, y] = place(day, length), low = Math.min(...past), high = Math.max(...past)
  const isFertile = (d: number) => !!fertile && d >= fertile[0] && d <= fertile[1]
  const about = day === today ? message : day <= period ? "Period, logged" : day < today ? "Nothing logged" : day >= next ? "Period may start" : isFertile(day) ? "Fertile days, estimated" : "No period expected"
  return (
    <AppScreen {...edges} hue="rose" title={greeting} subtitle={date} aside={onCalendar && <RoundButton icon={CalendarIcon} label="Open calendar" onPress={onCalendar} />} bar={bar} hero={<>
      <Stage width={300} height={300} className="mt-1.5">
        <Loop name="swell" className="absolute top-13.5 left-13.5 size-48 rounded-full bg-card" />
        {Array.from({ length }, (_, i) => { const d = i + 1, [cx, cy] = place(d, length); return (
          <Pressable key={d} role="button" aria-label={`Day ${d}`} aria-pressed={d === day} onPress={() => setDay(d)} hitSlop={4} className="absolute size-7 items-center justify-center" style={{ left: cx - 14, top: cy - 14 }}>
            <Glide ms={500} delay={i * 28} className={cn("size-5.5 rounded-full", d <= period ? "bg-rose" : isFertile(d) ? "border-2 border-dashed border-teal bg-teal-surface" : d >= next ? "border-2 border-dashed border-rose bg-card" : d <= today ? "bg-rose-soft" : "bg-card")} style={{ transform: [{ scale: on ? 1 : 0 }] }} />
          </Pressable>) })}
        <Loop name="halo" key={day} pointerEvents="none" className="absolute size-8 rounded-full bg-rose" style={{ left: x - 16, top: y - 16 }} />
        <Glide pointerEvents="none" className="absolute size-8 rounded-full border-3 border-foreground" style={{ left: x - 16, top: y - 16 }} />
        <View aria-live="polite" className="absolute top-21 left-16.5 w-42 items-center"><Text className="text-sm/5 font-semibold text-rose-foreground">{day === today ? "Today" : dateOf(day)}</Text><Text className="text-[50px]/14 font-bold tracking-[-1.8px] tabular-nums">Day {day}</Text><Text className="min-h-10 px-2.5 text-center text-sm/5 font-semibold">{about}</Text></View>
      </Stage>
      <View className="mt-2 flex-row justify-center gap-4"><Key label="You logged" className="bg-rose" /><Key label="We estimate" className="border-2 border-dashed border-rose-foreground" /></View>
    </>}>
      <View className="flex-row gap-1">{shortcuts.map((s, i) => <Enter key={s.id} delay={i * 60} className="flex-1"><Pressable role="button" aria-label={`Log ${s.label.toLowerCase()}`} onPress={() => onLog(s.id)} className="items-center gap-1.5 active:opacity-70"><View className={cn("aspect-square w-[92%] max-w-14 items-center justify-center rounded-full", HUES[s.hue].surface)}><Icon icon={s.icon} size={24} color={HUES[s.hue].ink} /></View><Text className="text-[13px]/4.5 font-semibold">{s.label}</Text></Pressable></Enter>)}</View>
      <Panel aria-label={`Your last ${past.length} cycles`} className="flex-row items-end gap-4 px-4 py-3.5">
        <View className="min-w-0 flex-[1.1]"><Heading>Your last {past.length} cycles</Heading><Text className="mt-1 text-sm/5 text-muted-foreground">{low === high ? `Each one was ${low} days long.` : `Each one was between ${low} and ${high} days long.`}</Text></View>
        <View role="img" aria-label={`${past.join(", ")} days`} className="h-20 min-w-0 flex-1 flex-row items-end gap-1.25">{past.map((n, i) => <View key={i} className="flex-1 items-center gap-1"><Text className="text-[13px]/4.5 font-semibold tabular-nums">{n}</Text><Glide delay={200 + i * 60} className="w-full justify-end overflow-hidden rounded-[8px] bg-rose-soft" style={{ height: on ? 40.8 + (n - low) * 3.4 : 10 }}><View className="h-2.25 rounded-b-[8px] bg-rose" /></Glide></View>)}</View>
      </Panel>
      <Text className="px-2.5 text-center text-[13px]/4.5 text-muted-foreground">Estimates are a guide only. Do not use them to prevent pregnancy.</Text>
    </AppScreen>
  )
}

function Key({ label, className }: { label: string; className: string }) {
  return <View className="flex-row items-center gap-1.5"><View className={cn("size-3 rounded-full", className)} /><Text className="text-[13px]/4.5">{label}</Text></View>
}

export { CycleTodayScreen, type CycleTodayScreenProps }
