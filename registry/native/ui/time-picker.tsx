import * as React from "react"
import { Pressable, View } from "react-native"

import { formatTime } from "../../shared/times"
import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Text } from "./text"

/** One time. A taken one stays on show, crossed out. */
function SlotButton({ time, taken, selected, hour12 = true, shape, onPress }: { time: string; taken?: boolean; selected: boolean; hour12?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; onPress: () => void }) {
  const text = formatTime(time, hour12), pill = usePill(shape)
  return <Pressable role="button" aria-label={text + (taken ? ", taken" : "")} aria-selected={selected} accessibilityState={{ selected, disabled: taken }} disabled={taken} onPress={onPress} className={cn("h-11.5 items-center justify-center rounded-control border border-border-strong bg-card", taken && "border-muted bg-muted", selected && "border-primary bg-primary", pill && "rounded-full", pill && selected && "border-primary")}><Text className={cn("text-base/5 font-medium", taken && "text-muted-foreground line-through", selected && "font-semibold text-primary-foreground")}>{text.replace(/ [AP]M$/, "")}</Text></Pressable>
}

type TimeSlot = { /** "14:30" */ time: string; taken?: boolean }
type TimePickerProps = { slots: TimeSlot[]; value?: string | null; onValueChange?: (time: string) => void; /** Always say which time zone the times are in, and how long the visit is. */ note: string; hour12?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape; className?: string }

/** Free times to choose from. Taken times stay on show, so a gap doesn't look like a mistake. */
function TimePicker({ slots, value, onValueChange, note, hour12 = true, shape, className }: TimePickerProps) {
  const parts = [{ name: "Morning", slots: slots.filter((s) => s.time < "12:00") }, { name: "Afternoon", slots: slots.filter((s) => s.time >= "12:00" && s.time < "17:00") }, { name: "Evening", slots: slots.filter((s) => s.time >= "17:00") }].filter((p) => p.slots.length)
  return (
    <View className={cn("gap-3.5", className)}>
      {parts.map((p) => (
        <View key={p.name} role="group" aria-label={p.name} className="gap-2">
          <Text className="text-sm/5 text-muted-foreground">{p.name}</Text>
          <View className="-m-1 flex-row flex-wrap">
            {p.slots.map((s) => {
              const on = s.time === value
              return <View key={s.time} className="w-1/3 p-1"><SlotButton time={s.time} taken={s.taken} selected={on} hour12={hour12} shape={shape} onPress={() => onValueChange?.(s.time)} /></View>
            })}
          </View>
        </View>
      ))}
      <Text accessibilityLiveRegion="polite" className="text-sm/5 text-muted-foreground">{value && <Text className="text-sm/5 font-semibold">{formatTime(value, hour12)} </Text>}{note}</Text>
    </View>
  )
}

export { SlotButton, TimePicker, type TimePickerProps, type TimeSlot }
