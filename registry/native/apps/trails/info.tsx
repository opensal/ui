import * as React from "react"
import { ScrollView, useWindowDimensions, View } from "react-native"
import { Circle, Path, Svg } from "react-native-svg"

import type { Picture as Drawing } from "../../../shared/art/picture"
import { DayIcon, NavigateIcon } from "../../../shared/app-icons"
import { ChevronLeftIcon, ShareIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Line } from "../../motion/line"
import { Enter, Glide, useEntrance } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { Heading, RoundButton, Tick, useSlim } from "../parts"

type TrailsInfoScreenProps = Insets & {
  title: string
  /** How hard it is and why, in plain words. */
  ground: string
  picture: Drawing
  km: number
  /** Meters uphill in all. */
  climb: number
  time: string
  /** Meters above the sea, at even distances from start to end. */
  heights: number[]
  defaultPoint?: number
  /** What to know before you go. */
  notice?: { lead: string; rest: string }
  /** 0 is not saved, 100 is saved, and in between it is on its way. */
  offline: number
  onOffline: () => void
  onStart: () => void
  onShare?: () => void
  onBack?: () => void
}

/** Before you go: the ups and downs under your finger, daylight, and the map saved for places with no signal. */
function TrailsInfoScreen({ title, ground, picture, km, climb, time, heights, defaultPoint = 0, notice, offline, onOffline, onStart, onShare, onBack, top = 0, bottom = 0 }: TrailsInfoScreenProps) {
  const theme = useTheme(), slim = useSlim(), { on, count } = useEntrance(), { width } = useWindowDimensions(), wide = width - 72, last = heights.length - 1, [at, setAt] = React.useState(defaultPoint), low = Math.min(...heights), high = Math.max(...heights)
  const x = (i: number) => (i / last) * wide, y = (v: number) => 78 - ((v - low) / (high - low)) * 66, line = `M${heights.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("L")}`, where = `${((at / last) * km).toFixed(1)} km, ${heights[at]} m high`
  const move = (px: number) => setAt(Math.max(0, Math.min(last, Math.round(((px - 8) / wide) * last))))
  return (
    <View className="flex-1 bg-background">
      <Picture picture={picture} width={width} height={330} fill="bottom" style={{ position: "absolute" }} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow">
        <Enter className="mt-72.5 grow gap-3.5 rounded-t-[32px] bg-card px-5 pt-5" style={{ paddingBottom: Math.max(16, bottom) }}>
          <View><Text role="heading" className="text-[28px]/8.5 font-bold tracking-[-0.7px]">{title}</Text><Text className="text-muted-foreground">{ground}</Text></View>
          <View className="flex-row gap-2">{[[`${count(km, 1)} km`, "around"], [`${count(climb)} m`, "uphill"], [time, "walking"]].map(([n, name]) => <View key={name} className="min-w-0 flex-1 rounded-[20px] bg-green-surface px-3 py-2.5"><Text className={cn("text-[22px]/7 font-bold tracking-[-0.4px] tabular-nums", slim && "text-lg/7")}>{n}</Text><Text className="text-sm/5.5 text-green-foreground">{name}</Text></View>)}</View>
          <View aria-label="Ups and downs" className="rounded-[24px] border border-border px-3.75 pt-3 pb-2.5">
            <View className="flex-row items-baseline justify-between"><Heading>Ups and downs</Heading><Text className="text-sm/5 font-semibold text-green-foreground tabular-nums">{where}</Text></View>
            <View className="mt-1 h-23">
              <Glide delay={500} style={{ opacity: on ? 1 : 0 }}><Svg width={wide} height={92} aria-hidden><Path d={`${line}L${wide} 92L0 92Z`} fill={theme.greenSurface} /></Svg></Glide>
              <Svg width={wide} height={92} aria-hidden style={{ position: "absolute", overflow: "visible" }}><Line d={line} color="green" width={4} part={on ? 1 : 0} /></Svg>
              <Glide ms={150} className="absolute" style={{ transform: [{ translateX: x(at) - 1 }] }}><Svg width={2} height={92} aria-hidden style={{ overflow: "visible" }}><Path d="M1 0V92" stroke={theme.greenForeground} strokeWidth={2} strokeDasharray="3 4" /></Svg></Glide>
              <Glide ms={150} className="absolute" style={{ transform: [{ translateX: x(at) - 10.5 }, { translateY: y(heights[at]) - 10.5 }] }}><Svg width={21} height={21} aria-hidden><Circle cx={10.5} cy={10.5} r={8} fill={theme.card} stroke={theme.green} strokeWidth={5} /></Svg></Glide>
              <View accessible role="slider" accessibilityRole="adjustable" aria-label="Move along the trail" accessibilityValue={{ min: 0, max: last, now: at, text: where }} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => setAt(Math.max(0, Math.min(last, at + (e.nativeEvent.actionName === "increment" ? 1 : -1))))} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={(e) => move(e.nativeEvent.locationX)} onResponderMove={(e) => move(e.nativeEvent.locationX)} className="absolute -inset-x-2 inset-y-0" />
            </View>
          </View>
          {notice && <View className="flex-row items-center gap-3 rounded-[22px] bg-amber-surface px-3.5 py-3"><Icon icon={DayIcon} size={24} color="amberForeground" /><Text className="min-w-0 flex-1 text-sm/5"><Text className="text-sm/5 font-semibold">{notice.lead}</Text>{` ${notice.rest}`}</Text></View>}
          <View className="mt-auto flex-row gap-2.5"><Button size="lg" variant="secondary" className="flex-1 overflow-hidden" onPress={onOffline}><Glide ms={200} className="absolute inset-y-0 left-0 bg-green-soft" style={{ width: `${offline}%` }} />{offline >= 100 && <Enter how="pop"><Tick size={16} color="foreground" /></Enter>}{offline >= 100 ? "Saved" : offline > 0 ? "Saving map" : "Save offline"}</Button><Button size="lg" className="flex-1" onPress={onStart}><Icon icon={NavigateIcon} size={20} strokeWidth={2} color="primaryForeground" />Start</Button></View>
        </Enter>
      </ScrollView>
      <View pointerEvents="box-none" className="absolute inset-x-4 flex-row justify-between" style={{ top: top + 7 }}>{onBack ? <RoundButton icon={ChevronLeftIcon} label="Back" onPress={onBack} /> : <View />}{onShare && <RoundButton icon={ShareIcon} label="Share this trail" onPress={onShare} />}</View>
    </View>
  )
}

export { TrailsInfoScreen, type TrailsInfoScreenProps }
