import * as React from "react"
import { Pressable, View } from "react-native"

import { cn } from "../lib/utils"
import { Text } from "./text"

type SegmentedProps<T extends string> = { options: { value: T; label: string; count?: number }[]; value?: T; defaultValue?: T; onValueChange?: (value: T) => void; "aria-label": string; className?: string }

/** Two to four short choices that change what is shown. For a form answer, use a radio group. */
function Segmented<T extends string>({ options, value, defaultValue, onValueChange, className, ...props }: SegmentedProps<T>) {
  const [own, setOwn] = React.useState(defaultValue ?? options[0]?.value), now = value ?? own
  return (
    <View role="tablist" {...props} className={cn("flex-row gap-0.75 rounded-xl bg-muted p-0.75", className)}>
      {options.map((o) => {
        const on = o.value === now
        return (
          <Pressable key={o.value} role="tab" aria-selected={on} aria-label={o.count === undefined ? o.label : `${o.label}, ${o.count}`} accessibilityState={{ selected: on }} onPress={() => { setOwn(o.value); onValueChange?.(o.value) }} className={cn("h-11 flex-1 items-center justify-center rounded-control px-2", on && "bg-segment shadow-segment")}>
            <Text numberOfLines={1} className={cn("text-sm/5 font-semibold", !on && "text-muted-foreground")}>{o.label}{o.count !== undefined && <Text className={cn("text-sm/5 font-normal tabular-nums", !on && "text-muted-foreground")}> {o.count}</Text>}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export { Segmented, type SegmentedProps }
