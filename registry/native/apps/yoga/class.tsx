import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import type { PoseName } from "../../../shared/art/moves"
import { PauseIcon, PlayIcon } from "../../../shared/app-icons"
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Figure } from "../../motion/figure"
import { Glide, useTick } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { RoundButton, Stage } from "../parts"

export type YogaStep = { pose: PoseName; name: string; breaths: number; /** An easier way to do it, or what to look for. */ tip: string }
type YogaClassScreenProps = Insets & { steps: YogaStep[]; /** Seconds for one breath in, and the same out. */ breath?: number; onLeave: () => void; onFinish: () => void }

/** A class counted in breaths, not seconds. The figure flows from pose to pose, and the circle breathes with you. */
function YogaClassScreen({ steps, breath = 3.6, onLeave, onFinish, top = 0, bottom = 0 }: YogaClassScreenProps) {
  const [at, setAt] = React.useState(0), [half, setHalf] = React.useState(0), [running, setRunning] = React.useState(true), step = steps[at], taken = Math.floor(half / 2), inwards = half % 2 === 0
  const go = (by: number) => { if (at + by >= steps.length) return onFinish(); setAt(Math.max(0, at + by)); setHalf(0) }
  useTick(() => (half + 1 < step.breaths * 2 ? setHalf(half + 1) : go(1)), running, breath * 1000)
  return (
    <View className="flex-1 bg-wine">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow px-5" contentContainerStyle={{ paddingTop: top + 7, paddingBottom: Math.max(16, bottom) }}>
        <View className="flex-row items-center gap-3.5"><RoundButton icon={CloseIcon} strokeWidth={2} label="Leave the class" onPress={onLeave} className="bg-rose-solid" color="primaryForeground" /><View role="img" aria-label={`Pose ${at + 1} of ${steps.length}`} className="flex-1 flex-row gap-1.25">{steps.map((s, i) => <Glide key={i} className={cn("h-2 flex-1 rounded-full", i <= at ? "bg-primary-foreground" : "bg-rose-solid")} />)}</View><Text aria-hidden className="min-w-8.5 text-right font-bold text-primary-foreground tabular-nums">{at + 1}/{steps.length}</Text></View>
        <Stage height={356} className="mt-4.5">
          <Glide aria-hidden ms={breath * 1000} curve="ease-in-out" className="absolute top-4.5 left-6.25 size-75 rounded-[150px] bg-rose-solid" style={{ transform: [{ scale: running && inwards ? 1.05 : 0.9 }] }} />
          <View aria-hidden className="absolute inset-x-3.5 bottom-3 h-4 rounded-full bg-blush opacity-45" />
          <View className="absolute bottom-2 left-2.5"><Figure pose={step.pose} width={330} room={[240, 230]} feet={[126, 216]} top="sunshine" legs="blush" barefoot /></View>
        </Stage>
        <View className="mt-4 items-center"><Text role="heading" aria-live="polite" className="text-[34px]/10 font-bold tracking-[-1px] text-primary-foreground">{step.name}</Text><Text className="mt-1 min-h-6.25 text-center text-lg/6.25 text-petal">{step.tip}</Text><View role="img" aria-label={`${step.breaths - taken} breaths left`} className="mt-4.5 flex-row gap-2.25">{Array.from({ length: step.breaths }, (_, i) => <Glide key={i} className={cn("size-4 rounded-[8px]", i < taken ? "bg-sunshine" : i === taken ? "bg-primary-foreground" : "bg-rose-solid")} style={{ transform: [{ scale: i === taken ? 1.25 : 1 }] }} />)}</View><Text className="mt-2.5 font-semibold text-primary-foreground">{!running ? "Paused" : inwards ? "Breathe in" : "Breathe out"}</Text></View>
        <View className="mt-auto flex-row gap-2.5 pt-4"><Side icon={ChevronLeftIcon} label="Pose before" onPress={() => go(-1)} /><Pressable role="button" onPress={() => setRunning(!running)} className="h-12.5 flex-1 flex-row items-center justify-center gap-2 rounded-full bg-primary-foreground active:opacity-80"><Icon icon={running ? PauseIcon : PlayIcon} size={20} strokeWidth={2} color="wineInk" /><Text className="text-base/5 font-semibold text-wine-ink">{running ? "Pause" : "Carry on"}</Text></Pressable><Side icon={ChevronRightIcon} label="Next pose" onPress={() => go(1)} /></View>
      </ScrollView>
    </View>
  )
}

function Side({ icon, label, onPress }: { icon: typeof ChevronLeftIcon; label: string; onPress: () => void }) {
  return <Pressable role="button" aria-label={label} onPress={onPress} className="h-12.5 w-15 items-center justify-center rounded-full bg-rose-solid active:opacity-80"><Icon icon={icon} size={22} strokeWidth={2} color="primaryForeground" /></Pressable>
}

export { YogaClassScreen, type YogaClassScreenProps }
