import * as React from "react"
import { View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { HILLS } from "../../shared/art/scenery"
import { walkAt } from "../../shared/patient"
import { useTheme } from "../lib/use-theme"
import { cn } from "../lib/utils"
import { Glide } from "../motion/motion"
import { Picture } from "../motion/picture"
import { useRoom } from "../staff/parts"
import { Text } from "../ui/text"

type GoalWalkProps = { /** "Blood pressure under 130 over 80" */ goal: string; done: number; of: number; /** "done this week" */ unit?: string; /** Who is walking: their face. */ face: React.ReactNode; className?: string }

/** A goal as a walk up a hill. They go a little further with each thing they do, and never back. */
function GoalWalk({ goal, done, of, unit = "done", face, className }: GoalWalkProps) {
  const theme = useTheme(), [room, measure] = useRoom(), tall = (room * HILLS.height) / HILLS.width, at = walkAt(of ? done / of : 0)
  return (
    <View role="progressbar" accessible aria-label={goal} aria-valuetext={`${done} of ${of} ${unit}`} aria-valuemin={0} aria-valuemax={of} aria-valuenow={done} onLayout={measure} className={cn("w-full max-w-140 overflow-hidden rounded-panel", className)} style={{ height: tall }}>
      <View className="absolute inset-0"><Picture picture={HILLS} width={room} /></View>
      <View className="p-4"><Text className="text-xl/7 font-semibold">{goal}</Text><Text className="text-sm/5">{`${done} of ${of} ${unit}`}</Text></View>
      <View aria-hidden className="absolute" style={{ left: room * 0.79, top: tall * 0.58 - 40 }}><Svg width={26} height={40} viewBox="0 0 26 40"><Path d="M4 2V40" stroke={theme.foreground} strokeWidth={3} /><Path d="M5 3H25L19 10L25 17H5Z" fill={theme.primary} /></Svg></View>
      <Glide ms={900} style={{ position: "absolute", left: 0, top: 0, transform: [{ translateX: (room * at.x) / 100 - 26 }, { translateY: (tall * at.y) / 100 - 52 }] }}><View aria-hidden className="size-13 items-center justify-end overflow-hidden rounded-full border-3 border-on-solid bg-amber-soft">{face}</View></Glide>
    </View>
  )
}

export { GoalWalk, type GoalWalkProps }
