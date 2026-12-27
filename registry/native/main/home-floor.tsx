import * as React from "react"
import { Pressable, ScrollView, View } from "react-native"

import { PERSON } from "../../shared/art/people"
import { PlusIcon } from "../../shared/icons"
import { firstName, LONG_VISIT, type FloorPerson, type FloorRoom } from "../../shared/main/home"
import { cn } from "../lib/utils"
import { Glide } from "../motion/motion"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { Face, Frame, type Insets } from "./parts"

type HomeFloorScreenProps = Insets & {
  title: string
  rooms: FloorRoom[]
  waiting: FloorPerson[]
  /** Moves a waiting person into a free room. Save it, then pass the new rooms and waiting list. */
  onBring: (person: FloorPerson, room: FloorRoom) => unknown
  /** A place with no patient names on it, such as the lab. */
  lab?: { name: string; detail: string; note: string }
  onCheckIn: () => void
  /** The app's tab bar. */
  bar?: React.ReactNode
}

/** The rooms and the waiting room on a phone. Press a person, then a free room. */
function HomeFloorScreen({ top = 0, title, rooms, waiting, onBring, lab, onCheckIn, bar }: HomeFloorScreenProps) {
  const [id, pick] = React.useState<string>(), picked = waiting.find((p) => p.id === id) ?? waiting[0], cell = "w-[48.6%] h-36.5 grow rounded-[26px] border-2 px-3.75 py-3.25"
  return (
    <Frame foot={bar} contentClassName="pt-0 pb-2">
      <View style={{ height: top - 3 }} />
      <View className="flex-row items-center justify-between"><View className="shrink"><Text role="heading" className="text-[26px]/8 font-semibold tracking-[-0.6px]">{title}</Text><Text aria-live="polite" className="text-muted-foreground">{waiting.length ? `${waiting.length} waiting, longest ${Math.max(...waiting.map((p) => p.minutes))} min` : "Nobody is waiting"}</Text></View><Pressable role="button" aria-label="Check someone in" onPress={onCheckIn} className="size-12 items-center justify-center rounded-full bg-primary active:bg-primary-hover"><Icon icon={PlusIcon} size={22} color="primaryForeground" /></Pressable></View>
      {waiting.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4" style={{ flexGrow: 0 }} contentContainerClassName="gap-2.5 px-4">{waiting.map((p) => { const on = p.id === picked?.id, ink = on && "text-primary-foreground"; return <Pressable key={p.id} role="button" aria-pressed={on} aria-label={`${p.name}, waiting ${p.minutes} minutes`} onPress={() => pick(p.id)} className={cn("w-23 items-center gap-1.5 rounded-[24px] px-1.5 pt-3 pb-2.5 active:opacity-80", on ? "bg-primary" : "bg-card")}><Face picture={p.drawing ?? PERSON} size={48} /><Text numberOfLines={1} className={cn("w-20 text-center text-[13px]/4.5 font-semibold", ink)}>{p.name}</Text><Text className={cn("text-[13px]/4.5", ink)}>{p.minutes} min</Text></Pressable> })}</ScrollView>}
      <View className="flex-row flex-wrap gap-2.5">{rooms.map((r) => {
        const p = r.person, long = !!p && p.minutes > LONG_VISIT, ink = p ? (long ? "text-amber-foreground" : "text-accent-foreground") : picked ? "text-accent-foreground" : "text-muted-foreground"
        return (
          <Pressable key={r.id} role="button" disabled={!!p || !picked} aria-label={p ? `${r.name}, ${p.name} with ${p.for}, ${p.minutes} minutes` : picked ? `${r.name}, free. Bring ${firstName(picked.name)} here` : `${r.name}, free`} onPress={() => { if (picked) return onBring(picked, r) }} className={cn(cell, "active:opacity-80", p ? cn("border-transparent", long ? "bg-amber-surface" : "bg-accent") : cn("border-dashed bg-card", picked ? "border-accent-foreground" : "border-input"))}>
            <View className="flex-row items-center justify-between"><Text className="font-semibold">{r.name}</Text>{p && <Text className={cn("font-semibold tabular-nums", ink)}>{p.minutes} min</Text>}</View>
            {p ? <Glide className="mt-auto"><Text className="font-semibold">{p.name}</Text><Text className="pt-1 text-[13px]/4.5 text-status-draft">{p.for}</Text></Glide> : <View className="m-auto items-center gap-2"><Icon icon={PlusIcon} size={28} color={picked ? "accentForeground" : "mutedForeground"} /><Text className={cn("text-center font-semibold", ink)}>{picked ? `Bring ${firstName(picked.name)} here` : "Free"}</Text></View>}
          </Pressable>
        )
      })}{lab && <View className={cn(cell, "border-0 bg-violet-surface")}><Text className="font-semibold text-violet-foreground">{lab.name}</Text><View className="mt-auto"><Text className="font-semibold">{lab.detail}</Text><Text className="pt-1 text-[13px]/4.5 text-violet-foreground">{lab.note}</Text></View></View>}</View>
    </Frame>
  )
}

export { HomeFloorScreen, type HomeFloorScreenProps }
