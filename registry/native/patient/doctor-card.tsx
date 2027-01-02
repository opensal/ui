import { Pressable, ScrollView, View } from "react-native"

import { ChevronRightIcon } from "../../shared/icons"
import type { ClockTime } from "../../shared/patient"
import type { Someone } from "../../shared/staff"
import { formatTime } from "../../shared/times"
import { cn } from "../lib/utils"
import { TINT } from "../staff/parts"
import { initialsOf } from "../../shared/names"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type DoctorCardProps = Someone & { /** "Family medicine, 0.8 mi" */ detail: string; /** "Free today" */ when?: string; /** The next free times, like "15:00". */ times?: readonly ClockTime[]; onOpen: () => unknown; onTime?: (time: ClockTime) => unknown; className?: string }

/** A doctor with their next free times, so one press starts a booking. */
function DoctorCard({ name, picture, hue = "blue", detail, when, times = [], onOpen, onTime, className }: DoctorCardProps) {
  return (
    <View role="group" aria-label={name} className={cn("overflow-hidden rounded-panel border border-border bg-card", className)}>
      <Pressable role="button" aria-label={[name, detail, when].filter(Boolean).join(", ")} onPress={() => void onOpen()} className="min-h-23 flex-row items-center gap-3 px-3.5 pt-3 pb-2 active:bg-muted">
        <View aria-hidden className={cn("h-18 w-16 items-center overflow-hidden rounded-[18px]", TINT[hue].soft, picture ? "justify-end" : "justify-center")}>{picture ?? <Text className={cn("text-xl/6 font-semibold", TINT[hue].text)}>{initialsOf(name)}</Text>}</View>
        <View className="min-w-0 flex-1"><Text className="text-[17px]/6 font-semibold">{name}</Text><Text className="text-muted-foreground">{detail}</Text>{when && <Text className="text-sm/5 font-medium">{when}</Text>}</View><Icon icon={ChevronRightIcon} size={18} color="mutedForeground" />
      </Pressable>
      {times.length > 0 && onTime && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-3.5 pt-1 pb-3.5">{times.map((t) => <Pressable key={t} role="button" aria-label={`${formatTime(t)} with ${name}`} onPress={() => void onTime(t)} className="min-h-11 justify-center rounded-full bg-accent px-3.75 active:bg-border"><Text className="font-semibold text-accent-foreground">{formatTime(t)}</Text></Pressable>)}</ScrollView>}
    </View>
  )
}

export { DoctorCard, type DoctorCardProps }
