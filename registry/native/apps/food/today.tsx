import * as React from "react"
import { Pressable, View } from "react-native"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { Circle, Svg } from "react-native-svg"

import type { Picture as Drawing } from "../../../shared/art/picture"
import { CameraIcon, LeafIcon } from "../../../shared/app-icons"
import { SearchIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Line } from "../../motion/line"
import { Glide, useEntrance } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, BigNumber, Panel, RoundButton, Stage } from "../parts"

export type Nutrient = "protein" | "carbs" | "fat"
export type Meal = { id: string; name: string; when: string; kcal: number; picture: Drawing }
type FoodTodayScreenProps = Insets & { date: string; kcal: number; grams: Record<Nutrient, number>; meals: Meal[]; plants: { count: number; aim: number }; onFind?: () => void; onMeal?: (meal: Meal) => void; onAdd: () => void; bar?: React.ReactNode }
const PARTS = [["protein", "Protein", "rose", "bg-rose", 4], ["carbs", "Carbs", "amber", "bg-amber", 4], ["fat", "Fat", "teal", "bg-teal", 9]] as const
const arc = (from: number, share: number) => { const point = (deg: number) => `${130 + 112 * Math.cos((deg * Math.PI) / 180)} ${130 + 112 * Math.sin((deg * Math.PI) / 180)}`; return `M${point(from * 3.6 - 85)}A112 112 0 ${share > 50 ? 1 : 0} 1 ${point((from + share) * 3.6 - 95)}` }

/** What was eaten, without a target or a score. Tap a part of the plate to look closer. */
function FoodTodayScreen({ date, kcal, grams, meals, plants, onFind, onMeal, onAdd, bar, ...edges }: FoodTodayScreenProps) {
  const theme = useTheme(), { on, count, replay } = useEntrance(), calm = useReducedMotion(), [look, setLook] = React.useState<Nutrient | null>(null), energy = PARTS.reduce((n, [k, , , , each]) => n + grams[k] * each, 0)
  const shares = PARTS.map(([k, , , , each]) => Math.round((grams[k] * each * 100) / energy)), at = PARTS.findIndex(([k]) => k === look), caption = look ? `from ${look}` : "kcal eaten"
  return (
    <AppScreen {...edges} hue="amber" title="Food today" subtitle={date} aside={onFind && <RoundButton icon={SearchIcon} label="Find a food" onPress={onFind} />} bar={bar} className="gap-2.5 pt-3.5 pb-2.5" hero={
      <View className="mt-1.5 -mr-1.5 -ml-2.5 flex-row items-center gap-1.5">
        <Stage width={232} height={232} edge={154}>
          <Svg width={232} height={232} viewBox="0 0 260 260" role="img" aria-label={`Energy from ${PARTS.map(([, name], i) => `${name.toLowerCase()} ${shares[i]} percent`).join(", ")}`} style={{ position: "absolute", overflow: "visible" }}><Circle cx={130} cy={130} r={92} fill={theme.card} /><Circle cx={130} cy={130} r={74} fill="none" stroke={theme.amberSoft} strokeWidth={2} /></Svg>
          {PARTS.map(([k, , color], i) => <Animated.View key={k} pointerEvents="none" style={{ position: "absolute", opacity: !look || look === k ? 1 : 0.25, transitionProperty: "opacity", transitionDuration: calm ? 0 : 300 }}><Svg width={232} height={232} viewBox="0 0 260 260" aria-hidden style={{ overflow: "visible" }}><Line d={arc(shares.slice(0, i).reduce((a, b) => a + b, 0), shares[i])} color={color} width={look === k ? 34 : 24} delay={i * 180} part={on ? 1 : 0} /></Svg></Animated.View>)}
          <Pressable role="button" aria-label={`${look ? `${shares[at]} percent` : kcal.toLocaleString("en-US")} ${caption}. Play again`} onPress={() => { setLook(null); replay() }} className="absolute top-16.5 left-12.5 h-25 w-33 items-center justify-center rounded-full active:opacity-70"><Text className="text-[40px]/11 font-bold tracking-[-1.4px] tabular-nums">{look ? `${shares[at]}%` : count(kcal)}</Text><Text className="text-sm/5 font-semibold text-amber-foreground">{caption}</Text></Pressable>
        </Stage>
        <View role="group" aria-label="Look closer" className="min-w-0 flex-1 gap-1.5">{PARTS.map(([k, name, , dot]) => <Pressable key={k} role="button" aria-pressed={look === k} aria-label={`${name}, ${grams[k]} grams`} onPress={() => setLook(look === k ? null : k)} className={cn("rounded-[20px] px-3 py-2.25 active:opacity-70", look === k && "bg-card")}><View className="flex-row items-center gap-1.5"><View className={cn("size-2.5 rounded-full", dot)} /><Text className="text-[13px]/4.5 font-semibold">{name}</Text></View><BigNumber unit="g" className="text-xl/6.5 tracking-[0px]">{count(grams[k])}</BigNumber></Pressable>)}</View>
      </View>
    }>
      <Panel aria-label="Meals" className="overflow-hidden px-4"><View className="-mt-px">{meals.map((m) => <Pressable key={m.id} role="button" disabled={!onMeal} aria-label={`${m.name}. ${m.when}, ${m.kcal} kcal`} onPress={() => onMeal?.(m)} className="flex-row items-center gap-3 border-t border-border py-2 active:opacity-70"><View className="size-14 overflow-hidden rounded-[18px] bg-amber-surface"><Picture picture={m.picture} width={56} /></View><View className="min-w-0 flex-1"><Text className="font-semibold">{m.name}</Text><Text className="text-sm/5.5 text-muted-foreground">{m.when}</Text></View><Text className="font-bold tabular-nums">{m.kcal}<Text className="text-sm/5 font-medium text-muted-foreground tabular-nums">{" kcal"}</Text></Text></Pressable>)}</View></Panel>
      <View className="flex-row items-center gap-3.5 rounded-[24px] bg-green-surface px-4 py-3"><Icon icon={LeafIcon} size={26} color="greenForeground" /><View className="min-w-0 flex-1"><Text className="font-semibold">{plants.count} different plants today</Text><View aria-hidden className="mt-1.75 flex-row gap-1.25">{Array.from({ length: plants.aim }, (_, i) => <Glide key={i} delay={i * 90} className={cn("h-2.5 flex-1 rounded-full", on && i < plants.count ? "bg-green" : "bg-green-soft")} />)}</View></View></View>
      <Button size="lg" onPress={onAdd}><Icon icon={CameraIcon} size={22} color="primaryForeground" />Add a meal</Button>
    </AppScreen>
  )
}

export { FoodTodayScreen, type FoodTodayScreenProps }
