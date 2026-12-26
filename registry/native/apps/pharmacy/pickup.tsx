import * as React from "react"
import { View } from "react-native"

import { LocationIcon } from "../../../shared/app-icons"
import { InfoIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Enter, Glide, useEntrance } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Panel, Tear, Tick } from "../parts"

type PharmacyPickupScreenProps = Insets & {
  place: string
  /** The number to say at the counter. */
  code: string
  name: string
  toPay: string
  /** What has happened so far, oldest first. */
  steps: { title: string; detail: string }[]
  keptUntil: string
  collected: boolean
  onCollectedChange: (collected: boolean) => void
  onDirections: () => void
  onBack?: () => void
}

/** The code to say, big enough to read across a counter, and where the order is. */
function PharmacyPickupScreen({ place, code, name, toPay, steps, keptUntil, collected, onCollectedChange, onDirections, onBack, ...edges }: PharmacyPickupScreenProps) {
  const { on } = useEntrance(), all = [...steps.map((s) => ({ ...s, done: true })), { title: collected ? "Picked up" : "Pick it up", detail: collected ? "Today, just now" : `We keep it until ${keptUntil}`, done: collected }]
  return (
    <AppScreen {...edges} hue="amber" title="Pickup" subtitle={place} onBack={onBack} hero={
      <View className="mt-3 rounded-[28px] bg-navy px-4.5 pt-4.5 pb-5">
        <Text className="text-center text-sm/5 font-semibold text-navy-mist">Say this number at the counter</Text>
        <View role="img" aria-label={`Pickup number ${[...code].join(" ")}`} className="mt-3 mb-3.5 flex-row justify-center gap-2.5">{[...code].map((n, i) => <Enter key={i} how="flip" delay={i * 140} className="h-24 w-19 items-center justify-center rounded-[22px] bg-primary-foreground"><Text className="text-[64px]/24 font-bold text-navy-ink tabular-nums">{n}</Text></Enter>)}</View>
        <Tear className="border-navy-light" />
        <View className="mt-3.5 flex-row justify-between"><View><Text className="text-sm/5.5 text-navy-mist">For</Text><Text className="font-semibold text-primary-foreground">{name}</Text></View><View className="items-end"><Text className="text-sm/5.5 text-navy-mist">To pay</Text><Text className="font-semibold text-primary-foreground tabular-nums">{toPay}</Text></View></View>
      </View>
    } footer={<View className="flex-row gap-2.5"><Button size="lg" variant="secondary" className="flex-1" onPress={onDirections}><Icon icon={LocationIcon} size={20} strokeWidth={2} />Directions</Button><Button size="lg" className={cn("flex-1", collected && "bg-green-solid")} onPress={() => onCollectedChange(!collected)}>{collected ? "I have it" : "I am here"}</Button></View>}>
      <Panel aria-label="Progress" className="px-4 pt-3.5 pb-1">{all.map((s, i) => <View key={i} className="min-h-13 flex-row gap-3.5"><View className="items-center"><Glide className={cn("size-7.5 items-center justify-center rounded-full border-2", s.done ? "border-green-solid" : "border-input", s.done && on && "bg-green-solid")}>{s.done && <Tick size={15} />}</Glide>{i < all.length - 1 && <View className="my-0.75 w-1 flex-1 overflow-hidden rounded-full bg-muted"><Glide delay={i * 250} className="w-1 bg-green-solid" style={{ height: on && all[i + 1].done ? "100%" : "0%" }} /></View>}</View><View className="min-w-0 flex-1 pt-0.75"><Text className="font-semibold">{s.title}</Text><Text className="text-sm/4.5 text-muted-foreground">{s.detail}</Text></View></View>)}</Panel>
      <Enter className="flex-row items-center gap-3 rounded-[24px] bg-amber-surface px-4 py-3"><Icon icon={InfoIcon} size={24} color="amberForeground" /><Text className="min-w-0 flex-1 text-sm/5"><Text className="text-sm/5 font-semibold">New to you?</Text> Ask the pharmacist how to take it before you leave.</Text></Enter>
    </AppScreen>
  )
}

export { PharmacyPickupScreen, type PharmacyPickupScreenProps }
