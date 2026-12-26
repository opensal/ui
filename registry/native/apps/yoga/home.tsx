import * as React from "react"
import { Pressable, useWindowDimensions, View } from "react-native"
import { useReducedMotion } from "react-native-reanimated"

import type { Move, PoseName } from "../../../shared/art/moves"
import { PlayIcon } from "../../../shared/app-icons"
import { SearchIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Figure, type FigureProps } from "../../motion/figure"
import { Enter, Glide, useTick } from "../../motion/motion"
import { Button } from "../../ui/button"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Heading, HUES, RoundButton, type Hue } from "../parts"

export type YogaClass = { id: string; title: string; detail: string; hue: Hue; /** What to show: a pose, or a move done on a chair. */ pose?: PoseName; move?: Move; skin?: FigureProps["skin"] }
type YogaHomeScreenProps = Insets & { date: string; flow: { title: string; poses: { pose: PoseName; name: string }[] }; classes: YogaClass[]; onStart: () => void; onOpen: (id: string) => void; onSearch?: () => void; bar?: React.ReactNode }

/** Today's practice, shown as someone doing it. With less motion the figure stands still in the first pose. */
function YogaHomeScreen({ date, flow, classes, onStart, onOpen, onSearch, bar, ...edges }: YogaHomeScreenProps) {
  const [at, setAt] = React.useState(0), calm = useReducedMotion(), figure = Math.min(300, useWindowDimensions().width - 90), now = flow.poses[at]
  useTick(() => setAt((at + 1) % flow.poses.length), !calm, 2600)
  return (
    <AppScreen {...edges} hue="rose" title="Practice" subtitle={date} aside={onSearch && <RoundButton icon={SearchIcon} label="Find a class" onPress={onSearch} />} bar={bar} className="gap-2.5 pt-3.5 pb-2" hero={<>
      <View className="mt-0.5 h-65.5 items-center justify-end"><View aria-hidden className="absolute inset-x-10 bottom-2.5 h-3.5 rounded-full bg-rose-soft" /><View className="mb-1.75"><Figure pose={now.pose} width={figure} room={[240, 230]} feet={[126, 216]} top="rose" legs="wineLegs" barefoot /></View></View>
      <View className="mt-1.5 flex-row items-center justify-between"><Text className="font-semibold">{now.name}</Text><View aria-hidden className="flex-row gap-1.25">{flow.poses.map((p, i) => <Glide key={p.name} className={cn("h-2 rounded-full", i === at ? "w-5.5 bg-rose" : "w-2 bg-rose-soft")} />)}</View></View>
    </>}>
      <Button size="lg" onPress={onStart}><Icon icon={PlayIcon} size={20} strokeWidth={2} color="primaryForeground" />{flow.title}</Button>
      <Heading className="px-1 pt-0.5">Made for today</Heading>
      <View className="flex-row gap-2.5">{classes.map((c, i) => <Enter key={c.id} delay={i * 70} className="min-w-0 flex-1"><Pressable role="button" aria-label={`${c.title}, ${c.detail}`} onPress={() => onOpen(c.id)} className={cn("h-37.5 gap-1.5 overflow-hidden rounded-[24px] px-3.5 pt-3 active:opacity-80", HUES[c.hue].surface)}><Text className="text-[17px]/5.25 font-semibold">{c.title}</Text><Text className="text-sm/5 opacity-80">{c.detail}</Text><View className="absolute right-0 bottom-0.5">{c.move ? <Figure move={c.move} at={1} width={108} room={[200, 190]} feet={[104, 180]} skin={c.skin} top={HUES[c.hue].mark} legs="wineLegs" chair={c.move === "chair" ? "input" : undefined} /> : <Figure pose={c.pose} width={118} room={[240, 230]} feet={[126, 216]} skin={c.skin} top={HUES[c.hue].mark} legs="wineLegs" barefoot />}</View></Pressable></Enter>)}</View>
    </AppScreen>
  )
}

export { YogaHomeScreen, type YogaHomeScreenProps }
