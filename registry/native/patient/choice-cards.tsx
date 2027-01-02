import { Pressable, View } from "react-native"

import { CheckIcon } from "../../shared/icons"
import { UserAddIcon } from "../../shared/main-icons"
import type { Choice } from "../../shared/patient"
import { cn } from "../lib/utils"
import { TINT, useRoom } from "../staff/parts"
import { Icon } from "../ui/icon"
import { Text } from "../ui/text"

type ChoiceCardsProps = {
  /** The question, for a screen reader: "Who is it for?" */
  label: string
  choices: Choice[]
  value: readonly string[]
  onValueChange: (value: string[]) => void
  /** More than one can be true. */
  multiple?: boolean
  /** How many stand beside each other. */
  columns?: number
  /** A last card that adds somebody. */
  add?: { label: string; onPress: () => unknown }
  className?: string
}
const GAP = 10

/** A question with a picture or an icon for each answer. Nothing is chosen for the person. */
function ChoiceCards({ label, choices, value, onValueChange, multiple, columns = 3, add, className }: ChoiceCardsProps) {
  const [room, measure] = useRoom(), many = columns > 2 && room < 250 ? 2 : columns, width = Math.floor((room - GAP * (many - 1)) / many), tall = many === 2 ? 172 : choices.some((c) => c.picture) ? 148 : 124
  return (
    <View onLayout={measure} role={multiple ? "group" : "radiogroup"} aria-label={label} className={cn("w-full flex-row flex-wrap", className)} style={{ gap: GAP }}>
      {choices.map((c) => {
        const on = value.includes(c.value), hue = TINT[c.hue ?? "blue"]
        return (
          <Pressable key={c.value} role={multiple ? "checkbox" : "radio"} aria-label={[c.label, c.detail].filter(Boolean).join(", ")} aria-checked={on} accessibilityState={{ checked: on }} onPress={() => onValueChange(multiple ? (on ? value.filter((v) => v !== c.value) : [...value, c.value]) : [c.value])} className={cn("items-center justify-end gap-2 rounded-panel border-2 border-transparent px-1 py-3.5", hue.surface, on && "border-primary")} style={{ width, minHeight: tall }}>
            <View className={cn("absolute top-2.5 right-2.5 size-6 items-center justify-center rounded-md border-2 border-input bg-card", on && "border-primary bg-primary")}>{on && <Icon icon={CheckIcon} size={16} strokeWidth={2.4} color="primaryForeground" />}</View>
            {c.picture ? <View className={cn("items-center justify-end overflow-hidden rounded-full", hue.soft)} style={{ width: many === 2 ? 84 : 74, height: many === 2 ? 84 : 74 }}>{c.picture}</View> : c.icon && <Icon icon={c.icon} size={28} />}
            <View><Text className="text-center font-semibold">{c.label}</Text>{c.detail && <Text className="text-center text-[13px]/4.5 text-muted-foreground">{c.detail}</Text>}</View>
          </Pressable>
        )
      })}
      {add && <Pressable role="button" aria-label={add.label} onPress={() => void add.onPress()} className="items-center justify-center gap-2 rounded-panel border-2 border-dashed border-border-strong bg-card px-2 py-3.5 active:bg-muted" style={{ width, minHeight: tall }}><Icon icon={UserAddIcon} size={28} /><Text className="text-center font-semibold">{add.label}</Text></Pressable>}
    </View>
  )
}

export { ChoiceCards, type ChoiceCardsProps }
