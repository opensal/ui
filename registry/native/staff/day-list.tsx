import { Pressable, View } from "react-native"

import { VideoIcon } from "../../shared/icons"
import { clock, visitWords, type DayVisitItem } from "../../shared/staff"
import { cn } from "../lib/utils"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"
import { PersonSpot, useRoom, VisitChip } from "./parts"

type DayListProps = { visits: DayVisitItem[]; title?: string; onOpen?: (visit: DayVisitItem) => unknown; empty?: string; className?: string }

/** The visits of a day in order, with where each one is now. */
function DayList({ visits, title = "Your day", onOpen, empty = "No visits today", className }: DayListProps) {
  const [room, measure] = useRoom(), wide = room >= 512, all = [...visits].sort((a, b) => a.time.localeCompare(b.time))
  return (
    <View onLayout={measure} className={cn("gap-2.5", className)}>
      <Text role="heading" className="text-lg/6 font-semibold">{title}</Text>
      <View className="overflow-hidden rounded-card border border-border bg-card">
        {all.map((v, at) => {
          const off = v.state === "cancelled", look = cn("min-h-17 flex-row items-center gap-3 px-3.5 py-2.5", at > 0 && "border-t border-border", v.state === "next" && "bg-accent")
          const body = <>
            <Text className={cn("shrink-0 text-[15px]/5 font-semibold text-muted-foreground", wide ? "w-18" : "w-11")}>{clock(v.time, !wide)}</Text>
            {room >= 304 && <PersonSpot {...v} />}
            <View className="min-w-0 flex-1"><Text className={cn("font-semibold", off && "text-muted-foreground line-through")}>{v.name}</Text><Text className="text-sm/5 text-muted-foreground">{v.reason}{v.place && `, ${v.place}`}</Text></View>
            <View className={cn("shrink-0 items-end gap-0.5", wide && "flex-row items-center gap-3")}>{v.video && <View className="min-h-6 flex-row items-center gap-1"><Icon icon={VideoIcon} size={16} color="violetForeground" /><Text className="text-[13px]/4.5 font-semibold text-violet-foreground">Video</Text></View>}{v.state && <VisitChip state={v.state} />}</View>
          </>
          return onOpen ? <Pressable key={v.id} role="button" aria-label={visitWords(v)} onPress={() => onOpen(v)} className={cn(look, "active:bg-muted")}>{body}</Pressable> : <View key={v.id} accessible aria-label={visitWords(v)} className={look}>{body}</View>
        })}
        {!all.length && <Text className="px-4 py-7 text-center text-muted-foreground">{empty}</Text>}
      </View>
    </View>
  )
}

export { DayList, type DayListProps }
