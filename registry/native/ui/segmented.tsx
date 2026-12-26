import * as React from "react"
import { Pressable, View } from "react-native"

import { usePill, type Shape } from "../../shared/shape"
import { cn } from "../lib/utils"
import { Text } from "./text"

type SegmentedProps<T extends string> = { options: { value: T; label: string; count?: number }[]; /** Null when nothing is chosen yet. */ value?: T | null; defaultValue?: T; onValueChange?: (value: T) => void; "aria-label": string; className?: string; /** "lg" is for one big choice in a form. "sm" is for a unit beside a number. */ size?: "sm" | "default" | "lg"; /** A form answer: read out as a set of radio buttons. */ answer?: boolean; /** A pill unless you say so. Leave it out to follow the ShapeProvider around it. */ shape?: Shape }

/** Two to four short choices that change what is shown. For a form answer, use SegmentedField. */
function Segmented<T extends string>({ options, value, defaultValue, onValueChange, size, answer, shape, className, ...props }: SegmentedProps<T>) {
  const pill = usePill(shape)
  const [own, setOwn] = React.useState<T | null>(defaultValue ?? options[0]?.value), now = value === undefined ? own : value
  return (
    <View role={answer ? "radiogroup" : "tablist"} {...props} className={cn("flex-row gap-0.75 rounded-[10px] bg-muted p-0.75", size === "lg" && "rounded-xl", size === "sm" && "gap-0 self-start rounded-lg p-0.5", pill && "rounded-full", className)}>
      {options.map((o) => {
        const on = o.value === now
        return (
          <Pressable key={o.value} role={answer ? "radio" : "tab"} {...(answer ? { "aria-checked": on } : { "aria-selected": on })} aria-label={o.count === undefined ? o.label : `${o.label}, ${o.count}`} accessibilityState={answer ? { checked: on } : { selected: on }} onPress={() => { setOwn(o.value); onValueChange?.(o.value) }} className={cn("h-11 flex-1 items-center justify-center rounded-chip px-2", size === "lg" && "rounded-control", size === "sm" && "min-w-11.5 flex-none rounded-check", pill && "rounded-full", on && "bg-segment")}>
            <Text numberOfLines={1} className={cn("text-sm/5 font-semibold", size === "lg" && "text-base/5.5", size === "sm" && "text-[15px]/4.5", !on && "text-muted-foreground")}>{o.label}{o.count !== undefined && <Text className={cn("text-sm/5 font-normal tabular-nums", !on && "text-muted-foreground")}> {o.count}</Text>}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

/** A form answer with a few choices. It never picks one for the person. */
function SegmentedField<T extends string>({ label, ...props }: Omit<SegmentedProps<T>, "aria-label" | "defaultValue" | "value"> & { label: string; value: T | null }) {
  return <View className="gap-1.5"><Text aria-hidden className="font-semibold">{label}</Text><Segmented answer aria-label={label} {...props} /></View>
}

export { Segmented, SegmentedField, type SegmentedProps }
