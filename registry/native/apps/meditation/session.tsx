import * as React from "react"
import { Pressable, useWindowDimensions, View } from "react-native"
import { Path, Svg } from "react-native-svg"

import { PauseIcon, PlayIcon, RainIcon, VolumeOffIcon, WavesIcon } from "../../../shared/app-icons"
import { CloseIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Loop } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { Range, RoundButton } from "../parts"
import { Pond } from "./pond"

const SOUNDS = { rain: ["Rain", RainIcon], waves: ["Waves", WavesIcon], quiet: ["Quiet", VolumeOffIcon] } as const
export type SessionSound = keyof typeof SOUNDS
type MeditationSessionScreenProps = Insets & {
  title: string
  subtitle: string
  /** Seconds. Your player holds the time, and this screen shows it and asks for changes. */
  length: number
  at: number
  onSeek: (at: number) => void
  playing: boolean
  onPlayingChange: (playing: boolean) => void
  /** The words being said now. Captions are on unless the person turns them off. */
  caption: string
  sound: SessionSound
  onSoundChange: (sound: SessionSound) => void
  onLeave: () => void
}
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

/** During a session: the pond, the words, and big controls you can find with half an eye open. */
function MeditationSessionScreen({ title, subtitle, length, at, onSeek, playing, onPlayingChange, caption, sound, onSoundChange, onLeave, top = 0, bottom = 0 }: MeditationSessionScreenProps) {
  const theme = useTheme(), { width } = useWindowDimensions(), [captions, setCaptions] = React.useState(true), go = (by: number) => onSeek(Math.max(0, Math.min(length, at + by)))
  return (
    <View className="flex-1 overflow-hidden bg-pond">
      <View className="absolute"><Pond width={width} height={560} orange="M110 240C110 190 290 190 290 240S110 290 110 240Z" white="M280 215C230 265 140 265 120 215S260 185 280 215Z" paused={!playing} /></View>
      {sound === "rain" && <View aria-hidden pointerEvents="none" className="absolute inset-x-0 top-31.25">{Array.from({ length: 10 }, (_, i) => <Loop key={i} name="drizzle" delay={-((i * 190) % 1100)} paused={!playing} style={{ position: "absolute", left: 28 + i * 36, top: 28 + ((i * 53) % 200) }}><Svg width={5} height={18}><Path d="M2 2v14" stroke={theme.pondMist} strokeWidth={2.5} strokeLinecap="round" /></Svg></Loop>)}</View>}
      <View className="absolute inset-x-4 flex-row items-center justify-between" style={{ top: top + 7 }}><RoundButton icon={CloseIcon} strokeWidth={2} label="Leave" onPress={onLeave} className="bg-pond-deep" color="primaryForeground" /><Pressable role="switch" aria-checked={captions} aria-label="Captions" onPress={() => setCaptions(!captions)} className={cn("h-11 justify-center rounded-full px-4 active:opacity-80", captions ? "bg-primary-foreground" : "bg-pond-deep")}><Text className={cn("font-semibold", captions ? "text-pond-ink" : "text-primary-foreground")}>Captions</Text></Pressable></View>
      {captions && <Text aria-live="polite" className="absolute inset-x-7.5 text-center text-[27px]/8.5 font-bold tracking-[-0.5px] text-primary-foreground" style={{ top: top + 81 }}>{caption}</Text>}
      <View className="absolute inset-x-0 bottom-0 min-h-82.5 justify-between gap-3 rounded-t-[32px] bg-pond-deep px-5 pt-6" style={{ paddingBottom: Math.max(16, bottom) }}>
        <View><Text role="heading" className="text-center text-[22px]/7 font-bold text-primary-foreground">{title}</Text><Text className="text-center text-sm/5 text-pond-mist">{subtitle}</Text></View>
        <View><Range aria-label="Place in the session" value={at} min={0} max={length} step={1} onValueChange={onSeek} format={clock} className="h-8" track="bg-pond-light" fill="bg-pond-mist" /><View className="flex-row justify-between"><Text className="text-sm/5 text-pond-mist tabular-nums">{clock(at)}</Text><Text className="text-sm/5 text-pond-mist tabular-nums">{clock(length - at)} left</Text></View></View>
        <View className="flex-row items-center justify-center gap-6.5"><Jump label="Back 15 seconds" onPress={() => go(-15)}>−15</Jump><Pressable role="button" aria-label={playing ? "Pause" : "Play"} onPress={() => onPlayingChange(!playing)} className="size-19 items-center justify-center rounded-full bg-primary-foreground active:opacity-80"><Icon icon={playing ? PauseIcon : PlayIcon} size={34} strokeWidth={2} color="pondInk" /></Pressable><Jump label="Forward 15 seconds" onPress={() => go(15)}>+15</Jump></View>
        <View role="radiogroup" aria-label="Background sound" className="flex-row gap-2">{(Object.keys(SOUNDS) as SessionSound[]).map((s) => { const on = s === sound; return <Pressable key={s} role="radio" aria-checked={on} aria-label={SOUNDS[s][0]} onPress={() => onSoundChange(s)} className={cn("h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-full active:opacity-80", on ? "bg-primary-foreground" : "bg-pond-light")}><Icon icon={SOUNDS[s][1]} size={20} color={on ? "pondInk" : "primaryForeground"} /><Text className={cn("text-[15px]/5.5 font-semibold", on ? "text-pond-ink" : "text-primary-foreground")}>{SOUNDS[s][0]}</Text></Pressable> })}</View>
      </View>
    </View>
  )
}

function Jump({ label, onPress, children }: { label: string; onPress: () => void; children: string }) {
  return <Pressable role="button" aria-label={label} onPress={onPress} className="size-14 items-center justify-center rounded-full bg-pond-light active:opacity-80"><Text className="font-bold text-primary-foreground">{children}</Text></Pressable>
}

export { MeditationSessionScreen, type MeditationSessionScreenProps }
