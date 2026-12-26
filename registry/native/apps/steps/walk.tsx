import * as React from "react"
import { useWindowDimensions, View } from "react-native"
import { Circle, Path, Rect, Svg } from "react-native-svg"

import { LocationIcon, PauseIcon, PlayIcon } from "../../../shared/app-icons"
import { CheckIcon, ChevronLeftIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Along, Line } from "../../motion/line"
import { Enter, Glide, Loop, useEntrance } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { RoundButton } from "../parts"

type StepsWalkScreenProps = Insets & {
  title: string
  /** The numbers come from you as the phone counts them. */
  seconds: number
  km: number
  steps: number
  heartRate?: number
  stepsToday: number
  goal: number
  walking: boolean
  onWalkingChange: (walking: boolean) => void
  onFinish: () => void
  onBack?: () => void
  onCenter?: () => void
  /** The way walked, as a path in a space 390 wide and 480 high, and how much of it is done, from 0 to 1. */
  route: string
  part: number
  /** Your own map goes here. Without one, a drawn map stands in. */
  map?: React.ReactNode
}
const BLOCKS = [[-20, -10, 96, 120], [96, -10, 120, 84], [236, -10, 60, 40], [320, 20, 90, 64], [-20, 130, 60, 120], [110, 190, 84, 96], [330, 240, 80, 120], [120, 306, 90, 110], [-20, 280, 70, 150], [312, 380, 90, 90]], TREES = [[214, 170, 16], [238, 186, 12], [226, 204, 10], [252, 150, 11], [262, 176, 9]]
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

/** While you walk: the time big enough to read at arm's length, and the way you came. */
function StepsWalkScreen({ title, seconds, km, steps, heartRate, stepsToday, goal, walking, onWalkingChange, onFinish, onBack, onCenter, route, part, map, top = 0, bottom = 0 }: StepsWalkScreenProps) {
  const theme = useTheme(), scale = useWindowDimensions().width / 390, { on } = useEntrance()
  return (
    <View className="flex-1 overflow-hidden bg-map-ground">
      {map ?? <Svg width={390 * scale} height={480 * scale} viewBox="0 0 390 480" aria-hidden style={{ position: "absolute" }}>
        {BLOCKS.map(([x, y, width, height]) => <Rect key={`${x} ${y}`} x={x} y={y} width={width} height={height} rx={14} fill={theme.mapBlock} />)}
        <Path d="M200 140Q270 116 286 160T236 236T190 196Z" fill={theme.mapPark} />{TREES.map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} fill={theme.greenSoft} />)}
        <Path d="M-10 452C80 420 140 470 230 440S340 440 400 420V500H-10Z" fill={theme.mapWater} />
      </Svg>}
      <Svg width={390 * scale} height={480 * scale} viewBox="0 0 390 480" aria-hidden style={{ position: "absolute" }}><Path d={route} fill="none" stroke={theme.greenSoft} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /><Line d={route} color="green" width={8} part={on ? part : 0} ms={1000} steady /><Circle cx={Number(/^M(-?[\d.]+)/.exec(route)?.[1] ?? 0)} cy={Number(/^M-?[\d.]+[ ,](-?[\d.]+)/.exec(route)?.[1] ?? 0)} r={8} fill={theme.card} stroke={theme.green} strokeWidth={4} /></Svg>
      <Along d={route} part={on ? part : 0} ms={1000} steady scale={scale} size={[32, 32]} aria-hidden>{walking && <Loop name="halo" style={{ position: "absolute", width: 32, height: 32 }}><View className="size-8 rounded-full bg-green" /></Loop>}<View className="absolute inset-1 rounded-full border-4 border-primary-foreground bg-green" /></Along>
      <View className="absolute inset-x-4 flex-row items-center justify-between" style={{ top: top + 7 }}>
        {onBack ? <RoundButton icon={ChevronLeftIcon} label="Back" onPress={onBack} /> : <View className="size-11" />}
        <View className="h-11 flex-row items-center gap-2 rounded-full bg-card px-4.5"><Loop name="live" paused={!walking}><View className={cn("size-2.5 rounded-full", walking ? "bg-green" : "bg-input")} /></Loop><Text role="status" className="text-sm/5 font-semibold">{walking ? "Walking" : "Paused"}</Text></View>
        {onCenter ? <RoundButton icon={LocationIcon} label="Center the map on me" onPress={onCenter} /> : <View className="size-11" />}
      </View>
      <Enter className="absolute inset-x-0 bottom-0 min-h-99 justify-between gap-3 rounded-t-[32px] bg-card px-5 pt-5.5" style={{ paddingBottom: Math.max(16, bottom) }}>
        <View className="items-center"><Text role="heading" className="text-sm/5 font-semibold text-muted-foreground">{title}</Text><Text role="timer" aria-label={`${Math.floor(seconds / 60)} minutes ${seconds % 60} seconds`} className="text-[68px]/[74px] font-bold tracking-[-2.6px] tabular-nums">{clock(seconds)}</Text></View>
        <View className="flex-row rounded-[24px] bg-green-surface px-1.5 py-3.5">{([[km.toFixed(2), "km"], [steps.toLocaleString("en-US"), "steps"], ...(heartRate ? [[String(heartRate), "heart rate"]] : [])]).map(([n, name]) => <View key={name} className="flex-1 items-center"><Text className="text-2xl/7.5 font-bold tracking-[-0.5px] tabular-nums">{n}</Text><Text className="text-sm/5.5 text-muted-foreground">{name}</Text></View>)}</View>
        <View className="gap-2"><View className="flex-row justify-between"><Text className="text-sm/5 font-semibold">{stepsToday.toLocaleString("en-US")} steps today</Text><Text className="text-sm/5 text-muted-foreground">{goal.toLocaleString("en-US")}</Text></View><View role="progressbar" aria-label="Steps today" aria-valuenow={Math.min(stepsToday, goal)} aria-valuemin={0} aria-valuemax={goal} className="h-3.5 overflow-hidden rounded-full bg-green-soft"><Glide className="h-3.5 rounded-full bg-green" style={{ width: on ? `${Math.min(100, (stepsToday / goal) * 100)}%` : "0%" }} /></View></View>
        <View className="flex-row gap-2.5"><Button size="lg" variant="secondary" className="flex-1" onPress={() => onWalkingChange(!walking)}><Icon icon={walking ? PauseIcon : PlayIcon} size={20} strokeWidth={2} />{walking ? "Pause" : "Carry on"}</Button><Button size="lg" className="flex-1" onPress={onFinish}><Icon icon={CheckIcon} size={20} strokeWidth={2} color="primaryForeground" />Finish</Button></View>
      </Enter>
    </View>
  )
}

export { StepsWalkScreen, type StepsWalkScreenProps }
