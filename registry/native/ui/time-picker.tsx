import * as React from "react"
import { Pressable, View } from "react-native"

import { formatTime } from "../../shared/times"
import { cn } from "../lib/utils"
import { Text } from "./text"

type TimeSlot = { /** "14:30" */ time: string; taken?: boolean }
type TimePickerProps = { slots: TimeSlot[]; value?: string | null; onValueChange?: (time: string) => void; /** Always say which time zone the times are in, and how long the visit is. */ note: string; hour12?: boolean; className?: string }

/** Free times to choose from. Taken times stay on show, so a gap doesn't look like a mistake. */
function TimePicker({ slots, value, onValueChange, note, hour12 = true, className }: TimePickerProps) {
  const parts = [{ name: "Morning", slots: slots.filter((s) => s.time < "12:00") }, { name: "Afternoon", slots: slots.filter((s) => s.time >= "12:00" && s.time < "17:00") }, { name: "Evening", slots: slots.filter((s) => s.time >= "17:00") }].filter((p) => p.slots.length)
  return (
    <View className={cn("gap-3.5", className)}>
      {parts.map((p) => (
        <View key={p.name} role="group" aria-label={p.name} className="gap-2">
          <Text className="text-sm/5 text-muted-foreground">{p.name}</Text>
          <View className="-m-1 flex-row flex-wrap">
            {p.slots.map((s) => {
              const on = s.time === value, text = formatTime(s.time, hour12)
              return <View key={s.time} className="w-1/3 p-1"><Pressable role="button" aria-label={text + (s.taken ? ", taken" : "")} aria-selected={on} accessibilityState={{ selected: on, disabled: s.taken }} disabled={s.taken} onPress={() => onValueChange?.(s.time)} className={cn("h-11.5 items-center justify-center rounded-control border border-border-strong bg-card", s.taken && "border-muted bg-muted", on && "border-primary-hover bg-primary")}><Text className={cn("font-medium", s.taken && "text-muted-foreground line-through", on && "font-semibold text-primary-foreground")}>{text.replace(/ [AP]M$/, "")}</Text></Pressable></View>
            })}
          </View>
        </View>
      ))}
      <Text accessibilityLiveRegion="polite" className="text-sm/5 text-muted-foreground">{value && <Text className="text-sm/5 font-semibold">{formatTime(value, hour12)} </Text>}{note}</Text>
    </View>
  )
}

export { TimePicker, type TimePickerProps, type TimeSlot }
