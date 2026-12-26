import * as React from "react"
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native"
import { Circle, Path, Rect, Svg } from "react-native-svg"

import { PlayIcon } from "../../../shared/app-icons"
import type { IconShape } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Glide, Loop } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { Choices, Heading } from "../parts"

export type SleepSound = { id: string; title: string; detail: string; icon: IconShape; color: "bg-night-mist" | "bg-pond-mist" | "bg-gold" }
type MeditationSleepScreenProps = Insets & {
  title?: string
  subtitle?: string
  sounds: SleepSound[]
  playing: string | null
  onPlayingChange: (id: string | null) => void
  /** Minutes until it fades out, or 0 to play until it is stopped. */
  fade: number
  onFadeChange: (minutes: number) => void
  /** When it will be quiet, such as "Quiet by 11:10 pm". */
  quiet: string
  bar?: React.ReactNode
}
const FADES = [15, 30, 60, 0], MOON: Record<number, number> = { 15: 46, 30: 28, 60: 8, 0: 0 }
const STARS = [[326, 75, 2.4], [361, 176, 2.4], [246, 73, 2.4], [88, 38, 1.8], [135, 13, 2.4], [72, 43, 1.4], [101, 186, 1.4], [162, 164, 2.4], [355, 96, 1.4], [254, 130, 2.4], [139, 15, 2.4], [214, 14, 2.4], [239, 21, 2.4], [108, 40, 1.4], [244, 98, 2.4], [276, 74, 1.8], [367, 149, 1.4], [328, 48, 2.4], [255, 51, 2.4], [315, 146, 1.8]]
const TREES = [[34, 330, 1.3], [66, 342, 1], [350, 334, 1.4]].map(([x, y, s]) => `M${x} ${y - 46 * s}L${x + 13 * s} ${y - 22 * s}H${x + 7 * s}L${x + 17 * s} ${y}H${x - 17 * s}L${x - 7 * s} ${y - 22 * s}H${x - 13 * s}Z`)

/** For bed. It is dark whatever the phone's setting is, and the moon goes down sooner when the sound fades sooner. */
function MeditationSleepScreen({ title = "Time to wind down", subtitle = "Your screen will dim soon", sounds, playing, onPlayingChange, fade, onFadeChange, quiet, bar, top = 0 }: MeditationSleepScreenProps) {
  const theme = useTheme(), { width, height } = useWindowDimensions()
  return (
    <View className="flex-1 bg-night">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow">
        <View aria-hidden pointerEvents="none" className="absolute h-105 w-97.5" style={width === 390 ? undefined : { transform: [{ scale: width / 390 }], transformOrigin: "top left" }}>
          {STARS.map(([x, y, r], i) => <Loop key={i} name="twinkle" delay={((i * 1.7) % 4) * 1000} style={{ position: "absolute", left: x - r, top: y - r }}><Svg width={2 * r} height={2 * r}><Circle cx={r} cy={r} r={r} fill={theme.nightStar} /></Svg></Loop>)}
          <Glide ms={1200} className="absolute" style={{ transform: [{ translateY: MOON[fade] ?? 28 }] }}><Svg width={390} height={200}><Circle cx={278} cy={96} r={54} fill={theme.nightHill} opacity={0.6} /><Circle cx={278} cy={96} r={34} fill={theme.gold} /><Circle cx={290} cy={86} r={28} fill={theme.night} opacity={0.95} /></Svg></Glide>
          <Svg width={390} height={420} style={{ position: "absolute" }}><Path d="M0 268L70 206L128 250L196 188L262 244L320 208L390 256V420H0Z" fill={theme.nightRaised} /><Path d="M0 306C80 276 160 292 230 300S340 280 390 290V420H0Z" fill={theme.nightHill} />{TREES.map((d) => <Path key={d} d={d} fill={theme.nightRaised} stroke={theme.nightRaised} strokeWidth={3} strokeLinejoin="round" />)}<Path d="M196 318l26 -20l26 20v26h-52z" fill={theme.nightRaised} /></Svg>
          {height > 844 && <View className="absolute inset-x-0 top-104 bg-night-hill" style={{ height }} />}
          <Loop name="twinkle" style={{ position: "absolute", left: 214, top: 322 }}><Svg width={16} height={16}><Rect width={16} height={16} rx={3} fill={theme.gold} /></Svg></Loop>
        </View>
        <View className="mx-5 min-h-80" style={{ marginTop: top + 5 }}><Text role="heading" className="w-41.25 text-3xl/8.75 font-bold tracking-[-0.8px] text-primary-foreground">{title}</Text><Text className="mt-1.5 text-night-mist">{subtitle}</Text></View>
        <View className="mt-auto gap-3 rounded-t-[32px] bg-night px-4 pt-4 pb-3.5">
          <View role="group" aria-label="Stories and sounds" className="gap-1">{sounds.map((s) => { const on = s.id === playing; return (
            <Pressable key={s.id} role="button" aria-pressed={on} aria-label={`${on ? "Stop" : "Play"} ${s.title}. ${s.detail}`} onPress={() => onPlayingChange(on ? null : s.id)} className={cn("flex-row items-center gap-3 rounded-[24px] py-2 pr-3.5 pl-2 active:opacity-80", on && "bg-night-raised")}>
              <View className={cn("size-13 items-center justify-center rounded-[18px]", s.color)}><Icon icon={s.icon} size={26} color="nightInk" /></View><View className="min-w-0 flex-1"><Text className="font-semibold text-primary-foreground">{s.title}</Text><Text className="text-sm/5.5 text-night-mist">{s.detail}</Text></View>
              <View className="w-11 items-center">{on ? <View aria-hidden className="h-5 flex-row items-end gap-0.75">{[0, 1, 2, 3].map((i) => <Loop key={i} name="bars" ms={1100} delay={i * -370} className="h-5 w-1 rounded-full bg-gold" style={{ transformOrigin: "bottom" }} />)}</View> : <Icon icon={PlayIcon} size={22} strokeWidth={2} color="primaryForeground" />}</View>
            </Pressable>) })}</View>
          <View className="rounded-[24px] bg-night-raised p-3.5"><View className="flex-row justify-between px-1 pb-2.5"><Heading className="text-primary-foreground">Fade out after</Heading><Text role="status" className="text-sm/5 text-night-mist tabular-nums">{quiet}</Text></View><Choices aria-label="Fade out after" options={FADES.map((m) => ({ value: m, label: m ? `${m} min` : "Never" }))} value={fade} onValueChange={onFadeChange} on={["bg-primary-foreground", "text-night-ink"]} off={["bg-night-hill", "text-primary-foreground"]} itemClassName="h-11.5" textClassName="text-base/5.5" /></View>
        </View>
      </ScrollView>
      {bar}
    </View>
  )
}

export { MeditationSleepScreen, type MeditationSleepScreenProps }
