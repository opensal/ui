import * as React from "react"
import { Pressable, View } from "react-native"
import { Circle, Path, Rect, Svg } from "react-native-svg"

import { DeliveryIcon, StoreIcon } from "../../../shared/app-icons"
import { CheckIcon } from "../../../shared/icons"
import { useTheme } from "../../lib/use-theme"
import { cn } from "../../lib/utils"
import { Enter, Glide, useEntrance } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, SwitchRow } from "../parts"

const WAYS = { pickup: [StoreIcon, "Pick it up"], delivery: [DeliveryIcon, "Bring it to me"] } as const
export type RefillWay = keyof typeof WAYS
type PharmacyRefillScreenProps = Insets & {
  name: string
  strength: string
  directions: string
  /** Tablets left now, and in a new bottle. */
  left: number
  full: number
  runsOut: string
  /** When each way gets it to the person, and what to say once it is ordered. */
  ways: Record<RefillWay, { when: string; ordered: string }>
  refillsLeft: number
  /** Off until the person turns it on. */
  monthly: boolean
  onMonthlyChange: (monthly: boolean) => void
  ordered: boolean
  onOrder: (way: RefillWay) => void
  onCancelOrder: () => void
  onBack?: () => void
}

/** Order the next bottle. You can see what is left in this one, and nothing renews by itself unless you say so. */
function PharmacyRefillScreen({ name, strength, directions, left, full, runsOut, ways, refillsLeft, monthly, onMonthlyChange, ordered, onOrder, onCancelOrder, onBack, ...edges }: PharmacyRefillScreenProps) {
  const theme = useTheme(), { on, count } = useEntrance(), [way, setWay] = React.useState<RefillWay>("pickup"), inside = Math.min(30, ordered ? full : left), scale = 196 / 220, refills = refillsLeft - (ordered ? 1 : 0)
  return (
    <AppScreen {...edges} hue="amber" title={name} subtitle={directions} onBack={onBack} hero={
      <View className="mt-1.5 -mb-1 -ml-3.5 flex-row items-center">
        <View role="img" aria-label={`${ordered ? full : left} tablets in the bottle`} style={{ width: 196, height: 246 }}><View style={{ width: 220, height: 276, transform: [{ scale }], transformOrigin: "top left" }}>
          <Glide style={{ position: "absolute", transform: [{ translateY: ordered ? -6 : 0 }] }}><Svg width={220} height={60}><Rect x={36} y={14} width={148} height={40} rx={13} fill={theme.navy} /></Svg></Glide>
          <Svg width={220} height={276} style={{ position: "absolute" }}><Rect x={30} y={56} width={160} height={210} rx={30} fill={theme.bottleGlass} /></Svg>
          <View className="absolute overflow-hidden rounded-[30px]" style={{ left: 30, top: 56, width: 160, height: 210 }}>{Array.from({ length: 30 }, (_, i) => { const row = Math.floor(i / 6), here = on && i < inside; return <Glide key={i} delay={here ? (ordered && i >= left ? (i - left) * 55 : i * 70) : 0} style={{ position: "absolute", left: 12 + (i % 6) * 20 + (row % 2 ? 10 : 0), top: 180 - row * 19, opacity: here ? 1 : 0, transform: [{ translateY: here ? 0 : -190 }] }}><Svg width={20} height={20}><Circle cx={10} cy={10} r={9} fill={theme.primaryForeground} /><Path d="M5 12l10 -4" stroke={theme.labelLine} strokeWidth={2} strokeLinecap="round" /></Svg></Glide> })}</View>
          <Svg width={220} height={276} style={{ position: "absolute" }}><Rect x={30} y={56} width={160} height={210} rx={30} fill="none" stroke={theme.bottle} strokeWidth={8} /><Rect x={48} y={84} width={124} height={62} rx={12} fill={theme.primaryForeground} /></Svg>
          <Text className="absolute inset-x-12 top-[92px] text-center text-[17px]/5.5 font-bold text-navy" numberOfLines={1}>{name}</Text><Text className="absolute inset-x-12 top-[114px] text-center text-sm/5.5 text-navy-raised" numberOfLines={1}>{strength}</Text>
        </View></View>
        <View className="min-w-0 flex-1"><Text className="text-[72px]/18 font-bold tracking-[-3px] tabular-nums">{ordered ? full : count(left)}</Text><Text className="text-lg/6 font-semibold">{ordered ? "tablets coming" : "days left"}</Text><Text className="mt-2 text-sm/5 text-amber-foreground">{ordered ? ways[way].ordered : `Runs out on ${runsOut}`}</Text></View>
      </View>
    } footer={<Button size="lg" className={ordered ? "bg-green-solid" : undefined} onPress={() => (ordered ? onCancelOrder() : onOrder(way))}>{ordered && <Enter how="pop"><Icon icon={CheckIcon} size={22} strokeWidth={2.4} color="primaryForeground" /></Enter>}{ordered ? "Refill ordered" : "Order my refill"}</Button>}>
      <View role="radiogroup" aria-label="How would you like it?" className="flex-row gap-2.5">{(Object.keys(WAYS) as RefillWay[]).map((w) => { const now = w === way; return <Pressable key={w} role="radio" aria-checked={now} aria-label={`${WAYS[w][1]}. ${ways[w].when}`} onPress={() => setWay(w)} className={cn("min-w-0 flex-1 gap-1 rounded-[24px] border-2 px-3.5 py-3 active:opacity-80", now ? "border-blue bg-blue-surface" : "border-border bg-card")}><Icon icon={WAYS[w][0]} size={26} color={now ? "blueForeground" : "mutedForeground"} /><Text className="font-semibold">{WAYS[w][1]}</Text><Text className="text-sm/5 text-muted-foreground">{ways[w].when}</Text></Pressable> })}</View>
      <SwitchRow title="Refill for me each month" detail={monthly ? "We text you before we send it" : "Off. You ask each time"} on={monthly} onChange={onMonthlyChange} className="rounded-[24px] border border-border bg-card px-4 py-3" />
      <Text className="text-center text-sm/5 text-muted-foreground">{refills} {refills === 1 ? "refill" : "refills"} left on this prescription</Text>
    </AppScreen>
  )
}

export { PharmacyRefillScreen, type PharmacyRefillScreenProps }
