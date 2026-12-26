import * as React from "react"
import { Pressable, View } from "react-native"

import type { Move } from "../../../shared/art/moves"
import { PlayIcon, WheelchairIcon } from "../../../shared/app-icons"
import { SearchIcon } from "../../../shared/icons"
import { cn } from "../../lib/utils"
import { Figure, type FigureProps } from "../../motion/figure"
import { Enter } from "../../motion/motion"
import { Icon } from "../../ui/icon"
import type { Insets } from "../../ui/screen"
import { Text } from "../../ui/text"
import { AppScreen, Choices, HUES, RoundButton, type Hue } from "../parts"

const KINDS = {
  strength: { name: "Strength", hue: "coral", ring: "border-coral", move: "squat", seconds: 2.8, small: { skin: "skin3", at: 0.9, width: 112, room: [200, 190], feet: [92, 184] } },
  stretch: { name: "Stretch", hue: "teal", ring: "border-teal", move: "fold", seconds: 5, small: { skin: "skin1", at: 0.6, width: 112, room: [200, 190], feet: [76, 184] } },
  core: { name: "Core", hue: "amber", ring: "border-amber", move: "bridge", seconds: 3.4, small: { skin: "skin2", at: 0.95, width: 112, room: [200, 190], feet: [84, 176] } },
  balance: { name: "Balance", hue: "green", ring: "border-green", move: "balance", seconds: 4.5, small: { skin: "skin1", at: 1, width: 96, room: [200, 232], feet: [116, 226] } },
} as const satisfies Record<string, { name: string; hue: Hue; ring: string; move: Move; seconds: number; small: Omit<FigureProps, "move"> }>
export type ClassKind = keyof typeof KINDS
type ClassesHomeScreenProps = Insets & {
  title?: string
  subtitle?: string
  minutes: number[]
  defaultMinutes: number
  /** How many classes there are of a kind and a length. */
  count: (kind: ClassKind, minutes: number) => number
  /** The one to offer first. */
  pick: (kind: ClassKind | null, minutes: number) => { id: string; title: string }
  onStart: (id: string) => void
  onSearch?: () => void
  bar?: React.ReactNode
}

/** Start from the time you have. Each kind of class shows what it looks like, and every one has an easier way. */
function ClassesHomeScreen({ title = "Move your way", subtitle = "No equipment needed", minutes, defaultMinutes, count, pick, onStart, onSearch, bar, ...edges }: ClassesHomeScreenProps) {
  const [time, setTime] = React.useState(defaultMinutes), [kind, setKind] = React.useState<ClassKind | null>(null), first = pick(kind, time), show = KINDS[kind ?? "stretch"]
  const tile = (k: ClassKind, i: number) => { const { name, hue, ring, move, small } = KINDS[k], n = count(k, time); return (
    <Enter key={k} delay={i * 60} className="min-w-0 flex-1"><Pressable role="button" aria-pressed={kind === k} aria-label={`${name}, ${n} classes`} onPress={() => setKind(kind === k ? null : k)} className={cn("h-30.5 overflow-hidden rounded-[24px] pt-2.75 pl-3.5 active:opacity-80", HUES[hue].surface)}>
      <Text className="text-lg/5.5 font-semibold">{name}</Text><Text className={cn("mt-1.5 text-sm/5", HUES[hue].text)}>{n} classes</Text><View className="absolute right-0 bottom-1"><Figure move={move} {...small} top={HUES[hue].mark} /></View>{kind === k && <View className={cn("absolute inset-0 rounded-[24px] border-3", ring)} />}
    </Pressable></Enter>) }
  return (
    <AppScreen {...edges} hue="violet" title={title} subtitle={subtitle} aside={onSearch && <RoundButton icon={SearchIcon} label="Search" onPress={onSearch} />} bar={bar} hero={<>
      <Choices aria-label="How long do you have?" className="mt-3.5 gap-2" options={minutes.map((m) => ({ value: m, label: `${m} min` }))} value={time} onValueChange={setTime} itemClassName="h-12" textClassName="text-base/5.5 font-bold tabular-nums" />
      <View className="-mb-4.5 flex-row items-end"><View className="min-w-0 flex-1 pb-5.5"><Text className="text-sm/5 font-semibold text-violet-foreground">Good for right now</Text><Text role="heading" aria-level={2} className="mt-1 mb-3.5 text-[26px]/7.5 font-bold tracking-[-0.6px]">{first.title}</Text><Pressable role="button" aria-label={`Start ${first.title}`} onPress={() => onStart(first.id)} className="h-12 flex-row items-center gap-2 self-start rounded-full border border-transparent bg-primary px-5.5 active:bg-primary-hover"><Icon icon={PlayIcon} size={18} strokeWidth={2} color="primaryForeground" /><Text className="text-base/5 font-semibold text-primary-foreground">Start</Text></Pressable></View><Enter how="pop" key={kind ?? "first"} className="-mr-1.5"><Figure move={show.move} width={178} feet={[92, 216]} seconds={show.seconds} skin="skin2" top="violet" /></Enter></View>
    </>}>
      <View className="gap-2.5"><View className="flex-row gap-2.5">{(["strength", "stretch"] as const).map(tile)}</View><View className="flex-row gap-2.5">{(["core", "balance"] as const).map((k, i) => tile(k, i + 2))}</View></View>
      <Enter className="flex-row items-center gap-3 rounded-[24px] bg-blue-surface px-4 py-3.25"><Icon icon={WheelchairIcon} size={26} color="blueForeground" /><Text className="min-w-0 flex-1 text-sm/5"><Text className="text-sm/5 font-semibold">Every class has an easier way.</Text> Seated versions are one tap away.</Text></Enter>
    </AppScreen>
  )
}

export { ClassesHomeScreen, type ClassesHomeScreenProps }
