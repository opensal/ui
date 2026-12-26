import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"
import { Circle, Svg } from "react-native-svg"

import type { Move } from "../../../shared/art/moves"
import { PauseIcon, PlayIcon, VolumeIcon, VolumeOffIcon } from "../../../shared/app-icons"
import { ChevronRightIcon, CloseIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Figure } from "../../motion/figure"
import { Line } from "../../motion/line"
import { Enter, Glide, useTick } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { Knob, RoundButton, Stage } from "../parts"

type Shown = { name: string; tip: string; move: Move }
export type ClassMove = Shown & { /** What changes in the easier version. Every move needs one. */ easier: Partial<Shown> }
type ClassesPlayScreenProps = Insets & { moves: ClassMove[]; seconds?: number; onLeave: () => void; onFinish: () => void; voice: boolean; onVoiceChange: (voice: boolean) => void; defaultEasier?: boolean }
const RING = "M170 12A158 158 0 1 1 169.99 12", SECONDS: Partial<Record<Move, number>> = { squat: 2.8, chair: 3.6, balance: 4.5, bridge: 3.4, fold: 5 }

/** During a class: the move, the time left, and an easier version that is always one tap away. */
function ClassesPlayScreen({ moves, seconds = 30, onLeave, onFinish, voice, onVoiceChange, defaultEasier = false, top = 0, bottom = 0 }: ClassesPlayScreenProps) {
  const theme = useTheme(), [at, setAt] = React.useState(0), [left, setLeft] = React.useState(seconds), [running, setRunning] = React.useState(true), [easier, setEasier] = React.useState(defaultEasier), base = moves[at], now = easier ? { ...base, ...base.easier } : base
  const next = () => { if (at === moves.length - 1) return onFinish(); setAt(at + 1); setLeft(seconds) }
  useTick(() => (left > 1 ? setLeft(left - 1) : next()), running)
  return (
    <View className="flex-1 bg-studio">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow px-5" contentContainerStyle={{ paddingTop: top + 7, paddingBottom: Math.max(16, bottom) }}>
        <View className="flex-row items-center gap-3.5"><RoundButton icon={CloseIcon} strokeWidth={2} label="Leave the class" onPress={onLeave} className="bg-studio-deep" color="primaryForeground" /><View role="img" aria-label={`Move ${at + 1} of ${moves.length}`} className="flex-1 flex-row gap-1.5">{moves.map((_, i) => <View key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-studio-light"><Glide ms={1000} className="h-2 rounded-full bg-primary-foreground" style={{ width: i < at ? "100%" : i === at ? `${((seconds + 1 - left) / seconds) * 100}%` : "0%" }} /></View>)}</View><Pressable role="switch" aria-checked={voice} aria-label="Voice" onPress={() => onVoiceChange(!voice)} className={cn("size-11 items-center justify-center rounded-full active:opacity-80", voice ? "bg-primary-foreground" : "bg-studio-deep")}><Icon icon={voice ? VolumeIcon : VolumeOffIcon} size={22} color={voice ? "violetSolid" : "primaryForeground"} /></Pressable></View>
        <Stage width={340} height={340} className="mt-7.5">
          <Svg width={340} height={340} aria-hidden style={{ position: "absolute", overflow: "visible" }}><Circle cx={170} cy={170} r={158} fill={theme.studioDeep} stroke={theme.studioLight} strokeWidth={12} /><Line d={RING} color="sunshine" width={12} part={left / seconds} ms={1000} steady /></Svg>
          <Enter how="pop" key={now.move} className="absolute top-3.5 left-11.25"><Figure move={now.move} width={250} feet={now.move === "bridge" ? [114, 216] : [100, 216]} seconds={SECONDS[now.move]} paused={!running} skin="skin2" top="sunshine" legs="hair" mat="studioLight" chair={now.move === "chair" ? "studioMist" : undefined} /></Enter>
        </Stage>
        <View className="mt-4.5 items-center"><Text role="timer" className="text-[72px]/19 font-bold tracking-[-2.5px] text-primary-foreground tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</Text><Text role="heading" className="text-3xl/9 font-bold tracking-[-0.7px] text-primary-foreground">{now.name}</Text><Text className="mt-1 text-center text-lg/6.25 text-studio-mist">{now.tip}</Text></View>
        <View className="mt-auto gap-4 pt-4">
          <Pressable role="switch" aria-checked={easier} aria-label="Easier version" onPress={() => setEasier(!easier)} className="h-14 flex-row items-center gap-3 rounded-full bg-studio-deep pr-4.5 pl-5 active:opacity-80"><Text className="flex-1 font-semibold text-primary-foreground">Easier version</Text><Knob on={easier} className="bg-green-solid" offClassName="bg-studio-light" /></Pressable>
          <View className="flex-row gap-2.5"><Pressable role="button" onPress={() => setRunning(!running)} className="h-12.5 flex-1 flex-row items-center justify-center gap-2 rounded-full bg-primary-foreground active:opacity-80"><Icon icon={running ? PauseIcon : PlayIcon} size={20} strokeWidth={2} color="violetSolid" /><Text className="text-base/5 font-semibold text-violet-solid">{running ? "Pause" : "Carry on"}</Text></Pressable><Pressable role="button" onPress={next} className="h-12.5 flex-1 flex-row items-center justify-center gap-2 rounded-full bg-studio-light active:opacity-80"><Text className="text-base/5 font-semibold text-primary-foreground">Skip</Text><Icon icon={ChevronRightIcon} size={20} strokeWidth={2} color="primaryForeground" /></Pressable></View>
        </View>
      </ScrollView>
    </View>
  )
}

export { ClassesPlayScreen, type ClassesPlayScreenProps }
