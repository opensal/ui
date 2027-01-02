import { Pressable, View } from "react-native"

import { byPart, type ClockTime, type PartOfDay } from "../../shared/patient"
import { formatTime } from "../../shared/times"
import { cn } from "../lib/utils"
import { useRoom } from "../staff/parts"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type FreeTimesProps = { /** The free times your server gave, like "09:40". */ times: readonly ClockTime[]; value?: ClockTime | null; onValueChange: (time: ClockTime) => void; className?: string }
const SKY: Record<PartOfDay, string> = { morning: "bg-scene-dawn", afternoon: "bg-scene-sky", evening: "bg-scene-evening" }

/** Free times by the part of the day, each under its own sky. It shows what your server said is free, and never makes up a time. */
function FreeTimes({ times, value, onValueChange, className }: FreeTimesProps) {
  const [room, measure] = useRoom(), wide = room >= 544
  return (
    <View onLayout={measure} className={cn("gap-3", className)}>{byPart(times).map((p) => (
      <View key={p.part} role="radiogroup" aria-label={p.label} className={cn("gap-3 rounded-panel p-3.5", SKY[p.part])}>
        <View className="flex-row items-center gap-2"><Icon icon={p.icon} size={20} /><Text role="heading" className="font-semibold">{p.label}</Text></View>
        <View className="-m-1 flex-row flex-wrap">{p.times.map((t) => { const on = t === value; return <View key={t} className={cn("p-1", wide ? "w-1/5" : "w-1/3 min-w-26")}><Pressable role="radio" aria-checked={on} accessibilityState={{ checked: on }} onPress={() => onValueChange(t)} className={cn("min-h-11.5 items-center justify-center rounded-full bg-card active:bg-muted", on && "bg-primary active:bg-primary-hover")}><Text className={cn("font-medium", on && "text-primary-foreground")}>{formatTime(t)}</Text></Pressable></View> })}</View>
      </View>
    ))}</View>
  )
}

export { FreeTimes, type FreeTimesProps }
