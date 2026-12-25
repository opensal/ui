import * as React from "react"
import { Pressable, View } from "react-native"

import { cn } from "../lib/utils"
import { Text } from "./text"

type SwitchProps = { checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void; disabled?: boolean; className?: string; /** What it turns on. The words are part of the button. */ children: string }

function Switch({ checked, defaultChecked = false, onCheckedChange, disabled, className, children }: SwitchProps) {
  const [own, setOwn] = React.useState(defaultChecked), on = checked ?? own
  return (
    <Pressable role="switch" aria-checked={on} aria-label={children} disabled={disabled} accessibilityState={{ checked: on, disabled }} onPress={() => { setOwn(!on); onCheckedChange?.(!on) }} className={cn("min-h-11 flex-row items-center gap-3", className)}>
      <Text className={cn("flex-1", disabled && "text-muted-foreground")}>{children}</Text>
      <View className={cn("h-8 w-13 justify-center rounded-full border border-input bg-input px-0.5", on && "border-primary-hover bg-primary shadow-check", disabled && "border-border bg-muted")}><View className={cn("size-6.5 rounded-full bg-primary-foreground shadow-thumb", on && "translate-x-4.75", disabled && "bg-border-strong")} /></View>
    </Pressable>
  )
}

export { Switch }
