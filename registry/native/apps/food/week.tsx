import * as React from "react"
import { Pressable, View } from "react-native"

import { BROCCOLI } from "../../../shared/art/food"
import { ShareIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Enter, Glide, useEntrance } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, BigNumber, Heading, Panel, RoundButton } from "../parts"

export type FoodDay = { short: string; name: string; protein: number; carbs: number; fat: number; fiber: number }
type FoodWeekScreenProps = Insets & {
  dates: string
  /** Seven days with today last. Today is still going, so it stays out of the average. */
  days: FoodDay[]
  plants: { count: number; detail: string }
  /** Days with at least this much fiber are filled in. */
  fiberAim?: number
  onShare?: () => void
  bar?: React.ReactNode
}
const PARTS = [["protein", "Protein", "bg-rose", "rounded-t-[15px] rounded-b-[5px]", 4], ["fat", "Fat", "bg-teal", "rounded-[5px]", 9], ["carbs", "Carbs", "bg-amber", "rounded-t-[5px] rounded-b-[15px]", 4]] as const
const energy = (d: FoodDay) => d.protein * 4 + d.carbs * 4 + d.fat * 9

/** A week of eating as it was. It shows an average, and never a day as too much or too little. */
function FoodWeekScreen({ dates, days, plants, fiberAim = 25, onShare, bar, ...edges }: FoodWeekScreenProps) {
  const { on, count } = useEntrance(), [at, setAt] = React.useState<number | null>(null), full = days.slice(0, -1), most = Math.max(...days.map(energy)), now = days.length - 1
  const mean = (of: (d: FoodDay) => number) => (at === null ? full.reduce((n, d) => n + of(d), 0) / full.length : of(days[at]))
  return (
    <AppScreen {...edges} hue="amber" title="Your week" subtitle={dates} aside={onShare && <RoundButton icon={ShareIcon} label="Share" onPress={onShare} />} bar={bar} hero={<>
      <View className="mt-2.5 flex-row items-baseline justify-between gap-3"><Text aria-live="polite" className="shrink-0 text-[44px]/12 font-bold tracking-[-1.6px] tabular-nums">{count(Math.round(mean(energy) / 10) * 10)}<Text className="text-lg/6 font-bold tracking-[0px]">{" kcal"}</Text></Text><Text className="shrink text-right text-sm/5 font-semibold text-amber-foreground">{at === null ? `a day, ${full[0].name} to ${full[full.length - 1].name}` : at === now ? "so far today" : days[at].name}</Text></View>
      <View className="-mx-1.5 mt-3.5 flex-row">{days.map((d, i) => { const here = at === i; return (
        <Pressable key={d.short} role="button" aria-pressed={here} aria-label={`${d.name}, ${energy(d).toLocaleString("en-US")} kcal`} onPress={() => setAt(here ? null : i)} className="h-51.5 flex-1 items-center justify-end gap-2 active:opacity-70">
          <Glide ms={300} className="w-7.5 gap-0.5" style={{ opacity: at === null || here ? 1 : 0.35 }}>{PARTS.map(([k, , color, round, each], j) => <Glide key={k} delay={i * 60 + j * 90} className={cn(color, round)} style={{ height: on ? (d[k] * each * 168) / most : 3 }} />)}</Glide>
          <View className={cn("rounded-full px-1.25 py-0.5", here && "bg-foreground")}><Text className={cn("text-[13px]/4.5 font-semibold", here ? "text-background" : "text-amber-foreground")}>{d.short}</Text></View>
        </Pressable>) })}</View>
    </>}>
      <View className="flex-row gap-2">{[PARTS[0], PARTS[2], PARTS[1]].map(([k, name, color]) => <Panel key={k} className="min-w-0 flex-1 rounded-[20px] px-3.5 py-2.5"><View className="flex-row items-center gap-1.5"><View className={cn("size-2.5 rounded-full", color)} /><Text className="text-[13px]/4.5 font-semibold">{name}</Text></View><BigNumber unit="g" className="text-[22px]/7 tracking-[0px]">{count(Math.round(mean((d) => d[k])))}</BigNumber></Panel>)}</View>
      <Panel className="gap-2.5 p-3.5"><View className="flex-row items-baseline justify-between"><Heading>Fiber</Heading><Text className="text-sm/5 text-muted-foreground">grams each day</Text></View><View role="img" aria-label={`Fiber in grams: ${days.map((d) => `${d.short} ${d.fiber}`).join(", ")}`} className="flex-row">{days.map((d, i) => { const met = d.fiber >= fiberAim; return <View key={d.short} className="flex-1 items-center"><Glide delay={300 + i * 70} className={cn("size-8.5 items-center justify-center rounded-full", !on ? "bg-muted" : met ? "bg-green-solid" : "bg-green-soft")}><Text className={cn("text-[13px]/5.5 font-bold", met && on && "text-primary-foreground")}>{d.fiber}</Text></Glide></View> })}</View></Panel>
      <Enter className="flex-row items-center gap-3.5 rounded-[24px] bg-green-surface px-4 py-3.5"><View className="size-14 overflow-hidden rounded-[18px] bg-card"><Picture picture={BROCCOLI} width={56} /></View><View className="min-w-0 flex-1"><Text className="font-semibold">{plants.count} different plants this week</Text><Text className="mt-0.5 text-sm/5 text-green-foreground">{plants.detail}</Text></View></Enter>
    </AppScreen>
  )
}

export { FoodWeekScreen, type FoodWeekScreenProps }
