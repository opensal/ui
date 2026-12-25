import * as React from "react"
import { View } from "react-native"

import { cn } from "../lib/utils"
import { Text } from "./text"

type ProgressProps = Omit<React.ComponentProps<typeof View>, "children"> & {
  /** What is moving forward. Shown above the bar and read out with it. */
  label: string
  /** From 0 to `max`. Leave it out while you don't know. */
  value?: number
  max?: number
}

function Progress({ label, value, max = 100, className, ...props }: ProgressProps) {
  const part = value === undefined ? null : Math.max(0, Math.min(1, value / max)), text = part === null ? "Working" : `${Math.round(part * 100)}%`
  return (
    <View accessible role="progressbar" aria-label={label} accessibilityValue={part === null ? { text } : { min: 0, max, now: value, text }} {...props} className={cn("gap-3", className)}>
      <View className="flex-row justify-between gap-3"><Text className="shrink font-semibold">{label}</Text><Text className="tabular-nums">{text}</Text></View>
      <View className="h-2 overflow-hidden rounded-sm bg-border"><View className={cn("h-full rounded-sm bg-primary", part === null && "w-1/3")} style={part === null ? undefined : { width: `${part * 100}%` }} /></View>
    </View>
  )
}

export { Progress, type ProgressProps }
