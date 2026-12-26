import * as React from "react"
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native"

import { HILLS } from "../../../shared/art/scenery"
import type { IconShape } from "../../../shared/icons"
import { PencilIcon } from "../../../shared/app-icons"
import { cn } from "../../lib/utils"
import { Enter } from "../../motion/motion"
import { Picture } from "../../motion/picture"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppTitle, HUES, Panel, RoundButton, TickMark, type Hue } from "../parts"
import { Friend } from "./friend"

export type SmallThing = { id: string; label: string; icon: IconShape; hue: Hue }
type CompanionHomeScreenProps = Insets & {
  greeting: string
  /** What the friend is called. */
  friend: string
  /** Up to four small things. Each one done grows a leaf. */
  things: SmallThing[]
  done: string[]
  onDone: (done: string[]) => void
  onDress?: () => void
  bar?: React.ReactNode
}
const SAYS = ["That tickles!", "Nice one!", "I like it here."]

/** A friend that grows when you look after yourself. There are no streaks, and nothing is lost on a hard day. */
function CompanionHomeScreen({ greeting, friend, things, done, onDone, onDress, bar, top = 0 }: CompanionHomeScreenProps) {
  const { width } = useWindowDimensions(), [hops, setHops] = React.useState(0), n = Math.min(4, done.length), full = n === Math.min(4, things.length)
  return (
    <View className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="grow">
        <View className="h-99.5 overflow-hidden rounded-b-[32px]">
          <Picture picture={HILLS} width={width} height={398} fill="bottom" style={{ position: "absolute" }} />
          <View className="absolute inset-x-5" style={{ top: top + 5 }}><AppTitle hue="green" plain title={greeting} subtitle={full ? `${friend} is in full bloom` : `${friend} has ${n}${n === 1 ? " new leaf" : " new leaves"}`} aside={onDress && <RoundButton icon={PencilIcon} label="Dress up your pebble" onPress={onDress} />} /></View>
          <Enter how="pop" className="absolute top-29.5 w-50 self-center rounded-[22px] bg-card px-4 py-2.5"><Text role="status" className="text-center font-semibold">{!hops ? "Good to see you." : full ? "Look, a flower!" : SAYS[hops % 3]}</Text></Enter>
          <Pressable role="button" aria-label={`Pat ${friend}`} onPress={() => setHops(hops + 1)} className="absolute top-51.5 self-center"><Friend width={200} leaves={n} hop={hops} /></Pressable>
        </View>
        <View className="px-4 pt-3.5 pb-2.5"><Panel how="still" className="overflow-hidden px-4 pt-3">
          <View className="flex-row items-baseline justify-between gap-2 pb-2"><Text role="heading" className="shrink text-lg/6 font-bold">Small things today</Text><Text className="text-sm/5 text-muted-foreground">Any one counts</Text></View>
          {things.map((t, i) => { const on = done.includes(t.id); return <Enter key={t.id} delay={i * 60}><Pressable role="checkbox" aria-checked={on} aria-label={t.label} onPress={() => { onDone(on ? done.filter((d) => d !== t.id) : [...done, t.id]); if (!on) setHops(hops + 1) }} className="min-h-15.5 flex-row items-center gap-3 border-t border-border active:opacity-80"><View className={cn("size-11 items-center justify-center rounded-full", HUES[t.hue].surface)}><Icon icon={t.icon} size={22} color={HUES[t.hue].ink} /></View><Text className="min-w-0 flex-1 font-semibold">{t.label}</Text><TickMark on={on} size={34} /></Pressable></Enter> })}
        </Panel></View>
      </ScrollView>
      {bar}
    </View>
  )
}

export { CompanionHomeScreen, type CompanionHomeScreenProps }
