import * as React from "react"
import { Pressable, View } from "react-native"
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from "react-native-reanimated"
import { Path, Rect, Svg } from "react-native-svg"

import { CheckIcon, ClockIcon, InjectionIcon, LockIcon, type IconShape } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Enter, Glide, Loop } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Panel, Stage } from "../parts"

/** Places on the front of the body, as the person sees them on the screen: their left is on the right. */
const SITES = { left_arm: ["Left arm", 194, 84], right_arm: ["Right arm", 46, 84], left_belly: ["Left belly", 144, 142], right_belly: ["Right belly", 96, 142], left_thigh: ["Left thigh", 152, 238], right_thigh: ["Right thigh", 88, 238] } as const
export type InjectionSite = keyof typeof SITES
const BODY = "M108 2C106 26 84 30 66 36C46 42 40 58 38 80L24 172C22 184 36 188 40 176L60 104C62 128 66 146 64 164C60 186 58 204 60 224L70 300H112L118 214H122L128 300H170L180 224C182 204 180 186 176 164C174 146 178 128 180 104L200 176C204 188 218 184 216 172L202 80C200 58 194 42 174 36C156 30 134 26 132 2Z"
const AGO = ["Last week", "2 weeks ago", "3 weeks ago"]
type WeeklyMedicineLogScreenProps = Insets & {
  date: string
  time: string
  /** From the prescription. The person can't change it here. */
  dose: string
  nextDose: string
  /** The last three spots, newest first. */
  used: InjectionSite[]
  defaultSite: InjectionSite
  onLog: (site: InjectionSite) => void
  onUndo: () => void
  onDone: () => void
  onBack?: () => void
}

/** Say where the injection went. The last three spots carry a number, so it is easy to pick a fresh one. */
function WeeklyMedicineLogScreen({ date, time, dose, nextDose, used, defaultSite, onLog, onUndo, onDone, onBack, ...edges }: WeeklyMedicineLogScreenProps) {
  const theme = useTheme(), [site, setSite] = React.useState(defaultSite), [done, setDone] = React.useState(false), name = SITES[site][0], was = used.indexOf(site)
  return (
    <AppScreen {...edges} hue="teal" title="Log your dose" subtitle={date} onBack={onBack} hero={
      <Stage height={302} className="mt-2 -mb-4.5">
        <Svg width={350} height={302} viewBox="-55 0 350 302" aria-hidden style={{ position: "absolute" }}><Path d={BODY} fill={theme.card} /><Path d="M120 150v.01" stroke={theme.input} strokeWidth={5} strokeLinecap="round" /></Svg>
        {(Object.keys(SITES) as InjectionSite[]).map((s) => { const [label, x, y] = SITES[s], on = s === site, n = used.indexOf(s); return (
          <Pressable key={s} role="button" aria-pressed={on} aria-label={n < 0 ? label : `${label}, used ${AGO[n].toLowerCase()}`} onPress={() => setSite(s)} className="absolute size-12 items-center justify-center" style={{ left: x + 31, top: y - 24 }}>
            {on && <Loop name="halo" className="absolute size-9 rounded-full bg-teal" />}
            <Glide ms={300} className={cn("items-center justify-center rounded-full border-teal bg-teal-surface", on ? "size-10 border-4 border-primary-foreground bg-teal" : n >= 0 ? "size-7.5 border-2" : "size-7.5 border-2 border-dashed")}>{n >= 0 && <Text className={cn("text-[13px]/5.5 font-bold", on ? "text-primary-foreground" : "text-teal-foreground")}>{n + 1}</Text>}</Glide>
          </Pressable>) })}
        <Text className="absolute top-1 left-0 text-[13px]/4.5 font-semibold text-teal-foreground">Your right</Text><Text className="absolute top-1 right-0 text-[13px]/4.5 font-semibold text-teal-foreground">Your left</Text>
      </Stage>
    } footer={<Button size="lg" onPress={() => { onLog(site); setDone(true) }}>I took it</Button>} over={done && <Logged {...edges} title="Dose logged" detail={`${dose}, ${name.toLowerCase()}, ${time}.`} next={`Your next dose is ${nextDose}.`} onDone={onDone} onUndo={() => { onUndo(); setDone(false) }} />}>
      <Enter aria-live="polite" className="gap-0.5 px-1 py-0.5"><Text role="heading" aria-level={2} className="text-2xl/7.5 font-bold tracking-[-0.4px]">{name}</Text><Text className="text-muted-foreground">{was === 0 ? "You used this spot last week. Pick another if you can." : was > 0 ? `${AGO[was]} you used this spot.` : "You have not used this spot in the last month."}</Text></Enter>
      <Panel className="overflow-hidden px-4"><View className="-mt-px"><Row icon={InjectionIcon} name="Dose" value={dose}><Icon icon={LockIcon} color="mutedForeground" label="Set by your prescriber" /></Row><Row icon={ClockIcon} name="Time" value={time} /></View></Panel>
      <Text className="px-1 text-sm/5 text-muted-foreground">1, 2 and 3 are your last three spots, newest first.</Text>
      <Text className="px-1 text-sm/5 text-muted-foreground">Your prescriber sets the dose. If you missed one or took too much, call your clinic or pharmacist.</Text>
    </AppScreen>
  )
}

function Row({ icon, name, value, children }: { icon: IconShape; name: string; value: string; children?: React.ReactNode }) {
  return <View className="min-h-14.75 flex-row items-center gap-3 border-t border-border"><Icon icon={icon} size={22} color="tealForeground" /><Text className="flex-1 text-muted-foreground">{name}</Text><Text className="font-semibold">{value}</Text>{children}</View>
}

/** The pen empties, then a check. It covers the screen, and Undo is always there. */
function Logged({ title, detail, next, onDone, onUndo, bottom = 0 }: Insets & { title: string; detail: string; next: string; onDone: () => void; onUndo: () => void }) {
  const theme = useTheme(), calm = useReducedMotion()
  const slide = (from: number, to: number) => ({ transform: [{ translateY: to }], ...(!calm && { animationName: { from: { transform: [{ translateY: from }] }, to: { transform: [{ translateY: to }] } } as unknown as CSSAnimationKeyframes, animationDuration: 1300, animationDelay: 500, animationTimingFunction: "ease-in-out" as const, animationFillMode: "both" as const }) })
  return (
    <Enter how="sheet" role="dialog" aria-label={title} aria-modal className="absolute inset-0 items-center justify-end gap-7 bg-teal-solid px-6" style={{ paddingBottom: Math.max(16, bottom) }}>
      <View aria-hidden className="absolute top-32.5 h-70 w-50">
        <Animated.View style={[{ position: "absolute" }, slide(0, 62)]}><Svg width={200} height={104} viewBox="0 0 200 104"><Rect x={88} y={4} width={24} height={96} rx={8} fill={theme.foam} /><Rect x={66} y={0} width={68} height={16} rx={8} fill={theme.primaryForeground} /></Svg></Animated.View>
        <Svg width={200} height={280} viewBox="0 0 200 280" style={{ position: "absolute" }}><Rect x={60} y={70} width={80} height={150} rx={24} fill={theme.teal} stroke={theme.primaryForeground} strokeWidth={6} /><Rect x={86} y={222} width={28} height={16} rx={6} fill={theme.primaryForeground} /><Path d="M100 238v36" stroke={theme.primaryForeground} strokeWidth={4} strokeLinecap="round" /></Svg>
        {!calm && <View className="absolute top-19 left-16.5 h-34.5 w-17 overflow-hidden rounded-[19px]"><Animated.View className="h-34.5 bg-foam" style={slide(0, 138)} /></View>}
        <Enter how="pop" delay={1700} className="absolute top-29.5 left-16.5 w-17 items-center"><Icon icon={CheckIcon} size={52} strokeWidth={2.6} color="primaryForeground" /></Enter>
      </View>
      <View><Text role="heading" className="text-center text-[34px]/10 font-bold tracking-[-1px] text-primary-foreground">{title}</Text><Text className="mt-2 text-center text-lg/6.5 text-primary-foreground">{detail}</Text><Text className="text-center text-lg/6.5 text-primary-foreground">{next}</Text></View>
      <View className="w-full gap-2.5"><Pressable role="button" onPress={onDone} className="h-12.5 items-center justify-center rounded-full bg-primary-foreground active:opacity-80"><Text className="text-base/5 font-semibold text-teal-solid">Done</Text></Pressable><Pressable role="button" onPress={onUndo} className="h-12.5 items-center justify-center rounded-full border-[1.5px] border-foam active:opacity-80"><Text className="text-base/5 font-semibold text-primary-foreground">Undo</Text></Pressable></View>
    </Enter>
  )
}

export { WeeklyMedicineLogScreen, type WeeklyMedicineLogScreenProps }
